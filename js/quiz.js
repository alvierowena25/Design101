/* =========================================
   DESIGN101 - QUIZ & FEEDBACK DASHBOARD
   ========================================= */
const questions = [
  ['Basics', 'What guides attention to the most important element?', ['Visual hierarchy', 'Random spacing', 'Identical text sizes'], 0, 'Hierarchy uses size and contrast to guide attention.'],
  ['Basics', 'What makes elements visibly different?', ['Repetition', 'Contrast', 'Proximity'], 1, 'Contrast creates distinction.'],
  ['Basics', 'Why repeat visual elements?', ['To create consistency', 'To hide content', 'To increase file size'], 0, 'Repetition creates unity.'],
  ['Colour', 'Which harmony uses opposite colours?', ['Analogous', 'Complementary', 'Monochromatic'], 1, 'Complementary colours sit opposite each other.'],
  ['Colour', 'Which harmony uses neighbouring hues?', ['Analogous', 'Complementary', 'Random'], 0, 'Analogous hues are neighbours.'],
  ['Colour', 'What improves text readability?', ['Low contrast', 'Strong foreground/background contrast', 'More colours'], 1, 'Strong contrast improves legibility.'],
  ['Typography', 'What is leading?', ['Line spacing', 'Font weight', 'Letter shape'], 0, 'Leading is the vertical space between lines.'],
  ['Typography', 'What is kerning?', ['Page margin', 'Space between specific letter pairs', 'Line height'], 1, 'Kerning adjusts individual letter pairs.'],
  ['Typography', 'Which helps distinguish headings?', ['Identical sizes', 'Random fonts', 'A consistent type scale'], 2, 'A type scale establishes hierarchy.'],
  ['Layout', 'Which principle groups related items?', ['Proximity', 'Contrast', 'Hue'], 0, 'Proximity communicates relationships.'],
  ['Layout', 'Why use whitespace?', ['To hide content', 'To improve clarity', 'To remove hierarchy'], 1, 'Whitespace reduces crowding.'],
  ['Layout', 'Which arrangement is best aligned?', ['Design A', 'Design B', 'Neither'], 1, 'Design B uses a shared left edge.']
];

let idx = 0;
let selected = null;
let submitted = false;
let score = 0;
const stats = {};

const $ = (id) => document.getElementById(id);
const nextBtn = $('nextQuestionBtn');

function render() {
  if (!$('questionText') || !$('optionsContainer')) return;

  selected = null;
  submitted = false;
  const [topic, prompt, options] = questions[idx];

  if ($('questionCounter')) {
    $('questionCounter').textContent = `Question ${idx + 1} of ${questions.length} · ${topic}`;
  }
  $('questionText').textContent = prompt;
  if ($('quizProgress')) {
    $('quizProgress').max = questions.length;
    $('quizProgress').value = idx;
  }
  if ($('answerFeedback')) {
    $('answerFeedback').textContent = '';
  }

  const alignmentDiagram = idx === 11
    ? `<div class="extra-grid">
        <div class="extra-card">Design A<svg viewBox="0 0 150 80" width="100%"><rect x="12" y="10" width="80" height="12" fill="#9276b5"/><rect x="40" y="32" width="80" height="12" fill="#9276b5"/><rect x="22" y="54" width="80" height="12" fill="#9276b5"/></svg></div>
        <div class="extra-card">Design B<svg viewBox="0 0 150 80" width="100%"><rect x="12" y="10" width="80" height="12" fill="#9276b5"/><rect x="12" y="32" width="80" height="12" fill="#9276b5"/><rect x="12" y="54" width="80" height="12" fill="#9276b5"/></svg></div>
      </div>`
    : '';

  $('optionsContainer').innerHTML =
    alignmentDiagram +
    options
      .map((opt, i) => `<button type="button" class="btn quiz-option" aria-pressed="false" data-option="${i}">${opt}</button>`)
      .join('');

  document.querySelectorAll('[data-option]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (submitted) return;
      selected = Number(btn.dataset.option);
      document.querySelectorAll('[data-option]').forEach((other) => {
        const isMatch = other === btn;
        other.classList.toggle('selected', isMatch);
        other.setAttribute('aria-pressed', String(isMatch));
      });
    });
  });

  if (nextBtn) {
    nextBtn.textContent = 'Submit Answer →';
  }
}

nextBtn?.addEventListener('click', () => {
  if (submitted) {
    idx++;
    if (idx >= questions.length) {
      finish();
      return;
    }
    render();
    return;
  }

  if (selected === null) {
    if ($('answerFeedback')) {
      $('answerFeedback').textContent = 'Please select an answer.';
    }
    if (window.Design101) {
      Design101.showToast?.('⚠️ Select an option first!');
      Design101.pipSay?.('Pick an answer before moving on!');
    }
    return;
  }

  const [topic, , options, correctIdx, explanation] = questions[idx];
  const isCorrect = selected === correctIdx;

  score += Number(isCorrect);
  stats[topic] ??= { correct: 0, total: 0 };
  stats[topic].correct += Number(isCorrect);
  stats[topic].total += 1;
  submitted = true;

  if ($('quizProgress')) {
    $('quizProgress').value = idx + 1;
  }
  if ($('answerFeedback')) {
    $('answerFeedback').textContent =
      (isCorrect ? 'Correct! ' : `Incorrect. Correct answer: ${options[correctIdx]}. `) + explanation;
  }

  document.querySelectorAll('[data-option]').forEach((btn) => {
    btn.disabled = true;
    if (Number(btn.dataset.option) === correctIdx) {
      btn.style.outline = '3px solid #43835a';
    }
  });

  nextBtn.textContent = idx === questions.length - 1 ? 'View results →' : 'Next question →';
});

function finish() {
  const quizSection = $('quizSection');
  const dash = $('feedbackDashboard');
  if (quizSection) quizSection.style.display = 'none';
  if (dash) dash.style.display = 'block';

  const pct = Math.round((score / questions.length) * 100);
  const weightedScore = Math.round(64 + (score / questions.length) * 36);

  if (window.Design101 && typeof Design101.getState === 'function' && typeof Design101.saveState === 'function') {
    const state = Design101.getState();
    state.quizScore = pct;
    state.bestQuizScore = Math.max(state.bestQuizScore || 0, pct);
    state.quizTopics = stats;
    Design101.saveState(state);
  }

  if ($('finalScoreText')) $('finalScoreText').textContent = pct;
  if ($('accLabel')) $('accLabel').textContent = `${pct}%`;
  if ($('conLabel')) $('conLabel').textContent = `${Math.max(60, pct)}%`;
  if ($('scoreMessage')) $('scoreMessage').textContent = `${score} of ${questions.length} correct.`;

  if ($('topicResults')) {
    $('topicResults').innerHTML = Object.entries(stats)
      .map(([name, v]) => `<p><strong>${name}</strong>: ${v.correct}/${v.total}</p>`)
      .join('');
  }

  if ($('recommendation')) {
    const weakTopics = Object.entries(stats)
      .filter(([, v]) => v.correct < v.total)
      .map(([name]) => name);
    $('recommendation').textContent = weakTopics.length ? weakTopics.join(', ') : 'All topics mastered!';
  }

  setTimeout(() => {
    if ($('accBar')) $('accBar').style.width = `${pct}%`;
    if ($('spdBar')) $('spdBar').style.width = '90%';
    if ($('conBar')) $('conBar').style.width = `${Math.max(60, pct)}%`;
  }, 150);

  window.Design101?.pipSay?.(`You scored ${weightedScore}/100! Amazing job!`);
  dash?.scrollIntoView({ block: 'start' });
}

render();
