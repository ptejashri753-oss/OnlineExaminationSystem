# Online Examination System

A beginner-friendly online examination website built with Java, Spring Boot, Spring Security, MySQL, HTML, CSS and JavaScript.

## Features
- Student and administrator login
- Subject-wise and mixed examinations
- 15-minute exam timer
- Question navigation and answer selection
- Automatic scoring and pass/fail result
- Student exam history
- Admin question bank: add, edit and delete questions
- Admin view of submitted results

## Requirements
- Java 17 or later
- Maven 3.6+
- MySQL 8+

## Database setup
Create the database in MySQL:

```sql
CREATE DATABASE online_examination_db;
```

The application creates the required tables automatically.

## Run on Windows PowerShell
Open a terminal in the folder containing `pom.xml`. Set your MySQL root password for this terminal session:

```powershell
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
mvn clean spring-boot:run
```

Then open http://localhost:8080

If your MySQL username is not `root`, change `spring.datasource.username` in `src/main/resources/application.properties`.

## Demo accounts
- Student: `student` / `student123`
- Admin: `admin` / `admin123`

These are demonstration credentials for a college project. Change them before any real deployment.
