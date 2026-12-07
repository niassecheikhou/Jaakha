package sn.jaakha.backend.application.dto;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/**
 * Sexe du compte : obligatoire a l'inscription, facultatif a la creation par l'administration
 * et dans le dossier ; seules les valeurs FEMME et HOMME sont acceptees.
 */
class GenderValidationTest {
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
    @ValueSource(strings = {"FEMME", "HOMME"})
    void knownGendersAreAccepted(String gender) {
        assertThat(genderViolations(register(gender))).isEmpty();
        assertThat(genderViolations(adminCreate(gender))).isEmpty();
        assertThat(genderViolations(dossier(gender))).isEmpty();
    }

    @ParameterizedTest
    @ValueSource(strings = {"AUTRE", "femme", "F"})
    void unknownGendersAreRejected(String gender) {
        assertThat(genderViolations(register(gender))).isNotEmpty();
        assertThat(genderViolations(adminCreate(gender))).isNotEmpty();
        assertThat(genderViolations(dossier(gender))).isNotEmpty();
    }

    @Test
    void genderIsRequiredOnlyAtRegistration() {
        assertThat(genderViolations(register(null))).isNotEmpty();
        assertThat(genderViolations(adminCreate(null))).isEmpty();
        assertThat(genderViolations(adminCreate(""))).isEmpty();
        assertThat(genderViolations(dossier(null))).isEmpty();
        assertThat(genderViolations(dossier(""))).isEmpty();
    }

    private Set<String> genderViolations(Object request) {
        Set<ConstraintViolation<Object>> violations = validator.validate(request);
        return violations.stream()
                .filter(violation -> violation.getPropertyPath().toString().equals("gender"))
                .map(ConstraintViolation::getMessage)
                .collect(Collectors.toSet());
    }

    private RegisterRequest register(String gender) {
        return new RegisterRequest("Awa Diop Test", "awa@jaankha.sn", "+221771234567", "Abc-123!", "PRESTATAIRE", gender);
    }

    private AdminCreateUserRequest adminCreate(String gender) {
        return new AdminCreateUserRequest("Awa Diop Test", "awa@jaankha.sn", "+221771234567", "Abc-123!", "PRESTATAIRE", gender);
    }

    private AccountProfileRequest dossier(String gender) {
        return new AccountProfileRequest("Bio", "Dakar", null, 0, List.of(), "", "", null, gender);
    }
}
