package sn.jaakha.backend.application.dto;

import java.math.BigDecimal;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import sn.jaakha.backend.domain.enums.ProviderStatus;
import sn.jaakha.backend.domain.model.ProviderProfile;

public record ProviderProfileResponse(
        UUID id,
        String userId,
        String fullName,
        String photoUrl,
        String bio,
        String zone,
        BigDecimal monthlyRate,
        int experienceYears,
        Set<String> skills,
        ProviderStatus status,
        BigDecimal averageRating,
        int reviewCount,
        List<AvailabilityResponse> availability,
        // Sexe du prestataire (FEMME, HOMME ou null) : choisit l'avatar affiche sur les pages publiques.
        String gender
) {
    public static ProviderProfileResponse from(ProviderProfile profile) {
        return from(profile, null);
    }

    public static ProviderProfileResponse from(ProviderProfile profile, String gender) {
        return new ProviderProfileResponse(
                profile.getId(),
                profile.getUserId().toString(),
                profile.getFullName(),
                profile.getPhotoUrl(),
                profile.getBio(),
                profile.getZone(),
                profile.getHourlyRate(),
                profile.getExperienceYears(),
                new LinkedHashSet<>(profile.getSkills()),
                profile.getStatus(),
                profile.getAverageRating(),
                profile.getReviewCount(),
                List.of(),
                gender
        );
    }

    /**
     * Vue publique (recherche et fiche) : la photo reelle n'est pas diffusee, les pages publiques
     * affichent un avatar selon le sexe. L'administration et le prestataire gardent la photo.
     */
    public static ProviderProfileResponse publicView(ProviderProfile profile, String gender) {
        ProviderProfileResponse full = from(profile, gender);
        return new ProviderProfileResponse(
                full.id(), full.userId(), full.fullName(), null, full.bio(), full.zone(), full.monthlyRate(),
                full.experienceYears(), full.skills(), full.status(), full.averageRating(), full.reviewCount(),
                full.availability(), gender
        );
    }
}
