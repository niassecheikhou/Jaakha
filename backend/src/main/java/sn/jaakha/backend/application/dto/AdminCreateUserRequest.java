package sn.jaakha.backend.application.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AdminCreateUserRequest(
        @NotBlank(message = "Le nom complet est obligatoire.")
        @Size(min = 5, message = "Le nom complet doit contenir au moins 5 caracteres.") String fullName,

        @NotBlank(message = "L'email est obligatoire.")
        @Email(regexp = ValidationPatterns.EMAIL, message = ValidationPatterns.EMAIL_MESSAGE)
        @Size(max = 255, message = "L'email ne peut pas depasser 255 caracteres.") String email,

        @NotBlank(message = "Le numero de telephone est obligatoire.")
        @Pattern(
                regexp = "^\\+221(70|71|76|77|78)[0-9]{7}$",
                message = "Le telephone doit etre senegalais: +221 suivi de 70, 71, 76, 77 ou 78 puis 7 chiffres."
        ) String phone,

        @NotBlank(message = "Le mot de passe est obligatoire.")
        @Pattern(
                regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{6,}$",
                message = "Le mot de passe doit contenir au moins 6 caracteres, une majuscule, une minuscule, un chiffre et un caractere special."
        ) String password,

        // ADMIN est accepte ici mais reserve au super administrateur (controle dans AdminService).
        @Pattern(regexp = "EMPLOYEUR|PRESTATAIRE|ADMIN", message = "Le role doit etre EMPLOYEUR, PRESTATAIRE ou ADMIN.") String role,
        // Sexe (FEMME ou HOMME), facultatif : vide, la valeur deja enregistree est conservee.
        @Pattern(regexp = ValidationPatterns.OPTIONAL_GENDER, message = ValidationPatterns.GENDER_MESSAGE) String gender
) {
}
