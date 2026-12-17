package sn.jaakha.backend.application.sitecontent;

import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;

/** Taille totale d'une section, pour proteger la base et le temps de chargement des pages. */
@Component
public class SizeLimitRule implements SiteContentRule {
    static final int MAX_JSON_LENGTH = 100_000;

    @Override
    public void check(SiteSection section, JsonNode content) {
        if (content != null && content.toString().length() > MAX_JSON_LENGTH) {
            throw new IllegalArgumentException(
                    "Le contenu de la section " + section.label() + " est trop volumineux (" + MAX_JSON_LENGTH + " caracteres au maximum)."
            );
        }
    }
}
