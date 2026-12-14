package com.backend.service;

import com.backend.dto.LoginReq;
import com.backend.dto.LoginRes;
import com.backend.dto.RegisterReq;
import com.backend.dto.RegisterRes;
import com.backend.entity.User;
import com.backend.repository.UserRepository;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public RegisterRes register(RegisterReq req, HttpServletResponse response) {
        String fullName = normalize(req.getFullName());
        String email = normalize(req.getEmail());
        String password = req.getPassword();

        if(fullName == null || email == null || password == null){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "All registration fields are required.");
        }

        email = email.toLowerCase();
        if(userRepository.existsByEmail(email)){
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This email is already taken.");
        }

        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPassword(
               passwordEncoder.encode(password)
        );

        User savedUsers = userRepository.save(user);


        return mapToDto(savedUsers, "User registered successfully.");
    }



    public LoginRes login(LoginReq req, HttpServletResponse response) {
        String email = normalize(req.getEmail());
        String password = req.getPassword();

        if(email == null || password == null){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "All login fields are required.");
        }

        email = email.toLowerCase();

        Optional<User>user = userRepository.findByEmail(email);
        if(user.isEmpty() || !passwordEncoder.matches(
                req.getPassword(),
                user.get().getPassword()
        )){
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid login credentials."
            );
        }


        LoginRes res = new LoginRes();
        res.setMessage("Login successful.");
        res.setEmail(email);

        return res;

    }







    private RegisterRes mapToDto(User user, String message){
        RegisterRes res = new RegisterRes();
        res.setEmail(user.getEmail());
        res.setFullName(user.getFullName());
        res.setMessage(message);
        return res;
    }

    private String normalize(String value){
        if(value == null){
            return null;
        }
        String trimmedValue = value.trim();
        if(trimmedValue.isEmpty()){
            return null;
        }
        return trimmedValue;
    }
}
