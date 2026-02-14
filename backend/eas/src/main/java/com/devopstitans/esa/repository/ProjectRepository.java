package com.devopstitans.esa.repository;

import com.devopstitans.esa.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    // Find all projects uploaded by a specific student
    List<Project> findByStudentId(Long studentId);
    
    // Find projects by category (useful for companies to filter)
    List<Project> findByProjectCategory(String category);
}