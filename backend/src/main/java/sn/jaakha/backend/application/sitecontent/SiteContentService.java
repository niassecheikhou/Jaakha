package sn.jaakha.backend.application.sitecontent;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sn.jaakha.backend.application.AuditLogService;
import sn.jaakha.backend.application.dto.AuthenticatedUser;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Contenu editable du site (textes des pages publiques, de l'en-tete et du pied de page).
 * Le service orchestre : il valide via les {@link SiteContentRule}, enregistre via le
 * {@link SiteContentStore} et trace chaque modification dans l'historique. Il ne connait ni
 * la base de donnees ni la liste des controles (inversion des dependances).
 * Une section jamais modifiee n'a pas de contenu enregistre : le site affiche ses textes par defaut.
 */
@Service
public class SiteContentService {
    static final String AUDIT_TARGET_TYPE = "CONTENU_SITE";
    private static final Logger LOGGER = LoggerFactory.getLogger(SiteContentService.class);

    private final SiteContentStore store;
    private final List<SiteContentRule> rules;
    private final ObjectMapper objectMapper;
    private final AuditLogService auditLogService;

    public SiteContentService(
            SiteContentStore store,
            List<SiteContentRule> rules,
            ObjectMapper objectMapper,
            AuditLogService auditLogService
    ) {
        this.store = store;
        this.rules = List.copyOf(rules);
        this.objectMapper = objectMapper;
        this.auditLogService = auditLogService;
    }

    /** Contenu enregistre des sections connues ; une section illisible est ignoree (textes par defaut). */
    @Transactional(readOnly = true)
    public Map<String, JsonNode> findAll() {
        Map<String, JsonNode> sections = new LinkedHashMap<>();
        store.findAll().forEach((key, json) -> {
            if (!SiteSection.isKnown(key)) {
                return;
            }
            try {
                sections.put(key, objectMapper.readTree(json));
            } catch (JacksonException exception) {
                LOGGER.error("Contenu de la section {} illisible : textes par defaut affiches", key, exception);
            }
        });
        return sections;
    }

    @Transactional
    public JsonNode update(AuthenticatedUser actor, String sectionKey, JsonNode content) {
        SiteSection section = SiteSection.fromKey(sectionKey);
        rules.forEach(rule -> rule.check(section, content));
        store.save(section.key(), objectMapper.writeValueAsString(content), actor.id());
        auditLogService.record(actor, AuditLogService.SITE_CONTENT_UPDATED, AUDIT_TARGET_TYPE, section.key(), section.label(), null);
        return content;
    }

    /** Revient aux textes par defaut de la section. */
    @Transactional
    public void reset(AuthenticatedUser actor, String sectionKey) {
        SiteSection section = SiteSection.fromKey(sectionKey);
        if (store.delete(section.key())) {
            auditLogService.record(actor, AuditLogService.SITE_CONTENT_RESET, AUDIT_TARGET_TYPE, section.key(), section.label(), null);
        }
    }
}
