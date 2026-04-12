package com.example.config;

import java.nio.charset.StandardCharsets;
import java.util.List;

import com.example.dto.BookingResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.example.dto.UnauthorizedErrorResponse;
import com.example.util.JwtFilter;
import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.servlet.DispatcherType;
import jakarta.servlet.http.HttpServletResponse;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    private static final String BOOKING_LOGIN_REQUIRED_MESSAGE = "Bạn cần đăng nhập để đặt vé";
    private static final String MY_BOOKINGS_LOGIN_REQUIRED_MESSAGE = "Bạn cần đăng nhập để xem lịch sử đặt vé";
    private static final String BOOKING_DETAIL_LOGIN_REQUIRED_MESSAGE = "Bạn cần đăng nhập để xem chi tiết đặt vé";

    @Bean
    public AuthenticationEntryPoint jsonUnauthorizedEntryPoint(ObjectMapper objectMapper) {
        return (request, response, authException) -> {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding(StandardCharsets.UTF_8.name());
            String path = request.getRequestURI() != null ? request.getRequestURI() : "";
            objectMapper.writeValue(
                    response.getOutputStream(),
                    UnauthorizedErrorResponse.of(path, BOOKING_LOGIN_REQUIRED_MESSAGE));
        };
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public AuthenticationEntryPoint bookingAuthenticationEntryPoint() {
        return (request, response, authException) -> {
            String requestUri = request.getRequestURI();
            String message;

            if (requestUri != null && requestUri.startsWith("/api/bookings/my")) {
                message = MY_BOOKINGS_LOGIN_REQUIRED_MESSAGE;
            } else if ("GET".equalsIgnoreCase(request.getMethod())
                    && requestUri != null
                    && requestUri.startsWith("/api/bookings/")) {
                message = BOOKING_DETAIL_LOGIN_REQUIRED_MESSAGE;
            } else {
                message = BOOKING_LOGIN_REQUIRED_MESSAGE;
            }

            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding(StandardCharsets.UTF_8.name());
            new ObjectMapper().writeValue(
                    response.getOutputStream(),
                    BookingResponse.messageOnly(message));
        };
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, AuthenticationEntryPoint jsonUnauthorizedEntryPoint)
            throws Exception {
        System.out.println(">>> SECURITY CONFIG LOADED <<<");
        http.csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .httpBasic(h -> h.disable())
                .formLogin(f -> f.disable())
                .addFilterBefore(new JwtFilter(), UsernamePasswordAuthenticationFilter.class)
                .exceptionHandling(exception -> exception.authenticationEntryPoint(jsonUnauthorizedEntryPoint))
                .authorizeHttpRequests(auth -> auth
                        .dispatcherTypeMatchers(DispatcherType.ERROR, DispatcherType.FORWARD).permitAll()
                        .requestMatchers("/error").permitAll()
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/api/genres/**").permitAll()
                        .requestMatchers("/api/webhooks/**").permitAll()
                        .requestMatchers("/api/rooms/**").permitAll()
                        .requestMatchers("/api/seats/**").permitAll()
                        // ===== MOVIES: GET công khai, POST/PUT/DELETE chỉ ADMIN =====
                        .requestMatchers(HttpMethod.GET, "/api/movies/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/movies/**").hasAnyAuthority("ADMIN", "ROLE_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/movies/**").hasAnyAuthority("ADMIN", "ROLE_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/movies/**").hasAnyAuthority("ADMIN", "ROLE_ADMIN")
                        // ===== SHOWTIMES: GET công khai, POST/PUT/DELETE chỉ ADMIN =====
                        .requestMatchers(HttpMethod.GET, "/api/showtimes/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/showtimes/**").hasAnyAuthority("ADMIN", "ROLE_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/showtimes/**").hasAnyAuthority("ADMIN", "ROLE_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/showtimes/**").hasAnyAuthority("ADMIN", "ROLE_ADMIN")
                        .anyRequest().authenticated() // Tất cả các request khác phải đăng nhập
                );
        return http.build();
    }
}