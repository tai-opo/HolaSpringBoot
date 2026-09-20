package com.example.hola;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/admin") // Todas las URLs de esta clase empiezan por /admin
public class AdminController {

    @Autowired
    private RegistroRepository registroRepository;

    // Responde a /admin/dashboard
    @GetMapping("/dashboard")
    public String dashboard() {
        return "admin/dashboard"; // Busca templates/admin/dashboard.html
    }

    // Responde a /admin/usuarios
    @GetMapping("/usuarios")
    public String usuarios() {
        return "admin/usuarios"; // Busca templates/admin/usuarios.html
    }

    // Responde a /admin/customers
    @GetMapping("/customers")
    public String customers(Model model) {
        model.addAttribute("customers", registroRepository.findAll());
        return "admin/customers"; // Busca templates/admin/customers.html
    }
}
