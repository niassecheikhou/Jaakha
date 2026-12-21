package sn.jaakha.backend.infrastructure.persistence;

import java.util.Locale;
import java.util.UUID;
import org.springframework.boot.ApplicationRunner;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class UserAccountSchemaInitializer {
    @Bean
    ApplicationRunner ensureUserAccountTables(
            JdbcTemplate jdbcTemplate,
            PasswordEncoder passwordEncoder,
            @Value("${ADMIN_EMAIL:}") String adminEmail,
            @Value("${ADMIN_PHONE:+221770000000}") String adminPhone,
            @Value("${ADMIN_PASSWORD:}") String adminPassword
    ) {
        return args -> {
            jdbcTemplate.execute("""
                    create table if not exists app_user (
                        id uuid primary key,
                        full_name varchar(160) not null,
                        email varchar(255) not null unique,
                        phone varchar(40) not null unique,
                        password_hash varchar(255) not null,
                        role varchar(40) not null,
                        email_verified boolean not null default false,
                        active boolean not null default false,
                        archived boolean not null default false,
                        created_at timestamp not null,
                        updated_at timestamp not null
                    )
                    """);
            jdbcTemplate.execute("""
                    create table if not exists session_token (
                        id uuid primary key,
                        token varchar(255) not null unique,
                        user_id uuid not null,
                        expires_at timestamp not null,
                        created_at timestamp not null
                    )
                    """);
            jdbcTemplate.execute("""
                    create table if not exists password_reset_token (
                        id uuid primary key,
                        user_id uuid not null,
                        token_hash varchar(255) not null unique,
                        expires_at timestamp not null,
                        used_at timestamp,
                        created_at timestamp not null
                    )
                    """);
            jdbcTemplate.execute(
                    "alter table app_user add column if not exists archived boolean not null default false"
            );
            // Administrateur ayant cree le compte (null pour une inscription libre ou le compte initial).
            jdbcTemplate.execute("alter table app_user add column if not exists created_by uuid");
            // Sexe declare (FEMME, HOMME) : avatar affiche a la place de la photo sur les pages publiques.
            jdbcTemplate.execute("alter table app_user add column if not exists gender varchar(10)");
            // Verrouillage apres plusieurs tentatives de connexion echouees.
            jdbcTemplate.execute("alter table app_user add column if not exists failed_login_attempts integer not null default 0");
            jdbcTemplate.execute("alter table app_user add column if not exists locked_until timestamp");
            // Derniere activite de la session : deconnexion automatique apres une periode d'inactivite.
            jdbcTemplate.execute("alter table session_token add column if not exists last_activity_at timestamp");
            jdbcTemplate.execute("""
                    create table if not exists booking (
                        id uuid primary key,
                        status varchar(40) not null,
                        service_date date not null,
                        start_time time not null,
                        duration_hours integer not null,
                        address varchar(255) not null,
                        instructions varchar(1000),
                        employer_id uuid not null,
                        provider_id uuid not null,
                        created_at timestamp not null,
                        updated_at timestamp not null
                    )
                    """);
            jdbcTemplate.execute("alter table booking add column if not exists status varchar(40) not null default 'REQUESTED'");
            jdbcTemplate.execute("alter table booking add column if not exists service_date date not null default current_date");
            jdbcTemplate.execute("alter table booking add column if not exists start_time time not null default current_time");
            jdbcTemplate.execute("alter table booking add column if not exists duration_hours integer not null default 1");
            jdbcTemplate.execute("alter table booking add column if not exists address varchar(255) not null default 'Adresse a confirmer'");
            jdbcTemplate.execute("alter table booking add column if not exists instructions varchar(1000)");
            jdbcTemplate.execute("alter table booking add column if not exists employer_id uuid");
            jdbcTemplate.execute("alter table booking add column if not exists provider_id uuid");
            jdbcTemplate.execute("alter table booking add column if not exists created_at timestamp not null default current_timestamp");
            jdbcTemplate.execute("alter table booking add column if not exists updated_at timestamp not null default current_timestamp");
            jdbcTemplate.execute("""
                    create table if not exists review (
                        id uuid primary key,
                        booking_id uuid not null unique,
                        rating integer not null,
                        comment varchar(1000),
                        employer_id uuid not null,
                        provider_id uuid not null,
                        created_at timestamp not null
                    )
                    """);
            jdbcTemplate.execute("alter table review add column if not exists booking_id uuid");
            jdbcTemplate.execute("alter table review add column if not exists rating integer not null default 5");
            jdbcTemplate.execute("alter table review add column if not exists comment varchar(1000)");
            jdbcTemplate.execute("alter table review add column if not exists employer_id uuid");
            jdbcTemplate.execute("alter table review add column if not exists provider_id uuid");
            jdbcTemplate.execute("alter table review add column if not exists created_at timestamp not null default current_timestamp");
            jdbcTemplate.execute("""
                    create table if not exists notification (
                        id uuid primary key,
                        type varchar(80) not null,
                        title varchar(180) not null,
                        message varchar(1000) not null,
                        booking_id uuid,
                        recipient_id uuid,
                        read boolean not null default false,
                        created_at timestamp not null
                    )
                    """);
            jdbcTemplate.execute("alter table notification add column if not exists type varchar(80) not null default 'INFO'");
            jdbcTemplate.execute("alter table notification add column if not exists title varchar(180) not null default 'Notification'");
            jdbcTemplate.execute("alter table notification add column if not exists message varchar(1000) not null default ''");
            jdbcTemplate.execute("alter table notification add column if not exists booking_id uuid");
            jdbcTemplate.execute("alter table notification add column if not exists recipient_id uuid");
            jdbcTemplate.execute("alter table notification add column if not exists read boolean not null default false");
            jdbcTemplate.execute("alter table notification add column if not exists created_at timestamp not null default current_timestamp");
            jdbcTemplate.execute("""
                    create table if not exists contact_message (
                        id uuid primary key,
                        name varchar(160) not null,
                        email varchar(255) not null,
                        phone varchar(40),
                        company varchar(160),
                        message varchar(2000) not null,
                        created_at timestamp not null
                    )
                    """);
            jdbcTemplate.execute("alter table contact_message add column if not exists name varchar(160) not null default ''");
            jdbcTemplate.execute("alter table contact_message add column if not exists email varchar(255) not null default ''");
            jdbcTemplate.execute("alter table contact_message add column if not exists phone varchar(40)");
            jdbcTemplate.execute("alter table contact_message add column if not exists company varchar(160)");
            jdbcTemplate.execute("alter table contact_message add column if not exists message varchar(2000) not null default ''");
            jdbcTemplate.execute("alter table contact_message add column if not exists created_at timestamp not null default current_timestamp");
            // Historique des actions des utilisateurs (qui a fait quoi, sur quoi, quand).
            jdbcTemplate.execute("""
                    create table if not exists audit_log (
                        id uuid primary key,
                        actor_id uuid,
                        actor_name varchar(160),
                        actor_role varchar(40),
                        action varchar(60) not null,
                        target_type varchar(40),
                        target_id varchar(80),
                        target_label varchar(255),
                        details varchar(1000),
                        created_at timestamp not null
                    )
                    """);
            jdbcTemplate.execute("create index if not exists idx_audit_log_created_at on audit_log (created_at)");
            jdbcTemplate.execute("create index if not exists idx_audit_log_actor on audit_log (actor_id)");
            // Contenu editable du site (une ligne par section, contenu JSON) : modifie par le super administrateur.
            jdbcTemplate.execute("""
                    create table if not exists site_content (
                        section_key varchar(40) primary key,
                        content varchar(100000) not null,
                        updated_at timestamp not null,
                        updated_by uuid
                    )
                    """);
            ensureAdminAccount(jdbcTemplate, passwordEncoder, adminEmail, adminPhone, adminPassword);
        };
    }

    /**
     * Cree le compte super administrateur initial (role SUPER_ADMIN). Aucun mot de passe par defaut : si ADMIN_EMAIL est
     * renseigne sans ADMIN_PASSWORD, le demarrage echoue plutot que de creer un admin au mot de passe connu.
     */
    void ensureAdminAccount(
            JdbcTemplate jdbcTemplate,
            PasswordEncoder passwordEncoder,
            String adminEmail,
            String adminPhone,
            String adminPassword
    ) {
        if (adminEmail == null || adminEmail.isBlank()) {
            return;
        }
        if (adminPassword == null || adminPassword.isBlank()) {
            throw new IllegalStateException(
                    "ADMIN_PASSWORD doit etre defini lorsque ADMIN_EMAIL est renseigne (aucun mot de passe par defaut)."
            );
        }

        String email = adminEmail.trim().toLowerCase(Locale.ROOT);
        Integer existingAccounts = jdbcTemplate.queryForObject(
                "select count(*) from app_user where lower(email) = ?",
                Integer.class,
                email
        );
        if (existingAccounts != null && existingAccounts > 0) {
            // Migration : le compte initial cree avant l'arrivee du role SUPER_ADMIN etait un ADMIN.
            // Il devient super administrateur tant qu'aucun super administrateur n'existe.
            Integer superAdmins = jdbcTemplate.queryForObject(
                    "select count(*) from app_user where role = 'SUPER_ADMIN'",
                    Integer.class
            );
            if (superAdmins == null || superAdmins == 0) {
                jdbcTemplate.update(
                        "update app_user set role = 'SUPER_ADMIN', updated_at = current_timestamp where lower(email) = ? and role = 'ADMIN'",
                        email
                );
            }
            return;
        }

        jdbcTemplate.update("""
                        insert into app_user (
                            id, full_name, email, phone, password_hash, role,
                            email_verified, active, archived, created_at, updated_at
                        )
                        values (?, 'Super Admin Jaankha', ?, ?, ?, 'SUPER_ADMIN', true, true, false, current_timestamp, current_timestamp)
                        """,
                UUID.randomUUID(),
                email,
                adminPhone.trim(),
                passwordEncoder.encode(adminPassword)
        );
    }
}
