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

    @PostMapping("/customers")
    public Registro create(@RequestBody Registro r) {
        r.setId(null);
        return repository.save(r);
    }

    @PutMapping("/customers/{id}")
    public Registro update(@PathVariable Long id, @RequestBody Registro r) {
        r.setId(id);
        return repository.save(r);
    }

    @DeleteMapping("/customers/{id}")
    public void delete(@PathVariable Long id) {
        repository.deleteById(id);
    }
}