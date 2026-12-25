package com.example.hola;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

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
        try {
            repository.deleteById(id);
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "No se puede eliminar un cliente con pedidos asociados");
        }
    }
}