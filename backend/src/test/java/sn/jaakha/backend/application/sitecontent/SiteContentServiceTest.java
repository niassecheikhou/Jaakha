package sn.jaakha.backend.application.sitecontent;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import sn.jaakha.backend.application.AuditLogService;
import sn.jaakha.backend.application.dto.AuthenticatedUser;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

class SiteContentServiceTest {
    private static final AuthenticatedUser SUPER_ADMIN = new AuthenticatedUser(UUID.randomUUID(), "Super Admin", "SUPER_ADMIN");

    private final ObjectMapper objectMapper = JsonMapper.builder().build();
    private SiteContentStore store;
    private SiteContentRule rule;
    private AuditLogService auditLogService;
    private SiteContentService service;

    @BeforeEach
    void setUp() {
        store = mock(SiteContentStore.class);
        rule = mock(SiteContentRule.class);
        auditLogService = mock(AuditLogService.class);
        service = new SiteContentService(store, List.of(rule), objectMapper, auditLogService);
    }

    @Test
    void updateValidatesSavesAndRecordsHistory() {
        JsonNode content = objectMapper.readTree("{\"title\":\"Bienvenue\"}");

        JsonNode saved = service.update(SUPER_ADMIN, "home", content);

        assertThat(saved).isEqualTo(content);
        verify(rule).check(SiteSection.HOME, content);
        verify(store).save("home", "{\"title\":\"Bienvenue\"}", SUPER_ADMIN.id());
        verify(auditLogService).record(SUPER_ADMIN, AuditLogService.SITE_CONTENT_UPDATED,
                SiteContentService.AUDIT_TARGET_TYPE, "home", SiteSection.HOME.label(), null);
    }

    @Test
    void updateRefusedByARuleSavesNothing() {
        JsonNode content = objectMapper.readTree("{\"href\":\"javascript:alert(1)\"}");
        doThrow(new IllegalArgumentException("Lien refuse")).when(rule).check(SiteSection.SERVICES, content);

        assertThatThrownBy(() -> service.update(SUPER_ADMIN, "services", content))
                .isInstanceOf(IllegalArgumentException.class);
        verify(store, never()).save(anyString(), anyString(), any());
        verify(auditLogService, never()).record(any(AuthenticatedUser.class), anyString(), anyString(), any(), anyString(), isNull());
    }

    @Test
    void unknownSectionIsRefused() {
        JsonNode content = objectMapper.readTree("{\"title\":\"x\"}");

        assertThatThrownBy(() -> service.update(SUPER_ADMIN, "admin", content))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("inconnue");
        verify(store, never()).save(anyString(), anyString(), any());
    }

    @Test
    void findAllIgnoresUnknownAndUnreadableSections() {
        Map<String, String> stored = new LinkedHashMap<>();
        stored.put("home", "{\"title\":\"Accueil\"}");
        stored.put("about", "{not json");
        stored.put("obsolete", "{\"title\":\"x\"}");
        when(store.findAll()).thenReturn(stored);

        Map<String, JsonNode> sections = service.findAll();

        assertThat(sections).containsOnlyKeys("home");
        assertThat(sections.get("home").get("title").stringValue()).isEqualTo("Accueil");
    }

    @Test
    void resetRecordsHistoryOnlyWhenContentExisted() {
        when(store.delete("contact")).thenReturn(true);
        service.reset(SUPER_ADMIN, "contact");
        verify(auditLogService).record(eq(SUPER_ADMIN), eq(AuditLogService.SITE_CONTENT_RESET),
                eq(SiteContentService.AUDIT_TARGET_TYPE), eq("contact"), eq(SiteSection.CONTACT.label()), isNull());

        when(store.delete("about")).thenReturn(false);
        service.reset(SUPER_ADMIN, "about");
        verify(auditLogService, never()).record(eq(SUPER_ADMIN), eq(AuditLogService.SITE_CONTENT_RESET),
                eq(SiteContentService.AUDIT_TARGET_TYPE), eq("about"), anyString(), isNull());
    }
}
