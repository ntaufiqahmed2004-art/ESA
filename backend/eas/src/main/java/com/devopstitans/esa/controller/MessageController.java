package com.devopstitans.esa.controller;

import com.devopstitans.esa.model.Message;
import com.devopstitans.esa.service.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://localhost:3000"})
public class MessageController {

    @Autowired
    private MessageService messageService;

    /**
     * Send a message
     */
    @PostMapping("/send")
    public ResponseEntity<?> sendMessage(
            @RequestParam Long projectId,
            @RequestParam Long senderId,
            @RequestParam Long receiverId,
            @RequestParam String messageText,
            @RequestParam(defaultValue = "false") boolean isCompany) {
        try {
            Message message = messageService.sendMessage(projectId, senderId, receiverId, messageText, isCompany);
            if (message != null) {
                return ResponseEntity.ok(message);
            } else {
                return ResponseEntity.status(500).body("Failed to send message");
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    /**
     * Send investment notification
     */
    @PostMapping("/investment-notification")
    public ResponseEntity<?> sendInvestmentNotification(
            @RequestParam Long projectId,
            @RequestParam Long companyId,
            @RequestParam String investmentAmount) {
        try {
            Message message = messageService.sendInvestmentNotification(projectId, companyId, investmentAmount);
            if (message != null) {
                return ResponseEntity.ok(message);
            } else {
                return ResponseEntity.status(500).body("Failed to send notification");
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    /**
     * Get conversation between company and student for a specific project
     */
    @GetMapping("/conversation")
    public ResponseEntity<?> getConversation(
            @RequestParam Long projectId,
            @RequestParam Long companyId,
            @RequestParam Long studentId) {
        try {
            // Mark messages as read when viewing conversation
            messageService.markAsRead(projectId, companyId, studentId);
            
            List<Message> messages = messageService.getConversation(projectId, companyId, studentId);
            return ResponseEntity.ok(messages);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    /**
     * Get all conversations for a company
     */
    @GetMapping("/company-conversations")
    public ResponseEntity<?> getCompanyConversations(@RequestParam Long companyId) {
        try {
            List<Message> conversations = messageService.getCompanyConversations(companyId);
            return ResponseEntity.ok(conversations);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    /**
     * Get all conversations for a student
     */
    @GetMapping("/student-conversations")
    public ResponseEntity<?> getStudentConversations(@RequestParam Long studentId) {
        try {
            List<Message> conversations = messageService.getStudentConversations(studentId);
            return ResponseEntity.ok(conversations);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    /**
     * Get unread message count
     */
    @GetMapping("/unread-count")
    public ResponseEntity<?> getUnreadCount(@RequestParam Long userId) {
        try {
            long count = messageService.getUnreadCount(userId);
            Map<String, Long> response = new HashMap<>();
            response.put("unreadCount", count);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    /**
     * Delete a single message
     */
    @DeleteMapping("/{messageId}")
    public ResponseEntity<?> deleteMessage(@PathVariable Long messageId) {
        try {
            boolean success = messageService.deleteMessage(messageId);
            if (success) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Message deleted successfully");
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.status(500).body("Failed to delete message");
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    /**
     * Delete entire conversation
     */
    @DeleteMapping("/conversation")
    public ResponseEntity<?> deleteConversation(
            @RequestParam Long projectId,
            @RequestParam Long companyId,
            @RequestParam Long studentId) {
        try {
            boolean success = messageService.deleteConversation(projectId, companyId, studentId);
            if (success) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Conversation deleted successfully");
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.status(500).body("Failed to delete conversation");
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }
}
