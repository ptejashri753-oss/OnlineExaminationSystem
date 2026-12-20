package com.assignment.oes.controller;

import com.assignment.oes.model.ExamResult;
import com.assignment.oes.model.Question;
import com.assignment.oes.repository.ExamResultRepository;
import com.assignment.oes.repository.QuestionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ExamController {
    private final QuestionRepository questions;
    private final ExamResultRepository results;

    public ExamController(QuestionRepository questions, ExamResultRepository results) {
        this.questions = questions;
        this.results = results;
    }

    @GetMapping("/questions")
    public List<Map<String, Object>> getQuestions(@RequestParam(required = false) String subject) {
        List<Question> list = (subject == null || subject.isBlank() || subject.equals("All"))
            ? questions.findAll() : questions.findBySubject(subject);
        return list.stream().map(this::publicQuestion).toList();
    }

    private Map<String, Object> publicQuestion(Question q) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", q.getId());
        m.put("questionText", q.getQuestionText());
        m.put("optionA", q.getOptionA());
        m.put("optionB", q.getOptionB());
        m.put("optionC", q.getOptionC());
        m.put("optionD", q.getOptionD());
        m.put("subject", q.getSubject());
        return m;
    }

    @PostMapping("/submit")
    public ExamResult submit(@RequestBody Map<String, Object> body, Authentication auth) {
        String subject = String.valueOf(body.getOrDefault("subject", "General"));
        Object raw = body.get("answers");
        if (!(raw instanceof Map<?, ?> answers)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Answers are required");
        }
        List<Question> examQuestions = subject.equals("All")
            ? questions.findAll() : questions.findBySubject(subject);
        int total = examQuestions.size();
        if (total == 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No questions available");
        int correct = 0;
        for (Question q : examQuestions) {
            Object selected = answers.get(String.valueOf(q.getId()));
            if (selected != null && q.getCorrectAnswer().equalsIgnoreCase(String.valueOf(selected))) correct++;
        }
        return results.save(new ExamResult(auth.getName(), subject, total, correct));
    }

    @GetMapping("/results")
    public List<ExamResult> myResults(Authentication auth) {
        return results.findByUsernameOrderBySubmittedAtDesc(auth.getName());
    }

    @GetMapping("/admin/results")
    public List<ExamResult> allResults() {
        return results.findAllByOrderBySubmittedAtDesc();
    }

    @PostMapping("/admin/questions")
    public Question addQuestion(@RequestBody Question q) {
        validateQuestion(q);
        q.setCorrectAnswer(q.getCorrectAnswer().trim().toUpperCase());
        return questions.save(q);
    }

    @PutMapping("/admin/questions/{id}")
    public Question updateQuestion(@PathVariable Long id, @RequestBody Question q) {
        validateQuestion(q);
        Question old = questions.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));
        old.setQuestionText(q.getQuestionText());
        old.setOptionA(q.getOptionA());
        old.setOptionB(q.getOptionB());
        old.setOptionC(q.getOptionC());
        old.setOptionD(q.getOptionD());
        old.setCorrectAnswer(q.getCorrectAnswer().trim().toUpperCase());
        old.setSubject(q.getSubject());
        return questions.save(old);
    }

    @DeleteMapping("/admin/questions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteQuestion(@PathVariable Long id) {
        Question question = questions.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));
        questions.delete(question);
    }

    private void validateQuestion(Question q) {
        if (q == null || blank(q.getQuestionText()) || blank(q.getOptionA()) ||
            blank(q.getOptionB()) || blank(q.getOptionC()) || blank(q.getOptionD()) ||
            blank(q.getCorrectAnswer()) || blank(q.getSubject())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "All question fields are required");
        }
        String answer = q.getCorrectAnswer().trim().toUpperCase();
        if (!List.of("A", "B", "C", "D").contains(answer)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Correct answer must be A, B, C or D");
        }
    }

    private boolean blank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
