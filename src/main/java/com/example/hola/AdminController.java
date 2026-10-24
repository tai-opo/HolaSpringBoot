package com.example.hola;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import java.util.List;

@Controller
@RequestMapping("/admin") // Todas las URLs de esta clase empiezan por /admin
public class AdminController {

    @Autowired
    private RegistroRepository registroRepository;

    @Autowired
    private OrderRepository orderRepository;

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

        // 🚀 AGREGA ESTA LÍNEA: Añade un objeto vacío para el formulario de Thymeleaf
        model.addAttribute("customer", new Registro()); // O la clase que corresponda a tus registros

        return "admin/customers"; // Busca templates/admin/customers.html
    }
    
    // Recibe los datos del formulario cuando el usuario guarda un nuevo customer/registro
    @PostMapping("/customers/save")
    public String saveCustomer(@ModelAttribute("customer") Registro registro) {
        registroRepository.save(registro); // Guarda en la base de datos
        return "redirect:/admin/customers"; // Redirige de vuelta a la lista
    }

    // Responde a /admin/orders
    @GetMapping("/orders")
    public String orders(Model model) {
        model.addAttribute("orders", orderRepository.findAll());
        return "admin/orders"; // Busca templates/admin/orders.html
    }
}
