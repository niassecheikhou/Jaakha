package sn.jaakha.backend.application;

import jakarta.servlet.http.HttpServletRequest;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import sn.jaakha.backend.application.dto.AuthenticatedUser;
import sn.jaakha.backend.presentation.ForbiddenException;
import sn.jaakha.backend.presentation.UnauthorizedException;

@Service
public class CurrentUserService {
    /** En-tete pose par le front sur les rafraichissements automatiques : ils ne prolongent pas la session. */
    public static final String BACKGROUND_HEADER = "X-Background-Refresh";
    public static final String IDLE_EXPIRED_MESSAGE =
            "Tu as ete deconnecte apres %d minutes d'inactivite. Connecte-toi a nouveau.";
    // Ecriture de la derniere activite au plus une fois par minute (evite une ecriture a chaque requete).
    private static final long ACTIVITY_WRITE_INTERVAL_SECONDS = 60;

    private final JdbcTemplate jdbcTemplate;
    private final long idleTimeoutMinutes;

    public CurrentUserService(
            JdbcTemplate jdbcTemplate,
            @Value("${app.auth.idle-timeout-minutes:${AUTH_IDLE_TIMEOUT_MINUTES:30}}") long idleTimeoutMinutes
    ) {
        this.jdbcTemplate = jdbcTemplate;
        this.idleTimeoutMinutes = idleTimeoutMinutes;
    }

    /**
     * Utilisateur de la session. Une session sans activite depuis idleTimeoutMinutes est supprimee :
     * l'utilisateur doit se reconnecter. Toute requete faite par l'utilisateur (hors rafraichissement
     * automatique) prolonge la session.
     */
    public AuthenticatedUser requireUser(HttpServletRequest request) {
        String token = bearerToken(request);
        if (token == null) {
            throw new UnauthorizedException("Tu dois etre connecte pour effectuer cette action.");
        }

        SessionUser session = jdbcTemplate.query("""
                        select u.id, u.full_name, u.role, st.last_activity_at
                        from session_token st
                        join app_user u on u.id = st.user_id
                        where st.token = ?
                          and st.expires_at > current_timestamp
                          and u.archived = false
                        """,
                preparedStatement -> preparedStatement.setString(1, token),
                resultSet -> {
                    if (!resultSet.next()) {
                        throw new UnauthorizedException("Ta session est invalide ou expiree. Connecte-toi puis reessaie.");
                    }
                    Timestamp lastActivity = resultSet.getTimestamp("last_activity_at");
                    return new SessionUser(mapUser(resultSet), lastActivity == null ? null : lastActivity.toInstant());
                });

        Instant now = Instant.now();
        if (session.lastActivity() != null
                && session.lastActivity().isBefore(now.minus(idleTimeoutMinutes, ChronoUnit.MINUTES))) {
            jdbcTemplate.update("delete from session_token where token = ?", token);
            throw new UnauthorizedException(String.format(IDLE_EXPIRED_MESSAGE, idleTimeoutMinutes));
        }
        boolean background = "true".equalsIgnoreCase(request.getHeader(BACKGROUND_HEADER));
        if (!background && (session.lastActivity() == null
                || session.lastActivity().isBefore(now.minusSeconds(ACTIVITY_WRITE_INTERVAL_SECONDS)))) {
            jdbcTemplate.update("update session_token set last_activity_at = ? where token = ?", Timestamp.from(now), token);
        }
        return session.user();
    }

    public long idleTimeoutMinutes() {
        return idleTimeoutMinutes;
    }

    private record SessionUser(AuthenticatedUser user, Instant lastActivity) {
    }

    public String ownerKeyOrLocal(HttpServletRequest request) {
        String token = bearerToken(request);
        if (token == null) {
            return "local-account";
        }
        try {
            return requireUser(request).id().toString();
        } catch (UnauthorizedException exception) {
            return token;
        }
    }

    /**
     * Compte d'administration (ADMIN ou SUPER_ADMIN) actif. Un administrateur desactive par le
     * super administrateur perd immediatement ses droits, meme avec une session encore valide.
     */
    public AuthenticatedUser requireAdmin(HttpServletRequest request) {
        AuthenticatedUser user = requireUser(request);
        if (!Roles.isAdministration(user.role())) {
            throw new ForbiddenException("Tu dois etre connecte avec un compte administrateur pour effectuer cette action.");
        }
        Boolean active = jdbcTemplate.queryForObject("select active from app_user where id = ?", Boolean.class, user.id());
        if (!Boolean.TRUE.equals(active)) {
            throw new ForbiddenException("Ton compte administrateur est desactive. Contacte le super administrateur.");
        }
        return user;
    }

    public AuthenticatedUser requireSuperAdmin(HttpServletRequest request) {
        AuthenticatedUser user = requireAdmin(request);
        if (!Roles.isSuperAdmin(user.role())) {
            throw new ForbiddenException("Seul le super administrateur peut effectuer cette action.");
        }
        return user;
    }

    public String bearerToken(HttpServletRequest request) {
        String authorization = request.getHeader("Authorization");
        if (authorization == null || authorization.isBlank()) {
            return null;
        }
        return authorization.replaceFirst("(?i)^Bearer\\s+", "").trim();
    }

    private AuthenticatedUser mapUser(ResultSet resultSet) throws SQLException {
        return new AuthenticatedUser(
                resultSet.getObject("id", UUID.class),
                resultSet.getString("full_name"),
                resultSet.getString("role")
        );
    }
}
