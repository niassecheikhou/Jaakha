package sn.jaakha.backend.application.dto;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.util.Set;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/**
 * Validation des emails a l'inscription, a la creation de compte par l'admin et au formulaire de contact.
 */
class EmailValidationTest {
    private static ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll
    static void createValidator() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @AfterAll
    static void closeValidator() {
        factory.close();
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "ffffffff@gm",          // cas signale : pas d'extension de domaine
            "nom@gmail",
            "nom@gmail.c",          // extension d'une seule lettre
            "nom@",
            "@gmail.com",
            "nom gmail.com",
            "nom@gmail..com",
            "nom@.com",
            "nom@gmail.com.",
            "nom@@gmail.com",
    })
    void invalidEmailsAreRejectedEverywhere(String email) {
        assertThat(emailViolations(register(email))).isNotEmpty();
        assertThat(emailViolations(adminCreate(email))).isNotEmpty();
        assertThat(emailViolations(contact(email))).isNotEmpty();
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "nom@gmail.com",
            "awa.diop+test@jaankha.sn",
            "moussa_fall@mail.yahoo.fr",
            "Contact@Entreprise-Dakar.sn",
    })
    void validEmailsAreAccepted(String email) {
        assertThat(emailViolations(register(email))).isEmpty();
        assertThat(emailViolations(adminCreate(email))).isEmpty();
        assertThat(emailViolations(contact(email))).isEmpty();
    }

    private Set<String> emailViolations(Object request) {
        Set<ConstraintViolation<Object>> violations = validator.validate(request);
        return violations.stream()
                .filter(violation -> violation.getPropertyPath().toString().equals("email"))
                .map(ConstraintViolation::getMessage)
                .collect(java.util.stream.Collectors.toSet());
    }

    private RegisterRequest register(String email) {
        return new RegisterRequest("Awa Diop Test", email, "+221771234567", "Abc-123!", "EMPLOYEUR", "FEMME");
    }

    private AdminCreateUserRequest adminCreate(String email) {
        return new AdminCreateUserRequest("Awa Diop Test", email, "+221771234567", "Abc-123!", "EMPLOYEUR", null);
    }

    private ContactMessageRequest contact(String email) {
        return new ContactMessageRequest("Awa Diop", email, null, null, "Bonjour");
    }
}
