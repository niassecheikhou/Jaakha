package sn.jaakha.backend.application.sitecontent;

import java.util.Arrays;

/**
 * Sections du site dont le contenu est modifiable par le super administrateur.
 * Toute cle absente de cette liste est refusee : on ne peut pas creer de section arbitraire.
 */
public enum SiteSection {
    HOME("home", "Page d'accueil"),
    ABOUT("about", "Page A propos"),
    SERVICES("services", "Page Nos services"),
    CONTACT("contact", "Page Contact"),
    LAYOUT("layout", "En-tete et pied de page");

    private final String key;
    private final String label;

    SiteSection(String key, String label) {
        this.key = key;
        this.label = label;
    }

    public String key() {
        return key;
    }

    public String label() {
        return label;
    }

    public static SiteSection fromKey(String key) {
        return Arrays.stream(values())
                .filter(section -> section.key.equals(key))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("La section de contenu " + key + " est inconnue."));
    }

    public static boolean isKnown(String key) {
        return Arrays.stream(values()).anyMatch(section -> section.key.equals(key));
    }
}
