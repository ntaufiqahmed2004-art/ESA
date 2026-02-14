package com.devopstitans.esa.repository;

import com.devopstitans.esa.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    // This magic method allows us to find a user by email during login
    Optional<User> findByEmail(String email);
    
    // This helps us check if an email is already taken during registration
    Boolean existsByEmail(String email);
}