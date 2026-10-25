package com.example.hola;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import javax.servlet.http.HttpServletRequest;
import java.security.cert.X509Certificate;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
//@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@CrossOrigin(origins = {"http://localhost:5173", "http://172.16.5.185:5173"}, allowCredentials = "true")public class AuthController {
    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public Map<String, String> login(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");
        User user = userRepository.findAll().stream()
                .filter(u -> u.getUsername().equals(username))
                .findFirst().orElse(null);
        if (user == null || !user.getPassword().equals(password)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas");
        }
        return Map.of("token", jwtUtil.generateToken(username));
    }

    @GetMapping("/cert")
    public Map<String, String> certLogin(HttpServletRequest request) {
        X509Certificate[] certs = (X509Certificate[]) request.getAttribute("javax.servlet.request.X509Certificate");
        if (certs == null || certs.length == 0) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "No se proporcionó certificado");
        }
        X509Certificate cert = certs[0];
        try {
            cert.checkValidity();
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Certificado caducado o no válido");
        }
        String issuer = cert.getIssuerX500Principal().getName();
        if (!issuer.toLowerCase().contains("fnmt")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Certificado no emitido por FNMT");
        }
        String subject = cert.getSubjectX500Principal().getName();
        System.out.println("CERT SUBJECT: " + subject);
        String dni = extract(subject, "SERIALNUMBER");
        if (dni == null) dni = extract(subject, "2.5.4.5");
        String email = extract(subject, "EMAILADDRESS");
        String cn = extract(subject, "CN");
        if (dni == null || dni.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "No se pudo obtener el DNI del certificado");
        }
        User user = userRepository.findByDni(dni).orElse(null);
        if (user == null) {
            user = new User();
            user.setUsername(dni);
            user.setRole("USER");
            user.setDni(dni);
            user.setCertSerial(cert.getSerialNumber().toString());
            user.setEmail(email);
            if (cn != null) user.setUsername(cn);
            user.setCreatedAt(java.time.LocalDate.now());
            userRepository.save(user);
        } else {
            if (user.getCertSerial() == null || user.getCertSerial().isEmpty()) {
                user.setCertSerial(cert.getSerialNumber().toString());
            }
            if (user.getEmail() == null || user.getEmail().isEmpty()) {
                user.setEmail(email);
            }
            if ((user.getUsername() == null || user.getUsername().isEmpty()) && cn != null) {
                user.setUsername(cn);
            }
            userRepository.save(user);
        }
        return Map.of("token", jwtUtil.generateToken(user.getUsername()));
    }

    private String extract(String dn, String key) {
        for (String part : dn.split(",")) {
            String p = part.trim();
            if (p.toUpperCase().startsWith(key + "=")) {
                return p.substring(key.length() + 1).trim();
            }
        }
        return null;
    }
}