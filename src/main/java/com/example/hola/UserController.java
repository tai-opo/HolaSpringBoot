package com.example.hola;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller 
public class UserController {
    
    @GetMapping("/usuarios")
    @ResponseBody // Le dice a Spring que devuelva el texto plano/HTML directamente al navegador
    public String Usuarios(){
        StringBuilder html = new StringBuilder();
        html.append("<!DOCTYPE html>");
        html.append("<html>");
        html.append("<head><title>Generado por Java</title></head>");
        html.append("<body>");
        html.append("<h1 style='color: blue;'>¡Hola mundo renderizado desde un método!</h1>");
        html.append("<p>Esta página no usa archivos HTML físicos.</p>");
        html.append("</body>");
        html.append("</html>");
        
        return html.toString();
    }
}
