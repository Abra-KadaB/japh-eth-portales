/**
 * JAPH & ETH: Portales, patas y problemas
 * Prototipo jugable: plataformas 2D, combate, rescates y portal de salida.
 *
 * Controles: A/D o flechas para moverte, Espacio para saltar (doble salto),
 * J o X para golpear, R para reiniciar el nivel.
 */

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 960;
const H = 540;

const COLORS = {
  ink: '#1A1124',
  purple: '#6A2B9E',
  green: '#2BCA4B',
  greenText: '#1B7E2F',
  gold: '#F5B041',
  coral: '#FF6B6B',
  lavender: '#F4F1F8',
  paper: '#FFFFFF',
  mist: '#E4DBF0',
};

const GRAVITY = 1900;
const MOVE_SPEED = 340;
const JUMP_SPEED = 640;
const DOUBLE_JUMP_SPEED = 580;
const MAX_FALL = 1200;

// ---------------------------------------------------------------------------
// Niveles
// ---------------------------------------------------------------------------
const LEVELS = [
  {
    name: 'Adatan, tejado roto',
    width: 3400,
    spawn: { x: 80, y: 380 },
    platforms: [
      { x: 0, y: 470, w: 620, h: 70 },
      { x: 700, y: 430, w: 220, h: 110 },
      { x: 1000, y: 380, w: 180, h: 160 },
      { x: 1260, y: 470, w: 300, h: 70 },
      { x: 1620, y: 420, w: 160, h: 120 },
      { x: 1860, y: 340, w: 200, h: 200 },
      { x: 2140, y: 470, w: 260, h: 70 },
      { x: 2480, y: 400, w: 180, h: 140 },
      { x: 2740, y: 470, w: 660, h: 70 },
      { x: 1180, y: 250, w: 140, h: 24 },
      { x: 2380, y: 260, w: 150, h: 24 },
    ],
    enemies: [
      { x: 760, y: 386, minX: 710, maxX: 880, speed: 70 },
      { x: 1300, y: 426, minX: 1270, maxX: 1520, speed: 90 },
      { x: 2180, y: 426, minX: 2150, maxX: 2360, speed: 80 },
      { x: 2800, y: 426, minX: 2760, maxX: 3000, speed: 100 },
    ],
    orbs: [
      { x: 300, y: 400 }, { x: 360, y: 400 }, { x: 420, y: 400 },
      { x: 780, y: 360 }, { x: 1050, y: 310 }, { x: 1240, y: 200 },
      { x: 1340, y: 400 }, { x: 1460, y: 400 }, { x: 1660, y: 350 },
      { x: 1900, y: 270 }, { x: 2440, y: 190 }, { x: 2860, y: 400 },
      { x: 2960, y: 400 },
    ],
    cages: [
      { x: 1080, y: 320 },
      { x: 1930, y: 280 },
    ],
    portal: { x: 3260, y: 340 },
  },
  {
    name: 'La biblioteca que respira',
    width: 3600,
    spawn: { x: 70, y: 380 },
    platforms: [
      { x: 0, y: 470, w: 520, h: 70 },
      { x: 600, y: 400, w: 200, h: 140 },
      { x: 880, y: 330, w: 180, h: 210 },
      { x: 1140, y: 470, w: 240, h: 70 },
      { x: 1440, y: 380, w: 170, h: 160 },
      { x: 1700, y: 300, w: 190, h: 240 },
      { x: 1980, y: 470, w: 220, h: 70 },
      { x: 2280, y: 390, w: 180, h: 150 },
      { x: 2540, y: 300, w: 160, h: 240 },
      { x: 2800, y: 470, w: 800, h: 70 },
      { x: 940, y: 220, w: 150, h: 22 },
      { x: 2320, y: 230, w: 160, h: 22 },
    ],
    enemies: [
      { x: 650, y: 356, minX: 610, maxX: 780, speed: 85 },
      { x: 1200, y: 426, minX: 1150, maxX: 1360, speed: 95 },
      { x: 2020, y: 426, minX: 1990, maxX: 2180, speed: 75 },
      { x: 2860, y: 426, minX: 2820, maxX: 3120, speed: 105 },
      { x: 2560, y: 256, minX: 2545, maxX: 2680, speed: 70 },
    ],
    orbs: [
      { x: 260, y: 400 }, { x: 330, y: 400 }, { x: 660, y: 340 },
      { x: 960, y: 170 }, { x: 990, y: 280 }, { x: 1220, y: 400 },
      { x: 1480, y: 320 }, { x: 1760, y: 240 }, { x: 2060, y: 400 },
      { x: 2350, y: 330 }, { x: 2400, y: 180 }, { x: 2620, y: 240 },
      { x: 2960, y: 400 }, { x: 3080, y: 400 },
    ],
    cages: [
      { x: 1500, y: 300 },
      { x: 2380, y: 300 },
      { x: 2640, y: 210 },
    ],
    portal: { x: 3440, y: 340 },
  },
];

// ---------------------------------------------------------------------------
// Estado
// ---------------------------------------------------------------------------
const input = { left: false, right: false, jump: false, attack: false };
const keys = new Set();

let state = 'title';
let levelIndex = 0;
let level = null;
let player = null;
let eth = null;
let camera = 0;
let particles = [];
let floaters = [];
let orbs = [];
let enemies = [];
let cages = [];
let freed = [];
let portal = null;
let stats = { orbs: 0, totalOrbs: 0, rescued: 0, totalCages: 0, hits: 0 };
let time = 0;
let message = null;

// ---------------------------------------------------------------------------
// Audio sencillo (WebAudio)
// ---------------------------------------------------------------------------
let audioCtx = null;
let audioOn = true;

function beep(freq, duration = 0.08, type = 'square', gain = 0.03) {
  if (!audioOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.value = gain;
    amp.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (error) {
    audioOn = false;
  }
}

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function burst(x, y, color, count = 10, spread = 180) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * spread;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0.5 + Math.random() * 0.4,
      maxLife: 0.9,
      color,
      size: 3 + Math.random() * 4,
    });
  }
}

function floatText(x, y, text, color) {
  floaters.push({ x, y, text, color, life: 1.1 });
}

// ---------------------------------------------------------------------------
// Carga de nivel
// ---------------------------------------------------------------------------
function loadLevel(index) {
  levelIndex = index;
  level = LEVELS[index];
  camera = 0;
  particles = [];
  floaters = [];
  message = null;
  time = 0;

  player = {
    x: level.spawn.x,
    y: level.spawn.y,
    w: 36,
    h: 48,
    vx: 0,
    vy: 0,
    onGround: false,
    jumps: 0,
    facing: 1,
    attackTimer: 0,
    invulnerable: 0,
    coyote: 0,
    jumpBuffer: 0,
    dead: false,
  };

  eth = { x: player.x - 40, y: player.y - 30, bob: 0 };

  orbs = level.orbs.map((orb) => ({ ...orb, r: 9, taken: false, phase: Math.random() * 6 }));
  enemies = level.enemies.map((enemy) => ({
    ...enemy,
    y: enemy.y,
    w: 34,
    h: 34,
    dir: 1,
    alive: true,
    phase: Math.random() * 6,
  }));
  cages = level.cages.map((cage) => ({ ...cage, w: 44, h: 56, freed: false }));
  freed = [];
  portal = { ...level.portal, w: 76, h: 120, open: false, spin: 0 };

  stats = {
    orbs: 0,
    totalOrbs: orbs.length,
    rescued: 0,
    totalCages: cages.length,
    hits: 0,
  };

  state = 'playing';
}

// ---------------------------------------------------------------------------
// Entrada
// ---------------------------------------------------------------------------
const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  Space: 'jump', ArrowUp: 'jump', KeyW: 'jump',
  KeyJ: 'attack', KeyX: 'attack', KeyK: 'attack',
};

window.addEventListener('keydown', (event) => {
  if (KEYMAP[event.code]) {
    event.preventDefault();
    if (!keys.has(event.code) && KEYMAP[event.code] === 'jump') {
      player && (player.jumpBuffer = 0.12);
    }
    keys.add(event.code);
    input[KEYMAP[event.code]] = true;
  }
  if (event.code === 'KeyR' && (state === 'playing' || state === 'won')) loadLevel(levelIndex);
  if (event.code === 'Enter') {
    if (state === 'title') loadLevel(0);
    else if (state === 'clear') loadLevel(Math.min(levelIndex + 1, LEVELS.length - 1));
    else if (state === 'won') { state = 'title'; levelIndex = 0; }
  }
  if (event.code === 'KeyM') audioOn = !audioOn;
});

window.addEventListener('keyup', (event) => {
  if (KEYMAP[event.code]) {
    keys.delete(event.code);
    input[KEYMAP[event.code]] = false;
  }
});

// ---------------------------------------------------------------------------
// Física
// ---------------------------------------------------------------------------
function moveAndCollide(entity, dt) {
  entity.x += entity.vx * dt;
  for (const platform of level.platforms) {
    if (overlaps(entity, platform)) {
      if (entity.vx > 0) entity.x = platform.x - entity.w;
      else if (entity.vx < 0) entity.x = platform.x + platform.w;
      entity.vx = 0;
    }
  }
  entity.x = clamp(entity.x, 0, level.width - entity.w);

  entity.y += entity.vy * dt;
  entity.onGround = false;
  for (const platform of level.platforms) {
    if (overlaps(entity, platform)) {
      if (entity.vy > 0) {
        entity.y = platform.y - entity.h;
        entity.vy = 0;
        entity.onGround = true;
      } else if (entity.vy < 0) {
        entity.y = platform.y + platform.h;
        entity.vy = 0;
      }
    }
  }
}

function updatePlayer(dt) {
  const p = player;
  const accel = p.onGround ? 2600 : 1800;
  const target = (input.right ? 1 : 0) - (input.left ? 1 : 0);

  if (target !== 0) {
    p.vx += target * accel * dt;
    p.facing = target;
  } else {
    p.vx -= p.vx * Math.min(1, (p.onGround ? 12 : 4) * dt);
  }
  p.vx = clamp(p.vx, -MOVE_SPEED, MOVE_SPEED);

  p.coyote = p.onGround ? 0.09 : Math.max(0, p.coyote - dt);
  p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);

  if (p.jumpBuffer > 0 && (p.coyote > 0 || p.jumps < 2)) {
    const isDouble = p.coyote <= 0;
    p.vy = -(isDouble ? DOUBLE_JUMP_SPEED : JUMP_SPEED);
    p.jumps = isDouble ? 2 : 1;
    p.jumpBuffer = 0;
    p.coyote = 0;
    beep(isDouble ? 620 : 480, 0.09, 'square');
    burst(p.x + p.w / 2, p.y + p.h, COLORS.green, 6, 90);
  }
  if (p.onGround) p.jumps = 0;

  if (!input.jump && p.vy < -180) p.vy += 2200 * dt;

  p.vy = Math.min(p.vy + GRAVITY * dt, MAX_FALL);
  moveAndCollide(p, dt);

  p.attackTimer = Math.max(0, p.attackTimer - dt);
  p.invulnerable = Math.max(0, p.invulnerable - dt);

  if (input.attack && p.attackTimer <= 0) {
    p.attackTimer = 0.22;
    beep(300, 0.07, 'sawtooth', 0.025);
    const hitbox = {
      x: p.facing > 0 ? p.x + p.w - 4 : p.x - 34,
      y: p.y + 8,
      w: 38,
      h: p.h - 14,
    };
    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      if (overlaps(hitbox, { x: enemy.x, y: enemy.y, w: enemy.w, h: enemy.h })) {
        enemy.alive = false;
        stats.hits += 1;
        burst(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, COLORS.purple, 16, 220);
        floatText(enemy.x, enemy.y - 10, '¡error corregido!', COLORS.purple);
        beep(180, 0.14, 'square', 0.035);
      }
    }
  }

  if (p.y > H + 200) {
    p.dead = true;
    loadLevel(levelIndex);
  }
}

function updateEnemies(dt) {
  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    enemy.phase += dt * 6;
    enemy.x += enemy.dir * enemy.speed * dt;
    if (enemy.x <= enemy.minX) { enemy.x = enemy.minX; enemy.dir = 1; }
    if (enemy.x + enemy.w >= enemy.maxX) { enemy.x = enemy.maxX - enemy.w; enemy.dir = -1; }

    if (player.invulnerable <= 0 && overlaps(player, { x: enemy.x, y: enemy.y, w: enemy.w, h: enemy.h })) {
      player.invulnerable = 1.1;
      player.vx = player.x < enemy.x ? -320 : 320;
      player.vy = -380;
      beep(140, 0.18, 'sawtooth', 0.04);
      burst(player.x + player.w / 2, player.y + player.h / 2, COLORS.coral, 10, 160);
    }
  }
}

function updateCollectibles(dt) {
  const p = player;

  for (const orb of orbs) {
    if (orb.taken) continue;
    orb.phase += dt * 3;
    const box = { x: orb.x - orb.r, y: orb.y - orb.r, w: orb.r * 2, h: orb.r * 2 };
    if (overlaps(p, box)) {
      orb.taken = true;
      stats.orbs += 1;
      burst(orb.x, orb.y, COLORS.gold, 8, 140);
      beep(880 + Math.random() * 120, 0.07, 'triangle', 0.02);
    }
  }

  for (const cage of cages) {
    if (cage.freed) continue;
    if (overlaps(p, cage)) {
      cage.freed = true;
      stats.rescued += 1;
      freed.push({ x: cage.x + cage.w / 2, y: cage.y + 10, bob: Math.random() * 6 });
      burst(cage.x + cage.w / 2, cage.y + cage.h / 2, COLORS.green, 14, 200);
      floatText(cage.x - 10, cage.y - 14, '¡gracias!', COLORS.greenText);
      beep(520, 0.12, 'triangle', 0.03);
      if (stats.rescued === stats.totalCages) {
        portal.open = true;
        floatText(portal.x - 20, portal.y - 24, 'el portal se abre', COLORS.purple);
        beep(760, 0.3, 'sine', 0.03);
      }
    }
  }

  portal.spin += dt * 1.4;
  for (const citizen of freed) {
    citizen.bob += dt * 2;
    citizen.y -= dt * 22;
  }

  if (portal.open && overlaps(p, portal)) {
    if (levelIndex < LEVELS.length - 1) {
      state = 'clear';
      message = 'Nivel superado';
      beep(660, 0.35, 'sine', 0.03);
    } else {
      state = 'won';
      beep(880, 0.5, 'sine', 0.03);
    }
  }
}

function updateCompanion(dt) {
  eth.bob += dt * 4;
  const targetX = player.x - 34 * player.facing;
  const targetY = player.y - 26 + Math.sin(eth.bob) * 8;
  eth.x += (targetX - eth.x) * Math.min(1, 6 * dt);
  eth.y += (targetY - eth.y) * Math.min(1, 6 * dt);
}

function updateEffects(dt) {
  particles = particles.filter((p) => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 900 * dt;
    return p.life > 0;
  });
  floaters = floaters.filter((f) => {
    f.life -= dt;
    f.y -= dt * 34;
    return f.life > 0;
  });
}

function updateCamera(dt) {
  const target = clamp(player.x + player.w / 2 - W * 0.42, 0, Math.max(0, level.width - W));
  camera += (target - camera) * Math.min(1, 8 * dt);
}

// ---------------------------------------------------------------------------
// Dibujo
// ---------------------------------------------------------------------------
function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, COLORS.lavender);
  gradient.addColorStop(0.55, '#E9E1F4');
  gradient.addColorStop(1, '#DCD2EC');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // Islas flotantes de fondo con paralaje.
  ctx.save();
  for (let i = 0; i < 8; i += 1) {
    const depth = 0.18 + (i % 3) * 0.12;
    const baseX = i * 520 - camera * depth;
    const x = ((baseX % (level.width + 600)) + level.width + 600) % (level.width + 600) - 200;
    const y = 120 + (i % 4) * 70 + Math.sin(time * 0.6 + i) * 8;
    const w = 150 + (i % 3) * 60;
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#C9BADC';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - 26, y + 34);
    ctx.lineTo(x + w / 2, y + 54);
    ctx.lineTo(x + 26, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = COLORS.green;
    ctx.fillRect(x, y - 6, w, 7);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Nebulosa superior.
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = COLORS.purple;
  ctx.beginPath();
  ctx.ellipse(W * 0.72, -40, 420, 180, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlatforms() {
  for (const platform of level.platforms) {
    const x = platform.x - camera;
    if (x + platform.w < -40 || x > W + 40) continue;
    ctx.fillStyle = COLORS.paper;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.rect(x, platform.y, platform.w, platform.h);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.green;
    ctx.fillRect(x, platform.y, platform.w, 6);
  }
}

function drawPortal() {
  const x = portal.x - camera;
  if (x + 200 < 0 || x > W + 200) return;
  const cx = x + portal.w / 2;
  const cy = portal.y + portal.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 4; i += 1) {
    const radius = 28 + i * 12;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 0.62, radius, Math.sin(portal.spin + i) * 0.12, 0, Math.PI * 2);
    ctx.strokeStyle = portal.open ? (i % 2 ? COLORS.green : COLORS.purple) : '#C6BBD6';
    ctx.lineWidth = portal.open ? 5 : 3;
    ctx.stroke();
  }
  if (portal.open) {
    ctx.globalAlpha = 0.25 + Math.sin(time * 4) * 0.08;
    ctx.fillStyle = COLORS.green;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 60, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (!portal.open) {
    ctx.fillStyle = COLORS.purple;
    ctx.font = '600 14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('rescata a todos', cx, cy + 96);
  }
}

function drawOrbs() {
  for (const orb of orbs) {
    if (orb.taken) continue;
    const x = orb.x - camera;
    if (x < -30 || x > W + 30) continue;
    const y = orb.y + Math.sin(orb.phase) * 4;
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(x, y, orb.r + 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = COLORS.gold;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, orb.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.paper;
    ctx.beginPath();
    ctx.arc(x - 3, y - 3, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCages() {
  for (const cage of cages) {
    if (cage.freed) continue;
    const x = cage.x - camera;
    if (x < -80 || x > W + 80) continue;
    ctx.save();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(106, 43, 158, 0.18)';
    ctx.beginPath();
    ctx.roundRect(x, cage.y, cage.w, cage.h, 8);
    ctx.fill();
    ctx.stroke();
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + (cage.w / 4) * i, cage.y + 4);
      ctx.lineTo(x + (cage.w / 4) * i, cage.y + cage.h - 4);
      ctx.stroke();
    }
    // Habitante asustado dentro.
    ctx.fillStyle = COLORS.paper;
    ctx.beginPath();
    ctx.arc(x + cage.w / 2, cage.y + 26, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(x + cage.w / 2 - 4, cage.y + 24, 1.8, 0, Math.PI * 2);
    ctx.arc(x + cage.w / 2 + 4, cage.y + 24, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const citizen of freed) {
    const x = citizen.x - camera;
    ctx.save();
    ctx.globalAlpha = clamp(citizen.y < 40 ? 0 : 1, 0, 1);
    ctx.fillStyle = COLORS.paper;
    ctx.strokeStyle = COLORS.green;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, citizen.y + Math.sin(citizen.bob) * 4, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawEnemies() {
  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    const x = enemy.x - camera;
    if (x < -60 || x > W + 60) continue;
    const wobble = Math.sin(enemy.phase) * 2;
    ctx.save();
    ctx.translate(x + enemy.w / 2, enemy.y + enemy.h / 2 + wobble);
    ctx.fillStyle = COLORS.purple;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, enemy.w / 2, enemy.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.paper;
    ctx.beginPath();
    ctx.arc(-5, -4, 5.5, 0, Math.PI * 2);
    ctx.arc(7, -4, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(-5 + enemy.dir * 1.5, -4, 2.4, 0, Math.PI * 2);
    ctx.arc(7 + enemy.dir * 1.5, -4, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.coral;
    ctx.fillRect(-6, 7, 12, 3);
    ctx.restore();
  }
}

function drawPlayer() {
  const p = player;
  const x = p.x - camera;
  ctx.save();
  ctx.translate(x + p.w / 2, p.y + p.h / 2);
  if (p.invulnerable > 0 && Math.floor(time * 20) % 2 === 0) ctx.globalAlpha = 0.4;
  ctx.scale(p.facing, 1);

  // Cuerpo.
  ctx.fillStyle = '#3F4A33';
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-p.w / 2, -p.h / 2 + 12, p.w, p.h - 12, 7);
  ctx.fill();
  ctx.stroke();

  // Bufanda.
  ctx.fillStyle = COLORS.ink;
  ctx.beginPath();
  ctx.moveTo(-p.w / 2, -p.h / 2 + 12);
  ctx.lineTo(p.w / 2, -p.h / 2 + 12);
  ctx.lineTo(p.w / 2 - 4, -p.h / 2 + 22);
  ctx.lineTo(-p.w / 2 - 8, -p.h / 2 + 26);
  ctx.closePath();
  ctx.fill();

  // Máscara con un ojo grande.
  ctx.fillStyle = '#EFE9F6';
  ctx.beginPath();
  ctx.ellipse(0, -p.h / 2 + 4, 15, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.ellipse(1, -p.h / 2 + 4, 8, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.beginPath();
  ctx.ellipse(2, -p.h / 2 + 4, 2, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Orejas.
  ctx.fillStyle = COLORS.purple;
  ctx.beginPath();
  ctx.moveTo(-10, -p.h / 2 - 8);
  ctx.lineTo(-2, -p.h / 2 - 2);
  ctx.lineTo(-12, -p.h / 2 + 1);
  ctx.closePath();
  ctx.moveTo(10, -p.h / 2 - 8);
  ctx.lineTo(2, -p.h / 2 - 2);
  ctx.lineTo(12, -p.h / 2 + 1);
  ctx.closePath();
  ctx.fill();

  // Ataque: arco de energía.
  if (p.attackTimer > 0) {
    ctx.strokeStyle = COLORS.green;
    ctx.lineWidth = 5;
    ctx.globalAlpha = p.attackTimer / 0.22;
    ctx.beginPath();
    ctx.arc(p.w / 2, 0, 30, -0.9, 0.9);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawCompanion() {
  const x = eth.x - camera;
  ctx.save();
  ctx.translate(x, eth.y);
  ctx.fillStyle = COLORS.green;
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -10); ctx.lineTo(-7, -20);
  ctx.moveTo(4, -10); ctx.lineTo(7, -20);
  ctx.stroke();
  ctx.fillStyle = COLORS.paper;
  ctx.beginPath();
  ctx.arc(-7, -22, 4, 0, Math.PI * 2);
  ctx.arc(7, -22, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.beginPath();
  ctx.arc(-7, -22, 1.6, 0, Math.PI * 2);
  ctx.arc(7, -22, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.purple;
  ctx.beginPath();
  ctx.moveTo(-10, -2); ctx.lineTo(-22, -10); ctx.lineTo(-11, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawParticles() {
  for (const particle of particles) {
    ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x - camera, particle.y, particle.size, particle.size);
  }
  ctx.globalAlpha = 1;
  for (const floater of floaters) {
    ctx.globalAlpha = clamp(floater.life, 0, 1);
    ctx.fillStyle = floater.color;
    ctx.font = '700 16px Montserrat, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(floater.text, floater.x - camera, floater.y);
  }
  ctx.globalAlpha = 1;
}

function drawHud() {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(24, 20, 470, 54, 0);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(52, 47, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 20px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${stats.orbs}/${stats.totalOrbs}`, 70, 54);

  ctx.fillStyle = COLORS.green;
  ctx.beginPath();
  ctx.arc(176, 47, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(`${stats.rescued}/${stats.totalCages}`, 194, 54);

  ctx.fillStyle = COLORS.purple;
  ctx.font = '600 14px Inter, sans-serif';
  ctx.fillText(level.name, 262, 52);

  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.ink;
  ctx.font = '600 13px Inter, sans-serif';
  ctx.fillText('A/D mover · Espacio saltar · J golpear · R reiniciar · M sonido', W - 24, 48);
  ctx.restore();
}

function drawOverlay() {
  if (state === 'playing') return;
  ctx.save();
  ctx.fillStyle = 'rgba(26, 17, 36, 0.62)';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = COLORS.paper;
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 320, H / 2 - 150, 640, 300, 0);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.purple;
  ctx.font = '800 40px Montserrat, sans-serif';

  if (state === 'title') {
    ctx.fillText('JAPH & ETH', W / 2, H / 2 - 66);
    ctx.fillStyle = COLORS.ink;
    ctx.font = '600 22px Inter, sans-serif';
    ctx.fillText('Portales, patas y problemas', W / 2, H / 2 - 26);
    ctx.font = '400 18px Inter, sans-serif';
    ctx.fillText('Salta, golpea, rescata y cruza el portal.', W / 2, H / 2 + 16);
    ctx.fillStyle = COLORS.greenText;
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText('Pulsa ENTER para jugar', W / 2, H / 2 + 76);
  }

  if (state === 'clear') {
    ctx.fillText('Nivel superado', W / 2, H / 2 - 56);
    ctx.fillStyle = COLORS.ink;
    ctx.font = '500 20px Inter, sans-serif';
    ctx.fillText(`Orbes ${stats.orbs}/${stats.totalOrbs} · Rescates ${stats.rescued}/${stats.totalCages}`, W / 2, H / 2);
    ctx.fillStyle = COLORS.greenText;
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText('Pulsa ENTER para el siguiente nivel', W / 2, H / 2 + 66);
  }

  if (state === 'won') {
    ctx.fillText('Fin del prototipo', W / 2, H / 2 - 56);
    ctx.fillStyle = COLORS.ink;
    ctx.font = '500 20px Inter, sans-serif';
    ctx.fillText('Dos niveles, dos portales y una carcajada.', W / 2, H / 2);
    ctx.fillStyle = COLORS.greenText;
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText('Pulsa ENTER para volver al inicio', W / 2, H / 2 + 66);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Bucle principal
// ---------------------------------------------------------------------------
function render() {
  ctx.clearRect(0, 0, W, H);
  drawBackground();
  if (!level) return;
  drawPlatforms();
  drawPortal();
  drawOrbs();
  drawCages();
  drawEnemies();
  drawCompanion();
  drawPlayer();
  drawParticles();
  drawHud();
  drawOverlay();
}

let lastTime = performance.now();

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 1 / 30);
  lastTime = now;
  time += dt;

  if (state === 'playing') {
    updatePlayer(dt);
    updateEnemies(dt);
    updateCollectibles(dt);
    updateCompanion(dt);
    updateEffects(dt);
    updateCamera(dt);
  } else if (level) {
    updateEffects(dt);
    updateCamera(dt);
  }

  render();
  requestAnimationFrame(loop);
}

// Arranque: un nivel de muestra cargado detrás del título.
level = LEVELS[0];
loadLevel(0);
state = 'title';
requestAnimationFrame(loop);

document.querySelectorAll('.touch button').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();window.dispatchEvent(new KeyboardEvent('keydown',{code:k}))});b.addEventListener('pointerup',()=>window.dispatchEvent(new KeyboardEvent('keyup',{code:k})))});
document.querySelectorAll('.touch button').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.k==='Enter'&&state==='title')loadLevel(0)}));
