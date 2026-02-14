package com.devopstitans.esa.service;

import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class KeywordExtractionService {

    // Comprehensive tech stack keywords
    private static final Set<String> TECH_KEYWORDS = new HashSet<>(Arrays.asList(
        // Languages
        "java", "python", "javascript", "typescript", "golang", "rust", "cpp", "csharp", "c#",
        "kotlin", "swift", "ruby", "php", "scala", "r", "matlab", "julia",
        // Frontend
        "react", "vue", "angular", "svelte", "nextjs", "next.js", "nuxt", "ember",
        "html5", "css3", "webpack", "vite", "babel", "tailwind", "bootstrap",
        // Backend
        "springboot", "spring boot", "django", "flask", "fastapi", "express", "nestjs", "nest.js",
        "laravel", "asp.net", "aspnet", "gin", "echo", "actix", "rocket",
        // Databases
        "mysql", "postgresql", "postgres", "mongodb", "mongo", "redis", "elasticsearch",
        "dynamodb", "cassandra", "firebase", "firestore", "sqlite", "oracle",
        // Cloud & DevOps
        "aws", "azure", "gcp", "kubernetes", "k8s", "docker", "jenkins", "gitlab", "github",
        "circleci", "travis", "terraform", "ansible", "prometheus", "grafana",
        // AI/ML
        "tensorflow", "pytorch", "keras", "scikit-learn", "scikit", "pandas", "numpy",
        "nlp", "machine learning", "ml", "deep learning", "bert", "gpt", "openai",
        "huggingface", "transformers", "llm", "cv", "computer vision",
        // Mobile
        "android", "ios", "flutter", "react native", "xamarin", "ionic",
        // Web3
        "blockchain", "bitcoin", "ethereum", "solidity", "web3", "crypto", "nft",
        "defi", "smart contracts", "metamask", "hardhat", "truffle", "ethers",
        // Other
        "graphql", "rest", "api", "microservices", "serverless", "lambda", "api gateway",
        "message queue", "kafka", "rabbitmq", "redis", "git", "version control",
        "ci/cd", "devops", "agile", "scrum", "testing", "jest", "pytest", "junit",
        "design pattern", "solid", "oops", "oop", "functional programming",
        "data science", "analytics", "big data", "spark", "hadoop",
        "iot", "embedded", "arduino", "raspberry pi", "linux", "unix", "windows",
        "macos", "git", "github", "gitlab", "bitbucket"
    ));

    /**
     * Extract top keywords from project description and category
     * Safe method that never crashes - always returns a result
     */
    public String extractKeywords(String description, String projectCategory) {
        try {
            List<String> keywords = new ArrayList<>();

            // Combine inputs
            String combined = (description != null ? description.toLowerCase() : "") + " " +
                             (projectCategory != null ? projectCategory.toLowerCase() : "");

            if (combined.isBlank()) {
                return "Project"; // Default fallback
            }

            // Extract matching keywords
            for (String keyword : TECH_KEYWORDS) {
                if (combined.contains(keyword)) {
                    keywords.add(keyword);
                }
            }

            // If no keywords found, use category or extract common words
            if (keywords.isEmpty()) {
                keywords = extractCommonWords(combined);
            }

            // Remove duplicates and limit to 5
            List<String> topKeywords = keywords.stream()
                .distinct()
                .limit(5)
                .map(k -> capitalizeWord(k))
                .collect(Collectors.toList());

            return String.join(", ", topKeywords.isEmpty() ? Arrays.asList("Project") : topKeywords);
        } catch (Exception e) {
            // Fail gracefully - return default if any error
            System.err.println("Keyword extraction error: " + e.getMessage());
            return "Project";
        }
    }

    /**
     * Extract common meaningful words from text (fallback mechanism)
     */
    private List<String> extractCommonWords(String text) {
        try {
            // Split and filter
            return Arrays.stream(text.split("[\\s,.:;()\\-]+"))
                .filter(word -> word.length() > 2)
                .filter(word -> !isCommonStopword(word))
                .collect(Collectors.toList());
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    /**
     * Check if word is a common stop word
     */
    private boolean isCommonStopword(String word) {
        Set<String> stopwords = new HashSet<>(Arrays.asList(
            "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
            "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
            "being", "have", "has", "had", "do", "does", "did", "will", "would",
            "could", "should", "may", "might", "must", "can", "that", "this",
            "these", "those", "i", "you", "he", "she", "it", "we", "they", "what",
            "which", "who", "when", "where", "why", "how"
        ));
        return stopwords.contains(word);
    }

    /**
     * Capitalize first letter of word
     */
    private String capitalizeWord(String word) {
        if (word == null || word.isBlank()) return word;
        return word.substring(0, 1).toUpperCase() + word.substring(1);
    }

    /**
     * Parse comma-separated keywords from string
     */
    public List<String> parseKeywords(String techStack) {
        if (techStack == null || techStack.isBlank()) {
            return new ArrayList<>();
        }
        return Arrays.stream(techStack.split(","))
            .map(String::trim)
            .filter(s -> !s.isBlank())
            .collect(Collectors.toList());
    }
}
