package sn.jaakha.backend.presentation;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Scenario HTTP complet (H2) du contenu editable : lecture publique, modification reservee au
 * super administrateur, liens dangereux refuses, retour aux textes par defaut, trace dans l'historique.
 */
@SpringBootTest
@AutoConfigureMockMvc
class SiteContentFlowTest {
    private static final String PASSWORD = "Secret1!";
    private static final String HOME_CONTENT = "{\"banner\":{\"titleStrong\":\"Menage\",\"checks\":[\"Profils verifies\"]}}";

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private JdbcTemplate jdbcTemplate;
    @Autowired
    private PasswordEncoder passwordEncoder;

    @AfterEach
    void cleanUp() {
        jdbcTemplate.update("delete from site_content");
        jdbcTemplate.update("delete from session_token where user_id in (select id from app_user where email like 'content-%@jaankha.test')");
        jdbcTemplate.update("delete from audit_log where actor_id in (select id from app_user where email like 'content-%@jaankha.test')");
        jdbcTemplate.update("delete from app_user where email like 'content-%@jaankha.test'");
    }

    @Test
    void superAdminEditsContentThatEveryoneCanRead() throws Exception {
        String superToken = createAndLogin("content-super@jaankha.test", "SUPER_ADMIN", "+221770000081");

        mockMvc.perform(put("/api/admin/site-content/home")
                        .header("Authorization", "Bearer " + superToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(HOME_CONTENT))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.banner.titleStrong").value("Menage"));

        // Lecture publique, sans connexion.
        mockMvc.perform(get("/api/site-content"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.home.banner.titleStrong").value("Menage"))
                .andExpect(jsonPath("$.home.banner.checks[0]").value("Profils verifies"));

        mockMvc.perform(get("/api/admin/audit-logs").param("action", "CONTENU_SITE_MODIFIE")
                        .header("Authorization", "Bearer " + superToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].targetId").value("home"));

        // Reinitialisation : la section disparait, le site reprend ses textes par defaut.
        mockMvc.perform(delete("/api/admin/site-content/home").header("Authorization", "Bearer " + superToken))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/site-content"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.home").doesNotExist());
    }

    @Test
    void onlySuperAdminCanEditContent() throws Exception {
        String adminToken = createAndLogin("content-admin@jaankha.test", "ADMIN", "+221770000082");

        mockMvc.perform(put("/api/admin/site-content/home").contentType(MediaType.APPLICATION_JSON).content(HOME_CONTENT))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(put("/api/admin/site-content/home")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(HOME_CONTENT))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/admin/site-content/home").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void dangerousLinksAndUnknownSectionsAreRefused() throws Exception {
        String superToken = createAndLogin("content-super2@jaankha.test", "SUPER_ADMIN", "+221770000083");

        mockMvc.perform(put("/api/admin/site-content/services")
                        .header("Authorization", "Bearer " + superToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"offers\":{\"items\":[{\"href\":\"javascript:alert(1)\"}]}}"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(put("/api/admin/site-content/inconnue")
                        .header("Authorization", "Bearer " + superToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(HOME_CONTENT))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/site-content"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.services").doesNotExist());
    }

    private String createAndLogin(String email, String role, String phone) throws Exception {
        jdbcTemplate.update("""
                        insert into app_user (id, full_name, email, phone, password_hash, role,
                                              email_verified, active, archived, created_at, updated_at)
                        values (?, 'Contenu Test', ?, ?, ?, ?, true, true, false, current_timestamp, current_timestamp)
                        """,
                UUID.randomUUID(), email, phone, passwordEncoder.encode(PASSWORD), role);
        String json = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"" + email + "\",\"password\":\"" + PASSWORD + "\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(json, "$.token");
    }
}
