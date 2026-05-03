// ===== NAVBAR SCROLL =====
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== CORNER TABS =====
const tabs = document.querySelectorAll('.corner-tab');
const panels = document.querySelectorAll('.corner-panel');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const corner = tab.dataset.corner;
    tabs.forEach(t => t.classList.remove('active'));
    panels.forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`panel-${corner}`).classList.add('active');
  });
});

// ===== LISTEN CORNER - Real MP3 Audio =====
const storyText = `Асан мен Үсен баққа шықты. Бақта ағаштар көп. Кенет олар шөптің арасынан бір затты көрді. Ол домалақ екен. Сыртында тікенектері бар. Бұл кірпі. Кірпі пышылдады. Балалар оны ұстамады. Асан үйден сүт әкелді. Сүтті кішкене ыдысқа құйды. Оны кірпінің алдына қойды. Кірпі сүтті ішті. Сосын ол ақырын басып, бұтаның арасына кіріп кетті. Балалар кірпіні көргеніне қуанды.`;

const words = storyText.split(/\s+/);
const highlightArea = document.getElementById('highlight-text');

if (highlightArea) {
  highlightArea.innerHTML = words.map((w, i) => `<span class="word" data-index="${i}">${w}</span> `).join('');
}

let isPlaying = false;
let currentWordIndex = 0;
let highlightTimer = null;

const playBtn = document.getElementById('play-btn');
const progressFill = document.getElementById('progress-fill');
const speedBtn = document.getElementById('speed-btn');

// Real audio element
const audio = new Audio('Асан мен Үсен баққа .mp3');
audio.preload = 'auto';

let playbackRate = 1.0;

if (playBtn) {
  playBtn.addEventListener('click', () => {
    if (isPlaying) {
      pauseReading();
    } else {
      startReading();
    }
  });
}

if (speedBtn) {
  const speeds = [
    { label: '1x', value: 1.0 },
    { label: '0.75x', value: 0.75 },
    { label: '0.5x', value: 0.5 },
    { label: '1.25x', value: 1.25 }
  ];
  let speedIndex = 0;
  speedBtn.addEventListener('click', () => {
    speedIndex = (speedIndex + 1) % speeds.length;
    playbackRate = speeds[speedIndex].value;
    speedBtn.textContent = speeds[speedIndex].label;
    audio.playbackRate = playbackRate;
  });
}

function startReading() {
  isPlaying = true;
  playBtn.textContent = '⏸';
  audio.playbackRate = playbackRate;
  audio.play();
  startHighlighting();
}

function pauseReading() {
  isPlaying = false;
  playBtn.textContent = '▶';
  audio.pause();
  clearInterval(highlightTimer);
}

// Sync word highlighting with audio progress
function startHighlighting() {
  clearInterval(highlightTimer);
  highlightTimer = setInterval(() => {
    if (!isPlaying || audio.paused) return;
    
    const progress = audio.currentTime / audio.duration;
    const wordIdx = Math.min(Math.floor(progress * words.length), words.length - 1);
    
    if (wordIdx !== currentWordIndex) {
      currentWordIndex = wordIdx;
      const allWords = document.querySelectorAll('#highlight-text .word');
      allWords.forEach(w => w.classList.remove('active'));
      allWords[currentWordIndex]?.classList.add('active');
    }
    
    if (progressFill) {
      progressFill.style.width = `${progress * 100}%`;
    }
  }, 100);
}

// Audio ended
audio.addEventListener('ended', () => {
  isPlaying = false;
  playBtn.textContent = '▶';
  currentWordIndex = 0;
  clearInterval(highlightTimer);
  if (progressFill) progressFill.style.width = '100%';
  const allWords = document.querySelectorAll('#highlight-text .word');
  allWords.forEach(w => w.classList.remove('active'));
  setTimeout(() => {
    if (progressFill) progressFill.style.width = '0%';
    audio.currentTime = 0;
  }, 1500);
});

// Click on progress bar to seek
document.querySelector('.progress-bar')?.addEventListener('click', (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const percent = (e.clientX - rect.left) / rect.width;
  audio.currentTime = percent * audio.duration;
  if (progressFill) progressFill.style.width = `${percent * 100}%`;
});

// ===== READ CORNER - Level selector =====
const levelBtns = document.querySelectorAll('.level-btn');
const readingTexts = {
  easy: `<p>Асан мен Үсен баққа шықты. Бақта ағаштар көп. Кенет олар шөптің арасынан бір затты көрді. Ол <span class="keyword">домалақ</span> екен. Сыртында <span class="keyword">тікенектері</span> бар. Бұл – кірпі. Кірпі пышылдады. Балалар оны ұстамады. Асан үйден <span class="keyword">сүт әкелді</span>. Сүтті кішкене ыдысқа құйды. Оны кірпінің алдына қойды. Кірпі сүтті ішті. Сосын ол ақырын басып, бұтаның арасына кіріп кетті. Балалар кірпіні көргеніне <span class="keyword">қуанды</span>.</p>`,
  medium: `<p>Жазғы демалыста Асан мен Үсен <span class="keyword">атасының ауылына</span> барды. Бірде екі дос алма бағында ойнап жүрді. Кенет олар қалың шөптің арасынан қозғалып бара жатқан <span class="keyword">тікенекті түйіршікті</span> байқады. Жақындап қараса, ол кішкентай кірпі екен. Кірпі балалардан қорқып қалды. Ол дөп-дөңгелек болып <span class="keyword">жиырылып, пышылдаған дыбыс</span> шығарды.</p><p>Балалар табиғаттың кішкене иесіне тиіспеді. Олар үйдегі ыдысқа жылы сүт құйып әкеліп, кірпінің алдына қойды. Сәлден соң кірпі бойын жазып, сүтті <span class="keyword">рақаттана ішті</span>. Қарны тойған орман тұрғыны ақырын ғана өз жөніне кетті. Ал достардың <span class="keyword">көңіл-күйі көтеріліп</span> қалды.</p>`,
  hard: `<p>Жайдары жаз мезгілінде Асан мен Үсен ауылдағы ата-әжесінің үйіне қонаққа барды. Күндердің бір күнінде, <span class="keyword">жемісі самсаған алма бағында</span> серуендеп жүрген достар тосын оқиғаға тап болды. Олар қалың өскен шөптердің арасынан сыбдырлаған дыбысты естіді. Дыбыс шыққан бағытқа үңіле қараған кезде, үстін қалың тікенек қаптаған кішкентай жануарды – <span class="keyword">кірпіні көзі шалады</span>. Бейтаныс адамдарды көрген кірпіні қорқыныш билеп, қорғану мақсатында дереу дөп-дөңгелек шумаққа айналып қалды.</p><p>Атасынан <span class="keyword">табиғатты аялауды үйренген</span> балалар жануарға ешқандай зақым келтірмеуге тырысты. Асан жүгіріп барып, кішкене табақшамен жылы сүт алып келді де, оны абайлап қана кірпінің жанына қойды. Айналаның тынышталғанын сезген қонақ ақырындап тұмсығын шығарып, алдындағы дәмді сүтті ішуге кірісті. Қарны тойған сүйкімді жануар көп ұзамай <span class="keyword">қалың бұталардың арасына сіңіп, көзден ғайып болды</span>. Бұл кішкене ғана кездесу балалардың табиғатқа деген сүйіспеншілігін арттыра түскендей еді.</p>`
};

levelBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const level = btn.dataset.level;
    levelBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const textArea = document.getElementById('reading-text');
    if (textArea) {
      textArea.style.opacity = '0';
      setTimeout(() => {
        textArea.innerHTML = readingTexts[level];
        textArea.style.opacity = '1';
      }, 200);
    }
  });
});

// ===== VISUAL CORNER - Matching Game =====
const matchingData = [
  { emoji: '🌳', text: 'Бақ', id: 1 },
  { emoji: '👦', text: 'Асан', id: 2 },
  { emoji: '👦🏻', text: 'Үсен', id: 3 },
  { emoji: '🦔', text: 'Кірпі', id: 4 },
  { emoji: '🌿', text: 'Шөп', id: 5 },
  { emoji: '🥛', text: 'Сүт', id: 6 },
  { emoji: '🫣', text: 'Пышылдау', id: 7 },
  { emoji: '🌲', text: 'Бұта', id: 8 }
];

let selectedEmoji = null;
let selectedText = null;
let matchedPairs = new Set();
let matchAttempts = 0;

function initMatchingGame() {
  const gameArea = document.getElementById('matching-game');
  if (!gameArea) return;

  matchedPairs.clear();
  matchAttempts = 0;
  updateScore();

  // Shuffle arrays independently
  const shuffledEmojis = [...matchingData].sort(() => Math.random() - 0.5);
  const shuffledTexts = [...matchingData].sort(() => Math.random() - 0.5);

  gameArea.innerHTML = `
    <div class="match-columns">
      <div class="match-col match-emojis">
        <h4 class="match-col-title">🖼️ Суреттер</h4>
        ${shuffledEmojis.map(item => `
          <div class="match-item match-emoji-item" data-id="${item.id}" data-type="emoji">
            <span class="match-emoji">${item.emoji}</span>
          </div>
        `).join('')}
      </div>
      <div class="match-lines" id="match-lines"></div>
      <div class="match-col match-texts">
        <h4 class="match-col-title">📝 Сөздер</h4>
        ${shuffledTexts.map(item => `
          <div class="match-item match-text-item" data-id="${item.id}" data-type="text">
            <span>${item.text}</span>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="match-footer">
      <div class="match-score" id="match-score">✅ 0 / 8</div>
      <button class="match-reset-btn" id="match-reset">🔄 Қайта бастау</button>
    </div>
    <div class="match-message" id="match-message"></div>
  `;

  // Add click handlers
  document.querySelectorAll('.match-item').forEach(item => {
    item.addEventListener('click', () => handleMatchClick(item));
  });

  document.getElementById('match-reset')?.addEventListener('click', initMatchingGame);
}

function handleMatchClick(item) {
  const id = parseInt(item.dataset.id);
  const type = item.dataset.type;

  // Skip if already matched
  if (matchedPairs.has(id) && item.classList.contains('matched')) return;

  if (type === 'emoji') {
    // Deselect previous emoji
    document.querySelectorAll('.match-emoji-item').forEach(el => el.classList.remove('selected'));
    item.classList.add('selected');
    selectedEmoji = id;
  } else {
    // Deselect previous text
    document.querySelectorAll('.match-text-item').forEach(el => el.classList.remove('selected'));
    item.classList.add('selected');
    selectedText = id;
  }

  // Check if both selected
  if (selectedEmoji !== null && selectedText !== null) {
    matchAttempts++;
    
    if (selectedEmoji === selectedText) {
      // Correct match!
      matchedPairs.add(selectedEmoji);
      
      const emojiItem = document.querySelector(`.match-emoji-item[data-id="${selectedEmoji}"]`);
      const textItem = document.querySelector(`.match-text-item[data-id="${selectedText}"]`);
      
      emojiItem?.classList.remove('selected');
      emojiItem?.classList.add('matched');
      textItem?.classList.remove('selected');
      textItem?.classList.add('matched');

      showMatchMessage('✅ Дұрыс!', 'success');
      updateScore();

      if (matchedPairs.size === matchingData.length) {
        setTimeout(() => {
          showMatchMessage(`🎉 Тамаша! Барлығын дұрыс тапттың! (${matchAttempts} әрекет)`, 'success');
        }, 500);
      }
    } else {
      // Wrong match
      const emojiItem = document.querySelector(`.match-emoji-item[data-id="${selectedEmoji}"]`);
      const textItem = document.querySelector(`.match-text-item[data-id="${selectedText}"]`);
      
      emojiItem?.classList.add('wrong');
      textItem?.classList.add('wrong');

      showMatchMessage('❌ Қайта тырыс!', 'error');

      setTimeout(() => {
        emojiItem?.classList.remove('selected', 'wrong');
        textItem?.classList.remove('selected', 'wrong');
      }, 600);
    }

    selectedEmoji = null;
    selectedText = null;
  }
}

function updateScore() {
  const scoreEl = document.getElementById('match-score');
  if (scoreEl) {
    scoreEl.textContent = `✅ ${matchedPairs.size} / ${matchingData.length}`;
  }
}

function showMatchMessage(text, type) {
  const msgEl = document.getElementById('match-message');
  if (msgEl) {
    msgEl.textContent = text;
    msgEl.className = `match-message ${type}`;
    msgEl.style.opacity = '1';
    setTimeout(() => { msgEl.style.opacity = '0'; }, 2000);
  }
}

// Initialize game when visual tab is clicked
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    if (tab.dataset.corner === 'visual' && matchedPairs.size === 0) {
      setTimeout(initMatchingGame, 100);
    }
  });
});

// ===== DISCUSS CORNER - Chat simulation =====
const discussInput = document.getElementById('discuss-input');
const discussSend = document.getElementById('discuss-send');
const peerChat = document.getElementById('peer-chat');

const peerResponses = [
  'Менің ойымша, балалар кірпіні ұстамай дұрыс жасады. Жабайы жануарларды қолмен ұстауға болмайды.',
  'Дұрыс айтасың! Кірпінің тікенектері оны жаулардан қорғайды.',
  'Балалар кірпіге сүт берді — бұл қамқорлық көрсеткені ғой.',
  'Маған кірпінің домалақ болып жиырылуы қызық болды! Ол өзін осылай қорғайды екен.',
  'Табиғатты аялау керек. Жануарларға тиіспей, оларды бақылау — ең дұрыс тәсіл.'
];
let responseIndex = 0;

if (discussSend) {
  discussSend.addEventListener('click', sendMessage);
}
if (discussInput) {
  discussInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
}

function sendMessage() {
  const text = discussInput?.value.trim();
  if (!text) return;

  const userBubble = document.createElement('div');
  userBubble.className = 'chat-bubble self';
  userBubble.innerHTML = `<div class="chat-name" style="color:var(--corner-listen)">Сен</div>${text}`;
  peerChat?.appendChild(userBubble);
  if (discussInput) discussInput.value = '';

  setTimeout(() => {
    const peerBubble = document.createElement('div');
    peerBubble.className = 'chat-bubble peer';
    peerBubble.innerHTML = `<div class="chat-name" style="color:var(--corner-discuss)">Құрдас (Әлия)</div>${peerResponses[responseIndex % peerResponses.length]}`;
    peerChat?.appendChild(peerBubble);
    responseIndex++;
    peerChat?.scrollTo({ top: peerChat.scrollHeight, behavior: 'smooth' });
  }, 800);

  peerChat?.scrollTo({ top: peerChat.scrollHeight, behavior: 'smooth' });
}

// ===== SCROLL ANIMATIONS =====
const fadeEls = document.querySelectorAll('.fade-in');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.1 });

fadeEls.forEach(el => observer.observe(el));

// ===== QUIZ SECTION =====
const quizData = {
  easy: [
    { q: 'Балалар қайда шықты?', opts: ['Баққа', 'Мектепке', 'Дүкенге'], answer: 0 },
    { q: 'Балалар нені көрді?', opts: ['Мысықты', 'Кірпіні', 'Құсты'], answer: 1 },
    { q: 'Кірпінің сыртында не бар?', opts: ['Жүні', 'Тікенектері', 'Қанаттары'], answer: 1 },
    { q: 'Асан үйден не әкелді?', opts: ['Нан', 'Су', 'Сүт'], answer: 2 },
    { q: 'Кірпі қайда кетті?', opts: ['Үйге', 'Бұтаның арасына', 'Суға'], answer: 1 }
  ],
  medium: [
    { q: 'Асан мен Үсен жазда қайда барды?', opts: ['Қалаға', 'Атасының ауылына', 'Теңізге'], answer: 1 },
    { q: 'Кірпі балалардан қорыққанда не істеді?', opts: ['Жүгіріп кетті', 'Дөңгелек болып жиырылды', 'Ағашқа шықты'], answer: 1 },
    { q: 'Балалар кірпіге не берді?', opts: ['Алма', 'Жылы сүт', 'Нан'], answer: 1 },
    { q: 'Кірпі сүтті ішкеннен кейін не істеді?', opts: ['Ұйықтады', 'Өз жөніне кетті', 'Тағы сүт сұрады'], answer: 1 },
    { q: '«Орман тұрғыны» деп кімді атады?', opts: ['Құсты', 'Қоянды', 'Кірпіні'], answer: 2 }
  ],
  hard: [
    { q: '«Жемісі самсаған» тіркесі нені білдіреді?', opts: ['Жемісі аз', 'Жемісі мол пісіп тұрған', 'Жемісі жоқ'], answer: 1 },
    { q: 'Кірпі неліктен «шумаққа» айналды?', opts: ['Ойнап жатыр', 'Қорғану мақсатында', 'Суықтан'], answer: 1 },
    { q: 'Балалар табиғатты аялауды кімнен үйренген?', opts: ['Мұғалімнен', 'Атасынан', 'Кітаптан'], answer: 1 },
    { q: '«Көзден ғайып болды» не дегенді білдіреді?', opts: ['Көзі ауырды', 'Көрінбей кетті', 'Жылады'], answer: 1 },
    { q: 'Мәтіннің негізгі идеясы қандай?', opts: ['Жануарларды аулау', 'Табиғатқа аялы қарау', 'Сүт ішу'], answer: 1 }
  ]
};

let currentQuizLevel = 'easy';

function initQuiz(level) {
  currentQuizLevel = level;
  const container = document.getElementById('quiz-container');
  const result = document.getElementById('quiz-result');
  if (!container) return;
  result.innerHTML = '';
  result.className = 'quiz-result';

  const questions = quizData[level];
  container.innerHTML = questions.map((item, qi) => `
    <div class="quiz-card" id="qcard-${qi}">
      <div class="quiz-question"><span class="quiz-num">${qi + 1}</span>${item.q}</div>
      <div class="quiz-options">
        ${item.opts.map((opt, oi) => `<button class="quiz-opt" data-qi="${qi}" data-oi="${oi}">${opt}</button>`).join('')}
      </div>
      <div class="quiz-feedback" id="qfb-${qi}"></div>
    </div>
  `).join('') + '<button class="quiz-check-btn" id="quiz-check">\u2705 \u041d\u04d9\u0442\u0438\u0436\u0435\u043d\u0456 \u0442\u0435\u043a\u0441\u0435\u0440\u0443</button>';

  container.querySelectorAll('.quiz-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const qi = btn.dataset.qi;
      container.querySelectorAll('.quiz-opt[data-qi="' + qi + '"]').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
  });

  document.getElementById('quiz-check')?.addEventListener('click', checkQuiz);
}

function checkQuiz() {
  const questions = quizData[currentQuizLevel];
  let correct = 0;
  questions.forEach((item, qi) => {
    const selected = document.querySelector('.quiz-opt[data-qi="' + qi + '"].selected');
    const fb = document.getElementById('qfb-' + qi);
    const card = document.getElementById('qcard-' + qi);
    document.querySelectorAll('.quiz-opt[data-qi="' + qi + '"]').forEach(btn => {
      btn.disabled = true;
      if (parseInt(btn.dataset.oi) === item.answer) btn.classList.add('correct');
    });
    if (selected && parseInt(selected.dataset.oi) === item.answer) {
      correct++;
      card.classList.add('quiz-correct');
      fb.innerHTML = '\u2705 \u0414\u04b1\u0440\u044b\u0441!';
      fb.className = 'quiz-feedback show success';
    } else {
      card.classList.add('quiz-wrong');
      fb.innerHTML = '\u274c \u049a\u0430\u0442\u0435. \u0414\u04b1\u0440\u044b\u0441 \u0436\u0430\u0443\u0430\u043f: ' + item.opts[item.answer];
      fb.className = 'quiz-feedback show error';
    }
  });
  const result = document.getElementById('quiz-result');
  const pct = Math.round((correct / questions.length) * 100);
  const emoji = pct >= 80 ? '\ud83c\udf89' : pct >= 60 ? '\ud83d\udc4d' : '\ud83d\udcaa';
  result.innerHTML = emoji + ' \u041d\u04d9\u0442\u0438\u0436\u0435: <strong>' + correct + '/' + questions.length + '</strong> (' + pct + '%)';
  result.className = 'quiz-result show ' + (pct >= 60 ? 'success' : 'retry');
}

document.querySelectorAll('.quiz-level-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.quiz-level-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    initQuiz(btn.dataset.qlevel);
  });
});

initQuiz('easy');

