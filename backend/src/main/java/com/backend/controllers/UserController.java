package com.backend.controllers;

import com.backend.dto.LoginReq;
import com.backend.dto.LoginRes;
import com.backend.dto.RegisterReq;
import com.backend.dto.RegisterRes;
import com.backend.service.UserService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @GetMapping("/csrf")
    public java.util.Map<String, String> csrf(org.springframework.security.web.csrf.CsrfToken token) {
        return java.util.Map.of("token", token.getToken());
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterRes> register(@RequestBody @Valid RegisterReq req, HttpServletResponse response) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.register(req, response));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginRes> login(@RequestBody @Valid LoginReq req, HttpServletResponse response) {
        return ResponseEntity.status(HttpStatus.OK).body(userService.login(req, response));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        userService.logout(response);
        return ResponseEntity.noContent().build();
    }


    @GetMapping("/me")
    public ResponseEntity<RegisterRes> currentUser(Authentication authentication) {

        String userId = authentication.getName();

        return ResponseEntity.ok(
                userService.currentUser(userId)
        );
    }

}
