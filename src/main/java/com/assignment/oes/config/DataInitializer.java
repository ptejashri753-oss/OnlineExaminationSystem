package com.assignment.oes.config;

import com.assignment.oes.model.Question;
import com.assignment.oes.repository.QuestionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.util.List;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner seedQuestions(QuestionRepository repository) {
        return args -> {
            if (repository.count() > 0) return;
            repository.saveAll(List.of(
                new Question("Which keyword is used to inherit a class in Java?", "implements", "extends", "inherits", "instanceof", "B", "Java"),
                new Question("Which method is the entry point of a Java application?", "start()", "run()", "main()", "init()", "C", "Java"),
                new Question("Which collection does not allow duplicate elements?", "List", "ArrayList", "Set", "Queue", "C", "Java"),
                new Question("Which of these is not a primitive data type in Java?", "int", "boolean", "String", "char", "C", "Java"),
                new Question("Which keyword creates an object in Java?", "class", "new", "this", "void", "B", "Java"),
                new Question("What does SQL stand for?", "Structured Query Language", "Simple Query List", "System Query Logic", "Sequential Question Language", "A", "Database"),
                new Question("Which SQL command retrieves data?", "GET", "OPEN", "SELECT", "FETCHALL", "C", "Database"),
                new Question("Which key uniquely identifies a table row?", "Foreign key", "Primary key", "Candidate value", "Index key", "B", "Database"),
                new Question("Which SQL clause filters rows?", "ORDER BY", "GROUP BY", "WHERE", "JOIN", "C", "Database"),
                new Question("Which command removes a table?", "DELETE", "REMOVE", "DROP", "CLEAR", "C", "Database"),
                new Question("Which HTML element creates a hyperlink?", "<link>", "<a>", "<href>", "<url>", "B", "Web Development"),
                new Question("Which CSS property changes text colour?", "font-style", "text-color", "color", "background", "C", "Web Development"),
                new Question("Which language adds interactivity to web pages?", "SQL", "JavaScript", "XML", "CSS", "B", "Web Development"),
                new Question("Which HTML element is used for the largest heading?", "<h6>", "<head>", "<h1>", "<header>", "C", "Web Development"),
                new Question("Which symbol starts an ID selector in CSS?", ".", "#", "*", "@", "B", "Web Development")
            ));
        };
    }
}
