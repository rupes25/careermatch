package com.backend.security;


//sbse phle hota kya hai ye samajhte hai
// jb user login krta hai to jwt token generate hota hai aur wo cookie me set ho jaata hai
// uske baad jb user fr se koi kaam krta hai to api request aati hai
// uske saath cookie me token aata hai to us token ko cookie se extract krne ke liye hm jwt authentication filter ka use krte hai
// ya JwtAuthentication filter kka yehii work hai.
import com.backend.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Date;

@Service
public class JwtService {
    public static final Duration TOKEN_TTL = Duration.ofHours(1);

    private final SecretKey secretKey;

    public JwtService(@Value("${JWT_SECRET}") String secret) {
        this.secretKey = Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8)
        );
    }

    public String generateToken(User user) {
        Date issuedAt = new Date();

        return Jwts.builder()
                .subject(user.getId().toString())
                .claim("email", user.getEmail())
                .claim("name", user.getFullName())
                .issuedAt(issuedAt)
                .expiration(new Date(issuedAt.getTime() + TOKEN_TTL.toMillis()))
                .signWith(secretKey)
                .compact();
    }


//    Jab user login karne ke baad koi API request send karega, tab JwtAuthenticationFilter cookie se token extract karke is function ko call karega.
    public Claims parseToken(String token) throws JwtException {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

}
