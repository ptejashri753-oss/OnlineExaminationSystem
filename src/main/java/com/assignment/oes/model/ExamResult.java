package com.assignment.oes.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "exam_results")
public class ExamResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String username;
    private String subject;
    private int totalQuestions;
    private int score;
    private double percentage;
    private String resultStatus;
    private LocalDateTime submittedAt;

    public ExamResult() {}

    public ExamResult(String username, String subject, int totalQuestions, int score) {
        this.username = username;
        this.subject = subject;
        this.totalQuestions = totalQuestions;
        this.score = score;
        this.percentage = totalQuestions == 0 ? 0 : (score * 100.0 / totalQuestions);
        this.resultStatus = percentage >= 40.0 ? "PASS" : "FAIL";
        this.submittedAt = LocalDateTime.now();
    }

    @PrePersist
    public void beforeSave() {
        if (submittedAt == null) submittedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getSubject() { return subject; }
    public int getTotalQuestions() { return totalQuestions; }
    public int getScore() { return score; }
    public double getPercentage() { return percentage; }
    public String getResultStatus() { return resultStatus; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
}
