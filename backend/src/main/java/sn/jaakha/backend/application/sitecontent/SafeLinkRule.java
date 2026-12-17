package sn.jaakha.backend.application.sitecontent;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;

/**
 * Liens surs : tout champ nomme "href" doit etre un lien interne ("/..."), une ancre ("#...")
 * ou une adresse http(s), mailto ou tel. Bloque notamment les liens "javascript:" et "data:"
 * qui permettraient d'executer du code dans le navigateur des visiteurs (XSS).
 */
@Component
public class SafeLinkRule implements SiteContentRule {
    static final String LINK_FIELD = "href";
    private static final List<String> ALLOWED_PREFIXES = List.of("/", "#", "https://", "http://", "mailto:", "tel:");

    @Override
    public void check(SiteSection section, JsonNode content) {
        checkNode(content);
    }

    private void checkNode(JsonNode node) {
        if (node == null) {
            return;
        }
        if (node.isObject()) {
            for (Map.Entry<String, JsonNode> property : node.properties()) {
                if (LINK_FIELD.equals(property.getKey()) && property.getValue().isString()) {
                    checkLink(property.getValue().stringValue());
                }
                checkNode(property.getValue());
            }
        } else if (node.isArray()) {
            node.values().forEach(this::checkNode);
        }
    }

    private void checkLink(String link) {
        String normalized = link.trim().toLowerCase(Locale.ROOT);
        // "//exemple.com" est un lien externe deguise en lien interne.
        boolean allowed = !normalized.startsWith("//") && ALLOWED_PREFIXES.stream().anyMatch(normalized::startsWith);
        if (!allowed) {
            throw new IllegalArgumentException(
                    "Le lien \"" + link + "\" est refuse : utilise un lien interne (/...), une adresse http(s), mailto: ou tel:."
            );
        }
    }
}
