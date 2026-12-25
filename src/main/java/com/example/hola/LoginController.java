package com.example.hola;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.server.ResponseStatusException;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Optional;

@Controller
public class LoginController {

    private final UserRepository userRepository;

    @Autowired
    private CertAuthHelper certAuthHelper;

    @Value("${server.port:8443}")
    private int mainPort;

    public LoginController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/login")
    public String login() {
        return "login";
    }

    @PostMapping("/login")
    public String doLogin(@RequestParam String username,
                         @RequestParam String password,
                         HttpSession session) {
        Optional<User> userOpt = userRepository.findByUsernameOrEmail(username, username);
        if (userOpt.isPresent() && password.equals(userOpt.get().getPassword())) {
            session.setAttribute("currentUser", userOpt.get());
            return "redirect:/admin/dashboard";
        }
        return "redirect:/login?error";
    }

    @GetMapping("/login/cert")
    public String certLogin(HttpServletRequest request, HttpSession session) {
        String baseUrl = request.getScheme() + "://" + request.getServerName() + ":" + mainPort;
        try {
            User user = certAuthHelper.authenticate(request);
            session.setAttribute("currentUser", user);
            return "redirect:" + baseUrl + "/admin/dashboard";
        } catch (ResponseStatusException ex) {
            String reason = ex.getReason() != null ? ex.getReason() : "Error al validar el certificado";
            return "redirect:" + baseUrl + "/login?certError=" + URLEncoder.encode(reason, StandardCharsets.UTF_8);
        }
    }

    @GetMapping("/logout")
    public String logout(HttpSession session) {
        session.invalidate();
        return "redirect:/login";
    }
}
