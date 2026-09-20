package com.example.hola;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TextoController {

    @GetMapping("/texto")
    public String texto() {
        return "Hola Mundo";
    }
}
