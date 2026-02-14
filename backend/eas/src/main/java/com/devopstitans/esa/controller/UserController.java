package com.devopstitans.esa.controller;

import com.devopstitans.esa.model.User;
import com.devopstitans.esa.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://localhost:3000"})
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/{id}")
    public ResponseEntity<?> getUser(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody User updated) {
        return userRepository.findById(id).map(user -> {
            // selectively update fields allowed for company profile
            user.setCompanyName(updated.getCompanyName());
            user.setCompanyLocation(updated.getCompanyLocation());
            user.setCoreDomain(updated.getCoreDomain());
            user.setHiringDescription(updated.getHiringDescription());
            user.setCompanyGoals(updated.getCompanyGoals());
            user.setFullName(updated.getFullName());
            user.setEmail(updated.getEmail());
            userRepository.save(user);
            return ResponseEntity.ok(user);
        }).orElse(ResponseEntity.notFound().build());
    }
}
