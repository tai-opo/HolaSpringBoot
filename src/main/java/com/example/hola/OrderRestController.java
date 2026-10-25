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
}