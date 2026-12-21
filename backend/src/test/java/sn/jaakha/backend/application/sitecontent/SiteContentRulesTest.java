package sn.jaakha.backend.application.sitecontent;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

class SiteContentRulesTest {
    private final ObjectMapper objectMapper = JsonMapper.builder().build();
    private final StructureLimitsRule structureRule = new StructureLimitsRule();
    private final SafeLinkRule safeLinkRule = new SafeLinkRule();
    private final SizeLimitRule sizeRule = new SizeLimitRule();

    @Test
    void acceptsNestedTextContent() {
        JsonNode content = json("{\"banner\":{\"title\":\"Bonjour\",\"checks\":[\"Un\",\"Deux\"]},"
                + "\"offers\":[{\"title\":\"Menage\",\"href\":\"/providers\"}]}");

        assertThatCode(() -> structureRule.check(SiteSection.HOME, content)).doesNotThrowAnyException();
        assertThatCode(() -> safeLinkRule.check(SiteSection.HOME, content)).doesNotThrowAnyException();
        assertThatCode(() -> sizeRule.check(SiteSection.HOME, content)).doesNotThrowAnyException();
    }

    @Test
    void rejectsNonObjectRoot() {
        assertThatThrownBy(() -> structureRule.check(SiteSection.HOME, json("[\"texte\"]")))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("objet JSON");
        assertThatThrownBy(() -> structureRule.check(SiteSection.HOME, null))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @ParameterizedTest
    @ValueSource(strings = {"{\"count\":3}", "{\"visible\":true}", "{\"title\":null}"})
    void rejectsNonTextValues(String body) {
        assertThatThrownBy(() -> structureRule.check(SiteSection.HOME, json(body)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("textes");
    }

    @Test
    void rejectsInvalidFieldNames() {
        assertThatThrownBy(() -> structureRule.check(SiteSection.HOME, json("{\"<script>\":\"x\"}")))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("nom de champ");
    }

    @Test
    void rejectsTooLongTextAndTooManyItems() {
        String longText = "a".repeat(StructureLimitsRule.MAX_TEXT_LENGTH + 1);
        assertThatThrownBy(() -> structureRule.check(SiteSection.HOME, json("{\"title\":\"" + longText + "\"}")))
                .isInstanceOf(IllegalArgumentException.class);

        String items = String.join(",", java.util.Collections.nCopies(StructureLimitsRule.MAX_LIST_ITEMS + 1, "\"x\""));
        assertThatThrownBy(() -> structureRule.check(SiteSection.HOME, json("{\"list\":[" + items + "]}")))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rejectsTooDeepContent() {
        String deep = "{\"a\":{\"b\":{\"c\":{\"d\":{\"e\":{\"f\":\"x\"}}}}}}";
        assertThatThrownBy(() -> structureRule.check(SiteSection.HOME, json(deep)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("imbrique");
    }

    @ParameterizedTest
    @ValueSource(strings = {"javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,x", "//evil.example", "vbscript:x"})
    void rejectsDangerousLinks(String link) {
        JsonNode content = json("{\"offers\":[{\"href\":\"" + link + "\"}]}");
        assertThatThrownBy(() -> safeLinkRule.check(SiteSection.SERVICES, content))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("refuse");
    }

    @ParameterizedTest
    @ValueSource(strings = {"/register", "#offres", "https://jaankha.sn", "mailto:contact@jaankha.sn", "tel:+221770000000"})
    void acceptsSafeLinks(String link) {
        JsonNode content = json("{\"offers\":[{\"href\":\"" + link + "\"}]}");
        assertThatCode(() -> safeLinkRule.check(SiteSection.SERVICES, content)).doesNotThrowAnyException();
    }

    @Test
    void rejectsOversizedContent() {
        // 40 textes de 2 800 caracteres : chaque texte est valide, mais la section depasse 100 000 caracteres.
        String text = "\"" + "a".repeat(2800) + "\"";
        String items = String.join(",", java.util.Collections.nCopies(20, text));
        JsonNode content = json("{\"one\":[" + items + "],\"two\":[" + items + "]}");

        assertThatCode(() -> structureRule.check(SiteSection.ABOUT, content)).doesNotThrowAnyException();
        assertThatThrownBy(() -> sizeRule.check(SiteSection.ABOUT, content))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("volumineux");
    }

    private JsonNode json(String value) {
        return objectMapper.readTree(value);
    }
}
