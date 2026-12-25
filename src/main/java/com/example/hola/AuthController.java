package com.example.hola;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import javax.servlet.http.HttpServletRequest;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CertAuthHelper certAuthHelper;

    @PostMapping("/login")
    public Map<String, String> login(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");
        if (username == null || password == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas");
        }
        User user = userRepository.findByUsernameOrEmail(username, username).orElse(null);
        if (user == null || !password.equals(user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas");
        }
        return Map.of("token", jwtUtil.generateToken(user.getUsername()));
    }

    @GetMapping("/cert")
    public Map<String, String> certLogin(HttpServletRequest request) {
        User user = certAuthHelper.authenticate(request);
        return Map.of("token", jwtUtil.generateToken(user.getUsername()));
    }
}
