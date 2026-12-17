package sn.jaakha.backend.presentation;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import sn.jaakha.backend.application.CurrentUserService;
import sn.jaakha.backend.application.dto.AuthenticatedUser;
import sn.jaakha.backend.application.sitecontent.SiteContentService;
import tools.jackson.databind.JsonNode;

/**
 * Contenu editable du site : lecture publique (pages visibles sans connexion),
 * modification et reinitialisation reservees au super administrateur.
 */
@RestController
public class SiteContentController {
    private final SiteContentService siteContentService;
    private final CurrentUserService currentUserService;

    public SiteContentController(SiteContentService siteContentService, CurrentUserService currentUserService) {
        this.siteContentService = siteContentService;
        this.currentUserService = currentUserService;
    }

    @GetMapping("/api/site-content")
    public Map<String, JsonNode> findAll() {
        return siteContentService.findAll();
    }

    @PutMapping("/api/admin/site-content/{section}")
    public JsonNode update(
            HttpServletRequest request,
            @PathVariable String section,
            @RequestBody JsonNode content
    ) {
        AuthenticatedUser actor = currentUserService.requireSuperAdmin(request);
        return siteContentService.update(actor, section, content);
    }

    @DeleteMapping("/api/admin/site-content/{section}")
    public ResponseEntity<Void> reset(HttpServletRequest request, @PathVariable String section) {
        AuthenticatedUser actor = currentUserService.requireSuperAdmin(request);
        siteContentService.reset(actor, section);
        return ResponseEntity.noContent().build();
    }
}
