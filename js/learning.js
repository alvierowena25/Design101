(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const names = {
    basics: 'Design Basics',
    colour: 'Colour Theory',
    typography: 'Typography',
    layout: 'Layout & Grid'
  };

  // Fallback map in case badgeImages isn't already defined globally in main.js
  const badgesMap = window.badgeImages || {
    basics: '../assets/badges/basics.png',
    colour: '../assets/badges/colour.png',
    typography: '../assets/badges/typography.png',
    layout: '../assets/badges/layout.png',
    quiz: '../assets/badges/quiz.png',
    graduate: '../assets/badges/graduate.png'
  };

  // 1. Accessibility Skip Link
  const main = document.querySelector('main');
  if (main) {
    main.id = main.id || 'main-content';
    main.tabIndex = -1;
    const skip = document.createElement('a');
    skip.className = 'skip-link';
    skip.href = '#' + main.id;
    skip.textContent = 'Skip to main content';
    document.body.prepend(skip);
  }

  // 2. Lesson & Quiz Badge Strip
  const pageKey = location.pathname.split('/').pop().replace('.html', '');
  if (Object.hasOwn(names, pageKey) || pageKey === 'quiz') {
    const state = Design101.getState();
    const box = document.createElement('div');
    box.className = 'lesson-badge-strip';

    const isQuiz = pageKey === 'quiz';
    const earned = isQuiz
      ? (state.bestQuizScore ?? state.quizScore ?? 0) >= 75
      : !!state.completed[pageKey];

    box.innerHTML = `
      <img class="achievement-star ${earned ? '' : 'locked'}" src="${badgesMap[pageKey] || ''}" alt="">
      <span>
        <strong>${isQuiz ? 'Quiz Achiever' : names[pageKey]} badge</strong><br>
        ${earned ? 'Earned!' : isQuiz ? 'Score 75% to earn' : 'Complete this lesson to earn'}
      </span>
    `;

    if (isQuiz) {
      const grad = document.createElement('div');
      grad.className = 'lesson-badge-strip';
      const done = Object.keys(names).every((k) => state.completed[k]) && earned;
      grad.innerHTML = `
        <img class="achievement-star ${done ? '' : 'locked'}" src="${badgesMap.graduate || ''}" alt="">
        <span>
          <strong>Creative Graduate</strong><br>
          ${done ? 'Earned!' : 'Complete all lessons and pass the quiz'}
        </span>
      `;
      box.append(grad);
    }

    main?.prepend(box);

    const refresh = () => {
      const st = Design101.getState();
      const ok = isQuiz
        ? (st.bestQuizScore ?? st.quizScore ?? 0) >= 75
        : !!st.completed[pageKey];

      box.querySelector('img').classList.toggle('locked', !ok);
      box.querySelector('span').innerHTML = `
        <strong>${isQuiz ? 'Quiz Achiever' : names[pageKey]} badge</strong><br>
        ${ok ? 'Earned!' : isQuiz ? 'Score 75% to earn' : 'Complete this lesson to earn'}
      `;

      if (isQuiz) {
        const g = box.querySelector('.lesson-badge-strip');
        const d = Object.keys(names).every((k) => st.completed[k]) && ok;
        g.querySelector('img').classList.toggle('locked', !d);
        g.querySelector('span').innerHTML = `
          <strong>Creative Graduate</strong><br>
          ${d ? 'Earned!' : 'Complete all lessons and pass the quiz'}
        `;
      }
    };

    document.addEventListener('click', () => queueMicrotask(refresh));
  }

  // 3. Canvas Helpers for Certificate Generation
  function saveCanvas(canvas, filename) {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, 'image/png');
  }

  function fitText(ctx, text, x, y, maxWidth, size, font = 'sans-serif') {
    ctx.font = `bold ${size}px ${font}`;
    while (ctx.measureText(text).width > maxWidth && size > 10) {
      ctx.font = `bold ${--size}px ${font}`;
    }
    ctx.fillText(text, x, y, maxWidth);
  }

  // 4. My Learning Dashboard & Certificate Generator
  if ($('journeyProgress')) {
    const state = Design101.getState();
    const keys = Object.keys(names);
    const done = keys.filter((k) => state.completed[k]);
    const best = state.bestQuizScore ?? state.quizScore;
    const eligible = done.length === 4 && best >= 75;

    const badges = keys.map((k) => ({
      name: names[k],
      key: k,
      earned: !!state.completed[k]
    }));
    badges.push(
      { name: 'Quiz Achiever', key: 'quiz', earned: best != null && best >= 75 },
      { name: 'Creative Graduate', key: 'graduate', earned: eligible }
    );

    $('journeyProgress').value = done.length;
    $('journeySummary').textContent = `${done.length} of 4 lessons completed`;
    $('journeyLessons').innerHTML = keys
      .map(
        (k) =>
          `<a class="learn-tile ${state.completed[k] ? 'earned' : ''}" href="${k}.html"><strong>${names[k]}</strong><br>${
            state.completed[k] ? 'Completed' : 'Not completed'
          }</a>`
      )
      .join('');

    $('journeyQuiz').textContent =
      best == null ? 'Quiz not attempted' : `Latest quiz: ${state.quizScore}% • Best: ${best}%`;
    $('continueLearning').href = (keys.find((k) => !state.completed[k]) || 'quiz') + '.html';

    $('journeyBadges').innerHTML = badges
      .map(
        (b) =>
          `<div class="learn-tile ${b.earned ? 'earned' : ''}"><strong><img class="achievement-star ${
            b.earned ? '' : 'locked'
          }" src="${badgesMap[b.key] || ''}" alt=""> ${b.name}</strong><br>${
            b.earned ? 'Earned' : 'Not earned yet'
          }</div>`
      )
      .join('');

    $('certificateDownload').disabled = !eligible;
    $('certificateStatus').textContent = eligible
      ? 'Certificate unlocked!'
      : 'Finish the lessons and pass the quiz to unlock.';

    $('certificateDownload').onclick = async () => {
      const name = $('certificateName').value.trim();
      if (!name) {
        $('certificateStatus').textContent = 'Please enter your name.';
        $('certificateName').focus();
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1100;
      const ctx = canvas.getContext('2d');

      // Background & Border
      ctx.fillStyle = '#fff5ed';
      ctx.fillRect(0, 0, 1600, 1100);
      ctx.strokeStyle = '#b99bd9';
      ctx.lineWidth = 12;
      ctx.strokeRect(35, 35, 1530, 1030);
      ctx.strokeStyle = '#e2ddd5';
      ctx.lineWidth = 4;
      ctx.strokeRect(55, 55, 1490, 990);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#503966';

      // Load Logo safely (uses local logo file so base64 truncation doesn't break the script)
      const logo = new Image();
      logo.crossOrigin = 'anonymous';
      logo.src = '../assets/Logo Design101.jpeg';

      try {
        await new Promise((resolve, reject) => {
          logo.onload = resolve;
          logo.onerror = reject;
        });
        const logoH = 110;
        const logoW = (logo.width / logo.height) * logoH || 260;
        ctx.drawImage(logo, 800 - logoW / 2, 110, logoW, logoH);
      } catch {
        ctx.font = 'bold 42px sans-serif';
        ctx.fillText('Design101!', 800, 175);
      }

      // Certificate Text
      ctx.fillStyle = '#7c5dfa';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('CERTIFICATE OF COMPLETION', 800, 290);

      ctx.fillStyle = '#5c5866';
      ctx.font = '26px sans-serif';
      ctx.fillText('This certifies that', 800, 380);

      // Student Name
      ctx.fillStyle = '#232129';
      fitText(ctx, name, 800, 490, 1200, 76, 'Georgia, serif');

      // Underline under name
      ctx.strokeStyle = '#b99bd9';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(420, 520);
      ctx.lineTo(1180, 520);
      ctx.stroke();

      ctx.fillStyle = '#5c5866';
      ctx.font = '26px sans-serif';
      ctx.fillText('has successfully completed all 4 core design lessons and passed the final assessment in', 800, 600);

      ctx.fillStyle = '#503966';
      ctx.font = 'bold 38px sans-serif';
      ctx.fillText('Visual Design Fundamentals (Basics, Colour, Typography & Layout)', 800, 665);

      // Score & Date Footer
      const today = new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });

      ctx.fillStyle = '#5c5866';
      ctx.font = '24px sans-serif';
      ctx.fillText(`Quiz Score: ${best}%   •   Issued on ${today}`, 800, 780);

      ctx.fillStyle = '#7c5dfa';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('Design101 Interactive Learning Studio', 800, 930);

      saveCanvas(canvas, `Design101-Certificate-${name.replace(/\s+/g, '-')}.png`);
      $('certificateStatus').textContent = 'Certificate downloaded!';
    };
  }
})();
