import { jobs } from './content.js';
import { createCloudApi } from './cloud-save.js';

const STORAGE_KEY = 'skill-city-delivery-save-v1';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const cloud = createCloudApi();

const ui = {
  jobTitle: document.getElementById('job-title'),
  jobSubject: document.getElementById('job-subject'),
  correct: document.getElementById('stat-correct'),
  deliveries: document.getElementById('stat-deliveries'),
  combo: document.getElementById('stat-combo'),
  score: document.getElementById('stat-score'),
  phaseBadge: document.getElementById('phase-badge'),
  phaseText: document.getElementById('phase-text'),
  progressText: document.getElementById('progress-text'),
  progressFill: document.getElementById('progress-fill'),
  toast: document.getElementById('toast'),
  saveMode: document.getElementById('save-mode'),
  email: document.getElementById('email'),
  password: document.getElementById('password'),
  signupBtn: document.getElementById('signup-btn'),
  loginBtn: document.getElementById('login-btn'),
  saveBtn: document.getElementById('save-btn'),
  logoutBtn: document.getElementById('logout-btn'),
};

const keys = new Set();
const road = { x: 250, w: 780, y1: 60, y2: 660 };
const laneCenters = [road.x + 170, road.x + road.w / 2, road.x + road.w - 170];

const state = {
  score: 0,
  correct: 0,
  deliveries: 0,
  combo: 0,
  currentJobIndex: 0,
  phase: 'gate',
  gateResolved: false,
  savedAt: null,
};

const car = {
  x: laneCenters[1],
  y: 620,
  vx: 0,
  vy: 0,
  angle: 0,
  width: 54,
  height: 96,
  maxSpeed: 5.2,
};

const gate = {
  y: 290,
  height: 95,
};

const delivery = {
  x: laneCenters[1] - 55,
  y: 110,
  w: 110,
  h: 78,
};

let obstacles = [];
let toastTimer = null;
let cameraStripeOffset = 0;
let lastTimestamp = 0;

function defaultSave() {
  return {
    score: 0,
    correct: 0,
    deliveries: 0,
    combo: 0,
    currentJobIndex: 0,
  };
}

function loadLocal() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultSave();
  } catch {
    return defaultSave();
  }
}

function persistLocal() {
  const payload = exportState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  state.savedAt = new Date().toISOString();
}

function exportState() {
  return {
    score: state.score,
    correct: state.correct,
    deliveries: state.deliveries,
    combo: state.combo,
    currentJobIndex: state.currentJobIndex,
  };
}

function hydrateSave(save) {
  const data = { ...defaultSave(), ...(save || {}) };
  state.score = data.score;
  state.correct = data.correct;
  state.deliveries = data.deliveries;
  state.combo = data.combo;
  state.currentJobIndex = Math.min(data.currentJobIndex, jobs.length - 1);
  startJob(state.currentJobIndex);
}

function resetCar() {
  car.x = laneCenters[1];
  car.y = 620;
  car.vx = 0;
  car.vy = 0;
  car.angle = 0;
}

function currentJob() {
  return jobs[state.currentJobIndex];
}

function startJob(index) {
  state.currentJobIndex = index;
  state.phase = 'gate';
  state.gateResolved = false;
  resetCar();
  createTraffic();
  updateUI();
}

function nextJob() {
  if (state.currentJobIndex < jobs.length - 1) {
    startJob(state.currentJobIndex + 1);
    persistLocal();
    showToast('Uusi keikka avattu.');
  } else {
    state.phase = 'complete';
    persistLocal();
    updateUI();
    showToast('Kaikki demokeikat suoritettu!');
  }
}

function createTraffic() {
  obstacles = Array.from({ length: 8 }, (_, i) => ({
    lane: i % 3,
    x: laneCenters[i % 3] - 26,
    y: 120 + i * 82,
    w: 52,
    h: 92,
    speed: 1 + Math.random() * 1.5,
    color: i % 2 === 0 ? '#7aa2ff' : '#ffd166',
  }));
}

function updateUI() {
  const job = currentJob();
  ui.jobTitle.textContent = job?.title ?? 'Valmis';
  ui.jobSubject.textContent = job?.subject ?? '–';
  ui.correct.textContent = String(state.correct);
  ui.deliveries.textContent = String(state.deliveries);
  ui.combo.textContent = `x${state.combo}`;
  ui.score.textContent = String(state.score);
  ui.progressText.textContent = `${Math.min(state.currentJobIndex + 1, jobs.length)} / ${jobs.length}`;
  ui.progressFill.style.width = `${((state.currentJobIndex + (state.phase === 'complete' ? 1 : 0)) / jobs.length) * 100}%`;
  ui.saveMode.textContent = cloud.enabled ? 'Paikallinen + pilvi mahdollinen' : 'Paikallinen';

  if (state.phase === 'gate') {
    ui.phaseBadge.textContent = 'Ajossa';
    ui.phaseText.textContent = job.prompt;
  } else if (state.phase === 'delivery') {
    ui.phaseBadge.textContent = 'Toimitus';
    ui.phaseText.textContent = job.deliveryLabel;
  } else if (state.phase === 'complete') {
    ui.phaseBadge.textContent = 'Valmis';
    ui.phaseText.textContent = 'Demo läpäisty. Lisää keikkoja voi lisätä content.js-tiedostoon.';
  }
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ui.toast.classList.add('hidden'), 2600);
}

function handleInput() {
  const accel = 0.18;
  if (keys.has('ArrowUp') || keys.has('w')) car.vy -= accel;
  if (keys.has('ArrowDown') || keys.has('s')) car.vy += accel;
  if (keys.has('ArrowLeft') || keys.has('a')) car.vx -= accel * 1.1;
  if (keys.has('ArrowRight') || keys.has('d')) car.vx += accel * 1.1;

  car.vx *= 0.95;
  car.vy *= 0.95;
  car.vx = Math.max(-car.maxSpeed, Math.min(car.maxSpeed, car.vx));
  car.vy = Math.max(-car.maxSpeed, Math.min(car.maxSpeed, car.vy));

  car.x += car.vx;
  car.y += car.vy;
  car.x = Math.max(road.x + 40, Math.min(road.x + road.w - 40, car.x));
  car.y = Math.max(70, Math.min(640, car.y));
  car.angle = car.vx * 0.06;
}

function updateTraffic() {
  for (const obs of obstacles) {
    obs.y += obs.speed;
    if (obs.y > 760) {
      obs.y = -120;
      obs.lane = Math.floor(Math.random() * 3);
      obs.x = laneCenters[obs.lane] - 26;
    }
    if (rectHit(car.x - 24, car.y - 42, 48, 84, obs.x, obs.y, obs.w, obs.h)) {
      state.combo = 0;
      state.score = Math.max(0, state.score - 15);
      car.vx *= -0.8;
      car.vy = 3;
      showToast('Kolari! Menetit pisteitä.');
      persistLocal();
    }
  }
}

function resolveGateIfNeeded() {
  if (state.phase !== 'gate' || state.gateResolved) return;
  if (car.y > gate.y + gate.height || car.y < gate.y - 20) return;

  const selectedLane = nearestLane(car.x);
  state.gateResolved = true;
  const job = currentJob();

  if (selectedLane === job.correctLane) {
    state.correct += 1;
    state.score += 100 + state.combo * 10;
    state.combo += 1;
    state.phase = 'delivery';
    showToast(job.successText);
  } else {
    state.score = Math.max(0, state.score - 30);
    state.combo = 0;
    car.y = 520;
    state.gateResolved = false;
    showToast(`Väärä kaista. ${job.explain}`);
  }
  persistLocal();
  updateUI();
}

function resolveDeliveryIfNeeded() {
  if (state.phase !== 'delivery') return;
  if (rectHit(car.x - 26, car.y - 44, 52, 88, delivery.x, delivery.y, delivery.w, delivery.h)) {
    state.deliveries += 1;
    state.score += 150 + state.combo * 10;
    persistLocal();
    updateUI();
    showToast('Toimitus valmis.');
    nextJob();
  }
}

function nearestLane(x) {
  let idx = 0;
  let best = Infinity;
  laneCenters.forEach((center, i) => {
    const d = Math.abs(center - x);
    if (d < best) {
      best = d;
      idx = i;
    }
  });
  return idx;
}

function rectHit(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function drawBackground() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, '#1a2443');
  sky.addColorStop(1, '#121b34');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // City blocks
  drawBlock(40, 40, 170, 260, '#23345f');
  drawBlock(40, 340, 170, 340, '#1a8f7a');
  drawBlock(1070, 40, 170, 220, '#6c5ce7');
  drawBlock(1070, 300, 170, 380, '#345995');
  drawBlock(250, 40, 780, 100, '#16213d');
  drawBlock(250, 580, 780, 100, '#16213d');

  // Road
  ctx.fillStyle = '#232a3d';
  roundedRect(road.x, road.y1, road.w, road.y2 - road.y1, 28);
  ctx.fill();

  // Lane markers
  cameraStripeOffset = (cameraStripeOffset + 8) % 50;
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 6;
  ctx.setLineDash([24, 22]);
  ctx.lineDashOffset = -cameraStripeOffset;
  [road.x + road.w / 3, road.x + road.w * 2 / 3].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(x, road.y1 + 20);
    ctx.lineTo(x, road.y2 - 20);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // glow lines
  ctx.strokeStyle = 'rgba(99,230,190,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(road.x + 2, road.y1 + 2, road.w - 4, road.y2 - road.y1 - 4);
}

function drawBlock(x, y, w, h, color) {
  ctx.fillStyle = color;
  roundedRect(x, y, w, h, 22);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let ix = x + 18; ix < x + w - 20; ix += 36) {
    for (let iy = y + 18; iy < y + h - 20; iy += 32) {
      ctx.fillRect(ix, iy, 14, 10);
    }
  }
}

function drawGate() {
  const job = currentJob();
  if (!job || state.phase === 'complete') return;
  const gateY = gate.y;
  const laneW = road.w / 3;
  const labels = job.lanes;

  ctx.fillStyle = 'rgba(11,16,32,0.84)';
  roundedRect(310, gateY - 100, 660, 76, 18);
  ctx.fill();
  ctx.fillStyle = '#f2f5ff';
  ctx.font = '700 26px Inter, sans-serif';
  ctx.fillText(job.gateQuestion, 336, gateY - 52);

  labels.forEach((label, i) => {
    const x = road.x + i * laneW + 20;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    roundedRect(x, gateY, laneW - 40, gate.height, 18);
    ctx.fill();
    ctx.strokeStyle = i === job.correctLane ? 'rgba(99,230,190,0.55)' : 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    roundedRect(x, gateY, laneW - 40, gate.height, 18);
    ctx.stroke();
    ctx.fillStyle = '#f2f5ff';
    ctx.font = '700 24px Inter, sans-serif';
    ctx.fillText(label, x + 18, gateY + 54);
  });
}

function drawDelivery() {
  if (state.phase !== 'delivery') return;
  const pulse = 0.55 + Math.sin(Date.now() / 180) * 0.12;
  ctx.fillStyle = `rgba(99,230,190,${pulse})`;
  roundedRect(delivery.x, delivery.y, delivery.w, delivery.h, 20);
  ctx.fill();
  ctx.fillStyle = '#071019';
  ctx.font = '700 20px Inter, sans-serif';
  ctx.fillText('DROP', delivery.x + 24, delivery.y + 46);
}

function drawTraffic() {
  for (const obs of obstacles) {
    drawVehicle(obs.x + obs.w / 2, obs.y + obs.h / 2, obs.w, obs.h, 0, obs.color);
  }
}

function drawPlayer() {
  drawVehicle(car.x, car.y, car.width, car.height, car.angle, '#63e6be');
}

function drawVehicle(cx, cy, w, h, angle, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 10, w * 0.48, h * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  roundedRect(-w / 2, -h / 2, w, h, 16);
  ctx.fill();

  ctx.fillStyle = '#09111c';
  roundedRect(-w / 2 + 8, -h / 2 + 16, w - 16, h - 34, 12);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillRect(-w / 2 + 12, -h / 2 + 8, w - 24, 8);
  ctx.restore();
}

function drawHudOverlay() {
  if (state.phase === 'complete') {
    ctx.fillStyle = 'rgba(7,12,24,0.76)';
    roundedRect(270, 230, 740, 220, 28);
    ctx.fill();
    ctx.fillStyle = '#f2f5ff';
    ctx.font = '700 48px Inter, sans-serif';
    ctx.fillText('Demo valmis', 520, 300);
    ctx.font = '400 24px Inter, sans-serif';
    ctx.fillText('Lisää uusia oppiaineiden keikkoja content.js-tiedostoon.', 390, 350);
    ctx.fillText('Nykyinen tallennus säilyy selaimessa automaattisesti.', 390, 390);
  }
}

function roundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function frame(ts) {
  const dt = Math.min(32, ts - lastTimestamp);
  lastTimestamp = ts;

  handleInput(dt);
  if (state.phase !== 'complete') {
    updateTraffic();
    resolveGateIfNeeded();
    resolveDeliveryIfNeeded();
  }

  drawBackground();
  drawGate();
  drawDelivery();
  drawTraffic();
  drawPlayer();
  drawHudOverlay();

  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (event) => {
  keys.add(event.key);
  if (event.key.toLowerCase() === 'r') {
    startJob(state.currentJobIndex);
    showToast('Keikka aloitettu uudelleen.');
  }
});
window.addEventListener('keyup', (event) => keys.delete(event.key));

ui.signupBtn.addEventListener('click', async () => {
  try {
    if (!cloud.enabled) throw new Error('Lisää config.js, jos haluat pilvitallennuksen.');
    await cloud.signUp(ui.email.value, ui.password.value);
    showToast('Tarkista sähköposti ja vahvista käyttäjä tarvittaessa.');
  } catch (error) {
    showToast(error.message || 'Rekisteröinti epäonnistui.');
  }
});

ui.loginBtn.addEventListener('click', async () => {
  try {
    if (!cloud.enabled) throw new Error('Lisää config.js, jos haluat pilvitallennuksen.');
    await cloud.signIn(ui.email.value, ui.password.value);
    const cloudSave = await cloud.load();
    if (cloudSave) {
      hydrateSave(cloudSave);
      persistLocal();
      showToast('Pilvitallennus ladattu.');
    } else {
      await cloud.save(exportState());
      showToast('Kirjautuminen onnistui. Uusi pilvitallennus luotu.');
    }
  } catch (error) {
    showToast(error.message || 'Kirjautuminen epäonnistui.');
  }
});

ui.saveBtn.addEventListener('click', async () => {
  try {
    if (!cloud.enabled) throw new Error('Lisää config.js, jos haluat pilvitallennuksen.');
    await cloud.save(exportState());
    showToast('Tallennettu pilveen.');
  } catch (error) {
    showToast(error.message || 'Pilvitallennus epäonnistui.');
  }
});

ui.logoutBtn.addEventListener('click', async () => {
  try {
    await cloud.signOut();
    showToast('Kirjauduit ulos.');
  } catch {
    showToast('Uloskirjautuminen epäonnistui.');
  }
});

hydrateSave(loadLocal());
requestAnimationFrame(frame);
