// ---------------------------------------------------------------
// Mythora cartoon kit: flat 2D cartoon characters, vehicles,
// backgrounds and effects. Everything animates with time t.
// Uses globals from reel.html: ctx, W, H, rng, lerp, clamp, ease, eout, seg, flag, txt
// ---------------------------------------------------------------
const INK = '#17110c';
const SKIN = '#c98b5e', SKIN_SH = '#a56d45';
const CAMO = ['#c8b48a', '#a8916a', '#8a7552', '#d8c79f'];
const VEST = '#6e6a45', VEST_SH = '#57543a';

function ink(w = 6) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
function fillInk(col, w = 6) { ctx.fillStyle = col; ctx.fill(); ink(w); ctx.stroke(); }

// small camo dots inside the current clip
function camoDots(x, y, w, h, seed, sz = 16) {
  const r = rng(seed);
  for (let i = 0; i < (w * h) / (sz * sz * 2.2); i++) {
    ctx.fillStyle = CAMO[1 + Math.floor(r() * 3)];
    const px = x + r() * w, py = y + r() * h, a = sz * (0.5 + r()), b = sz * (0.35 + r() * 0.5);
    ctx.beginPath(); ctx.ellipse(px, py, a, b, r() * 3, 0, 7); ctx.fill();
  }
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

// ---------------- Ali (hero) ----------------
// o: {x, y, s, t, pose: 'idle'|'aim'|'fire'|'work'|'salute'|'look', face: 1|-1, blink, recoil}
function drawAli(o) {
  const t = o.t, s = o.s || 1, face = o.face || 1;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s * face, s);
  const breathe = Math.sin(t * 2.2) * 4;
  const recoil = o.pose === 'fire' ? (Math.max(0, Math.sin(t * 30)) * 10) : 0;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 4, 120, 22, 0, 0, 7); ctx.fill();
  // legs
  const legSwing = o.pose === 'walk' ? Math.sin(t * 8) * 18 : 0;
  [[-38, legSwing], [38, -legSwing]].forEach(([lx, sw], i) => {
    ctx.save(); ctx.translate(lx, -175); ctx.rotate(sw * 0.01);
    rr(-30, 0, 60, 150, 22); ctx.save(); ctx.clip(); ctx.fillStyle = CAMO[0]; ctx.fillRect(-40, 0, 80, 160); camoDots(-40, 0, 80, 160, 11 + i, 12); ctx.restore(); ink(); ctx.stroke();
    rr(-36, 130, 78, 46, 18); fillInk('#3a2c1e');
    ctx.restore();
  });
  // torso
  ctx.save(); ctx.translate(0, breathe * 0.4);
  ctx.beginPath(); ctx.moveTo(-95, -190); ctx.quadraticCurveTo(-110, -330, -70, -360); ctx.lineTo(70, -360); ctx.quadraticCurveTo(110, -330, 95, -190); ctx.closePath();
  ctx.save(); ctx.clip(); ctx.fillStyle = CAMO[0]; ctx.fillRect(-120, -380, 240, 200); camoDots(-120, -380, 240, 200, 7, 14);
  // vest
  ctx.fillStyle = VEST; ctx.fillRect(-80, -345, 160, 150);
  ctx.fillStyle = VEST_SH; for (let i = 0; i < 3; i++) { rr(-70 + i * 50, -270, 40, 60, 8); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(20, -380, 120, 200); // cel shade
  ctx.restore(); ink(); ctx.stroke();
  // belt
  rr(-92, -205, 184, 22, 8); fillInk('#3d3220', 5);
  ctx.restore();
  // back arm (behind rifle)
  const aim = o.pose === 'aim' || o.pose === 'fire';
  const work = o.pose === 'work';
  // head
  ctx.save(); ctx.translate(0, breathe * 0.6 - recoil * 0.2);
  // neck
  rr(-28, -390, 56, 50, 14); fillInk(SKIN_SH, 5);
  // face
  ctx.beginPath(); ctx.ellipse(0, -470, 92, 100, 0, 0, 7); fillInk(SKIN);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -470, 92, 100, 0, 0, 7); ctx.clip();
  ctx.fillStyle = SKIN_SH; ctx.beginPath(); ctx.ellipse(70, -460, 60, 110, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(60,35,20,0.35)'; ctx.beginPath(); ctx.ellipse(0, -400, 80, 40, 0, 0, 7); ctx.fill(); // stubble
  ctx.restore();
  ink(6); ctx.beginPath(); ctx.ellipse(0, -470, 92, 100, 0, 0, 7); ctx.stroke();
  // ear
  ctx.beginPath(); ctx.ellipse(-88, -470, 16, 24, 0, 0, 7); fillInk(SKIN_SH, 5);
  // eyes (look slightly toward face direction)
  const bl = o.blink ? o.blink : (Math.sin(t * 1.3) > 0.985 ? 0.1 : 1);
  const lookX = o.pose === 'look' ? 8 : 4;
  [[-30, 0], [34, 1]].forEach(([ex]) => {
    ctx.save(); ctx.translate(ex, -478); ctx.scale(1, bl);
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 22, 0, 0, 7); fillInk('#ffffff', 4);
    ctx.fillStyle = '#2b1a10'; ctx.beginPath(); ctx.ellipse(lookX, 2, 10, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(lookX + 4, -3, 4, 0, 7); ctx.fill();
    ctx.restore();
  });
  // determined brows
  ink(9); ctx.beginPath(); ctx.moveTo(-52, -515); ctx.lineTo(-12, -505); ctx.moveTo(14, -505); ctx.lineTo(56, -517); ctx.stroke();
  // nose + mouth
  ink(5); ctx.beginPath(); ctx.moveTo(4, -470); ctx.quadraticCurveTo(16, -445, 2, -440); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-22, -415); ctx.quadraticCurveTo(4, o.pose === 'salute' ? -405 : -412, 28, -417); ctx.stroke();
  // helmet
  ctx.beginPath(); ctx.moveTo(-112, -505); ctx.bezierCurveTo(-110, -640, 110, -640, 112, -505); ctx.quadraticCurveTo(0, -525, -112, -505); ctx.closePath();
  ctx.save(); ctx.clip(); ctx.fillStyle = CAMO[0]; ctx.fillRect(-130, -650, 260, 160); camoDots(-130, -650, 260, 160, 3, 13);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(40, -650, 100, 160); ctx.restore();
  ink(); ctx.beginPath(); ctx.moveTo(-112, -505); ctx.bezierCurveTo(-110, -640, 110, -640, 112, -505); ctx.quadraticCurveTo(0, -525, -112, -505); ctx.closePath(); ctx.stroke();
  // goggles on helmet
  rr(-70, -585, 140, 34, 14); fillInk('#2a2a26', 5);
  ctx.fillStyle = 'rgba(120,200,255,0.6)'; rr(-62, -580, 56, 24, 10); ctx.fill(); rr(6, -580, 56, 24, 10); ctx.fill();
  // strap
  ink(7); ctx.beginPath(); ctx.moveTo(-96, -500); ctx.quadraticCurveTo(-80, -420, -30, -385); ctx.stroke();
  ctx.restore();
  // arms + rifle
  ctx.save(); ctx.translate(0, breathe * 0.4);
  const armCol = () => { ctx.save(); ctx.clip(); ctx.fillStyle = CAMO[0]; ctx.fillRect(-300, -500, 700, 400); camoDots(-300, -500, 700, 400, 21, 12); ctx.restore(); ink(); ctx.stroke(); };
  if (aim) {
    ctx.translate(-recoil, 0);
    // rifle
    ctx.save(); ctx.translate(40, -300);
    rr(-60, -18, 300, 36, 10); fillInk('#2b2b2b', 5); rr(220, -10, 90, 18, 6); fillInk('#2b2b2b', 4);
    rr(30, 14, 30, 60, 8); fillInk('#2b2b2b', 4); rr(-90, -12, 50, 40, 10); fillInk('#4a3a28', 4);
    if (o.pose === 'fire' && Math.sin(t * 30) > 0.3) muzzle(320, 0, 1);
    ctx.restore();
    // arms holding
    ctx.beginPath(); ctx.moveTo(-60, -340); ctx.quadraticCurveTo(-20, -290, 60, -285); ctx.lineTo(60, -255); ctx.quadraticCurveTo(-30, -255, -80, -310); ctx.closePath(); armCol();
    ctx.beginPath(); ctx.moveTo(60, -345); ctx.quadraticCurveTo(140, -320, 170, -300); ctx.lineTo(160, -275); ctx.quadraticCurveTo(110, -290, 50, -315); ctx.closePath(); armCol();
    ctx.beginPath(); ctx.arc(170, -290, 20, 0, 7); fillInk(SKIN, 5); ctx.beginPath(); ctx.arc(62, -272, 20, 0, 7); fillInk(SKIN, 5);
  } else if (o.pose === 'salute') {
    ctx.beginPath(); ctx.moveTo(60, -350); ctx.lineTo(120, -420); ctx.lineTo(70, -540); ctx.lineTo(45, -525); ctx.lineTo(85, -425); ctx.lineTo(40, -370); ctx.closePath(); armCol();
    ctx.beginPath(); ctx.ellipse(60, -540, 26, 18, -0.6, 0, 7); fillInk(SKIN, 5);
    ctx.beginPath(); ctx.moveTo(-80, -350); ctx.quadraticCurveTo(-120, -280, -100, -200); ctx.lineTo(-72, -205); ctx.quadraticCurveTo(-90, -280, -55, -340); ctx.closePath(); armCol();
  } else if (work) {
    // lifting a sandbag: arms move up and down
    const up = (Math.sin(t * 3) * 0.5 + 0.5) * 60;
    ctx.beginPath(); ctx.moveTo(-80, -340); ctx.lineTo(-110, -250 - up); ctx.lineTo(-80, -245 - up); ctx.lineTo(-55, -330); ctx.closePath(); armCol();
    ctx.beginPath(); ctx.moveTo(80, -340); ctx.lineTo(110, -250 - up); ctx.lineTo(80, -245 - up); ctx.lineTo(55, -330); ctx.closePath(); armCol();
    rr(-130, -300 - up, 260, 80, 34); fillInk('#c2a878'); ink(4); ctx.beginPath(); ctx.moveTo(-100, -262 - up); ctx.lineTo(100, -262 - up); ctx.stroke();
  } else {
    // idle: rifle held diagonally
    ctx.save(); ctx.translate(0, -280); ctx.rotate(-0.7);
    rr(-150, -16, 320, 32, 10); fillInk('#2b2b2b', 5); rr(-190, -12, 50, 36, 10); fillInk('#4a3a28', 4);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-80, -345); ctx.quadraticCurveTo(-110, -270, -40, -220); ctx.lineTo(-25, -245); ctx.quadraticCurveTo(-75, -280, -55, -335); ctx.closePath(); armCol();
    ctx.beginPath(); ctx.moveTo(80, -345); ctx.quadraticCurveTo(120, -330, 90, -300); ctx.lineTo(40, -330); ctx.lineTo(60, -350); ctx.closePath(); armCol();
    ctx.beginPath(); ctx.arc(-30, -232, 20, 0, 7); fillInk(SKIN, 5);
  }
  // flag patch on near shoulder
  ctx.save(); ctx.translate(face > 0 ? -82 : 82, -320); ctx.scale(face, 1); ctx.rotate(-0.1);
  ctx.fillStyle = '#ce1126'; ctx.fillRect(-26, -18, 52, 12); ctx.fillStyle = '#fff'; ctx.fillRect(-26, -6, 52, 12); ctx.fillStyle = '#000'; ctx.fillRect(-26, 6, 52, 12);
  ctx.fillStyle = '#007a3d'; ctx.fillRect(-12, -2, 24, 4);
  ink(3); ctx.strokeRect(-26, -18, 52, 36); ctx.restore();
  ctx.restore();
  ctx.restore();
}

// ---------------- enemy (black-clad, no insignia) ----------------
function drawEnemy(x, y, s, t, ph, state = 'walk', face = -1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * face, s);
  let rot = 0, alpha = 1;
  if (state === 'down') { rot = -1.3; alpha = 0.85; }
  ctx.globalAlpha *= alpha; ctx.rotate(rot);
  const sw = state === 'walk' ? Math.sin(t * 7 + ph) : state === 'run' ? Math.sin(t * 12 + ph) * 1.4 : 0;
  const bob = Math.abs(Math.cos(t * 7 + ph)) * 6;
  ctx.translate(0, -bob);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, bob + 4, 70, 14, 0, 0, 7); ctx.fill();
  // legs
  [[-20, sw], [20, -sw]].forEach(([lx, k]) => { ctx.save(); ctx.translate(lx, -120); ctx.rotate(k * 0.35); rr(-17, 0, 34, 118, 14); fillInk('#151517', 5); ctx.restore(); });
  // body robe
  ctx.beginPath(); ctx.moveTo(-55, -120); ctx.quadraticCurveTo(-62, -230, -40, -250); ctx.lineTo(40, -250); ctx.quadraticCurveTo(62, -230, 55, -120); ctx.closePath(); fillInk('#1d1d21');
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(-50, -245, 30, 120);
  // head wrap with eye slit
  ctx.beginPath(); ctx.ellipse(0, -300, 52, 58, 0, 0, 7); fillInk('#1a1a1e');
  rr(-36, -318, 72, 22, 10); ctx.fillStyle = '#7a5a40'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-14, -307, 8, 6, 0, 0, 7); ctx.ellipse(16, -307, 8, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(-17, -307, 4, 0, 7); ctx.arc(13, -307, 4, 0, 7); ctx.fill();
  ink(5); ctx.beginPath(); ctx.moveTo(-28, -322); ctx.lineTo(-4, -316); ctx.moveTo(4, -316); ctx.lineTo(28, -322); ctx.stroke(); // angry brows
  ctx.beginPath(); ctx.moveTo(40, -320); ctx.quadraticCurveTo(70, -300 + Math.sin(t * 6 + ph) * 8, 62, -265); ctx.lineTo(48, -290); ctx.closePath(); fillInk('#1a1a1e', 4); // wrap tail
  // rifle
  ctx.save(); ctx.translate(10, -195); ctx.rotate(state === 'run' ? -0.2 : 0.15);
  rr(-40, -10, 150, 20, 6); fillInk('#3a3a3a', 4); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-40, -235); ctx.quadraticCurveTo(-10, -200, 40, -195); ctx.lineTo(40, -180); ctx.quadraticCurveTo(-20, -180, -50, -220); ctx.closePath(); fillInk('#1d1d21', 4);
  ctx.restore();
}

// ---------------- vehicles ----------------
function drawHumvee(x, y, s, t, face = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * face, s);
  const b = Math.sin(t * 14) * 2;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 6, 230, 22, 0, 0, 7); ctx.fill();
  ctx.translate(0, b);
  ctx.beginPath(); ctx.moveTo(-220, -40); ctx.lineTo(-210, -120); ctx.lineTo(-80, -130); ctx.lineTo(-40, -200); ctx.lineTo(110, -200); ctx.lineTo(140, -130); ctx.lineTo(225, -115); ctx.lineTo(230, -40); ctx.closePath();
  ctx.save(); ctx.clip(); ctx.fillStyle = CAMO[0]; ctx.fillRect(-240, -210, 480, 180); camoDots(-240, -210, 480, 180, 41, 22); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(-240, -90, 480, 60); ctx.restore();
  ink(); ctx.stroke();
  rr(-20, -185, 110, 50, 8); fillInk('#3d5868', 5); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, -180, 20, 40);
  rr(-30, -250, 70, 50, 10); fillInk('#7a6a4c', 5); rr(30, -238, 120, 16, 6); fillInk('#2b2b2b', 4); // turret
  // flag on antenna
  ink(4); ctx.beginPath(); ctx.moveTo(-180, -120); ctx.lineTo(-180, -300); ctx.stroke();
  ctx.save(); ctx.scale(face, 1); flag(face > 0 ? -178 : 178 - 90, -300, 90 * face, 60, t, 1, 1.2); ctx.restore();
  [-140, 140].forEach(wx => { ctx.save(); ctx.translate(wx, -30); ctx.rotate(t * 10); ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7); fillInk('#232323'); ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); fillInk('#777', 4); ctx.fillStyle = '#444'; ctx.fillRect(-4, -48, 8, 20); ctx.restore(); });
  ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.ellipse(222, -95, 10, 14, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function drawHeli(x, y, s, t, face = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * face, s); ctx.rotate(0.08 * Math.sin(t * 1.5) + 0.05);
  // tail
  ctx.beginPath(); ctx.moveTo(-60, -10); ctx.lineTo(-300, -30); ctx.lineTo(-300, -10); ctx.lineTo(-60, 30); ctx.closePath(); fillInk('#7d7a52');
  ctx.beginPath(); ctx.moveTo(-290, -30); ctx.lineTo(-330, -90); ctx.lineTo(-305, -90); ctx.lineTo(-270, -25); ctx.closePath(); fillInk('#7d7a52', 5);
  ctx.save(); ctx.translate(-310, -55); ctx.rotate(t * 50); ink(5); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.stroke(); ctx.restore();
  // body
  ctx.beginPath(); ctx.ellipse(10, 0, 150, 70, 0, 0, 7); fillInk('#8c8960');
  ctx.save(); ctx.beginPath(); ctx.ellipse(10, 0, 150, 70, 0, 0, 7); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-150, 20, 320, 60); ctx.restore();
  ctx.beginPath(); ctx.ellipse(95, -10, 60, 42, 0.2, -1.6, 1.2); fillInk('#3d5868', 5);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(105, -25, 20, 10, 0.3, 0, 7); ctx.fill();
  // flag decal
  ctx.save(); ctx.translate(-50, -5); ctx.fillStyle = '#ce1126'; ctx.fillRect(-25, -18, 50, 12); ctx.fillStyle = '#fff'; ctx.fillRect(-25, -6, 50, 12); ctx.fillStyle = '#000'; ctx.fillRect(-25, 6, 50, 12); ink(3); ctx.strokeRect(-25, -18, 50, 36); ctx.restore();
  // skids
  ink(7); ctx.beginPath(); ctx.moveTo(-90, 95); ctx.lineTo(110, 95); ctx.moveTo(-50, 60); ctx.lineTo(-60, 95); ctx.moveTo(60, 60); ctx.lineTo(70, 95); ctx.stroke();
  // rotor (blur disc + blade)
  rr(-6, -95, 22, 30, 6); fillInk('#555', 4);
  ctx.fillStyle = 'rgba(40,40,40,0.18)'; ctx.beginPath(); ctx.ellipse(5, -98, 260, 22, 0, 0, 7); ctx.fill();
  const bl = Math.cos(t * 45) * 260; ink(8); ctx.beginPath(); ctx.moveTo(5 - bl, -98); ctx.lineTo(5 + bl, -98); ctx.stroke();
  ctx.restore();
}

// ---------------- effects ----------------
function muzzle(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#fff3a0'; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = i % 2 ? 22 : 60; ctx.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.7); }
  ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ff9a2a'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill();
  ctx.restore();
}
// cartoon explosion that lives for life seconds from t0
function boom(x, y, s, t, t0, life = 1.2, seed = 1) {
  const k = (t - t0) / life; if (k < 0 || k > 1) return;
  const r = rng(seed); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // smoke puffs
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.28, d = 40 + r() * 90 * eout(k), rad = (50 + r() * 50) * (0.4 + k);
    ctx.fillStyle = `rgba(70,64,60,${0.75 * (1 - k)})`; ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d * 0.7 - k * 80, rad, 0, 7); ctx.fill();
  }
  if (k < 0.55) {
    const f = 1 - k / 0.55, R = 160 * eout(k / 0.55);
    ctx.fillStyle = `rgba(255,140,30,${f})`; ctx.beginPath();
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, rr2 = i % 2 ? R * 0.6 : R; ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,236,140,${f})`; ctx.beginPath(); ctx.arc(0, 0, R * 0.5, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function tracer(x0, y0, x1, y1, k, col = '#ffe680') {
  const a = clamp(k, 0, 1), b = clamp(k + 0.12, 0, 1);
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.moveTo(lerp(x0, x1, a), lerp(y0, y1, a)); ctx.lineTo(lerp(x0, x1, b), lerp(y0, y1, b)); ctx.stroke(); ctx.restore();
}
function dust(t, n, seed, y0, y1, col = '210,170,120') {
  const r = rng(seed); ctx.save();
  for (let i = 0; i < n; i++) {
    const sp = 20 + r() * 60, x = ((r() * W + t * sp) % (W + 200)) - 100, y = y0 + r() * (y1 - y0), rad = 20 + r() * 70;
    ctx.fillStyle = `rgba(${col},${0.05 + r() * 0.1})`; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function shake(t, amt) { ctx.translate(Math.sin(t * 61) * amt, Math.cos(t * 47) * amt); }

// ---------------- backgrounds ----------------
let CITY = null;
function buildCity() {
  const r = rng(77), layers = [];
  for (let L = 0; L < 3; L++) {
    const items = []; let x = -400;
    while (x < 3200) {
      const w = 90 + r() * 160 - L * 20, h = (L === 0 ? 240 : L === 1 ? 380 : 520) * (0.5 + r() * 0.7);
      const kind = r() < 0.12 ? 'dome' : r() < 0.18 ? 'minaret' : r() < 0.25 ? 'palm' : 'block';
      items.push({ x, w, h, kind, win: Math.floor(r() * 1e6) });
      x += w + r() * 30;
    }
    layers.push(items);
  }
  CITY = layers;
}
function nightSky(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#070b24'); g.addColorStop(0.55, '#2a1d4a'); g.addColorStop(0.75, '#5a2f4a'); g.addColorStop(1, '#120c1c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = rng(5);
  for (let i = 0; i < 120; i++) { const x = r() * W, y = r() * H * 0.55, tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (1 + r() * 2) + i)); ctx.fillStyle = `rgba(255,255,240,${tw * 0.8})`; ctx.fillRect(x, y, 3, 3); }
  ctx.fillStyle = '#fff6d8'; ctx.shadowColor = '#fff6d8'; ctx.shadowBlur = 60; ctx.beginPath(); ctx.arc(900, 640, 60, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#2a1d4a'; ctx.beginPath(); ctx.arc(922, 627, 53, 0, 7); ctx.fill(); // crescent
}
// cam: horizontal scroll in px; horizon y
function cityLayers(t, cam, horizon = 1250, fire = 0) {
  if (!CITY) buildCity();
  const cols = ['#24183d', '#1a1230', '#100b1f'], par = [0.25, 0.5, 0.85];
  CITY.forEach((items, L) => {
    ctx.save(); ctx.translate(-cam * par[L], 0);
    const base = horizon + L * 60;
    for (const it of items) {
      const sx = it.x - cam * 0 ; if (sx - cam * par[L] > W + 300 || sx + it.w - cam * par[L] < -300) continue;
      ctx.fillStyle = cols[L];
      if (it.kind === 'dome') { ctx.fillRect(it.x, base - it.h * 0.6, it.w, it.h * 0.6); ctx.beginPath(); ctx.ellipse(it.x + it.w / 2, base - it.h * 0.6, it.w * 0.45, it.w * 0.5, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(it.x + it.w / 2 - 3, base - it.h * 0.6 - it.w * 0.5 - 40, 6, 40); }
      else if (it.kind === 'minaret') { ctx.fillRect(it.x + it.w * 0.4, base - it.h * 1.3, it.w * 0.2, it.h * 1.3); ctx.fillRect(it.x + it.w * 0.32, base - it.h * 1.0, it.w * 0.36, 16); ctx.beginPath(); ctx.moveTo(it.x + it.w * 0.4, base - it.h * 1.3); ctx.lineTo(it.x + it.w * 0.5, base - it.h * 1.45); ctx.lineTo(it.x + it.w * 0.6, base - it.h * 1.3); ctx.fill(); }
      else if (it.kind === 'palm') { const px = it.x + it.w / 2, ph = it.h * 0.7; ctx.fillRect(px - 6, base - ph, 12, ph); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.5 + Math.sin(t + k) * 0.05; ctx.beginPath(); ctx.ellipse(px + Math.cos(a) * 50, base - ph + Math.sin(a) * 30 + 10, 60, 12, a, 0, 7); ctx.fill(); } }
      else { ctx.fillRect(it.x, base - it.h, it.w, it.h); }
      // lit windows
      if (it.kind === 'block' || it.kind === 'dome') {
        const wr = rng(it.win), hh = it.kind === 'dome' ? it.h * 0.6 : it.h;
        for (let wy = base - hh + 20; wy < base - 20; wy += 34) for (let wx = it.x + 12; wx < it.x + it.w - 16; wx += 28) {
          if (wr() < 0.35) { const fl = 0.6 + 0.4 * Math.sin(t * 2 + wx * 0.1 + wy); ctx.fillStyle = `rgba(255,${190 + L * 10},110,${(0.25 + L * 0.2) * fl})`; ctx.fillRect(wx, wy, 12, 16); }
        }
      }
    }
    ctx.restore();
  });
  // river with shimmer
  const ry = horizon + 140;
  const rg = ctx.createLinearGradient(0, ry, 0, ry + 160); rg.addColorStop(0, '#1d2a55'); rg.addColorStop(1, '#0c1230');
  ctx.fillStyle = rg; ctx.fillRect(0, ry, W, 170);
  for (let i = 0; i < 40; i++) { const x = ((i * 97 + t * 30) % (W + 100)) - 50, y = ry + 20 + (i * 37) % 140; ctx.fillStyle = `rgba(255,200,120,${0.15 + 0.15 * Math.sin(t * 3 + i)})`; ctx.fillRect(x, y, 40 + (i % 3) * 20, 4); }
  if (fire) { const fg = ctx.createRadialGradient(W * 0.2, horizon, 10, W * 0.2, horizon, 600); fg.addColorStop(0, `rgba(255,120,40,${0.5 * fire})`); fg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H); }
}
function desertDusk(t, cam, horizon = 1150) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3b1a3f'); g.addColorStop(0.45, '#c2502a'); g.addColorStop(0.6, '#f0a050'); g.addColorStop(0.61, '#b06a38'); g.addColorStop(1, '#4a2a18');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd28a'; ctx.shadowColor = '#ffb050'; ctx.shadowBlur = 80; ctx.beginPath(); ctx.arc(700, horizon - 60, 110, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  const dunes = [['#9a5530', 0.2, 0], ['#7d4426', 0.45, 70], ['#5e321c', 0.8, 160]];
  dunes.forEach(([c, p, dy], i) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 30) ctx.lineTo(x, horizon + dy + Math.sin((x + cam * p) / (220 - i * 40) + i) * (40 + i * 10));
    ctx.lineTo(W, H); ctx.fill();
  });
  // road
  ctx.fillStyle = '#3a2416'; ctx.beginPath(); ctx.moveTo(W * 0.46, horizon + 40); ctx.lineTo(W * 0.54, horizon + 40); ctx.lineTo(W + 200, H); ctx.lineTo(-200, H); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.5)'; ctx.lineWidth = 6; ctx.setLineDash([40, 50]); ctx.lineDashOffset = -t * 120;
  ctx.beginPath(); ctx.moveTo(W / 2, horizon + 40); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
}
function rooftopFront(y = 1500) {
  ctx.fillStyle = '#4a3a33'; ctx.fillRect(0, y, W, H - y);
  ctx.fillStyle = '#5c4a40'; rr(-20, y - 70, W + 40, 90, 10); ctx.fill(); ink(6); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, y + 20, W, 40);
}
function sandbags(x, y, n, s = 1) {
  for (let row = 0; row < 3; row++) for (let i = 0; i < n - row; i++) {
    rr(x + i * 120 * s + row * 60 * s, y - row * 60 * s, 130 * s, 66 * s, 30 * s); fillInk(row % 2 ? '#c2a878' : '#b39a6c', 5);
  }
}

// ---------------- cartoon scenes ----------------
function lineIdx(sc, t) { let k = 0; sc.lines.forEach((l, i) => { if (t >= l.t0 - 0.2) k = i; }); return k; }

function cTitle(t, p, sc) {
  const lt = t - sc.t0;
  nightSky(t); cityLayers(t, 200 + p * 600, 1250);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H);
  const a = eout(seg(lt, 0.3, 1.2));
  flag(W / 2 - 150, 430 - 20 * a, 300, 200, t, a);
  txt('جندي واحد', W / 2, 800, 120, '#ffffff', { alpha: a, weight: 800, glow: 'rgba(255,170,80,0.7)', blur: 40 });
  txt('ضد 10,000', W / 2, 940, 110, '#ffcf7a', { alpha: eout(seg(lt, 0.6, 1.5)), weight: 800, glow: 'rgba(255,90,30,0.7)', blur: 40 });
  const b = eout(seg(lt, 1.2, 1.9));
  rr(W / 2 - 190, 1050, 380, 84, 42); ctx.fillStyle = `rgba(206,17,38,${0.95 * b})`; ctx.fill();
  txt(`الحلقة ${TL.ep} من ${TL.total}`, W / 2, 1093, 44, '#fff', { alpha: b, weight: 700 });
  finish(t);
}

function cEnemy(t, p, sc) {
  const lt = t - sc.t0;
  ctx.save(); ctx.translate(W / 2, H / 2); const z = 1 + 0.08 * p; ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  desertDusk(t, t * 60, 1150);
  const rows = [[1190, 0.28, 14], [1260, 0.42, 10], [1350, 0.62, 7], [1470, 0.85, 5]];
  const r = rng(9);
  rows.forEach(([y, s, n], ri) => {
    for (let i = 0; i < n; i++) {
      const span = W + 400, x = ((r() * span - t * 70 * s * 1.6) % span + span) % span - 200;
      drawEnemy(x, y + r() * 20, s, t, r() * 6, 'walk', -1);
    }
  });
  dust(t, 18, 4, 1150, 1700);
  ctx.restore();
  txt('10,000', W / 2, 420, 190, '#ffffff', { font: '"DejaVu Sans",sans-serif', dir: 'ltr', weight: 800, alpha: eout(seg(lt, 0.2, 0.9)), glow: 'rgba(255,60,20,0.8)', blur: 50 });
  txt('مقاتل باللباس الأسود', W / 2, 580, 58, '#fff0e0', { alpha: eout(seg(lt, 0.5, 1.2)), weight: 700, glow: 'rgba(0,0,0,0.8)', blur: 20 });
  finish(t);
}

function cSoldier(t, p, sc) {
  const lt = t - sc.t0, k = lineIdx(sc, t);
  nightSky(t); cityLayers(t, 500 + p * 200, 1000, 0.4);
  if (k === 0) {
    const z = 1 + 0.12 * p;
    ctx.save(); ctx.translate(W / 2, 1450); ctx.scale(z, z); ctx.translate(-W / 2, -1450);
    // big flag on a pole behind him
    ink(10); ctx.beginPath(); ctx.moveTo(860, 1330); ctx.lineTo(860, 560); ctx.stroke();
    flag(862, 560, 230, 154, t, 1, 1.3);
    rooftopFront(1390);
    const squad = Math.min(Math.max(0, TL.forces.soldiers - 1), 5);
    for (let i = 0; i < squad; i++) drawAli({ x: 140 + i * 190 + (i % 2) * 40, y: 1400 - (i % 2) * 20, s: 0.7, t: t + i * 0.7, pose: i % 2 ? 'aim' : 'idle', face: i % 2 ? 1 : -1 });
    drawAli({ x: W / 2 - 40, y: 1430, s: squad ? 1.25 : 1.45, t, pose: 'idle', face: 1 });
    ctx.restore();
    const a = TL.ep > 1 ? 0 : eout(seg(lt, 0.3, 1.0));
    txt('علي', W / 2, 330, 150, '#ffffff', { alpha: a, weight: 800, glow: 'rgba(255,150,70,0.8)', blur: 40 });
    txt('جندي في الجيش العراقي', W / 2, 455, 50, '#ffe2c4', { alpha: eout(seg(lt, 0.6, 1.3)), weight: 700, glow: 'rgba(0,0,0,0.8)', blur: 16 });
  } else {
    rooftopFront(1390);
    sandbags(560, 1330, 4, 0.9);
    const sq2 = Math.min(Math.max(0, TL.forces.soldiers - 1), 3);
    for (let i = 0; i < sq2; i++) drawAli({ x: 640 + i * 150, y: 1240, s: 0.6, t: t + i, pose: 'aim', face: 1 });
    drawAli({ x: 330, y: 1430, s: 1.25, t, pose: 'work', face: 1 });
    dust(t, 10, 8, 1100, 1420, '200,180,150');
  }
  finish(t);
}

function cReinforce(t, p, sc) {
  const lt = t - sc.t0, F = TL.forces;
  desertDusk(t, t * 100, 1150);
  const nA = Math.min(F.armored, 3), nH = Math.min(F.helis, 3);
  for (let i = 0; i < nA; i++) drawHumvee(lerp(-300, W + 300, ((lt * 0.12 + i * 0.33) % 1)), 1400 + i * 40, 0.9 - i * 0.12, t, 1);
  for (let i = 0; i < nH; i++) drawHeli(lerp(W + 400, -400, ((lt * 0.09 + i * 0.3) % 1)), 620 + i * 170, 0.9 - i * 0.15, t, -1);
  dust(t, 14, 6, 1450, 1800);
  txt('تعزيزات في الطريق', W / 2, 330, 76, '#ffffff', { weight: 800, alpha: eout(seg(lt, 0.2, 0.8)), glow: 'rgba(0,0,0,0.9)', blur: 24 });
  txt(`${fmt(F.soldiers)} جندي • ${fmt(F.armored)} مدرعة • ${fmt(F.helis)} مروحية`, W / 2, 430, 42, '#fff4dc', { weight: 700, alpha: eout(seg(lt, 0.5, 1.1)), glow: 'rgba(0,0,0,0.9)', blur: 18 });
  finish(t);
}

function cBattle(t, p, sc) {
  const lt = t - sc.t0, F = TL.forces;
  ctx.save(); shake(t, 3 + 3 * Math.max(0, Math.sin(t * 2.3)));
  nightSky(t); cityLayers(t, 700, 980, 0.9);
  ctx.fillStyle = '#2e2420'; ctx.fillRect(-20, 1350, W + 40, H);
  // enemies advancing from the right in waves; some get knocked down by blasts
  const r = rng(13);
  for (let i = 0; i < 9; i++) {
    const start = r() * 4, lane = 1330 + (i % 3) * 50, s = 0.55 + (i % 3) * 0.12;
    const x = W + 120 - ((lt - start) * 110) % 700;
    const hit = (Math.floor((lt - start) / 6.36) + i) % 3 === 0 && x < 820;
    if (lt > start) drawEnemy(x, lane, s, t, i, hit ? 'down' : 'run', -1);
  }
  // explosions near the enemy line
  for (let j = 0; j < 6; j++) { const t0 = sc.t0 + 0.6 + j * 0.9; boom(720 + (j % 3) * 110, 1260 + (j % 2) * 60, 0.9, t, t0, 1.1, 50 + j); }
  sandbags(60, 1350, 3, 0.85);
  const mates = Math.min(Math.max(0, F.soldiers - 1), 4);
  for (let i = 0; i < mates; i++) { drawAli({ x: 90 + i * 110, y: 1250 - (i % 2) * 30, s: 0.55, t: t + i * 0.37, pose: 'fire', face: 1 }); tracer(230 + i * 110, 1090, 900, 1300, ((t * 2 + i * 0.31) % 1)); }
  drawAli({ x: 230, y: 1390, s: 1.0, t, pose: 'fire', face: 1 });
  for (let i = 0; i < 4; i++) tracer(470, 1090, 900 + i * 40, 1210 + i * 30, ((t * 2.2 + i * 0.25) % 1));
  if (F.helis > 0) { for (let h = 1; h < Math.min(F.helis, 3); h++) drawHeli(lerp(W + 300, -300, (lt * 0.15 + h * 0.45) % 1), 420 + h * 90, 0.55, t, -1); drawHeli(lerp(W + 300, -300, (lt * 0.15) % 1), 560, 0.8, t, -1); for (let i = 0; i < 3; i++) tracer(540, 640, 860, 1280, ((t * 1.7 + i * 0.3) % 1), '#9ff'); }
  if (F.armored > 0) drawHumvee(lerp(-300, 560, eout(seg(lt, 0.5, 3))), 1600, 0.6, t, 1);
  ctx.restore();
  const e0 = TL.enemy_from || TL.enemy, ev = lerp(e0, TL.enemy, eout(seg(lt, 0.5, (sc.t1 - sc.t0) * 0.8)));
  if (TL.enemy_from) tag(W / 2, 400, 'العدو المتبقي', fmt(ev), '#ff4d3d');
  finish(t);
}

function cEnd(t, p, sc) {
  const lt = t - sc.t0;
  nightSky(t); cityLayers(t, 300 + p * 150, 1080, 0.2);
  ink(10); ctx.beginPath(); ctx.moveTo(760, 1390); ctx.lineTo(760, 760); ctx.stroke();
  flag(762, 760, 240, 160, t, 1, 1.3);
  rooftopFront(1410);
  drawAli({ x: 420, y: 1450, s: 1.05, t, pose: 'salute', face: 1 });
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, 0, W, 760);
  txt('جندي واحد ضد 10,000', W / 2, 360, 80, '#ffffff', { weight: 800, alpha: eout(seg(lt, 0.3, 1.0)), glow: 'rgba(255,150,70,0.6)', blur: 30 });
  txt(`الحلقة ${TL.ep} من ${TL.total}`, W / 2, 470, 54, '#ffd9b8', { weight: 700, alpha: eout(seg(lt, 0.6, 1.2)) });
  txt('الحلقة القادمة تحددها أغلبية التعليقات', W / 2, 570, 40, '#eeeeee', { weight: 600, alpha: eout(seg(lt, 0.9, 1.5)) });
  txt('@mythora964', W / 2, 660, 44, '#7dffc9', { font: '"DejaVu Sans",sans-serif', dir: 'ltr', weight: 700, alpha: eout(seg(lt, 1.1, 1.7)) });
  const fo = seg(t, TL.duration - 0.8, TL.duration);
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
  finish(t);
}

// animated cartoon backdrop for panels (choice etc.)
function cityBackdrop(t, p, dark = 0.55) { nightSky(t); cityLayers(t, 400 + p * 200, 1250, 0.3); ctx.fillStyle = `rgba(0,0,0,${dark})`; ctx.fillRect(0, 0, W, H); }

Object.assign(SCENES, { title: cTitle, enemy: cEnemy, soldier: cSoldier, reinforce: cReinforce, battle: cBattle, end: cEnd });
window.CARTOON = true;

// ---------------- history (flashback) scenes ----------------
function sepia(a = 0.85) {
  ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${a})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(230,195,140,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function filmScratches(t) {
  const r = rng(Math.floor(t * 12));
  ctx.save(); ctx.strokeStyle = 'rgba(255,240,210,0.25)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const x = r() * W; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (r() - 0.5) * 20, H); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 6; i++) ctx.fillRect(r() * W, r() * H, 3 + r() * 5, 3 + r() * 5);
  ctx.restore();
}
function drawCadet(x, y, s, t, ph, shirt = '#e8e2d4') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin(t * 4 + ph), bob = Math.abs(Math.cos(t * 4 + ph)) * 4;
  ctx.translate(0, -bob);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, bob + 4, 60, 12, 0, 0, 7); ctx.fill();
  [[-16, sw], [16, -sw]].forEach(([lx, k]) => { ctx.save(); ctx.translate(lx, -110); ctx.rotate(k * 0.3); rr(-14, 0, 28, 108, 12); fillInk('#4a4f5a', 4); ctx.restore(); });
  ctx.beginPath(); ctx.moveTo(-42, -110); ctx.quadraticCurveTo(-48, -200, -30, -215); ctx.lineTo(30, -215); ctx.quadraticCurveTo(48, -200, 42, -110); ctx.closePath(); fillInk(shirt, 5);
  ctx.beginPath(); ctx.ellipse(0, -258, 40, 46, 0, 0, 7); fillInk(SKIN, 5);
  ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.ellipse(0, -288, 40, 20, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2b1a10'; ctx.beginPath(); ctx.arc(12, -258, 5, 0, 7); ctx.arc(-10, -258, 5, 0, 7); ctx.fill();
  ink(4); ctx.beginPath(); ctx.moveTo(-8, -232); ctx.quadraticCurveTo(4, -236, 14, -232); ctx.stroke();
  ctx.restore();
}
function sMemory(t, p, sc) {
  const lt = t - sc.t0;
  desertDusk(t, 0, 1150);
  ctx.save(); ctx.translate(W / 2, 1500); const z = 1.0 + 0.1 * p; ctx.scale(z, z); ctx.translate(-W / 2, -1500);
  drawAli({ x: W / 2, y: 1520, s: 1.35, t, pose: 'look', face: -1 });
  ctx.restore();
  sepia(0.75); filmScratches(t);
  txt('2014', W / 2, 420, 200, 'rgba(255,240,215,0.95)', { font: '"DejaVu Sans",sans-serif', dir: 'ltr', weight: 800, alpha: eout(seg(lt, 0.3, 1.2)), glow: 'rgba(0,0,0,0.6)', blur: 30 });
  txt('ذكرى', W / 2, 580, 70, '#fff3dc', { weight: 800, alpha: eout(seg(lt, 0.8, 1.5)) });
  finish(t);
}
function sMarch(t, p, sc) {
  const lt = t - sc.t0, k = lineIdx(sc, t);
  desertDusk(t, t * 20, 1100);
  // long column of unarmed cadets walking toward Baghdad (right to left)
  const r = rng(31);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 14; i++) {
    const s = 0.42 + row * 0.16, y = 1230 + row * 110, span = W + 300;
    const x = ((i * 140 + row * 60 - lt * 40 * s * 2) % span + span) % span - 150;
    drawCadet(x, y, s, t, r() * 6, row === 1 ? '#d9dfe6' : '#ece4d2');
  }
  // second line: a dark shadow spreads over the road (no violence shown)
  if (k >= 1) { const d = eout(seg(t, sc.lines[1].t0, sc.lines[1].t1)); const g = ctx.createLinearGradient(W, 0, 0, 0); g.addColorStop(0, `rgba(0,0,0,${0.9 * d})`); g.addColorStop(clamp(d, 0.01, 1), `rgba(0,0,0,${0.75 * d})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  sepia(0.7); filmScratches(t);
  txt('قاعدة سبايكر — تكريت', W / 2, 360, 66, '#fff3dc', { weight: 800, alpha: eout(seg(lt, 0.2, 0.9)), glow: 'rgba(0,0,0,0.7)', blur: 20 });
  txt('12 حزيران 2014', W / 2, 460, 52, '#ffe1b0', { weight: 700, alpha: eout(seg(lt, 0.5, 1.1)) });
  finish(t);
}
function candle(x, y, s, t, ph) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-14, -70, 28, 70, 6); ctx.fillStyle = '#efe6d2'; ctx.fill();
  const f = 1 + 0.12 * Math.sin(t * 9 + ph) + 0.06 * Math.sin(t * 23 + ph);
  const g = ctx.createRadialGradient(0, -95, 2, 0, -95, 90 * f); g.addColorStop(0, 'rgba(255,200,110,0.55)'); g.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = g; ctx.fillRect(-100, -190, 200, 200);
  ctx.fillStyle = '#ffcf6a'; ctx.beginPath(); ctx.moveTo(0, -125 * f); ctx.quadraticCurveTo(14, -95, 0, -78); ctx.quadraticCurveTo(-14, -95, 0, -125 * f); ctx.fill();
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(0, -90, 4, 9, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function sMemorial(t, p, sc) {
  const lt = t - sc.t0;
  ctx.fillStyle = '#050403'; ctx.fillRect(0, 0, W, H);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) {
    const s = 0.6 + row * 0.25, x = 90 + i * 150 + (row % 2) * 75, y = 1150 + row * 120;
    if (x < W + 50) candle(x, y, s, t, i * 1.7 + row);
  }
  // flag at half-mast
  ink(8); ctx.strokeStyle = '#cfc6b4'; ctx.beginPath(); ctx.moveTo(W / 2, 1000); ctx.lineTo(W / 2, 520); ctx.stroke();
  flag(W / 2 + 2, 660, 200, 134, t * 0.5, 0.9, 0.6);
  txt('ما يصل إلى 1,700 شهيد', W / 2, 330, 72, '#fff1d6', { weight: 800, alpha: eout(seg(lt, 0.3, 1.2)), glow: 'rgba(255,170,80,0.5)', blur: 30 });
  txt('مجزرة سبايكر • تكريت • حزيران 2014', W / 2, 430, 40, '#d9c9a8', { weight: 600, alpha: eout(seg(lt, 0.8, 1.5)) });
  finish(t);
}
function sFatwa(t, p, sc) {
  const lt = t - sc.t0, k = lineIdx(sc, t);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2a4a'); g.addColorStop(0.5, '#e8a35a'); g.addColorStop(0.62, '#f6cf8a'); g.addColorStop(1, '#3a2a1a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // light rays
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.18 + Math.sin(t * 0.3) * 0.03; ctx.fillStyle = 'rgba(255,230,170,0.06)'; ctx.beginPath(); ctx.moveTo(W / 2, 1150); ctx.lineTo(W / 2 + Math.cos(a - 0.05) * 1400, 1150 + Math.sin(a - 0.05) * 1400); ctx.lineTo(W / 2 + Math.cos(a + 0.05) * 1400, 1150 + Math.sin(a + 0.05) * 1400); ctx.fill(); }
  ctx.restore();
  // generic golden dome and minarets silhouette (Karbala at dawn, stylized)
  ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.ellipse(W / 2, 1080, 170, 190, 0, Math.PI, 0); ctx.fill(); ink(6); ctx.stroke();
  ctx.fillStyle = '#c28f33'; ctx.fillRect(W / 2 - 200, 1080, 400, 140); ctx.fillRect(W / 2 - 4, 840, 8, 50);
  [[W / 2 - 300, 760], [W / 2 + 300, 760]].forEach(([mx, top]) => { ctx.fillStyle = '#d9a441'; ctx.fillRect(mx - 22, top, 44, 460); ctx.fillRect(mx - 34, top + 120, 68, 22); ctx.beginPath(); ctx.moveTo(mx - 22, top); ctx.lineTo(mx, top - 60); ctx.lineTo(mx + 22, top); ctx.fill(); });
  ctx.fillStyle = '#3a2a1a'; ctx.fillRect(0, 1220, W, H);
  // pigeons
  for (let i = 0; i < 7; i++) { const x = ((i * 170 + lt * 90) % (W + 200)) - 100, y = 520 + Math.sin(i * 2 + t) * 60 + i * 20, wv = Math.sin(t * 10 + i) * 14; ink(5); ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 24, y - wv); ctx.quadraticCurveTo(x, y + 6, x + 24, y - wv); ctx.stroke(); }
  txt('فتوى الدفاع الكفائي', W / 2, 300, 76, '#ffffff', { weight: 800, alpha: eout(seg(lt, 0.2, 0.9)), glow: 'rgba(0,0,0,0.6)', blur: 24 });
  txt('13 حزيران 2014 • كربلاء', W / 2, 400, 46, '#fff1d6', { weight: 700, alpha: eout(seg(lt, 0.5, 1.1)) });
  if (k >= 1) {
    const a = eout(seg(t, sc.lines[1].t0 - 0.2, sc.lines[1].t0 + 0.5));
    rr(80, 520, W - 160, 300, 30); ctx.fillStyle = `rgba(20,14,8,${0.82 * a})`; ctx.fill(); ctx.strokeStyle = `rgba(217,164,65,${a})`; ctx.lineWidth = 4; ctx.stroke();
    txt('«وإنَّ من يضحي منكم في سبيل الدفاع عن بلده', W / 2, 600, 40, '#fff6e0', { weight: 700, alpha: a });
    txt('وأهله وأعراضهم فإنه يكون شهيداً»', W / 2, 665, 40, '#fff6e0', { weight: 700, alpha: a });
    txt('ممثل المرجعية الدينية العليا — خطبة الجمعة', W / 2, 750, 30, '#d9b878', { weight: 600, alpha: a });
  }
  finish(t);
}
function banner(x, y, w, h, t, text) {
  ink(5); ctx.beginPath(); ctx.moveTo(x, y + h + 120); ctx.lineTo(x, y); ctx.stroke();
  const n = 20, sw = w / n;
  for (let i = 0; i < n; i++) { const p = i / n, dy = Math.sin(p * 6 - t * 5) * h * 0.06 * p; ctx.fillStyle = '#1f7a3a'; ctx.fillRect(x + i * sw, y + dy, sw + 1, h); }
  txt(text, x + w / 2, y + h / 2, h * 0.32, '#ffffff', { weight: 800 });
}
function sVolunteers(t, p, sc) {
  const lt = t - sc.t0;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5aa0d8'); g.addColorStop(0.6, '#f2d39a'); g.addColorStop(1, '#8a6a44');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  cityLayers(t * 0, 200 + lt * 30, 1050, 0);
  ctx.fillStyle = '#7a5c3a'; ctx.fillRect(0, 1180, W, H);
  const r = rng(71);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
    const s = 0.45 + row * 0.18, y = 1250 + row * 130, span = W + 300;
    const x = ((i * 150 + row * 70 + lt * 45 * s * 2) % span + span) % span - 150;
    if ((i + row) % 3 === 0) { drawAli({ x, y, s: s * 0.75, t: t + i, pose: 'walk', face: 1 }); }
    else drawCadet(x, y, s, t, r() * 6, ['#e9e3d3', '#3d4a3a', '#d8d2c0', '#2f2f35'][(i + row) % 4]);
    if (i % 4 === 1 && row === 1) { ink(4); ctx.beginPath(); ctx.moveTo(x + 20, y - 240 * s); ctx.lineTo(x + 20, y - 560 * s); ctx.stroke(); flag(x + 22, y - 560 * s, 120 * s * 1.6, 80 * s * 1.6, t + i, 1, 1); }
  }
  banner(160, 420, 420, 150, t, 'الحشد الشعبي');
  flag(620, 430, 300, 200, t, 1, 1.2);
  txt('آلاف المتطوعين', W / 2, 300, 72, '#ffffff', { weight: 800, alpha: eout(seg(lt, 0.2, 0.9)), glow: 'rgba(0,0,0,0.7)', blur: 24 });
  finish(t);
}
function sEncircle(t, p, sc) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const cam = { x: 800, y: 900, z: 0.95 };
  drawMap(t, p, cam, { adv: 0.3 });
  const lt = t - sc.t0, k = eout(seg(lt, 0.3, (sc.t1 - sc.t0) * 0.75));
  // three green arrows closing on the enemy mass (west, east, south)
  const tgt = { x: W / 2, y: H / 2 - 420 };
  [[-60, tgt.y + 80], [W + 60, tgt.y + 60], [W / 2 + 40, H - 200]].forEach(([sx, sy], i) => {
    const ex = lerp(sx, tgt.x + [-170, 170, 0][i], k), ey = lerp(sy, tgt.y + [40, 30, 190][i], k);
    ctx.save(); ctx.strokeStyle = '#3dff8a'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.shadowColor = '#3dff8a'; ctx.shadowBlur = 30; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    const a = Math.atan2(ey - sy, ex - sx); ctx.fillStyle = '#3dff8a'; ctx.beginPath(); ctx.moveTo(ex + Math.cos(a) * 50, ey + Math.sin(a) * 50); ctx.lineTo(ex + Math.cos(a + 2.4) * 50, ey + Math.sin(a + 2.4) * 50); ctx.lineTo(ex + Math.cos(a - 2.4) * 50, ey + Math.sin(a - 2.4) * 50); ctx.fill();
    ctx.restore();
  });
  if (k > 0.85) { ctx.strokeStyle = `rgba(61,255,138,${(k - 0.85) * 6})`; ctx.lineWidth = 8; ctx.setLineDash([30, 20]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.ellipse(tgt.x, tgt.y + 80, 300, 220, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  txt('تطويق من ثلاث جهات', W / 2, 330, 72, '#eafff6', { weight: 800, glow: 'rgba(61,255,138,0.6)', blur: 30 });
  ctx.drawImage(scan, 0, 0);
  hud(t, 'قوات الدعم');
  finish(t);
}
Object.assign(SCENES, { memory: sMemory, march: sMarch, memorial: sMemorial, fatwa: sFatwa, volunteers: sVolunteers, encircle: sEncircle });
