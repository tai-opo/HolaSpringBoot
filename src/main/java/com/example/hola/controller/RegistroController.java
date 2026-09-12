package com.example.hola.controller;

import com.example.hola.model.Registro;
import com.example.hola.repository.RegistroRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;

@Controller
public class RegistroController {

    @Autowired
    private RegistroRepository registroRepository;

    @GetMapping("/registros")
    public String listarRegistros(Model model) {
        model.addAttribute("registros", registroRepository.findAll());
        model.addAttribute("nuevoRegistro", new Registro());
        return "registros";
    }

    @PostMapping("/registros")
    public String guardarRegistro(@ModelAttribute("nuevoRegistro") Registro registro) {
        registroRepository.save(registro);
        return "redirect:/registros";
    }
}
