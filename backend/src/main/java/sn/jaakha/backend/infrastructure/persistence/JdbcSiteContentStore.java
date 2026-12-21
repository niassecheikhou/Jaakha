package sn.jaakha.backend.infrastructure.persistence;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import sn.jaakha.backend.application.sitecontent.SiteContentStore;

/** Stockage du contenu des sections dans la table site_content (une ligne par section). */
@Repository
public class JdbcSiteContentStore implements SiteContentStore {
    private final JdbcTemplate jdbcTemplate;

    public JdbcSiteContentStore(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Map<String, String> findAll() {
        Map<String, String> sections = new LinkedHashMap<>();
        jdbcTemplate.query(
                "select section_key, content from site_content order by section_key",
                resultSet -> {
                    sections.put(resultSet.getString("section_key"), resultSet.getString("content"));
                }
        );
        return sections;
    }

    @Override
    public void save(String sectionKey, String json, UUID updatedBy) {
        // Mise a jour puis insertion si la section n'existe pas encore : portable H2 / PostgreSQL.
        int updated = jdbcTemplate.update(
                "update site_content set content = ?, updated_at = ?, updated_by = ? where section_key = ?",
                json, LocalDateTime.now(), updatedBy, sectionKey
        );
        if (updated == 0) {
            jdbcTemplate.update(
                    "insert into site_content (section_key, content, updated_at, updated_by) values (?, ?, ?, ?)",
                    sectionKey, json, LocalDateTime.now(), updatedBy
            );
        }
    }

    @Override
    public boolean delete(String sectionKey) {
        return jdbcTemplate.update("delete from site_content where section_key = ?", sectionKey) > 0;
    }
}
