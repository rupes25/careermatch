package com.backend.service;

import com.backend.dto.LoginReq;
import com.backend.dto.LoginRes;
import com.backend.dto.RegisterReq;
import com.backend.dto.RegisterRes;
import com.backend.entity.User;
import com.backend.repository.UserRepository;
import com.backend.security.JwtService;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Value("${app.cookie.secure:false}")
    private boolean secureCookie;


    // Register User
    public RegisterRes register(RegisterReq req, HttpServletResponse response) {

        String fullName = normalize(req.getFullName());
        String email = normalize(req.getEmail());
        String password = req.getPassword();

        // Validate fields
        if (fullName == null || email == null
                || password == null || password.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "All registration fields are required."
            );
        }

        email = email.toLowerCase(Locale.ROOT);

        // Check existing user
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This email is already taken."
            );
        }

        if (password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Use a shorter password (maximum 72 UTF-8 bytes).");
        }

        // Create user
        User user = new User();

        user.setFullName(fullName);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));

        // Save user in database
        User savedUser = userRepository.save(user);

        // Generate JWT and set cookie
        setTokenCookie(savedUser, response);

        return mapToDto(
                savedUser,
                "User registered successfully."
        );
    }


    // Login User
    public LoginRes login(LoginReq req, HttpServletResponse response) {

        String email = normalize(req.getEmail());
        String password = req.getPassword();

        // Validate fields
        if (email == null || password == null
                || password.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "All login fields are required."
            );
        }

        email = email.toLowerCase(Locale.ROOT);

        // Find user
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Invalid login credentials."
                ));

        // Verify password
        if (password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72 || !passwordEncoder.matches(
                password, user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid login credentials."
            );
        }

        // Generate JWT and set cookie
        setTokenCookie(user, response);

        // Prepare response
        LoginRes res = new LoginRes();

        res.setEmail(user.getEmail());
        res.setFullName(user.getFullName());
        res.setMessage("Login successful.");

        return res;
    }

    //    logout user
    public void logout(HttpServletResponse response){
    ResponseCookie cookie = ResponseCookie
            .from("token","")
            .httpOnly(true)
            .secure(secureCookie)
            .path("/")
            .maxAge(0)
            .sameSite("Lax")
            .build();

    response.addHeader(
            HttpHeaders.SET_COOKIE,
            cookie.toString()
    );

}

    //get current User
    // Get current user
    public RegisterRes currentUser(String userId) {

        User user = userRepository.findById(UUID.fromString(userId))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found."
                ));

        return mapToDto(user, "User fetched successfully.");
    }



    // Generate JWT and set HTTP-only cookie
    private void setTokenCookie(User user, HttpServletResponse response) {

        String token = jwtService.generateToken(user);

        ResponseCookie cookie = ResponseCookie
                .from("token", token)
                .httpOnly(true)
                .secure(secureCookie)
                .path("/")
                .maxAge(JwtService.TOKEN_TTL)
                .sameSite("Lax")
                .build();

        response.addHeader(
                HttpHeaders.SET_COOKIE,
                cookie.toString()
        );
    }


    // Convert User entity into RegisterRes DTO
    private RegisterRes mapToDto(User user, String message) {

        RegisterRes res = new RegisterRes();

        res.setEmail(user.getEmail());
        res.setFullName(user.getFullName());
        res.setMessage(message);

        return res;
    }


    // Normalize input
    private String normalize(String value) {

        if (value == null) {
            return null;
        }

        String trimmedValue = value.trim();

        if (trimmedValue.isEmpty()) {
            return null;
        }

        return trimmedValue;
    }
}