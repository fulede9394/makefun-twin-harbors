// Twin Harbors — spot the difference. Game state, input, HUD and the
// render loop. The two harbour pictures are painted by scene.js; the
// right one carries this level's mutations from levels.js.

import { LEVELS, PANEL_W, PANEL_H, diffTarget } from './levels.js';
import { drawScene } from './scene.js';
import { playFind, playMiss, playHint, playWin, playClick } from './audio.js';

const LEFT_X = 8;
const RIGHT_X = 632;
const TOP_Y = 0;

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const el = (id) => document.getElementById(id);
const remainEl = el('remain');
const foundEl = el('found');
const clockEl = el('clock');
const scoreEl = el('score');
const hintBtn = el('hintBtn');
const overlay = el('overlay');
const ovTitle = el('ovTitle');
const ovText = el('ovText');
const ovMain = el('ovMain');
const ovAlt = el('ovAlt');
const tabsEl = el('levelTabs');

const state = {
  levelIdx: 0,
  phase: 'menu', // menu | playing | won
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  score: 0,
  totalScore: 0,
  startedAt: 0,
  elapsedBefore: 0,
  finalSeconds: 0,
  marks: [], // {x, y, born} find bursts
  misses: [], // {x, y, born} wrong-click crosses, canvas coords
  hintKey: null,
  hintUntil: 0,
  shakeUntil: 0,
};

function level() {
  return LEVELS[state.levelIdx];
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
}

function elapsed() {
  if (state.phase === 'playing') {
    return state.elapsedBefore + (performance.now() - state.startedAt) / 1000;
  }
  return state.finalSeconds;
}

function syncHud() {
  const total = level().diffs.length;
  remainEl.textContent = String(total - state.found.size);
  foundEl.textContent = state.found.size + ' / ' + total;
  scoreEl.textContent = String(Math.max(0, state.score));
  if (state.phase === 'won') clockEl.textContent = fmtTime(state.finalSeconds);
  hintBtn.textContent = 'Hint ×' + state.hintsLeft;
  hintBtn.disabled = state.hintsLeft <= 0 || state.phase !== 'playing';
  [...tabsEl.children].forEach((btn, i) => {
    btn.classList.toggle('on', i === state.levelIdx);
  });
}

function showOverlay(title, text, mainLabel, altLabel) {
  ovTitle.textContent = title;
  ovText.textContent = text;
  ovMain.textContent = mainLabel;
  ovAlt.style.display = altLabel ? '' : 'none';
  if (altLabel) ovAlt.textContent = altLabel;
  overlay.classList.add('show');
}

function hideOverlay() {
  overlay.classList.remove('show');
}

function startLevel(idx, keepTotal) {
  state.levelIdx = idx;
  state.phase = 'playing';
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.score = 0;
  if (!keepTotal) state.totalScore = 0;
  state.elapsedBefore = 0;
  state.finalSeconds = 0;
  state.startedAt = performance.now();
  state.marks = [];
  state.misses = [];
  state.hintKey = null;
  hideOverlay();
  syncHud();
}

function showMenu() {
  state.phase = 'menu';
  showOverlay(
    'Twin Harbors',
    'Two harbour pictures, nearly twins. ' + level().diffs.length +
      ' details differ in ' + level().name.split('· ')[1] +
      ' — click a difference on either picture to ring it on both. ' +
      'Wrong clicks cost 50 points, hints cost 100. Three harbours await: dusk, market morning, and lantern night.',
    'Play ' + level().name,
    null,
  );
  syncHud();
}

function winLevel() {
  state.finalSeconds = elapsed();
  state.phase = 'won';
  const timeBonus = Math.max(0, 600 - Math.floor(state.finalSeconds) * 2);
  state.score += timeBonus;
  state.totalScore += state.score;
  playWin();
  const last = state.levelIdx === LEVELS.length - 1;
  const labels = level().diffs.map((k) => diffTarget(k).label).join('; ');
  if (last) {
    showOverlay(
      'Harbour Master!',
      'All three harbours cleared. Final level score ' + state.score +
        ' (time bonus +' + timeBonus + '), grand total ' + state.totalScore +
        ' in ' + fmtTime(state.finalSeconds) + ' with ' + state.mistakes + ' wrong clicks.',
      'Play again from Level 1',
      'Replay this level',
    );
  } else {
    showOverlay(
      'Harbour Cleared!',
      'Every difference found in ' + fmtTime(state.finalSeconds) + ' — score ' +
        state.score + ' (time bonus +' + timeBonus + '), ' + state.mistakes +
        ' wrong clicks. You spotted: ' + labels + '.',
      'Next: ' + LEVELS[state.levelIdx + 1].name,
      'Replay level',
    );
  }
  syncHud();
}

function registerFind(key) {
  state.found.add(key);
  const t = diffTarget(key);
  state.marks.push({ x: t.x, y: t.y, born: performance.now() });
  state.score += 200;
  if (state.hintKey === key) state.hintKey = null;
  playFind();
  syncHud();
  if (state.found.size === level().diffs.length) {
    setTimeout(winLevel, 650);
  }
}

function registerMiss(cx, cy) {
  state.mistakes += 1;
  state.score -= 50;
  state.misses.push({ x: cx, y: cy, born: performance.now() });
  state.shakeUntil = performance.now() + 220;
  playMiss();
  syncHud();
}

function onCanvasClick(ev) {
  if (state.phase !== 'playing') return;
  const rect = canvas.getBoundingClientRect();
  const cx = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const cy = (ev.clientY - rect.top) * (canvas.height / rect.height);
  let px = null;
  if (cx >= LEFT_X && cx < LEFT_X + PANEL_W) px = cx - LEFT_X;
  else if (cx >= RIGHT_X && cx < RIGHT_X + PANEL_W) px = cx - RIGHT_X;
  if (px === null || cy < TOP_Y || cy >= TOP_Y + PANEL_H) return;
  const py = cy - TOP_Y;
  for (const key of level().diffs) {
    if (state.found.has(key)) continue;
    const t = diffTarget(key);
    if (Math.hypot(px - t.x, py - t.y) <= t.r) {
      registerFind(key);
      return;
    }
  }
  registerMiss(cx, cy);
}

function useHint() {
  if (state.phase !== 'playing' || state.hintsLeft <= 0) return;
  const left = level().diffs.filter((k) => !state.found.has(k));
  if (!left.length) return;
  state.hintsLeft -= 1;
  state.score -= 100;
  state.hintKey = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = performance.now() + 1800;
  playHint();
  syncHud();
}

function drawPanel(x, mutated) {
  ctx.save();
  ctx.translate(x, TOP_Y);
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  drawScene(ctx, level(), mutated ? new Set(level().diffs) : new Set());
  // rings on found differences, on both panels
  const now = performance.now();
  for (const key of state.found) {
    const t = diffTarget(key);
    ctx.strokeStyle = '#ffdf5e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r * 0.82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(122,74,30,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r * 0.82 + 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  // expanding burst on the newest find
  for (const m of state.marks) {
    const age = (now - m.born) / 650;
    if (age >= 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 18 + age * 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // pulsing hint ring
  if (state.hintKey && now < state.hintUntil) {
    const t = diffTarget(state.hintKey);
    const pulse = 1 + Math.sin(now / 130) * 0.16;
    ctx.save();
    ctx.strokeStyle = '#7ee8fa';
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 9]);
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r * 1.25 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  // frame
  ctx.strokeStyle = '#0e1730';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 2, TOP_Y + 2, PANEL_W - 4, PANEL_H - 4);
}

function render() {
  const now = performance.now();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) / 220;
    ctx.translate(Math.sin(now / 18) * 5 * k, 0);
  }
  drawPanel(LEFT_X, false);
  drawPanel(RIGHT_X, true);
  // wrong-click crosses
  for (const m of state.misses) {
    const age = (now - m.born) / 700;
    if (age >= 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#ff5a4e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    const s = 15;
    ctx.beginPath();
    ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
    ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  state.marks = state.marks.filter((m) => now - m.born < 700);
  state.misses = state.misses.filter((m) => now - m.born < 750);
  if (state.phase === 'playing') clockEl.textContent = fmtTime(elapsed());
  requestAnimationFrame(render);
}

// level tabs
LEVELS.forEach((lv, i) => {
  const btn = document.createElement('button');
  btn.className = 'ghost';
  btn.textContent = lv.name;
  btn.addEventListener('click', () => { playClick(); startLevel(i, false); });
  tabsEl.appendChild(btn);
});

canvas.addEventListener('click', onCanvasClick);
hintBtn.addEventListener('click', useHint);
el('restartBtn').addEventListener('click', () => { playClick(); startLevel(state.levelIdx, false); });
ovMain.addEventListener('click', () => {
  playClick();
  if (state.phase === 'menu') startLevel(state.levelIdx, false);
  else if (state.levelIdx === LEVELS.length - 1) startLevel(0, false);
  else startLevel(state.levelIdx + 1, true);
});
ovAlt.addEventListener('click', () => { playClick(); startLevel(state.levelIdx, false); });

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'h' || ev.key === 'H') useHint();
  else if (ev.key === 'r' || ev.key === 'R') startLevel(state.levelIdx, false);
  else if (ev.key >= '1' && ev.key <= '3') startLevel(Number(ev.key) - 1, false);
  else if (ev.key === 'Enter' && state.phase !== 'playing') ovMain.click();
});

// Staged states for screenshots (?shot=cover|menu|night|win) and a small
// handle the playtest script uses to click real difference targets.
function stageShot(name) {
  if (name === 'menu') {
    state.levelIdx = 0;
    showMenu();
  } else if (name === 'cover') {
    startLevel(1, false);
    state.score = 600;
    state.elapsedBefore = 74;
    state.startedAt = performance.now();
    for (const key of level().diffs.slice(0, 3)) state.found.add(key);
    syncHud();
  } else if (name === 'night') {
    startLevel(2, false);
    state.score = 800;
    state.elapsedBefore = 132;
    state.startedAt = performance.now();
    for (const key of level().diffs.slice(0, 4)) state.found.add(key);
    syncHud();
  } else if (name === 'win') {
    startLevel(0, false);
    for (const key of level().diffs) state.found.add(key);
    state.score = 1000;
    state.elapsedBefore = 96;
    state.startedAt = performance.now();
    winLevel();
  }
  window.__shotReady = true;
}

window.__twin = {
  state,
  startLevel,
  targets: () => level().diffs.map((key) => ({ key, ...diffTarget(key) })),
  panelOrigins: { left: LEFT_X, right: RIGHT_X, top: TOP_Y },
};

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else showMenu();
syncHud();
requestAnimationFrame(render);
window.__gameReady = true;
