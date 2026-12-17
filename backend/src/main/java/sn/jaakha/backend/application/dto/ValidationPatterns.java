package sn.jaakha.backend.application.dto;

/**
 * Regles de validation partagees par les DTO (meme regle cote web : web/src/utils/validation.ts).
 */
public final class ValidationPatterns {
    /**
     * Email au format nom@domaine.extension, extension d'au moins 2 lettres.
     * L'annotation @Email seule accepte "nom@gm" (sans extension) : ce motif le refuse.
     */
    public static final String EMAIL = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}$";

    public static final String EMAIL_MESSAGE = "L'email doit etre valide, par exemple nom@gmail.com.";

    /** Sexe d'un compte : choisit l'avatar affiche sur les pages publiques. */
    public static final String GENDER = "FEMME|HOMME";
    public static final String OPTIONAL_GENDER = "^$|FEMME|HOMME";
    public static final String GENDER_MESSAGE = "Le sexe doit etre FEMME ou HOMME.";

    private ValidationPatterns() {
    }
}
