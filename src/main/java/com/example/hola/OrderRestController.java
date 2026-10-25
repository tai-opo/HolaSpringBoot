package com.example.hola;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class OrderRestController {
    @Autowired
    private OrderRepository repository;

    @GetMapping("/orders")
    public List<Order> orders() {
        return repository.findAll();
    }

    @PostMapping("/orders")
    public Order create(@RequestBody Order o) {
        o.setId(null);
        return repository.save(o);
    }

    @PutMapping("/orders/{id}")
    public Order update(@PathVariable Long id, @RequestBody Order o) {
        o.setId(id);
        return repository.save(o);
    }

    @DeleteMapping("/orders/{id}")
    public void delete(@PathVariable Long id) {
        repository.deleteById(id);
    }
}