package com.example.hola;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CustomerRestController {
    @Autowired
    private RegistroRepository repository;

    @GetMapping("/customers")
    public List<Registro> customers() {
        return repository.findAll();
    }
}