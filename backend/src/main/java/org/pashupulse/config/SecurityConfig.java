package org.pashupulse.config;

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

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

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
            .headers(headers -> headers.frameOptions(HeadersConfigurer.FrameOptionsConfig::disable)) // For H2 console
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/v1/auth/**",
                    "/api/v1/health",
                    "/api/v1/public/**",
                    "/api/v1/ivr/**",
                    "/api/v1/sms/**",
                    "/api/v1/exotel/**",
                    "/h2-console/**",
                    "/swagger-ui/**",
                    "/swagger-ui.html",
                    "/v3/api-docs/**"
                ).permitAll()
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/api/v1/officer/**").hasAnyRole("OFFICER", "ADMIN")
                .requestMatchers("/api/v1/gis/**").hasAnyRole("OFFICER", "VET", "ADMIN")
                .requestMatchers("/api/v1/ai/**").hasAnyRole("OFFICER", "VET", "ADMIN")
                .requestMatchers("/api/v1/clinical-examinations/**", "/api/v1/treatments/**").hasAnyRole("VET", "PARAVET", "ADMIN")
                .requestMatchers("/api/v1/lab-samples/**").hasAnyRole("VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/farms/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/farmers/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/animals/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/disease-reports/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/cases/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
                .requestMatchers("/api/v1/vaccinations/**").hasAnyRole("FARMER", "VET", "OFFICER", "ADMIN")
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
        configuration.setAllowedOriginPatterns(List.of("*"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "X-Requested-With", "Accept"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}

