package sn.jaakha.backend.presentation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import org.hamcrest.Matchers;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

/**
 * Scenario HTTP (H2) : verrouillage apres 3 mots de passe incorrects (30 minutes) et deconnexion
 * automatique apres 30 minutes d'inactivite.
 */
@SpringBootTest
@AutoConfigureMockMvc
class SessionSecurityFlowTest {
    private static final String EMAIL = "session-user@jaankha.test";
    private static final String PASSWORD = "Secret1!";

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private JdbcTemplate jdbcTemplate;
    @Autowired
    private PasswordEncoder passwordEncoder;

    private final UUID userId = UUID.randomUUID();

    @BeforeEach
    void createUser() {
        jdbcTemplate.update("""
                        insert into app_user (id, full_name, email, phone, password_hash, role,
                                              email_verified, active, archived, created_at, updated_at)
                        values (?, 'Session User', ?, '+221770000040', ?, 'EMPLOYEUR', true, true, false,
                                current_timestamp, current_timestamp)
                        """,
                userId, EMAIL, passwordEncoder.encode(PASSWORD));
    }

    @AfterEach
    void cleanUp() {
        jdbcTemplate.update("delete from audit_log where actor_id = ?", userId);
        jdbcTemplate.update("delete from session_token where user_id = ?", userId);
        jdbcTemplate.update("delete from app_user where id = ?", userId);
    }

    @Test
    void accountIsLockedForThirtyMinutesAfterThreeWrongPasswords() throws Exception {
        login("Mauvais1!").andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value(Matchers.containsString("Il te reste 2 tentatives")));
        login("Mauvais1!").andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value(Matchers.containsString("Il te reste 1 tentative ")));
        login("Mauvais1!").andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.message").value(Matchers.containsString("30 minutes")));

        // Meme le bon mot de passe est refuse pendant le blocage.
        login(PASSWORD).andExpect(status().isTooManyRequests());
        assertThat(jdbcTemplate.queryForList("select action from audit_log where actor_id = ?", String.class, userId))
                .contains("CONNEXION_ECHOUEE", "COMPTE_VERROUILLE");

        // Blocage expire : la connexion reussit et le compteur repart de zero.
        jdbcTemplate.update("update app_user set locked_until = ? where id = ?",
                Timestamp.from(Instant.now().minusSeconds(1)), userId);
        login(PASSWORD).andExpect(status().isOk());
        assertThat(jdbcTemplate.queryForObject("select failed_login_attempts from app_user where id = ?", Integer.class, userId))
                .isZero();
    }

    @Test
    void sessionExpiresAfterThirtyMinutesWithoutActivity() throws Exception {
        String token = token();
        setLastActivity(token, Instant.now().minus(31, ChronoUnit.MINUTES));

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value(Matchers.containsString("30 minutes d'inactivite")));
        // La session a ete supprimee : elle ne revit pas.
        assertThat(jdbcTemplate.queryForObject("select count(*) from session_token where token = ?", Integer.class, token)).isZero();
    }

    @Test
    void backgroundRefreshDoesNotExtendTheSessionButUserRequestsDo() throws Exception {
        String token = token();
        Instant tenMinutesAgo = Instant.now().minus(10, ChronoUnit.MINUTES);
        setLastActivity(token, tenMinutesAgo);

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token).header("X-Background-Refresh", "true"))
                .andExpect(status().isOk());
        assertThat(lastActivity(token)).isBefore(Instant.now().minus(9, ChronoUnit.MINUTES));

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
        assertThat(lastActivity(token)).isAfter(Instant.now().minus(1, ChronoUnit.MINUTES));
    }

    @Test
    void logoutDeletesTheSession() throws Exception {
        String token = token();

        mockMvc.perform(post("/api/auth/logout").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    private ResultActions login(String password) throws Exception {
        return mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"identifier\":\"" + EMAIL + "\",\"password\":\"" + password + "\"}"));
    }

    private String token() throws Exception {
        String json = login(PASSWORD).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(json, "$.token");
    }

    private void setLastActivity(String token, Instant instant) {
        jdbcTemplate.update("update session_token set last_activity_at = ? where token = ?", Timestamp.from(instant), token);
    }

    private Instant lastActivity(String token) {
        return jdbcTemplate.queryForObject("select last_activity_at from session_token where token = ?", Timestamp.class, token)
                .toInstant();
    }
}
