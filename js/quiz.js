

import Question from './question.js';

export default class Quiz {
  constructor(numOfQuestions, category, difficulty, playerName) {
    this.numOfQuestions = numOfQuestions;
    this.category = category;
    this.difficulty = difficulty;
    this.playerName = playerName;
    this.questions = [];
    this.currentQuestionIndex = 0;
    this.score = 0;
    this.questionsContainer = document.getElementById('questionsContainer');

   
    this.soundEnabled = true;
    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

    this.timer = null;
    this.timeLeft = 15;

    this.handleKeyPress = this.handleKeyPress.bind(this);
  }
  
  playCorrectSound() {
    if (!this.soundEnabled) return;

    const now = this.audioContext.currentTime;
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.1);
    osc.frequency.setValueAtTime(783.99, now + 0.2);
    osc.frequency.setValueAtTime(1046.50, now + 0.3);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    osc.start(now);
    osc.stop(now + 0.5);
  }

  playWrongSound() {
    if (!this.soundEnabled) return;

    const now = this.audioContext.currentTime;
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.frequency.setValueAtTime(400, now);
    osc.frequency.setValueAtTime(300, now + 0.1);
    osc.frequency.setValueAtTime(200, now + 0.2);

    osc.type = 'sawtooth';

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    osc.start(now);
    osc.stop(now + 0.4);
  }

  playTimeUpSound() {
    if (!this.soundEnabled) return;

    const now = this.audioContext.currentTime;

    for (let i = 0; i < 3; i++) {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      osc.connect(gain);
      gain.connect(this.audioContext.destination);

      osc.frequency.setValueAtTime(800, now + (i * 0.3));
      osc.type = 'square';

      gain.gain.setValueAtTime(0.2, now + (i * 0.3));
      gain.gain.exponentialRampToValueAtTime(0.01, now + (i * 0.3) + 0.2);

      osc.start(now + (i * 0.3));
      osc.stop(now + (i * 0.3) + 0.2);
    }
  }

  playClickSound() {
    if (!this.soundEnabled) return;

    const now = this.audioContext.currentTime;
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.frequency.setValueAtTime(1000, now);
    osc.type = 'sine';

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    return this.soundEnabled;
  }

  async fetchQuestions() {
    const categoryParam = this.category ? `&category=${this.category}` : '';
    const difficultyParam = this.difficulty ? `&difficulty=${this.difficulty}` : '';
    const apiUrl = `https://opentdb.com/api.php?amount=${this.numOfQuestions}${categoryParam}${difficultyParam}`;

    try {
      const response = await fetch(apiUrl);
      const data = await response.json();

      if (data.response_code !== 0) {
        throw new Error('Failed to load questions. Please try different settings.');
      }

      this.questions = data.results.map(q => new Question(
        q.question,
        q.correct_answer,
        q.incorrect_answers,
        q.category,
        q.difficulty,
        q.type
      ));

    } catch (error) {
      throw new Error('Network error. Please check your connection and try again.');
    }
  }

  displayQuestion() {
    if (this.currentQuestionIndex >= this.questions.length) {
      this.showResults();
      return;
    }

    const question = this.questions[this.currentQuestionIndex];
    const progress = ((this.currentQuestionIndex + 1) / this.questions.length) * 100;

    const answers = question.getAllAnswers();

    let answersHTML = '';
    answers.forEach((answer, index) => {
      answersHTML += `
        <button class="answer-btn" data-answer="${this.escapeHtml(answer)}">
          <span class="answer-key">${index + 1}</span>
          <span class="answer-text">${answer}</span>
        </button>
      `;
    });

    this.questionsContainer.innerHTML = `
      <div class="game-card question-card">
        <div class="xp-bar-container">
          <div class="xp-bar-header">
            <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
            <span class="xp-value">Question ${this.currentQuestionIndex + 1}/${this.questions.length}</span>
          </div>
          <div class="xp-bar">
            <div class="xp-bar-fill" style="width: ${progress}%"></div>
          </div>
        </div>

        <div class="stats-row">
          <div class="stat-badge category">
            <i class="fa-solid fa-bookmark"></i>
            <span>${question.category}</span>
          </div>
          <div class="stat-badge difficulty ${question.difficulty}">
            <i class="fa-solid fa-${this.getDifficultyIcon(question.difficulty)}"></i>
            <span>${question.difficulty}</span>
          </div>
          <div class="stat-badge timer" id="timerBadge">
            <i class="fa-solid fa-stopwatch"></i>
            <span class="timer-value" id="timerValue">15</span>s
          </div>
          <div class="stat-badge counter">
            <i class="fa-solid fa-gamepad"></i>
            <span>${this.currentQuestionIndex + 1}/${this.questions.length}</span>
          </div>
        </div>

        <h2 class="question-text">${question.question}</h2>

        <div class="answers-grid">
          ${answersHTML}
        </div>

        <p class="keyboard-hint">
          <i class="fa-regular fa-keyboard"></i> Press 1-${answers.length} to select
        </p>

        <div class="score-panel">
          <div class="score-item">
            <div class="score-item-label">Score</div>
            <div class="score-item-value">${this.score}</div>
          </div>
        </div>
      </div>
    `;

    const answerButtons = document.querySelectorAll('.answer-btn');
    answerButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.playClickSound();
        const selectedAnswer = e.currentTarget.dataset.answer;
        this.checkAnswer(selectedAnswer, e.currentTarget);
      });
    });

    document.addEventListener('keydown', this.handleKeyPress);

    this.startTimer();
  }

  handleKeyPress(e) {
    const key = parseInt(e.key);
    const answerButtons = document.querySelectorAll('.answer-btn');

    if (key >= 1 && key <= answerButtons.length) {
      const selectedButton = answerButtons[key - 1];
      if (!selectedButton.disabled) {
        this.playClickSound();
        const selectedAnswer = selectedButton.dataset.answer;
        this.checkAnswer(selectedAnswer, selectedButton);
      }
    }
  }

  startTimer() {
    this.timeLeft = 15;
    const timerValue = document.getElementById('timerValue');
    const timerBadge = document.getElementById('timerBadge');

    this.timer = setInterval(() => {
      this.timeLeft--;
      timerValue.textContent = this.timeLeft;

      if (this.timeLeft <= 5) {
        timerBadge.classList.add('warning');
      }

      if (this.timeLeft <= 0) {
        this.stopTimer();
        this.handleTimeUp();
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  handleTimeUp() {
    this.playTimeUpSound();

    const questionCard = document.querySelector('.question-card');
    const timeUpMsg = document.createElement('div');
    timeUpMsg.className = 'time-up-message';
    timeUpMsg.innerHTML = '<i class="fa-solid fa-clock"></i> TIME\'S UP!';
    questionCard.insertBefore(timeUpMsg, questionCard.querySelector('.answers-grid'));

    const answerButtons = document.querySelectorAll('.answer-btn');
    const question = this.questions[this.currentQuestionIndex];

    answerButtons.forEach(btn => {
      btn.disabled = true;
      const answer = btn.dataset.answer;

      if (this.decodeHtml(answer) === question.correctAnswer) {
        btn.classList.add('correct-reveal');
      } else {
        btn.classList.add('disabled');
      }
    });

    document.removeEventListener('keydown', this.handleKeyPress);

    setTimeout(() => {
      this.currentQuestionIndex++;
      this.displayQuestion();
    }, 2000);
  }

  
  checkAnswer(selectedAnswer, buttonElement) {
    this.stopTimer();

    document.removeEventListener('keydown', this.handleKeyPress);

    const question = this.questions[this.currentQuestionIndex];
    const isCorrect = this.decodeHtml(selectedAnswer) === question.correctAnswer;

    const allButtons = document.querySelectorAll('.answer-btn');
    allButtons.forEach(btn => btn.disabled = true);

    if (isCorrect) {
      this.score++;
      buttonElement.classList.add('correct');
      this.playCorrectSound();

      const scoreValue = document.querySelector('.score-item-value');
      if (scoreValue) scoreValue.textContent = this.score;

    } else {
      buttonElement.classList.add('wrong');
      this.playWrongSound();

      allButtons.forEach(btn => {
        const answer = btn.dataset.answer;
        if (this.decodeHtml(answer) === question.correctAnswer) {
          btn.classList.add('correct-reveal');
        } else if (btn !== buttonElement) {
          btn.classList.add('disabled');
        }
      });
    }

    setTimeout(() => {
      this.currentQuestionIndex++;
      this.displayQuestion();
    }, 2000);
  }


  showResults() {
    this.stopTimer();

    document.removeEventListener('keydown', this.handleKeyPress);

    const percentage = Math.round((this.score / this.questions.length) * 100);

    this.saveToLeaderboard(percentage);

    const leaderboard = this.getLeaderboard();
    const isNewRecord = leaderboard.length > 0 && percentage >= leaderboard[0].score;

    let leaderboardHTML = '';
    leaderboard.slice(0, 3).forEach((entry, index) => {
      const medals = ['gold', 'silver', 'bronze'];
      const medal = medals[index] || '';
      leaderboardHTML += `
        <li class="leaderboard-item ${medal}">
          <span class="leaderboard-rank">#${index + 1}</span>
          <span class="leaderboard-name">${entry.name}</span>
          <span class="leaderboard-score">${entry.score}%</span>
        </li>
      `;
    });

    this.questionsContainer.innerHTML = `
      <div class="game-card results-card">
        <h2 class="results-title">Quiz Complete!</h2>
        <p class="results-score-display">${this.score}/${this.questions.length}</p>
        <p class="results-percentage">${percentage}% Accuracy</p>
        
        ${isNewRecord ? '<div class="new-record-badge"><i class="fa-solid fa-star"></i> New High Score!</div>' : ''}
        
        ${leaderboard.length > 0 ? `
          <div class="leaderboard">
            <h4 class="leaderboard-title">
              <i class="fa-solid fa-trophy"></i> Leaderboard
            </h4>
            <ul class="leaderboard-list">
              ${leaderboardHTML}
            </ul>
          </div>
        ` : ''}
        
        <div class="action-buttons">
          <button class="btn-restart">
            <i class="fa-solid fa-rotate-right"></i> Play Again
          </button>
        </div>
      </div>
    `;

    document.querySelector('.btn-restart').addEventListener('click', () => {
      location.reload();
    });
  }

  saveToLeaderboard(percentage) {
    let leaderboard = JSON.parse(localStorage.getItem('quizLeaderboard')) || [];

    leaderboard.push({
      name: this.playerName,
      score: percentage,
      date: new Date().toISOString()
    });

    leaderboard.sort((a, b) => b.score - a.score);

    leaderboard = leaderboard.slice(0, 10);

    localStorage.setItem('quizLeaderboard', JSON.stringify(leaderboard));
  }

  getLeaderboard() {
    return JSON.parse(localStorage.getItem('quizLeaderboard')) || [];
  }

  getDifficultyIcon(difficulty) {
    const icons = {
      easy: 'face-smile',
      medium: 'face-meh',
      hard: 'skull'
    };
    return icons[difficulty] || 'face-smile';
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  decodeHtml(html) {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
  }
}