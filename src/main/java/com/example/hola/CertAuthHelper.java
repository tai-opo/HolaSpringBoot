package com.example.hola;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import javax.security.auth.x500.X500Principal;
import javax.servlet.http.HttpServletRequest;
import java.security.cert.X509Certificate;
import java.text.Normalizer;
import java.time.LocalDate;
import java.util.Map;

@Component
public class CertAuthHelper {

    private static final Map<String, String> OID_MAP = Map.of(
            "2.5.4.5", "SERIALNUMBER",
            "2.5.4.42", "GIVENNAME",
            "2.5.4.4", "SURNAME",
            "1.2.840.113549.1.9.1", "EMAILADDRESS"
    );

    @Autowired
    private UserRepository userRepository;

    /**
     * Valida el certificado X.509 de la petición (vigencia, emisor FNMT y DNI)
     * y busca o crea el usuario correspondiente en la base de datos.
     */
    public User authenticate(HttpServletRequest request) {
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

        String subject = cert.getSubjectX500Principal().getName(X500Principal.RFC2253, OID_MAP);
        String dni = extract(subject, "SERIALNUMBER");
        if (dni == null || dni.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "No se pudo obtener el DNI del certificado");
        }

        String email = extract(subject, "EMAILADDRESS");
        String nombre = extract(subject, "GIVENNAME");
        String apellidos = extract(subject, "SURNAME");
        String cn = extract(subject, "CN");

        if ((nombre == null || apellidos == null) && cn != null) {
            String cleanCn = stripDniFromCn(cn);
            String[] parts = cleanCn.split("\\s+");
            if (nombre == null && parts.length >= 1 && !parts[0].isEmpty()) {
                nombre = parts[0];
            }
            if (apellidos == null && parts.length >= 2) {
                apellidos = String.join(" ", java.util.Arrays.copyOfRange(parts, 1, parts.length));
            }
        }

        String generatedUsername = buildUsername(nombre, apellidos, dni);
        String certSerial = cert.getSerialNumber().toString();

        User user = userRepository.findByDni(dni).orElse(null);
        if (user == null) {
            user = new User();
            user.setDni(dni);
            user.setNombre(nombre);
            user.setApellidos(apellidos);
            user.setUsername(generatedUsername);
            user.setRole("USER");
            user.setCertSerial(certSerial);
            user.setEmail(email);
            user.setCreatedAt(LocalDate.now());
        } else {
            if (user.getNombre() == null || user.getNombre().isEmpty()) {
                user.setNombre(nombre);
            }
            if (user.getApellidos() == null || user.getApellidos().isEmpty()) {
                user.setApellidos(apellidos);
            }
            if (user.getUsername() == null || user.getUsername().isEmpty()
                    || user.getUsername().equals(cn) || user.getUsername().contains(dni)) {
                user.setUsername(generatedUsername);
            }
            if (user.getCertSerial() == null || user.getCertSerial().isEmpty()) {
                user.setCertSerial(certSerial);
            }
            if (user.getEmail() == null || user.getEmail().isEmpty()) {
                user.setEmail(email);
            }
        }
        return userRepository.save(user);
    }

    private String stripDniFromCn(String cn) {
        int dashIdx = cn.indexOf(" - ");
        return (dashIdx > 0 ? cn.substring(0, dashIdx) : cn).trim();
    }

    /**
     * Genera el username combinando las iniciales del nombre con el primer apellido
     * (p. ej. "Juan Carlos" + "García López" -> "jcgarcia").
     */
    private String buildUsername(String nombre, String apellidos, String fallbackDni) {
        StringBuilder initials = new StringBuilder();
        if (nombre != null && !nombre.isBlank()) {
            for (String word : nombre.trim().split("\\s+")) {
                String normalized = normalizeAscii(word);
                if (!normalized.isEmpty()) {
                    initials.append(normalized.charAt(0));
                }
            }
        }
        String firstSurname = "";
        if (apellidos != null && !apellidos.isBlank()) {
            String[] surnameParts = apellidos.trim().split("\\s+");
            if (surnameParts.length > 0) {
                firstSurname = normalizeAscii(surnameParts[0]);
            }
        }
        String combined = initials.toString() + firstSurname;
        return combined.isEmpty() ? fallbackDni : combined;
    }

    private String normalizeAscii(String input) {
        String decomposed = Normalizer.normalize(input, Normalizer.Form.NFD);
        return decomposed.replaceAll("\\p{M}", "").replaceAll("[^a-zA-Z0-9]", "").toLowerCase();
    }

    private String extract(String dn, String key) {
        for (String part : dn.split("(?<!\\\\),")) {
            String p = part.trim();
            if (p.toUpperCase().startsWith(key + "=")) {
                return p.substring(key.length() + 1).trim();
            }
        }
        return null;
    }
}
