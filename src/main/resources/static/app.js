let credentials = { username: "student", password: "student123" };
let questions = [], answers = {}, current = 0, subject = "Java", seconds = 900, timerHandle = null;
const $ = id => document.getElementById(id);

async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  headers.Authorization = "Basic " + btoa(credentials.username + ":" + credentials.password);
  const response = await fetch(path, { ...options, headers });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status})`);
  }
  if (response.status === 204) return null;
  return response.json();
}

function show(id) {
  ["loginView", "dashboard", "examView", "resultView"].forEach(view => $(view).classList.add("hidden"));
  $(id).classList.remove("hidden");
}

window.login = async function login() {
  credentials = { username: $("username").value.trim(), password: $("password").value };
  if (!credentials.username || !credentials.password) {
    $("loginMessage").textContent = "Enter your username and password.";
    return;
  }
  $("loginMessage").textContent = "Signing in...";
  try {
    await api("/api/questions");
    $("loginMessage").textContent = "";
    $("welcome").textContent = "Welcome, " + credentials.username;
    $("userBar").classList.remove("hidden");
    show("dashboard");
    const isAdmin = credentials.username === "admin";
    $("studentPanel").classList.toggle("hidden", isAdmin);
    $("historyPanel").classList.toggle("hidden", isAdmin);
    $("adminPanel").classList.toggle("hidden", !isAdmin);
    if (isAdmin) await loadAdmin(); else await loadHistory();
  } catch (error) {
    $("loginMessage").textContent = "Login failed. Check your username and password.";
  }
};

window.logout = function logout() {
  clearInterval(timerHandle);
  credentials = { username: "", password: "" };
  $("userBar").classList.add("hidden");
  $("password").value = "";
  $("loginMessage").textContent = "";
  show("loginView");
};

window.startExam = async function startExam(selectedSubject) {
  subject = selectedSubject;
  try {
    questions = await api("/api/questions" + (subject === "All" ? "" : "?subject=" + encodeURIComponent(subject)));
    if (!questions.length) { alert("No questions are available for this subject."); return; }
    answers = {}; current = 0; seconds = 900;
    $("examSubject").textContent = subject === "All" ? "MIXED SUBJECTS" : subject.toUpperCase();
    show("examView"); renderQuestion(); startTimer();
  } catch (error) { alert("Could not load questions: " + error.message); }
};

function renderQuestion() {
  const q = questions[current];
  $("questionCount").textContent = `QUESTION ${current + 1} OF ${questions.length}`;
  $("questionText").textContent = q.questionText;
  $("options").innerHTML = ["A", "B", "C", "D"].map(key => `
    <label class="answer-option ${answers[q.id] === key ? "selected" : ""}">
      <input type="radio" name="answer" value="${key}" ${answers[q.id] === key ? "checked" : ""} onchange="chooseAnswer('${key}')">
      <span><b>${key}.</b> ${escapeHtml(q["option" + key])}</span>
    </label>`).join("");
  $("questionNumbers").innerHTML = `<div class="number-grid">${questions.map((item, index) =>
    `<button class="${index === current ? "active" : ""} ${answers[item.id] ? "answered" : ""}" onclick="goQuestion(${index})">${index + 1}</button>`).join("")}</div>`;
  $("answeredCount").textContent = Object.keys(answers).length + " answered";
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
window.chooseAnswer = key => { answers[questions[current].id] = key; renderQuestion(); };
window.goQuestion = index => { current = index; renderQuestion(); };
window.nextQuestion = () => { if (current < questions.length - 1) { current++; renderQuestion(); } };
window.previousQuestion = () => { if (current > 0) { current--; renderQuestion(); } };

function startTimer() {
  clearInterval(timerHandle); updateTimer();
  timerHandle = setInterval(() => {
    seconds--; updateTimer();
    if (seconds <= 0) submitExam(true);
  }, 1000);
}
function updateTimer() {
  $("timer").textContent = String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
}
window.submitExam = async function submitExam(autoSubmit) {
  if (!autoSubmit && !confirm("Are you sure you want to submit your examination?")) return;
  clearInterval(timerHandle);
  try {
    const result = await api("/api/submit", { method: "POST", body: JSON.stringify({ subject, answers }) });
    $("score").textContent = `${result.score} / ${result.totalQuestions}`;
    $("resultText").textContent = `${Number(result.percentage).toFixed(1)}% · ${result.resultStatus}${autoSubmit ? " · Time is over; submitted automatically." : " · Your answers have been submitted."}`;
    show("resultView");
  } catch (error) {
    alert("Submission failed: " + error.message);
    startTimer();
  }
};
window.backDashboard = async function backDashboard() { show("dashboard"); await loadHistory(); };

window.loadHistory = async function loadHistory() {
  try {
    const rows = await api("/api/results");
    $("attemptCount").textContent = rows.length;
    $("history").innerHTML = rows.length ? resultsTable(rows, false) : '<p class="muted">You have not attempted an exam yet.</p>';
  } catch (error) { $("history").textContent = "Unable to load history: " + error.message; }
};
function resultsTable(rows, includeUser) {
  return `<div class="table-wrap"><table class="table"><thead><tr>${includeUser ? "<th>Student</th>" : ""}<th>Subject</th><th>Score</th><th>Percentage</th><th>Result</th><th>Date</th></tr></thead><tbody>${rows.map(row =>
    `<tr>${includeUser ? `<td>${escapeHtml(row.username)}</td>` : ""}<td>${escapeHtml(row.subject)}</td><td>${row.score}/${row.totalQuestions}</td><td>${Number(row.percentage).toFixed(1)}%</td><td class="${row.resultStatus === "PASS" ? "pass" : "fail"}">${row.resultStatus}</td><td>${row.submittedAt ? new Date(row.submittedAt).toLocaleString() : ""}</td></tr>`).join("")}</tbody></table></div>`;
}

window.addQuestion = async function addQuestion() {
  const question = {
    questionText: $("qText").value.trim(), optionA: $("optA").value.trim(), optionB: $("optB").value.trim(),
    optionC: $("optC").value.trim(), optionD: $("optD").value.trim(),
    correctAnswer: $("correct").value, subject: $("subject").value
  };
  if (Object.values(question).some(value => !String(value).trim())) {
    $("adminMessage").textContent = "Please complete every field."; return;
  }
  try {
    await api("/api/admin/questions", { method: "POST", body: JSON.stringify(question) });
    $("adminMessage").textContent = "Question added successfully.";
    ["qText", "optA", "optB", "optC", "optD"].forEach(id => $(id).value = "");
    await loadAdmin();
  } catch (error) { $("adminMessage").textContent = "Could not add question: " + error.message; }
};

window.loadAdmin = async function loadAdmin() {
  try {
    const [questionRows, resultRows] = await Promise.all([api("/api/questions"), api("/api/admin/results")]);
    $("questionBank").innerHTML = questionRows.length ? questionRows.map(q => `
      <div class="question-bank-row"><div><b>${escapeHtml(q.subject)}</b><p>${escapeHtml(q.questionText)}</p></div>
      <div class="row-actions"><button class="outline" onclick="editQuestion(${q.id})">Edit</button><button class="danger small" onclick="deleteQuestion(${q.id})">Delete</button></div></div>`).join("") : '<p class="muted">No questions in the question bank.</p>';
    $("allResults").innerHTML = resultRows.length ? resultsTable(resultRows, true) : '<p class="muted">No exam results yet.</p>';
  } catch (error) {
    $("adminMessage").textContent = "Could not load admin data: " + error.message;
  }
};

window.deleteQuestion = async function deleteQuestion(id) {
  if (!confirm("Are you sure you want to delete this question?")) return;
  try {
    await api("/api/admin/questions/" + id, { method: "DELETE" });
    await loadAdmin();
    $("adminMessage").textContent = "Question deleted successfully.";
  } catch (error) {
    alert("Could not delete question: " + error.message);
  }
};

window.editQuestion = async function editQuestion(id) {
  try {
    const list = await api("/api/questions");
    const q = list.find(item => item.id === id);
    if (!q) { alert("Question not found."); return; }
    const questionText = prompt("Question text:", q.questionText); if (questionText === null) return;
    const optionA = prompt("Option A:", q.optionA); if (optionA === null) return;
    const optionB = prompt("Option B:", q.optionB); if (optionB === null) return;
    const optionC = prompt("Option C:", q.optionC); if (optionC === null) return;
    const optionD = prompt("Option D:", q.optionD); if (optionD === null) return;
    const correctAnswer = prompt("Correct answer (A/B/C/D):", q.correctAnswer); if (correctAnswer === null) return;
    const updatedSubject = prompt("Subject:", q.subject); if (updatedSubject === null) return;
    await api("/api/admin/questions/" + id, { method: "PUT", body: JSON.stringify({
      questionText, optionA, optionB, optionC, optionD, correctAnswer: correctAnswer.trim().toUpperCase(), subject: updatedSubject
    })});
    await loadAdmin();
    $("adminMessage").textContent = "Question updated successfully.";
  } catch (error) { alert("Could not update question: " + error.message); }
};
