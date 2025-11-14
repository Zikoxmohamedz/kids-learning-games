let gameType = 'shapes';
let level = 1;
let score = 0;
let targetCount = 0;
let correctCount = 0;

const games = {
  shapes: { 
    name: 'الأشكال', 
    items: ['circle', 'square', 'triangle'], 
    names: { circle: 'دائرة', square: 'مربع', triangle: 'مثلث' } 
  },
  colors: { 
    name: 'الألوان', 
    items: ['red', 'blue', 'green'], 
    names: { red: 'أحمر', blue: 'أزرق', green: 'أخضر' },
    colors: { red: '#f44336', blue: '#2196f3', green: '#4caf50' }
  },
  letters: { 
    name: 'الحروف', 
    items: ['أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر'],
    names: { 
      'أ': 'أ (ألف)', 'ب': 'ب (باء)', 'ت': 'ت (تاء)', 'ث': 'ث (ثاء)', 
      'ج': 'ج (جيم)', 'ح': 'ح (حاء)', 'خ': 'خ (خاء)', 'د': 'د (دال)', 
      'ذ': 'ذ (ذال)', 'ر': 'ر (راء)'
    } 
  },
  numbers: { 
    name: 'الأرقام', 
    items: ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠'],
    names: { 
      '١': '١ (واحد)', '٢': '٢ (اثنان)', '٣': '٣ (ثلاثة)', '٤': '٤ (أربعة)', 
      '٥': '٥ (خمسة)', '٦': '٦ (ستة)', '٧': '٧ (سبعة)', '٨': '٨ (ثمانية)', 
      '٩': '٩ (تسعة)', '١٠': '١٠ (عشرة)'
    } 
  }
};

function backToMenu() {
  document.getElementById('menu').style.display = 'block';
  document.getElementById('levelSelector').style.display = 'none';
  document.getElementById('game').style.display = 'none';
  document.getElementById('winScreen').style.display = 'none';
}

function openLevelSelector(type) {
  gameType = type;
  document.getElementById('menu').style.display = 'none';
  document.getElementById('levelSelector').style.display = 'block';
  document.getElementById('levelTitle').textContent = `اختر مستوى ${games[type].name}`;
  
  const container = document.getElementById('levels');
  container.innerHTML = '';
  
  for (let i = 1; i <= 6; i++) {
    const btn = document.createElement('button');
    btn.textContent = `المستوى ${i}`;
    btn.onclick = () => startLevel(i);
    container.appendChild(btn);
  }
}

function startLevel(selectedLevel) {
  level = selectedLevel;
  score = 0;
  correctCount = 0;
  targetCount = level; // عدد الأهداف = المستوى
  
  document.getElementById('levelSelector').style.display = 'none';
  document.getElementById('game').style.display = 'block';
  document.getElementById('gameTitle').textContent = `${games[gameType].name} - المستوى ${level}`;
  
  setupLevel();
}

function setupLevel() {
  updateUI();
  createTargets();
  createItems();
}

function nextLevel() {
  level++;
  if (level > 6) level = 1;
  score = 0;
  correctCount = 0;
  targetCount = level;
  document.getElementById('winScreen').style.display = 'none';
  setupLevel();
}

function updateUI() {
  document.getElementById('level').textContent = level;
  document.getElementById('score').textContent = score;
  document.getElementById('target').textContent = targetCount;
}

function createTargets() {
  const container = document.getElementById('targets');
  container.innerHTML = '';
  const data = games[gameType];
  const selected = getRandomItems(data.items, targetCount);
  
  selected.forEach(item => {
    const div = document.createElement('div');
    div.className = 'target';
    div.dataset.value = item;
    
    if (gameType === 'shapes') {
      div.innerHTML = `<div class="target-shape ${item}"></div><div>${data.names[item]}</div>`;
    } else if (gameType === 'colors') {
      div.innerHTML = `<div class="target-color" style="background:${data.colors[item]};"></div><div>${data.names[item]}</div>`;
    } else {
      div.innerHTML = `<div class="target-${gameType === 'letters' ? 'letter' : 'number'}">${data.names[item]}</div>`;
    }
    
    div.addEventListener('dragover', e => e.preventDefault());
    div.addEventListener('drop', handleDrop);
    container.appendChild(div);
  });
}

function createItems() {
  const container = document.getElementById('items');
  container.innerHTML = '';
  const data = games[gameType];
  const targets = Array.from(document.querySelectorAll('.target')).map(t => t.dataset.value);
  let allItems = [];
  
  targets.forEach(t => allItems.push(t, t));
  
  const wrongCount = Math.min(targetCount + 1, data.items.length - targets.length);
  const wrong = getRandomItems(data.items.filter(i => !targets.includes(i)), wrongCount);
  allItems.push(...wrong);
  
  shuffle(allItems).forEach(item => {
    const el = document.createElement('div');
    el.className = `item ${gameType === 'shapes' ? item : gameType === 'colors' ? 'color-' + item : gameType}`;
    el.dataset.value = item;
    el.textContent = data.names[item];
    el.draggable = true;
    el.addEventListener('dragstart', dragStart);
    el.addEventListener('dragend', dragEnd);
    container.appendChild(el);
  });
}

function dragStart(e) {
  e.dataTransfer.setData('value', this.dataset.value);
  setTimeout(() => this.style.opacity = '0.5', 0);
}

function dragEnd() {
  this.style.opacity = '1';
}

function handleDrop(e) {
  e.preventDefault();
  const val = e.dataTransfer.getData('value');
  const target = this.dataset.value;
  const targetRect = this.getBoundingClientRect();

  if (val === target) {
    // صح!
    this.classList.add('correct');
    this.classList.remove('error'); // إزالة أي خطأ سابق
    score++;
    correctCount++;
    updateUI();
    
    createParticles(targetRect.left + 70, targetRect.top + 70);
    playSound(true);
    
    const item = document.querySelector(`.item[data-value="${val}"]`);
    if (item) item.remove();
    
    if (correctCount >= targetCount) {
      document.getElementById('finalScore').textContent = score;
      document.getElementById('finalLevel').textContent = level;
      setTimeout(() => showWinScreen(), 800);
    }
  } else {
    // خطأ!
    playSound(false);
    
    // إضافة تأثير الخطأ
    this.classList.add('error');
    setTimeout(() => this.classList.remove('error'), 600);
    
    // إنشاء علامة X
    const error = document.createElement('div');
    error.className = 'error-mark';
    error.textContent = 'X';
    error.style.left = (targetRect.left + targetRect.width / 2) + 'px';
    error.style.top = (targetRect.top + targetRect.height / 2) + 'px';
    document.body.appendChild(error);
    
    // حذف العلامة بعد الأنيميشن
    setTimeout(() => error.remove(), 1500);
  }
}

function createParticles(x, y) {
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = (x + Math.random() * 60 - 30) + 'px';
    p.style.top = (y + Math.random() * 60 - 30) + 'px';
    document.getElementById('particles').appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
}

function playSound(correct) {
  const audio = new Audio();
  audio.src = correct 
    ? 'https://assets.mixkit.co/sfx/preview/mixkit-achievement-bell-600.mp3'
    : 'https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-783.mp3';
  audio.volume = 0.6;
  audio.play().catch(() => {});
}

function showWinScreen() {
  document.getElementById('winScreen').style.display = 'block';
  playSound(true);
}

function getRandomItems(arr, n) {
  const shuffled = arr.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, n);
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

backToMenu();