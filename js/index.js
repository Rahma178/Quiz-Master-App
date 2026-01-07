

import Quiz from './Quiz.js';
import Question from './question.js';

const quizForm = document.getElementById('quizOptions');
const startBtn = document.getElementById('startQuiz');
const questionsContainer = document.getElementById('questionsContainer');
const playerNameInput = document.getElementById('playerName');
const categoryInput = document.getElementById('categoryMenu');
const difficultyInput = document.getElementById('difficultyOptions');
const questionsNumberInput = document.getElementById('questionsNumber');


let currentQuiz = null;
createSoundToggleButton();

startBtn.addEventListener('click', startQuizGame);

document.querySelectorAll('.number-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const action = e.currentTarget.dataset.action;
    const input = questionsNumberInput;
    let value = parseInt(input.value) || 10;
    
    if (action === 'increment' && value < 50) {
      input.value = value + 1;
    } else if (action === 'decrement' && value > 1) {
      input.value = value - 1;
    }
  });
});


async function startQuizGame() {
  const existingError = document.querySelector('.form-error');
  if (existingError) existingError.remove();
  
  const playerName = playerNameInput.value.trim();
  const numQuestions = parseInt(questionsNumberInput.value);
  
  if (!playerName) {
    showFormError('Please enter your name.');
    return;
  }
  
  if (!numQuestions || numQuestions < 1 || numQuestions > 50) {
    showFormError('Please enter a valid number of questions (1-50).');
    return;
  }
  
  const category = categoryInput.value;
  const difficulty = difficultyInput.value;
  
  quizForm.style.display = 'none';
  showLoading();
  
  try {
    currentQuiz = new Quiz(numQuestions, category, difficulty, playerName);
    
    await currentQuiz.fetchQuestions();
    
    hideLoading();
    currentQuiz.displayQuestion();
    
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}


function showLoading() {
  questionsContainer.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
  `;
}

function hideLoading() {
  questionsContainer.innerHTML = '';
}

function showError(message) {
  questionsContainer.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message">${message}</p>
      <button class="btn-play retry-btn">
        <i class="fa-solid fa-rotate-right"></i> Try Again
      </button>
    </div>
  `;
  
  document.querySelector('.retry-btn').addEventListener('click', () => {
    questionsContainer.innerHTML = '';
    quizForm.style.display = 'block';
  });
}

function showFormError(message) {
  const errorDiv = document.createElement('div');
  errorDiv.className = 'form-error';
  errorDiv.innerHTML = `
    <i class="fa-solid fa-circle-exclamation"></i> ${message}
  `;
  quizForm.appendChild(errorDiv);
  
  setTimeout(() => errorDiv.remove(), 3000);
}


function createSoundToggleButton() {
  const soundBtn = document.createElement('button');
  soundBtn.className = 'sound-toggle-btn';
  soundBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
  soundBtn.setAttribute('title', 'Toggle Sound');
  
  soundBtn.addEventListener('click', () => {
    if (currentQuiz) {
      const enabled = currentQuiz.toggleSound();
      soundBtn.innerHTML = enabled 
        ? '<i class="fa-solid fa-volume-high"></i>' 
        : '<i class="fa-solid fa-volume-xmark"></i>';
      
      soundBtn.classList.toggle('muted', !enabled);
      
      if (enabled) {
        currentQuiz.playClickSound();
      }
    }
  });
  
  document.body.appendChild(soundBtn);
}