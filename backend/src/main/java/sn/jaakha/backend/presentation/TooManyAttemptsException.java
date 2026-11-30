package sn.jaakha.backend.presentation;

/** Compte temporairement verrouille apres trop de tentatives de connexion echouees (HTTP 429). */
public class TooManyAttemptsException extends RuntimeException {
    public TooManyAttemptsException(String message) {
        super(message);
    }
}
