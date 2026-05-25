// ===== QUIZ LOGIC =====

let currentExamId = null;
let currentExam = null;
let currentMode = null; // 'practice' or 'test'
let userAnswers = {}; // {questionIndex: selectedOption}
let flagged = new Set();
let testStartTime = null;
let timerInterval = null;
let testDuration = 60 * 60; // 60 phút = 3600 giây
let testSubmitted = false;

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const examId = parseInt(params.get('id'));

  if (!examId || !EXAMS[examId]) {
    showError('Đề thi không tồn tại!');
    return;
  }

  currentExamId = examId;
  currentExam = EXAMS[examId];
  renderModeSelector();
});

// ===== MODE SELECTOR =====
function renderModeSelector() {
  const main = document.getElementById('quiz-main');
  document.getElementById('exam-title').textContent = currentExam.title;
  document.title = currentExam.title + ' - On thi ATTT';

  main.innerHTML = `
    <div class="mode-selector">
      <h2>${currentExam.title}</h2>
      <p>Tổng <strong>${currentExam.questions.length} câu trắc nghiệm</strong> • Mỗi câu 0.25 điểm</p>
      <p>Chọn chế độ để bắt đầu:</p>
      <div class="mode-options">
        <button class="mode-card practice" onclick="startMode('practice')">
          <div class="mode-icon">📖</div>
          <h3>Chế độ Luyện tập</h3>
          <p>Chọn đáp án → biết ngay đúng/sai → xem giải thích chi tiết cho từng câu.</p>
          <div class="btn btn-success" style="margin-top: 14px; pointer-events: none;">Bắt đầu luyện tập</div>
        </button>
        <button class="mode-card test" onclick="startMode('test')">
          <div class="mode-icon">📝</div>
          <h3>Chế độ Thi thật</h3>
          <p>Làm hết 40 câu (60 phút) → submit → xem điểm số và đáp án đúng.</p>
          <div class="btn btn-warning" style="margin-top: 14px; pointer-events: none;">Bắt đầu thi thật</div>
        </button>
      </div>
    </div>
  `;
}

function startMode(mode) {
  currentMode = mode;
  userAnswers = {};
  flagged = new Set();
  testSubmitted = false;

  if (mode === 'test') {
    testStartTime = Date.now();
    startTimer();
  }

  renderQuiz();
}

// ===== RENDER QUIZ =====
function renderQuiz() {
  const main = document.getElementById('quiz-main');
  const totalQ = currentExam.questions.length;

  // Render full quiz with question navigator
  let html = `
    <div class="progress-bar">
      <div class="progress-info">
        <span id="progress-text">Đã trả lời: 0/${totalQ}</span>
        <span id="mode-badge" class="info-badge ${currentMode === 'test' ? 'timer' : ''}">${currentMode === 'practice' ? '📖 Chế độ luyện tập' : '📝 Chế độ thi thật'}</span>
        ${currentMode === 'test' ? '<span id="timer-display" class="info-badge timer">⏱️ 60:00</span>' : ''}
      </div>
      <div class="progress-track">
        <div class="progress-fill" id="progress-fill" style="width: 0%;"></div>
      </div>
    </div>

    <div class="question-nav" id="question-nav">
      <h4>📋 Danh sách câu hỏi (click để chuyển)</h4>
      <div class="question-grid" id="question-grid"></div>
      <div style="margin-top: 10px; font-size: 0.85em; color: var(--text-light);">
        <span style="display:inline-block; width:12px; height:12px; background: var(--primary-light); border-radius:3px; margin-right:4px; vertical-align:middle;"></span> Đã trả lời
        &nbsp;&nbsp;
        <span style="display:inline-block; width:12px; height:12px; background: var(--accent); border-radius:3px; margin-right:4px; vertical-align:middle;"></span> Đánh dấu
      </div>
    </div>

    <div id="questions-container"></div>

    <div id="result-card" class="result-card"></div>

    <div class="btn-group" style="justify-content: center; margin: 30px 0; gap: 12px;">
      ${currentMode === 'test'
        ? `<button class="btn btn-warning" id="submit-btn" onclick="submitTest()">📤 Nộp bài</button>`
        : `<button class="btn btn-primary" onclick="checkAllPractice()">✓ Xem kết quả tổng</button>`}
      <button class="btn btn-outline" onclick="confirmReset()">🔄 Làm lại</button>
      <button class="btn btn-outline" onclick="goHome()">🏠 Về trang chủ</button>
    </div>

    <div class="floating-actions">
      <button class="fab" onclick="scrollToTop()" title="Lên đầu trang">⬆️</button>
    </div>
  `;

  main.innerHTML = html;

  renderQuestionGrid();
  renderQuestions();
}

function renderQuestionGrid() {
  const grid = document.getElementById('question-grid');
  grid.innerHTML = '';
  currentExam.questions.forEach((_, idx) => {
    const btn = document.createElement('button');
    btn.className = 'q-btn';
    btn.textContent = idx + 1;
    btn.id = `qbtn-${idx}`;
    btn.onclick = () => scrollToQuestion(idx);
    grid.appendChild(btn);
  });
}

function renderQuestions() {
  const container = document.getElementById('questions-container');
  container.innerHTML = '';

  currentExam.questions.forEach((question, idx) => {
    const card = document.createElement('div');
    card.className = 'question-card';
    card.id = `q-${idx}`;

    const letters = ['A', 'B', 'C', 'D'];
    let optionsHtml = '';
    question.options.forEach((opt, i) => {
      optionsHtml += `
        <li class="option-item" data-q="${idx}" data-opt="${i}" onclick="selectOption(${idx}, ${i})">
          <div class="option-letter">${letters[i]}</div>
          <div class="option-text">${escapeHtml(opt)}</div>
        </li>
      `;
    });

    card.innerHTML = `
      <div class="question-header">
        <span class="question-num">Câu ${idx + 1}</span>
        <button class="question-flag" onclick="toggleFlag(${idx})" id="flag-${idx}">🚩 Đánh dấu xem lại</button>
      </div>
      <div class="question-text">${escapeHtml(question.q)}</div>
      <ul class="options-list" id="opts-${idx}">${optionsHtml}</ul>
      <div class="explanation" id="exp-${idx}">
        <div class="explanation-label">💡 Giải thích:</div>
        <div id="exp-text-${idx}"></div>
      </div>
    `;

    container.appendChild(card);
  });
}

// ===== USER ACTIONS =====
function selectOption(qIdx, optIdx) {
  if (testSubmitted) return; // Sau khi submit test thì không cho đổi
  if (currentMode === 'practice' && userAnswers[qIdx] !== undefined) {
    // Trong practice mode, đã chọn rồi thì không cho đổi (chống thay đổi sau khi biết kết quả)
    return;
  }

  userAnswers[qIdx] = optIdx;

  // Cập nhật UI
  const opts = document.querySelectorAll(`#opts-${qIdx} .option-item`);
  opts.forEach(opt => opt.classList.remove('selected'));
  opts[optIdx].classList.add('selected');

  // Cập nhật question grid
  document.getElementById(`qbtn-${qIdx}`).classList.add('answered');

  updateProgress();

  if (currentMode === 'practice') {
    // Hiển thị kết quả ngay lập tức
    checkAnswerImmediate(qIdx);
  }
}

function checkAnswerImmediate(qIdx) {
  const question = currentExam.questions[qIdx];
  const userAns = userAnswers[qIdx];
  const correct = question.correct;

  const opts = document.querySelectorAll(`#opts-${qIdx} .option-item`);

  // Disable tất cả option sau khi đã chọn
  opts.forEach(opt => opt.classList.add('disabled'));

  // Highlight đáp án đúng
  opts[correct].classList.add('correct');
  opts[correct].classList.remove('selected');

  // Nếu user chọn sai → highlight sai
  if (userAns !== correct) {
    opts[userAns].classList.add('incorrect');
    opts[userAns].classList.remove('selected');
    document.getElementById(`qbtn-${qIdx}`).classList.add('incorrect');
  } else {
    document.getElementById(`qbtn-${qIdx}`).classList.add('correct');
  }

  // Hiện explanation
  document.getElementById(`exp-text-${qIdx}`).textContent = question.explanation;
  document.getElementById(`exp-${qIdx}`).classList.add('show');
}

function toggleFlag(qIdx) {
  const flagBtn = document.getElementById(`flag-${qIdx}`);
  const card = document.getElementById(`q-${qIdx}`);
  const navBtn = document.getElementById(`qbtn-${qIdx}`);

  if (flagged.has(qIdx)) {
    flagged.delete(qIdx);
    flagBtn.classList.remove('active');
    card.classList.remove('flagged');
    navBtn.classList.remove('flagged');
    flagBtn.textContent = '🚩 Đánh dấu xem lại';
  } else {
    flagged.add(qIdx);
    flagBtn.classList.add('active');
    card.classList.add('flagged');
    navBtn.classList.add('flagged');
    flagBtn.textContent = '🚩 Đã đánh dấu';
  }
}

function updateProgress() {
  const total = currentExam.questions.length;
  const answered = Object.keys(userAnswers).length;
  const pct = (answered / total) * 100;
  document.getElementById('progress-text').textContent = `Đã trả lời: ${answered}/${total}`;
  document.getElementById('progress-fill').style.width = pct + '%';
}

function scrollToQuestion(idx) {
  // Remove current từ tất cả
  document.querySelectorAll('.q-btn').forEach(b => b.classList.remove('current'));
  document.getElementById(`qbtn-${idx}`).classList.add('current');

  const target = document.getElementById(`q-${idx}`);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== TEST MODE =====
function startTimer() {
  const timerEl = document.getElementById('timer-display');
  let elapsed = 0;

  timerInterval = setInterval(() => {
    elapsed++;
    const remaining = testDuration - elapsed;
    if (remaining <= 0) {
      clearInterval(timerInterval);
      alert('⏰ Hết giờ! Bài thi sẽ được tự động nộp.');
      submitTest();
      return;
    }
    const m = Math.floor(remaining / 60);
    const s = remaining % 60;
    if (timerEl) {
      timerEl.textContent = `⏱️ ${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
      if (remaining < 300) timerEl.style.background = '#fee2e2';
    }
  }, 1000);
}

function submitTest() {
  if (testSubmitted) return;

  const unanswered = currentExam.questions.length - Object.keys(userAnswers).length;
  if (unanswered > 0 && !confirm(`Còn ${unanswered} câu chưa trả lời. Bạn có chắc muốn nộp bài?`)) {
    return;
  }

  testSubmitted = true;
  if (timerInterval) clearInterval(timerInterval);

  showResults();
}

function showResults() {
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  currentExam.questions.forEach((question, idx) => {
    const userAns = userAnswers[idx];
    const opts = document.querySelectorAll(`#opts-${idx} .option-item`);
    opts.forEach(opt => opt.classList.add('disabled'));

    if (userAns === undefined) {
      unansweredCount++;
      opts[question.correct].classList.add('correct');
      document.getElementById(`qbtn-${idx}`).classList.add('incorrect');
    } else {
      opts[question.correct].classList.add('correct');
      opts[question.correct].classList.remove('selected');
      if (userAns === question.correct) {
        correctCount++;
        document.getElementById(`qbtn-${idx}`).classList.add('correct');
      } else {
        incorrectCount++;
        opts[userAns].classList.add('incorrect');
        opts[userAns].classList.remove('selected');
        document.getElementById(`qbtn-${idx}`).classList.add('incorrect');
      }
    }

    // Hiện explanation cho mọi câu
    document.getElementById(`exp-text-${idx}`).textContent = question.explanation;
    document.getElementById(`exp-${idx}`).classList.add('show');
  });

  const total = currentExam.questions.length;
  const score = (correctCount * 10 / total).toFixed(2);
  const pct = ((correctCount / total) * 100).toFixed(1);

  let grade = '😢';
  let gradeText = 'Cần cố gắng hơn';
  if (pct >= 80) { grade = '🏆'; gradeText = 'Xuất sắc!'; }
  else if (pct >= 65) { grade = '⭐'; gradeText = 'Khá tốt'; }
  else if (pct >= 50) { grade = '👍'; gradeText = 'Đạt'; }

  const resultCard = document.getElementById('result-card');
  resultCard.innerHTML = `
    <div style="font-size: 3em;">${grade}</div>
    <h2 style="color: var(--primary); margin-top: 10px;">${gradeText}</h2>
    <div class="result-score">${score}/10</div>
    <p style="color: var(--text-light); font-size: 1.1em;">Bạn trả lời đúng <strong>${correctCount}/${total}</strong> câu (${pct}%)</p>
    <div class="result-detail">
      <div class="result-stat correct">
        <div class="label">✅ Đúng</div>
        <div class="value">${correctCount}</div>
      </div>
      <div class="result-stat incorrect">
        <div class="label">❌ Sai</div>
        <div class="value">${incorrectCount}</div>
      </div>
      <div class="result-stat unanswered">
        <div class="label">⏸ Chưa làm</div>
        <div class="value">${unansweredCount}</div>
      </div>
    </div>
    <p style="margin-top: 14px; color: var(--text-light); font-size: 0.95em;">Cuộn xuống để xem lại đáp án và giải thích cho từng câu.</p>
  `;
  resultCard.classList.add('show');

  // Ẩn nút submit
  const submitBtn = document.getElementById('submit-btn');
  if (submitBtn) submitBtn.style.display = 'none';

  // Lưu kết quả vào localStorage
  saveResult(currentExamId, score, correctCount, total);

  // Scroll lên result
  resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function checkAllPractice() {
  // Trong practice mode, hiển thị tổng kết
  let correctCount = 0;
  let answered = 0;
  currentExam.questions.forEach((q, idx) => {
    if (userAnswers[idx] !== undefined) {
      answered++;
      if (userAnswers[idx] === q.correct) correctCount++;
    }
  });

  const total = currentExam.questions.length;
  const score = answered > 0 ? (correctCount * 10 / total).toFixed(2) : '0.00';
  const pct = total > 0 ? ((correctCount / total) * 100).toFixed(1) : 0;

  const resultCard = document.getElementById('result-card');
  resultCard.innerHTML = `
    <div style="font-size: 2.5em;">📊</div>
    <h2 style="color: var(--primary);">Kết quả luyện tập</h2>
    <div class="result-score">${score}/10</div>
    <p>Đã làm: <strong>${answered}/${total}</strong> câu • Đúng: <strong>${correctCount}</strong> (${pct}%)</p>
    <p style="margin-top: 14px; color: var(--text-light);">Tiếp tục làm thêm các câu chưa làm hoặc làm đề khác.</p>
  `;
  resultCard.classList.add('show');
  resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });

  saveResult(currentExamId, score, correctCount, total);
}

// ===== UTIL =====
function confirmReset() {
  if (confirm('Bạn có chắc muốn làm lại từ đầu? Tất cả câu trả lời sẽ bị xoá.')) {
    if (timerInterval) clearInterval(timerInterval);
    startMode(currentMode);
  }
}

function goHome() {
  if (Object.keys(userAnswers).length > 0 && !testSubmitted) {
    if (!confirm('Bạn có chắc muốn rời khỏi? Tiến độ sẽ không được lưu.')) return;
  }
  window.location.href = 'index.html';
}

function showError(msg) {
  document.getElementById('quiz-main').innerHTML = `
    <div class="card text-center" style="padding: 50px;">
      <div style="font-size: 3em;">⚠️</div>
      <h2 style="color: var(--danger); margin: 14px 0;">${msg}</h2>
      <a href="index.html" class="btn btn-primary">Về trang chủ</a>
    </div>
  `;
}

function escapeHtml(s) {
  if (typeof s !== 'string') return s;
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function saveResult(examId, score, correct, total) {
  try {
    const key = 'onthi_results';
    const all = JSON.parse(localStorage.getItem(key) || '{}');
    if (!all[examId]) all[examId] = [];
    all[examId].push({
      score: parseFloat(score),
      correct,
      total,
      mode: currentMode,
      timestamp: new Date().toISOString()
    });
    // Giữ tối đa 10 lần gần nhất
    if (all[examId].length > 10) all[examId] = all[examId].slice(-10);
    localStorage.setItem(key, JSON.stringify(all));
  } catch (e) {
    console.error('Cannot save result:', e);
  }
}

// Mobile nav toggle
function toggleNav() {
  document.getElementById('nav-menu').classList.toggle('active');
}
