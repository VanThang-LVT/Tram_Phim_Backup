package com.example.controller;

import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.dto.LoginRequest;
import com.example.dto.RegisterRequest;
import com.example.entity.User;
import com.example.repository.UserRepository;
import com.example.service.AuthService;
import com.example.util.JwtUtil;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    HttpServletRequest request;
    @Autowired
    private AuthService authService;
    @Autowired
    UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        User user;
        try {
            user = authService.login(loginRequest.username, loginRequest.password);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                    "message", e.getMessage()));
        }

        List<String> roles = user.getUserRoles()
                .stream()
                .map(ur -> ur.getRole().getRole_name())
                .collect(Collectors.toList());

        String token = JwtUtil.generateToken(user.getUsername(), roles);

        return ResponseEntity.ok(Map.of(
                "token", token,
                "roles", roles,
                "full_name", user.getFull_name(),
                "email", user.getEmail(),
                "phone", user.getPhone()));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            User newUser = addUser(request.username, request.password, request.full_name, request.email, request.phone);
            List<String> roles = newUser.getUserRoles()
                    .stream()
                    .map(ur -> ur.getRole().getRole_name())
                    .collect(Collectors.toList());

            String newToken = JwtUtil.generateToken(newUser.getUsername(), roles);

            return ResponseEntity.ok(Map.of(
                    "message", "Đăng ký tài khoản thành công!",
                    "token", newToken,
                    "roles", roles,
                    "full_name", newUser.getFull_name(),
                    "email", newUser.getEmail(),
                    "phone", newUser.getPhone()));
        } catch (RuntimeException e) {

            return ResponseEntity.badRequest().body(Map.of(
                    "error", e.getMessage()));
        }
    }

    @PostMapping("/loginGG")
    public Object login(@RequestBody Map<String, String> body) {
        try {
            String token = body.get("credential");
            System.out.println("TOKEN: " + token);

            if (token == null) {
                return "TOKEN NULL!";
            }

            String[] chunks = token.split("\\.");

            Base64.Decoder decoder = Base64.getUrlDecoder();

            // String payload = new String(decoder.decode(chunks[1]));
            String payload = new String(decoder.decode(chunks[1]), java.nio.charset.StandardCharsets.UTF_8);
            System.out.println("PAYLOAD: " + payload);

            ObjectMapper mapper = new ObjectMapper();
            JsonNode usgc = mapper.readTree(payload);

            System.out.println("EMAIL: " + usgc.get("email").asText());

            boolean checkUser = userRepository.existsByEmail(usgc.get("email").asText());
            System.out.println("CHECK USER: " + checkUser);
            User newUser;
            if (!checkUser) {
                newUser = addUser(
                        usgc.get("email").asText(), // username
                        usgc.get("sub").asText(), // password
                        usgc.get("name").asText(), // full_name
                        usgc.get("email").asText(), // email
                        null // phone
                );
            } else {
                newUser = userRepository.findByEmailAndStatus(usgc.get("email").asText(), 1)
                        .orElseThrow(() -> new RuntimeException("User không tồn tại"));
            }

            List<String> roles = newUser.getUserRoles()
                    .stream()
                    .map(ur -> ur.getRole().getRole_name())
                    .collect(Collectors.toList());

            String newToken = JwtUtil.generateToken(newUser.getUsername(), roles);

            return ResponseEntity.ok(Map.of(
                    "token", newToken,
                    "roles", roles,
                    "full_name", newUser.getFull_name(),
                    "email", newUser.getEmail(),
                    "phone", newUser.getPhone() == null ? "" : newUser.getPhone()));

        } catch (Exception e) {
            e.printStackTrace();
            return "ERROR: " + e.getMessage();
        }
    }

    public User addUser(String username, String password, String full_name, String email, String phone) {
        User newUser = authService.register(username, password, full_name, email, phone);
        return newUser;
    }

}