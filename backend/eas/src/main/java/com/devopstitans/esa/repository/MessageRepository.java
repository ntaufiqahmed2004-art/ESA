package com.devopstitans.esa.repository;

import com.devopstitans.esa.model.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    // Get all messages for a specific project and company-student pair
    List<Message> findByProjectIdAndCompanyIdAndStudentIdOrderByCreatedAtAsc(
        Long projectId, Long companyId, Long studentId);

    // Get all conversations for a company
    List<Message> findByCompanyIdOrderByCreatedAtDesc(Long companyId);

    // Get all conversations for a student
    List<Message> findByStudentIdOrderByCreatedAtDesc(Long studentId);

    // Get unread messages for a user
    List<Message> findByStudentIdAndIsReadFalse(Long studentId);

    // Get message count for a conversation
    long countByProjectIdAndCompanyIdAndStudentId(Long projectId, Long companyId, Long studentId);

    // Delete all messages for a conversation
    void deleteByProjectIdAndCompanyIdAndStudentId(Long projectId, Long companyId, Long studentId);

    // Delete a single message
    void deleteById(Long messageId);
}
