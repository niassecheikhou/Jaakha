package sn.jaakha.backend.application.sitecontent;

import java.util.Map;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;

/**
 * Forme du contenu : un objet JSON compose uniquement d'objets, de listes et de textes,
 * avec des limites de profondeur, de longueur et de nombre d'elements.
 * Les nombres, booleens et valeurs nulles sont refuses : tout le contenu du site est du texte.
 */
@Component
public class StructureLimitsRule implements SiteContentRule {
    static final int MAX_DEPTH = 6;
    static final int MAX_LIST_ITEMS = 30;
    static final int MAX_TEXT_LENGTH = 3000;
    private static final Pattern KEY_PATTERN = Pattern.compile("^[a-zA-Z][a-zA-Z0-9]{0,40}$");

    @Override
    public void check(SiteSection section, JsonNode content) {
        if (content == null || !content.isObject()) {
            throw new IllegalArgumentException("Le contenu de la section " + section.label() + " doit etre un objet JSON.");
        }
        checkNode(content, 1);
    }

    private void checkNode(JsonNode node, int depth) {
        if (depth > MAX_DEPTH) {
            throw new IllegalArgumentException("Le contenu est trop imbrique (" + MAX_DEPTH + " niveaux au maximum).");
        }
        if (node.isObject()) {
            for (Map.Entry<String, JsonNode> property : node.properties()) {
                if (!KEY_PATTERN.matcher(property.getKey()).matches()) {
                    throw new IllegalArgumentException("Le nom de champ " + property.getKey() + " est invalide.");
                }
                checkNode(property.getValue(), depth + 1);
            }
        } else if (node.isArray()) {
            if (node.size() > MAX_LIST_ITEMS) {
                throw new IllegalArgumentException("Une liste ne peut pas depasser " + MAX_LIST_ITEMS + " elements.");
            }
            for (JsonNode item : node.values()) {
                checkNode(item, depth + 1);
            }
        } else if (node.isString()) {
            if (node.stringValue().length() > MAX_TEXT_LENGTH) {
                throw new IllegalArgumentException("Un texte ne peut pas depasser " + MAX_TEXT_LENGTH + " caracteres.");
            }
        } else {
            throw new IllegalArgumentException("Seuls les textes, listes et groupes de champs sont acceptes.");
        }
    }
}
