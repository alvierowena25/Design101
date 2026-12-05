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

const winMemes = [
  'u did it!! ✨',
  'big brain energy 🧠',
  'yeay!! design pro 🎨',
  'slayyyed that!! 💖',
  '10/10 no notes 🌟'
];

const wrongMemes = [
  'work harder bestie 😅',
  'almost!! try again 👀',
  'bonk! so close 🐣',
  'oopsie daisy 💫',
  'work harder & lock in 💪'
];

let idx = 0;
let selected = null;
let submitted = false;
let rightCount = 0;
let wrongCount = 0;
let streak = 0;
let finalRight = 0;
let finalWrong = 0;
const stats = {};

const $ = (id) => document.getElementById(id);
const nextBtn = $('nextQuestionBtn');

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function triggerYeayPop() {
  const pop = $('yeayPop');
  if (!pop) return;
  const yeayTexts = ['🎉 YEAY!! ✨', '🥳 YEAY! U DID IT!', '💖 YEAY!! SO GOOD!'];
  pop.textContent = pickRandom(yeayTexts);
  pop.classList.remove('active');
  void pop.offsetWidth;
  pop.classList.add('active');

  const emojis = ['✨', '🎉', '⭐', '💖', '🌸', '🎨'];
  for (let i = 0; i < 14; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.textContent = emojis[i % emojis.length];
    piece.style.left = `${15 + Math.random() * 70}vw`;
    piece.style.animationDelay = `${Math.random() * 0.18}s`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 1350);
  }
}

function updateHud() {
  if ($('liveRightCount')) $('liveRightCount').textContent = String(rightCount);
  if ($('liveWrongCount')) $('liveWrongCount').textContent = String(wrongCount);
  if ($('liveStreakCount')) $('liveStreakCount').textContent = String(streak);
}

function resolveFinalTallies() {
  const totalQ = questions.length;
  let r = rightCount;

  // Fallback: if rightCount was somehow 0, parse "X of 12 correct." from scoreMessage
  const msgEl = $('scoreMessage');
  if (r === 0 && msgEl) {
    const match = msgEl.textContent.match(/(\d+)\s+of\s+(\d+)\s+correct/i);
    if (match) {
      r = Number(match[1]) || 0;
    }
  }

  const w = Math.max(0, totalQ - r);
  finalRight = r;
  finalWrong = w;
  return { r, w };
}

function syncFinalCounts() {
  const { r, w } = resolveFinalTallies();

  ['endTotalRight', 'totalRightSummary', 'rightCountEnd'].forEach((id) => {
    const el = $(id);
    if (el && el.textContent !== String(r)) {
      el.textContent = String(r);
    }
  });

  ['endTotalWrong', 'totalWrongSummary', 'wrongCountEnd'].forEach((id) => {
    const el = $(id);
    if (el && el.textContent !== String(w)) {
      el.textContent = String(w);
    }
  });
}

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
  if ($('memeBanner')) {
    $('memeBanner').className = 'meme-banner';
  }
  updateHud();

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
    if ($('memeBanner') && $('memeCaption')) {
      $('memeBanner').className = 'meme-banner show is-bonk';
      $('memeCaption').textContent = 'pick one first 👀';
    }
    if (window.Design101) {
      Design101.showToast?.('⚠️ Select an option first!');
      Design101.pipSay?.('Pick an answer before moving on!');
    }
    return;
  }

  const [topic, , options, correctIdx, explanation] = questions[idx];
  const isCorrect = selected === correctIdx;

  if (isCorrect) {
    rightCount += 1;
    streak += 1;
    triggerYeayPop();
  } else {
    wrongCount += 1;
    streak = 0;
  }

  stats[topic] ??= { correct: 0, total: 0 };
  stats[topic].correct += Number(isCorrect);
  stats[topic].total += 1;
  submitted = true;
  updateHud();

  if ($('quizProgress')) {
    $('quizProgress').value = idx + 1;
  }
  if ($('answerFeedback')) {
    $('answerFeedback').textContent =
      (isCorrect ? 'YEAY! Correct! ' : `Incorrect. Correct answer: ${options[correctIdx]}. `) + explanation;
  }
  if ($('memeBanner') && $('memeCaption')) {
    $('memeBanner').className = `meme-banner show ${isCorrect ? 'is-win' : 'is-bonk'}`;
    $('memeCaption').textContent = isCorrect ? pickRandom(winMemes) : pickRandom(wrongMemes);
  }

  document.querySelectorAll('[data-option]').forEach((btn) => {
    const optIndex = Number(btn.dataset.option);
    btn.disabled = true;
    btn.classList.remove('selected', 'ans-full-green', 'ans-full-red');

    if (optIndex === correctIdx) {
      btn.classList.add('ans-full-green');
      btn.style.setProperty('background-color', '#22C55E', 'important');
      btn.style.setProperty('color', '#FFFFFF', 'important');
      btn.style.setProperty('border-color', '#14532D', 'important');
    } else if (optIndex === selected && !isCorrect) {
      btn.classList.add('ans-full-red');
      btn.style.setProperty('background-color', '#EF4444', 'important');
      btn.style.setProperty('color', '#FFFFFF', 'important');
      btn.style.setProperty('border-color', '#7F1D1D', 'important');
    }
  });

  window.Design101?.pipSay?.(
    isCorrect ? 'YEAY!! You nailed it!' : 'Work harder! You got the next one!'
  );

  nextBtn.textContent = idx === questions.length - 1 ? 'View results →' : 'Next question →';
});

function finish() {
  const quizSection = $('quizSection');
  const dash = $('feedbackDashboard');
  if (quizSection) quizSection.style.display = 'none';
  if (dash) dash.style.display = 'block';

  const totalQ = questions.length;
  const computedRight = rightCount;
  const computedWrong = Math.max(0, totalQ - computedRight);
  const pct = Math.round((computedRight / totalQ) * 100);
  const weightedScore = Math.round(64 + (computedRight / totalQ) * 36);

  if (window.Design101 && typeof Design101.getState === 'function' && typeof Design101.saveState === 'function') {
    const state = Design101.getState();
    state.quizScore = pct;
    state.bestQuizScore = Math.max(state.bestQuizScore || 0, pct);
    state.quizTopics = stats;
    Design101.saveState(state);
  }

  if ($('finalScoreText')) $('finalScoreText').textContent = String(pct);
  if ($('accLabel')) $('accLabel').textContent = `${pct}%`;
  if ($('conLabel')) $('conLabel').textContent = `${Math.max(60, pct)}%`;
  if ($('scoreMessage')) {
    $('scoreMessage').textContent = `${computedRight} of ${totalQ} correct.`;
  }

  syncFinalCounts();

  if ($('endMemeRank') && $('endMemeLine')) {
    if (pct >= 85) {
      $('endMemeRank').textContent = '🌟 DESIGN GRANDMASTER';
      $('endMemeLine').textContent = 'u did it!! Pip is doing a happy dance right now 🥳';
      triggerYeayPop();
    } else if (pct >= 60) {
      $('endMemeRank').textContent = '✨ SOLID STUDIO RUN';
      $('endMemeLine').textContent = 'nice job!! one more run and u will be unstoppable 🎨';
    } else {
      $('endMemeRank').textContent = '💪 WORK HARDER ARC';
      $('endMemeLine').textContent = 'work harder!! every designer starts by experimenting—try again bestie 😅';
    }
  }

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

  setTimeout(syncFinalCounts, 100);
  setTimeout(syncFinalCounts, 400);
  setTimeout(() => {
    syncFinalCounts();
    if ($('accBar')) $('accBar').style.width = `${pct}%`;
    if ($('spdBar')) $('spdBar').style.width = '90%';
    if ($('conBar')) $('conBar').style.width = `${Math.max(60, pct)}%`;
  }, 150);

  if (dash && !dash.dataset.tallyGuarded) {
    dash.dataset.tallyGuarded = '1';
    const observer = new MutationObserver(() => {
      syncFinalCounts();
    });
    observer.observe(dash, { childList: true, subtree: true, characterData: true });
  }

  window.Design101?.pipSay?.(`You got ${computedRight} right and ${computedWrong} wrong (${weightedScore}/100)!`);
  dash?.scrollIntoView({ block: 'start' });
}

render();
