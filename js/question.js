

export default class Question {
  constructor(question, correctAnswer, incorrectAnswers, category, difficulty, type) {
    this.question = this.decodeHtml(question);
    this.correctAnswer = this.decodeHtml(correctAnswer);
    this.incorrectAnswers = incorrectAnswers.map(ans => this.decodeHtml(ans));
    this.category = this.decodeHtml(category);
    this.difficulty = difficulty;
    this.type = type;
    this.allAnswers = this.shuffleAnswers();
  }

  shuffleAnswers() {
    const answers = [...this.incorrectAnswers, this.correctAnswer];
    
    for (let i = answers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [answers[i], answers[j]] = [answers[j], answers[i]];
    }
    
    return answers;
  }

  getAllAnswers() {
    return this.allAnswers;
  }

  isCorrect(answer) {
    return this.decodeHtml(answer) === this.correctAnswer;
  }

  decodeHtml(html) {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
  }
}