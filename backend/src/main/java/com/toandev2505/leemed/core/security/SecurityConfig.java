package com.toandev2505.leemed.core.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity // Bắt buộc có để dùng @PreAuthorize trên Controller / Service
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CustomAuthenticationEntryPoint authenticationEntryPoint;
    private final CustomAccessDeniedHandler accessDeniedHandler;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(authenticationEntryPoint) // 401
                        .accessDeniedHandler(accessDeniedHandler)           // 403
                )
                .authorizeHttpRequests(auth -> auth
                        // 1. Public endpoints
                        .requestMatchers("/api/v1/auth/**").permitAll()
                        .requestMatchers(HttpMethod.GET,
                                "/api/v1/posts",
                                "/api/v1/posts/**",
                                "/api/v1/videos/**",
                                "/api/v1/livestreams",
                                "/api/v1/livestreams/{roomId:[0-9]+}",
                                "/api/v1/game-categories",
                                "/api/v1/game-categories/**",
                                "/api/v1/profiles/username/**",
                                "/api/v1/profiles/{accountId}",
                                "/api/v1/search",
                                "/api/v1/search/**",
                                "/api/v1/interactions/summary",
                                "/api/v1/interactions/comments"
                        ).permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/videos/*/view").permitAll()

                        // 2. Admin-only endpoints
                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET,
                                "/api/v1/reports",
                                "/api/v1/creator-applications"
                        ).hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PATCH,
                                "/api/v1/reports/*/status",
                                "/api/v1/creator-applications/*/review"
                        ).hasRole("ADMIN")

                        // 3. Creator endpoints (đặt trước .anyRequest().authenticated())
                        .requestMatchers(HttpMethod.POST, "/api/v1/videos/**").hasAnyRole("CREATOR", "ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/v1/videos/**").hasAnyRole("CREATOR", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/videos/**").hasAnyRole("CREATOR", "ADMIN")

                        // 4. Authenticated endpoints (mọi route còn lại đều đã rơi vào anyRequest())
                        .requestMatchers(HttpMethod.POST,
                                "/api/v1/reports",
                                "/api/v1/creator-applications",
                                "/api/v1/creator-applications/me"
                        ).authenticated()
                        .requestMatchers(HttpMethod.GET,
                                "/api/v1/reports/me",
                                "/api/v1/reports/*"
                        ).authenticated()
                        .requestMatchers(
                                "/api/v1/wallets/**",
                                "/api/v1/creator-applications/me"
                        ).authenticated()
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:3000"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
