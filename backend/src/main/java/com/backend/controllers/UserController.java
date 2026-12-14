package com.backend.controllers;

import com.backend.dto.LoginReq;
import com.backend.dto.LoginRes;
import com.backend.dto.RegisterReq;
import com.backend.dto.RegisterRes;
import com.backend.entity.User;
import com.backend.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @PostMapping("/register")
    public ResponseEntity<RegisterRes> register(@RequestBody @Valid RegisterReq req, HttpServletResponse response) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.register(req, response));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginRes> login(@RequestBody @Valid LoginReq req, HttpServletResponse response) {
        return ResponseEntity.status(HttpStatus.OK).body(userService.login(req, response));
    }

}
