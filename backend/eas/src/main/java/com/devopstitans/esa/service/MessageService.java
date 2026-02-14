package com.devopstitans.esa.service;

import com.devopstitans.esa.model.Message;
import com.devopstitans.esa.model.Project;
import com.devopstitans.esa.model.User;
import com.devopstitans.esa.repository.MessageRepository;
import com.devopstitans.esa.repository.ProjectRepository;
import com.devopstitans.esa.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class MessageService {

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Send a message between company and student
     */
    public Message sendMessage(Long projectId, Long senderId, Long receiverId, String messageText, boolean isCompany) {
        try {
            Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

            User student = project.getStudent();
            User company = isCompany ? userRepository.findById(senderId).orElse(null) : student;
            User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender not found"));

            if (company == null) {
                company = userRepository.findById(receiverId)
                    .orElseThrow(() -> new RuntimeException("Company not found"));
            }

            Message message = new Message();
            message.setProject(project);
            message.setCompany(company);
            message.setStudent(student);
            message.setMessageText(messageText);
            message.setSenderId(senderId);
            message.setSenderType(isCompany ? "COMPANY" : "STUDENT");
            message.setCreatedAt(LocalDateTime.now());
            message.setIsRead(false);

            return messageRepository.save(message);
        } catch (Exception e) {
            System.err.println("Error sending message: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    /**
     * Send investment notification message
     */
    public Message sendInvestmentNotification(Long projectId, Long companyId, String investmentAmount) {
        try {
            Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

            User company = userRepository.findById(companyId)
                .orElseThrow(() -> new RuntimeException("Company not found"));

            User student = project.getStudent();

            Message message = new Message();
            message.setProject(project);
            message.setCompany(company);
            message.setStudent(student);
            message.setMessageText(company.getCompanyName() + " is interested! They invested $" + investmentAmount + " in your project. Start chatting to discuss!");
            message.setSenderId(companyId);
            message.setSenderType("COMPANY");
            message.setInvestmentAmount(investmentAmount);
            message.setIsInvestmentNotification(true);
            message.setCreatedAt(LocalDateTime.now());
            message.setIsRead(false);

            return messageRepository.save(message);
        } catch (Exception e) {
            System.err.println("Error sending investment notification: " + e.getMessage());
            return null;
        }
    }

    /**
     * Get all messages in a conversation
     */
    public List<Message> getConversation(Long projectId, Long companyId, Long studentId) {
        try {
            return messageRepository.findByProjectIdAndCompanyIdAndStudentIdOrderByCreatedAtAsc(
                projectId, companyId, studentId);
        } catch (Exception e) {
            System.err.println("Error fetching conversation: " + e.getMessage());
            return new ArrayList<>();
        }
    }

    /**
     * Get all conversations for a company
     */
    public List<Message> getCompanyConversations(Long companyId) {
        try {
            List<Message> messages = messageRepository.findByCompanyIdOrderByCreatedAtDesc(companyId);
            
            // Get unique project-student pairs (latest message of each)
            Map<String, Message> unique = new LinkedHashMap<>();
            for (Message msg : messages) {
                String key = msg.getProject().getId() + "_" + msg.getStudent().getId();
                if (!unique.containsKey(key)) {
                    unique.put(key, msg);
                }
            }
            return new ArrayList<>(unique.values());
        } catch (Exception e) {
            System.err.println("Error fetching company conversations: " + e.getMessage());
            return new ArrayList<>();
        }
    }

    /**
     * Get all conversations for a student
     */
    public List<Message> getStudentConversations(Long studentId) {
        try {
            List<Message> messages = messageRepository.findByStudentIdOrderByCreatedAtDesc(studentId);
            
            // Get unique project-company pairs (latest message of each)
            Map<String, Message> unique = new LinkedHashMap<>();
            for (Message msg : messages) {
                String key = msg.getProject().getId() + "_" + msg.getCompany().getId();
                if (!unique.containsKey(key)) {
                    unique.put(key, msg);
                }
            }
            return new ArrayList<>(unique.values());
        } catch (Exception e) {
            System.err.println("Error fetching student conversations: " + e.getMessage());
            return new ArrayList<>();
        }
    }

    /**
     * Mark messages as read
     */
    public void markAsRead(Long projectId, Long companyId, Long studentId) {
        try {
            List<Message> messages = messageRepository
                .findByProjectIdAndCompanyIdAndStudentIdOrderByCreatedAtAsc(projectId, companyId, studentId);
            
            for (Message msg : messages) {
                if (!msg.getIsRead()) {
                    msg.setIsRead(true);
                    messageRepository.save(msg);
                }
            }
        } catch (Exception e) {
            System.err.println("Error marking messages as read: " + e.getMessage());
        }
    }

    /**
     * Get unread message count for a user
     */
    public long getUnreadCount(Long userId) {
        try {
            return messageRepository.findByStudentIdAndIsReadFalse(userId).size();
        } catch (Exception e) {
            System.err.println("Error getting unread count: " + e.getMessage());
            return 0;
        }
    }

    /**
     * Delete a single message
     */
    public boolean deleteMessage(Long messageId) {
        try {
            messageRepository.deleteById(messageId);
            return true;
        } catch (Exception e) {
            System.err.println("Error deleting message: " + e.getMessage());
            return false;
        }
    }

    /**
     * Delete entire conversation
     */
    public boolean deleteConversation(Long projectId, Long companyId, Long studentId) {
        try {
            messageRepository.deleteByProjectIdAndCompanyIdAndStudentId(projectId, companyId, studentId);
            return true;
        } catch (Exception e) {
            System.err.println("Error deleting conversation: " + e.getMessage());
            return false;
        }
    }
