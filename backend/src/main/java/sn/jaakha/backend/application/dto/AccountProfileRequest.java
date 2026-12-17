package sn.jaakha.backend.application.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public record AccountProfileRequest(

        String bio,

        String zone,

        @DecimalMin(value = "0.0", message = "Le tarif mensuel ne peut pas etre negatif.")
        BigDecimal monthlyRate,

        @Min(value = 0, message = "L'experience doit etre superieure ou egale a 0.")
        int experienceYears,

        List<String> skills,

        String guardianFullName,

        @Pattern(
                regexp = "^$|^\\+221(70|71|76|77|78)[0-9]{7}$",
                message = "Le telephone du tuteur doit etre senegalais: +221 suivi de 70, 71, 76, 77 ou 78 puis 7 chiffres."
        ) String guardianPhone,

        // Optionnelle : absente (null), l'adresse deja enregistree est conservee.
        @Size(max = 255, message = "L'adresse ne doit pas depasser 255 caracteres.") String address,
        // Sexe (FEMME ou HOMME), facultatif : vide, la valeur deja enregistree est conservee.
        @Pattern(regexp = ValidationPatterns.OPTIONAL_GENDER, message = ValidationPatterns.GENDER_MESSAGE) String gender
) {
}
