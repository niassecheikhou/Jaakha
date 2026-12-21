package sn.jaakha.backend.application.sitecontent;

import java.util.Map;
import java.util.UUID;

/**
 * Stockage du contenu des sections, au format JSON texte.
 * Le service depend de cette abstraction et non de la base de donnees : l'implementation
 * (JdbcTemplate) se trouve dans la couche infrastructure.
 */
public interface SiteContentStore {
    /** Contenu enregistre de chaque section, indexe par cle de section. */
    Map<String, String> findAll();

    /** Cree ou remplace le contenu d'une section. */
    void save(String sectionKey, String json, UUID updatedBy);

    /** Supprime le contenu d'une section (le site reprend alors ses textes par defaut). */
    boolean delete(String sectionKey);
}
