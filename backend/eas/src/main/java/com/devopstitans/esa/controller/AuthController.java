package com.devopstitans.esa.controller;

import com.devopstitans.esa.dto.UserDTO;
import com.devopstitans.esa.model.User;
import com.devopstitans.esa.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://localhost:3000"})
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/register")
    public String registerUser(@RequestBody UserDTO data) {
        User user = new User();
        user.setFullName(data.getFullName());
        user.setEmail(data.getEmail());
        user.setPassword(data.getPassword()); // In production, we would encode this!
        user.setRole(data.getRole());
        
        // Save specific details
        user.setCollegeName(data.getCollegeName());
        user.setRegistrationNumber(data.getRegNumber());
        user.setCompanyName(data.getCompanyName());
        user.setCompanyLocation(data.getCompanyLocation());

        userRepository.save(user);
        return "Registration successful for " + data.getFullName();
    }
     @PostMapping("/login")
public ResponseEntity<?> loginUser(@RequestBody UserDTO loginData) {
    try {
        System.out.println("Login request for email: " + loginData.getEmail());

        // Use .orElse(null) to unwrap the Optional safely
        User user = userRepository.findByEmail(loginData.getEmail()).orElse(null);

        if (user == null) {
            System.out.println("User not found in database.");
            return ResponseEntity.status(401).body("Invalid Email or Password");
        }

        if (user.getPassword().equals(loginData.getPassword())) {
            System.out.println("Login Successful!");
            return ResponseEntity.ok(user);
        } else {
            System.out.println("Password mismatch.");
            return ResponseEntity.status(401).body("Invalid Email or Password");
        }
    } catch (Exception e) {
        e.printStackTrace(); 
        return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
    }
}
}
