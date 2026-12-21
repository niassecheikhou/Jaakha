package sn.jaakha.backend.application.sitecontent;

import tools.jackson.databind.JsonNode;

/**
 * Regle de validation du contenu d'une section, appliquee avant tout enregistrement.
 * Chaque regle a une seule responsabilite ; pour ajouter un controle, on cree une nouvelle
 * implementation (composant Spring) sans modifier le service ni les regles existantes.
 */
public interface SiteContentRule {
    /**
     * Leve une {@link IllegalArgumentException} (renvoyee en 400 par l'API) si le contenu est refuse.
     */
    void check(SiteSection section, JsonNode content);
}
