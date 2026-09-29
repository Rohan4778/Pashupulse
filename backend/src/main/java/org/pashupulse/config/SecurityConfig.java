package org.pashupulse.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.annotation.web.configurers.HeadersConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${pashupulse.cors.allowed-origins:}")
    private String additionalAllowedOrigins;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/v1/auth/**",
                    "/api/v1/health",
                    "/api/v1/public/**",
                    "/api/v1/sms/webhook",
                    "/api/v1/exotel/ivr/passthru",
                    "/api/v1/exotel/health",
                    "/h2-console/**",
                    "/swagger-ui/**",
                    "/swagger-ui.html",
                    "/v3/api-docs/**"
                ).permitAll()
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/api/v1/sms/outbox", "/api/v1/sms/simulate", "/api/v1/sms/mock").hasAnyRole("OFFICER", "ADMIN")
                .requestMatchers("/api/v1/ivr/**").hasAnyRole("OFFICER", "ADMIN")
                .requestMatchers("/api/v1/officer/**").hasAnyRole("OFFICER", "ADMIN")
                .requestMatchers("/api/v1/gis/**").hasAnyRole("OFFICER", "VET", "ADMIN")
                .requestMatchers("/api/v1/ai/**").hasAnyRole("OFFICER", "VET", "ADMIN")
                .requestMatchers("/api/v1/clinical-examinations/**", "/api/v1/treatments/**").hasAnyRole("VET", "PARAVET", "ADMIN")
                .requestMatchers("/api/v1/lab-samples/**").hasAnyRole("VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/farms/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/farmers/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/animals/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/disease-reports/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/cases/**").hasAnyRole("VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/cases/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/vaccinations/**").hasAnyRole("VET", "PARAVET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/vaccinations/**").hasAnyRole("FARMER", "VET", "PARAVET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/sync", "/api/v1/sync/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/advisory/officer", "/api/v1/advisory/officer/**").hasAnyRole("OFFICER", "ADMIN")
                .requestMatchers("/api/v1/advisory/vet", "/api/v1/advisory/vet/**").hasAnyRole("VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/advisory/farmer", "/api/v1/advisory/farmer/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/advisory", "/api/v1/advisory/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/advisories/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/v1/advisories/**").hasAnyRole("OFFICER", "ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/advisories/**").hasAnyRole("OFFICER", "ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/v1/advisories/**").hasAnyRole("OFFICER", "ADMIN")
                .anyRequest().authenticated()

            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        List<String> allowedOriginPatterns = new ArrayList<>(Arrays.asList(
                "http://localhost",
                "http://localhost:*",
                "http://127.0.0.1",
                "http://127.0.0.1:*",
                "https://localhost",
                "https://localhost:*",
                "capacitor://localhost",
                "capacitor://localhost:*",
                "http://10.*.*.*",
                "http://10.*.*.*:*",
                "http://192.168.*.*",
                "http://192.168.*.*:*",
                "http://172.*.*.*",
                "http://172.*.*.*:*"
        ));

        if (additionalAllowedOrigins != null && !additionalAllowedOrigins.isBlank()) {
            Arrays.stream(additionalAllowedOrigins.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .forEach(allowedOriginPatterns::add);
        }

        configuration.setAllowedOriginPatterns(allowedOriginPatterns);
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "X-Requested-With", "Accept"));
        configuration.setAllowCredentials(false);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}

