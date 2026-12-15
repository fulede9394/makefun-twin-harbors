// Scene painter: draws one harbour picture in panel-local coordinates
// (612 x 612). The right-hand panel passes a set of mutation keys; each
// key flips exactly one painted detail, which is the difference to find.

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

function circle(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function drawSky(c, level, mut) {
  const p = level.palette;
  const g = c.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(0.62, p.skyMid);
  g.addColorStop(1, p.skyBot);
  c.fillStyle = g;
  c.fillRect(0, 0, 612, 612);

  const rand = rng(level.seed);
  if (p.night) {
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i++) {
      const x = rand() * 612, y = rand() * 300, r = rand() * 1.7 + 0.5;
      c.globalAlpha = 0.35 + rand() * 0.65;
      circle(c, x, y, r, '#ffffff');
    }
    c.globalAlpha = 1;
  }

  // sun (or moon at night)
  circle(c, 470, 108, 40, p.sun);
  if (p.night) circle(c, 486, 96, 34, p.skyTop);
  else {
    c.globalAlpha = 0.25;
    circle(c, 470, 108, 58, p.sun);
    c.globalAlpha = 1;
  }

  // clouds
  const cloud = (x, y, s, col) => {
    ellipse(c, x, y, 46 * s, 17 * s, col);
    ellipse(c, x - 30 * s, y + 6 * s, 32 * s, 13 * s, col);
    ellipse(c, x + 32 * s, y + 6 * s, 34 * s, 14 * s, col);
    ellipse(c, x + 2 * s, y - 12 * s, 30 * s, 15 * s, col);
  };
  const cloudCol = p.night ? '#3a4470' : '#ffffff';
  cloud(150, 84, 1, cloudCol);
  cloud(330, 56, 0.75, cloudCol);
  cloud(96, 168, 0.65, cloudCol);
  if (mut.has('cloud')) cloud(462, 104, 1.15, '#ffffff');

  // birds
  c.strokeStyle = p.night ? '#aebadd' : '#33415e';
  c.lineWidth = 3;
  c.lineCap = 'round';
  const bird = (x, y, s) => {
    c.beginPath();
    c.moveTo(x - 13 * s, y);
    c.quadraticCurveTo(x - 4 * s, y - 9 * s, x, y);
    c.quadraticCurveTo(x + 4 * s, y - 9 * s, x + 13 * s, y);
    c.stroke();
  };
  bird(238, 118, 1);
  bird(282, 96, 0.8);
  if (!mut.has('bird')) bird(388, 88, 1.05);
  bird(428, 140, 0.7);

  // far hills
  poly(c, [[0, 372], [90, 300], [190, 348], [300, 292], [430, 352], [530, 306], [612, 356], [612, 612], [0, 612]], p.hill);
}

function drawLighthouse(c, level, mut) {
  const p = level.palette;
  // rocky point
  poly(c, [[0, 612], [0, 430], [44, 402], [96, 428], [118, 612]], '#4d4a55');
  poly(c, [[0, 470], [52, 438], [104, 470], [112, 612], [0, 612]], '#5d5966');
  // tower
  const stripeA = '#e8e2d4';
  const stripeB = mut.has('stripes') ? '#2e7d8c' : '#c94f42';
  const bands = [stripeB, stripeA, stripeB, stripeA, stripeB];
  for (let i = 0; i < 5; i++) {
    const y = 196 + i * 42;
    const inset = i * 2.2;
    c.fillStyle = bands[i];
    c.fillRect(36 + inset, y, 48 - inset * 2, 42);
  }
  c.fillStyle = '#33303c';
  c.fillRect(30, 186, 60, 12); // gallery
  c.fillRect(42, 158, 36, 30); // lamp room frame
  circle(c, 60, 173, 11, p.night ? '#ffe9a8' : '#fff6d8');
  poly(c, [[36, 158], [60, 132], [84, 158]], '#33303c'); // roof
  circle(c, 60, 128, 5, '#33303c');
  // light beam at night / dusk
  if ((p.night || level.seed === 1401) && !mut.has('beam')) {
    c.save();
    c.globalAlpha = p.night ? 0.34 : 0.18;
    poly(c, [[70, 166], [330, 96], [330, 196], [70, 182]], '#ffe9a8');
    c.restore();
  }
  // door + window
  c.fillStyle = '#33303c';
  rr(c, 52, 372, 17, 32, 8); c.fill();
  c.fillRect(54, 300, 13, 18);
}

function drawHouses(c, level, mut) {
  const p = level.palette;
  const houses = [
    { x: 128, w: 86, h: 118, wall: '#e8b04b', roof: '#a8432f' },
    { x: 222, w: 78, h: 142, wall: '#d97b5a', roof: '#7a4a5e' },
    { x: 308, w: 88, h: 108, wall: '#7fb2a8', roof: '#a8432f' },
    { x: 404, w: 76, h: 132, wall: '#e5d3a8', roof: '#5e6e8c' },
  ];
  const base = 404;
  for (const hs of houses) {
    c.fillStyle = hs.wall;
    c.fillRect(hs.x, base - hs.h, hs.w, hs.h);
    poly(c, [[hs.x - 8, base - hs.h], [hs.x + hs.w / 2, base - hs.h - 42], [hs.x + hs.w + 8, base - hs.h]], hs.roof);
    // windows
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const wx = hs.x + 14 + col * (hs.w - 40);
        const wy = base - hs.h + 26 + row * 48;
        const isTarget = hs.x === 128 && row === 1 && col === 1;
        const lit = !(isTarget && mut.has('window'));
        c.fillStyle = lit ? (p.night ? '#ffd98a' : '#fff2cf') : '#3a4055';
        c.fillRect(wx, wy, 22, 30);
        c.strokeStyle = '#5a4632';
        c.lineWidth = 3;
        c.strokeRect(wx, wy, 22, 30);
        c.beginPath();
        c.moveTo(wx + 11, wy); c.lineTo(wx + 11, wy + 30);
        c.stroke();
      }
    }
    // door
    c.fillStyle = '#5a3d28';
    rr(c, hs.x + hs.w / 2 - 11, base - 44, 22, 44, 9); c.fill();
  }
  // chimney + smoke on the second house
  c.fillStyle = '#8a5a4a';
  c.fillRect(292, 238, 20, 40);
  if (!mut.has('smoke')) {
    c.globalAlpha = 0.75;
    ellipse(c, 302, 224, 13, 10, '#e8e8ee');
    ellipse(c, 314, 204, 17, 12, '#e8e8ee');
    ellipse(c, 330, 182, 21, 14, '#e8e8ee');
    c.globalAlpha = 1;
  }
  // church tower with clock
  c.fillStyle = '#cfc4ae';
  c.fillRect(494, 252, 60, 152);
  poly(c, [[488, 252], [524, 176], [560, 252]], '#4a5a78');
  circle(c, 524, 212, 24, '#fdf6e0');
  c.strokeStyle = '#4a3a28';
  c.lineWidth = 4;
  c.beginPath(); c.arc(524, 212, 24, 0, Math.PI * 2); c.stroke();
  const hourA = mut.has('clock') ? -0.6 : 2.2;
  const minA = mut.has('clock') ? 2.9 : -1.2;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(524, 212);
  c.lineTo(524 + Math.sin(hourA) * 13, 212 - Math.cos(hourA) * 13);
  c.stroke();
  c.lineWidth = 3.5;
  c.beginPath();
  c.moveTo(524, 212);
  c.lineTo(524 + Math.sin(minA) * 19, 212 - Math.cos(minA) * 19);
  c.stroke();
  c.fillStyle = '#ffd98a';
  c.fillRect(514, 300, 20, 34);
  c.strokeStyle = '#5a4632'; c.lineWidth = 3; c.strokeRect(514, 300, 20, 34);
}

function drawMarketAndBunting(c, level, mut) {
  // market stall with striped awning, front-left of the houses
  c.fillStyle = '#7a5230';
  c.fillRect(112, 384, 8, 44);
  c.fillRect(186, 384, 8, 44);
  c.fillStyle = '#96683c';
  c.fillRect(104, 414, 98, 14);
  // produce crates on the counter
  const produce = ['#e4572e', '#f2b879', '#7fb069', '#c94f42', '#e8b04b'];
  for (let i = 0; i < 5; i++) {
    circle(c, 120 + i * 18, 410, 8, produce[i]);
    circle(c, 128 + i * 18, 402, 7, produce[(i + 2) % 5]);
  }
  // awning stripes
  const cols = mut.has('awning') ? ['#2e7d8c', '#fdf6e0'] : ['#c94f42', '#fdf6e0'];
  for (let i = 0; i < 6; i++) {
    c.fillStyle = cols[i % 2];
    poly(c, [[104 + i * 17, 384], [104 + (i + 1) * 17, 384], [100 + (i + 1) * 17, 362], [100 + i * 17, 362]], cols[i % 2]);
    ellipse(c, 108 + i * 17, 386, 8.5, 6, cols[i % 2]);
  }
  // bunting strung between two poles over the quay
  c.fillStyle = '#5a4632';
  c.fillRect(224, 288, 6, 128);
  c.fillRect(382, 288, 6, 128);
  c.strokeStyle = '#3a3428';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(227, 292);
  c.quadraticCurveTo(306, 336, 385, 292);
  c.stroke();
  const flagCols = ['#c94f42', '#e8b04b', '#2e7d8c', '#7fb069', '#d97b5a', '#5e6e8c', '#c94f42', '#e8b04b'];
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) / 8;
    const x = (1 - t) * (1 - t) * 227 + 2 * (1 - t) * t * 306 + t * t * 385;
    const y = (1 - t) * (1 - t) * 292 + 2 * (1 - t) * t * 336 + t * t * 292;
    let col = flagCols[i];
    if (i === 4 && mut.has('bunting')) col = '#f4ecd8';
    poly(c, [[x - 10, y], [x + 10, y], [x, y + 24]], col);
  }
  // flower pot by the teal house
  poly(c, [[388, 404], [416, 404], [410, 382], [394, 382]], '#b05a35');
  const bloom = mut.has('flowers') ? '#7fb2e8' : '#e4577e';
  for (const [fx, fy] of [[394, 374], [402, 364], [410, 374], [398, 380], [406, 380]]) {
    circle(c, fx, fy, 7, bloom);
    circle(c, fx, fy, 2.6, '#ffd98a');
  }
  ellipse(c, 402, 384, 15, 6, '#4e7d4a');
}

function drawWaterAndBoats(c, level, mut) {
  const p = level.palette;
  const g = c.createLinearGradient(0, 404, 0, 612);
  g.addColorStop(0, p.waterHi);
  g.addColorStop(0.25, p.water);
  g.addColorStop(1, p.water);
  c.fillStyle = g;
  c.fillRect(0, 404, 612, 208);
  // quay edge
  c.fillStyle = '#8a7a63';
  c.fillRect(104, 404, 508, 16);
  c.fillStyle = '#6e5f4c';
  c.fillRect(104, 416, 508, 6);

  const rand = rng(level.seed * 7 + 3);
  c.strokeStyle = p.waterHi;
  c.lineWidth = 3;
  c.lineCap = 'round';
  c.globalAlpha = 0.55;
  for (let i = 0; i < 42; i++) {
    const x = 116 + rand() * 480;
    const y = 436 + rand() * 160;
    const w = 14 + rand() * 30;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + w / 2, y - 4, x + w, y);
    c.stroke();
  }
  c.globalAlpha = 1;

  // lighthouse reflection shimmering on the water
  {
    c.globalAlpha = 0.4;
    c.fillStyle = '#e8e2d4';
    for (let i = 0; i < 6; i++) c.fillRect(38 + (i % 2) * 6, 486 + i * 17, 44 - i * 3, 8);
    c.fillStyle = '#ffd98a';
    c.fillRect(50, 470, 20, 10);
    c.globalAlpha = 1;
  }
  // sun glitter path
  c.globalAlpha = 0.35;
  c.fillStyle = p.sun;
  for (let i = 0; i < 9; i++) {
    const y = 440 + i * 19;
    const w = 26 + i * 9;
    c.fillRect(470 - w / 2 + (rand() - 0.5) * 22, y, w, 5);
  }
  c.globalAlpha = 1;

  // sailboat, centre
  const bx = 330, by = 452;
  poly(c, [[bx - 52, by], [bx + 56, by], [bx + 38, by + 26], [bx - 34, by + 26]], '#8a4a35');
  c.fillStyle = '#c94f42';
  c.fillRect(bx - 52, by - 7, 108, 8);
  c.fillStyle = '#5a4632';
  c.fillRect(bx - 3, by - 108, 6, 108);
  poly(c, [[bx + 6, by - 104], [bx + 6, by - 14], [bx + 48, by - 14]], '#fdf6e0');
  poly(c, [[bx - 6, by - 96], [bx - 6, by - 14], [bx - 42, by - 14]], '#f2e3c2');
  if (mut.has('sail')) {
    c.fillStyle = '#2e7d8c';
    c.fillRect(bx + 14, by - 52, 18, 18);
    c.strokeStyle = '#1d5561';
    c.lineWidth = 2;
    c.strokeRect(bx + 14, by - 52, 18, 18);
  }
  poly(c, [[bx + 3, by - 112], [bx + 30, by - 104], [bx + 3, by - 96]], mut.has('flag') ? '#2e7d8c' : '#c94f42');
  ellipse(c, bx, by + 34, 62, 7, 'rgba(255,255,255,0.35)');

  // rowboat, left
  const rx = 168, ry = 498;
  poly(c, [[rx - 48, ry], [rx + 48, ry], [rx + 32, ry + 22], [rx - 32, ry + 22]], '#2e7d8c');
  c.fillStyle = '#fdf6e0';
  c.fillRect(rx - 48, ry - 6, 96, 7);
  c.strokeStyle = '#7a5230';
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(rx + 6, ry - 4); c.lineTo(rx + 44, ry + 16); c.stroke();
  if (!mut.has('oar')) {
    c.beginPath(); c.moveTo(rx - 6, ry - 4); c.lineTo(rx - 46, ry + 14); c.stroke();
    ellipse(c, rx - 50, ry + 16, 10, 5, '#7a5230');
  }
  ellipse(c, rx + 50, ry + 20, 11, 5, '#7a5230');
  ellipse(c, rx, ry + 30, 54, 6, 'rgba(255,255,255,0.3)');

  // fishing boat, right
  const fx = 486, fy = 486;
  poly(c, [[fx - 44, fy], [fx + 48, fy], [fx + 34, fy + 24], [fx - 30, fy + 24]], '#4a6e8c');
  c.fillStyle = '#e8e2d4';
  c.fillRect(fx - 16, fy - 34, 38, 34);
  c.fillStyle = '#ffd98a';
  c.fillRect(fx - 8, fy - 26, 14, 14);
  c.fillStyle = '#5a4632';
  c.fillRect(fx + 28, fy - 62, 5, 62);
  poly(c, [[fx + 33, fy - 62], [fx + 54, fy - 56], [fx + 33, fy - 50]], '#e8b04b');
  ellipse(c, fx, fy + 32, 56, 6, 'rgba(255,255,255,0.3)');
}

function drawDock(c, level, mut) {
  const p = level.palette;
  // foreground dock planks
  c.fillStyle = p.dock;
  c.fillRect(0, 548, 612, 64);
  c.strokeStyle = 'rgba(0,0,0,0.28)';
  c.lineWidth = 3;
  for (let x = 0; x <= 612; x += 52) {
    c.beginPath(); c.moveTo(x, 548); c.lineTo(x - 14, 612); c.stroke();
  }
  c.fillStyle = 'rgba(255,255,255,0.10)';
  c.fillRect(0, 548, 612, 7);

  // lamp posts
  const lamp = (x, lit) => {
    c.fillStyle = '#2f3548';
    c.fillRect(x - 4, 428, 8, 122);
    c.fillRect(x - 13, 414, 26, 8);
    circle(c, x, 404, 13, lit ? '#ffe9a8' : '#8a93a8');
    c.strokeStyle = '#2f3548';
    c.lineWidth = 3.5;
    c.beginPath(); c.arc(x, 404, 13, 0, Math.PI * 2); c.stroke();
    if (lit && p.night) {
      c.save();
      c.globalAlpha = 0.22;
      circle(c, x, 404, 44, '#ffe9a8');
      c.restore();
    }
  };
  lamp(128, true);
  lamp(580, !mut.has('lamp'));

  // crates, left, with the harbour cat on top
  const crate = (x, y, s) => {
    c.fillStyle = '#a8763e';
    c.fillRect(x, y, s, s);
    c.strokeStyle = '#7a5230';
    c.lineWidth = 4;
    c.strokeRect(x, y, s, s);
    c.beginPath();
    c.moveTo(x, y); c.lineTo(x + s, y + s);
    c.moveTo(x + s, y); c.lineTo(x, y + s);
    c.stroke();
  };
  crate(52, 540, 56);
  crate(112, 552, 44);
  if (!mut.has('cat')) {
    const cx = 80, cy = 540;
    ellipse(c, cx, cy - 16, 24, 17, '#3a3f52'); // body
    circle(c, cx + 20, cy - 34, 14, '#3a3f52'); // head
    poly(c, [[cx + 10, cy - 44], [cx + 14, cy - 58], [cx + 20, cy - 46]], '#3a3f52');
    poly(c, [[cx + 24, cy - 46], [cx + 31, cy - 58], [cx + 33, cy - 43]], '#3a3f52');
    c.strokeStyle = '#3a3f52';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(cx - 22, cy - 12);
    c.quadraticCurveTo(cx - 40, cy - 30, cx - 34, cy - 52);
    c.stroke();
    circle(c, cx + 25, cy - 36, 2.6, '#ffd98a');
    circle(c, cx + 16, cy - 36, 2.6, '#ffd98a');
  }

  // crate stack, middle
  crate(212, 556, 48);
  crate(264, 566, 38);
  if (mut.has('crates')) crate(220, 510, 44);

  // barrels, right
  const barrel = (x, y) => {
    c.fillStyle = '#96683c';
    rr(c, x, y, 42, 56, 10); c.fill();
    c.strokeStyle = '#5a3d28';
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(x + 2, y + 14); c.lineTo(x + 40, y + 14); c.stroke();
    c.beginPath(); c.moveTo(x + 2, y + 42); c.lineTo(x + 40, y + 42); c.stroke();
    ellipse(c, x + 21, y + 3, 19, 6, '#b98a52');
  };
  barrel(404, 540);
  barrel(450, 548);
  if (mut.has('barrel')) barrel(496, 540);

  // mooring post with seagull
  c.fillStyle = '#5a4632';
  c.fillRect(552, 478, 16, 76);
  ellipse(c, 560, 478, 15, 6, '#7a5f42');
  if (!mut.has('gull')) {
    ellipse(c, 562, 460, 21, 13, '#fdfdfd');
    circle(c, 580, 450, 10, '#fdfdfd');
    poly(c, [[588, 448], [602, 453], [588, 457]], '#e8a13e');
    circle(c, 582, 448, 2.4, '#2f3548');
    ellipse(c, 556, 458, 14, 7, '#c9d4e2');
    c.strokeStyle = '#e8a13e';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(558, 472); c.lineTo(558, 478); c.stroke();
    c.beginPath(); c.moveTo(566, 472); c.lineTo(566, 478); c.stroke();
  }
  // rope coil
  c.strokeStyle = '#c9a86a';
  c.lineWidth = 6;
  for (const r of [20, 13, 6]) {
    c.beginPath();
    c.ellipse(336, 584, r + 8, r * 0.55 + 4, 0, 0, Math.PI * 2);
    c.stroke();
  }
}

export function drawScene(c, level, mut) {
  drawSky(c, level, mut);
  drawLighthouse(c, level, mut);
  drawHouses(c, level, mut);
  drawMarketAndBunting(c, level, mut);
  drawWaterAndBoats(c, level, mut);
  drawDock(c, level, mut);
}
