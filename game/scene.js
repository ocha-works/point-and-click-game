/* The painted scene of 灯台守の最後の手紙: one cottage interior at dusk,
   drawn fresh on canvas every frame — cliff, sea and lighthouse through
   the round window, the keeper Maro, his desk, and the oil lamp. */
'use strict';

/** Paint the whole scene for the given state at `timeSec` seconds. */
function paintScene(ctx, state, timeSec) {
  paintCottageWalls(ctx, state);
  paintRoundWindow(ctx, state, timeSec);
  paintBookshelf(ctx);
  paintDeskAndDrawer(ctx, state);
  paintOilLamp(ctx, state, timeSec);
  paintKeeperMaro(ctx, state, timeSec);
  paintWarmLight(ctx, state, timeSec);
}

/** Wooden walls, floorboards and a rug: the cottage itself. */
function paintCottageWalls(ctx, state) {
  var wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, state.lampLit ? '#4a3826' : '#2e2419');
  wall.addColorStop(1, state.lampLit ? '#6b4e33' : '#3a2d1f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);

  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (var y = 40; y < 560; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  for (var x = 90; x < 1280; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }

  var floor = ctx.createLinearGradient(0, 560, 0, 720);
  floor.addColorStop(0, state.lampLit ? '#7a5a38' : '#4a3620');
  floor.addColorStop(1, state.lampLit ? '#5d4126' : '#33241a');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, 1280, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (var fx = 0; fx < 1280; fx += 96) {
    ctx.beginPath();
    ctx.moveTo(fx, 560);
    ctx.lineTo(fx - 24, 720);
    ctx.stroke();
  }

  // A round woven rug under the keeper's feet.
  ctx.fillStyle = state.lampLit ? '#8a4a3a' : '#5d3226';
  ctx.beginPath();
  ctx.ellipse(405, 545, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8c88a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(405, 545, 118, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** The round window: dusk sky, stormy sea, and the lighthouse beam sweeping. */
function paintRoundWindow(ctx, state, timeSec) {
  var cx = 1095;
  var cy = 185;
  var r = 88;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  var sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#2b3a5e');
  sky.addColorStop(0.55, '#c96a4a');
  sky.addColorStop(1, '#1d2c4a');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Low sun sinking into the sea.
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(cx - 38, cy + 34, 20, 0, Math.PI * 2);
  ctx.fill();

  // The sea, with a few rolling waves.
  ctx.fillStyle = '#1d3a55';
  ctx.fillRect(cx - r, cy + 42, r * 2, r);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (var w = 0; w < 3; w += 1) {
    var wy = cy + 52 + w * 12;
    ctx.beginPath();
    ctx.moveTo(cx - r, wy);
    ctx.quadraticCurveTo(cx - 30, wy - 7, cx + 10, wy);
    ctx.quadraticCurveTo(cx + 50, wy + 7, cx + r, wy);
    ctx.stroke();
  }

  paintLighthouseAndBeam(ctx, state, timeSec, cx, cy, r);
  ctx.restore();

  // Wooden window frame and crossbars.
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
}

/** The white lighthouse on its rock, its beam sweeping the storm. */
function paintLighthouseAndBeam(ctx, state, timeSec, cx, cy, r) {
  var lx = cx + 42;
  var baseY = cy + 62;
  ctx.fillStyle = '#3a3a44';
  ctx.beginPath();
  ctx.moveTo(lx - 26, baseY);
  ctx.lineTo(lx - 12, baseY - 14);
  ctx.lineTo(lx + 14, baseY - 14);
  ctx.lineTo(lx + 28, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f4efe2';
  ctx.beginPath();
  ctx.moveTo(lx - 10, baseY - 14);
  ctx.lineTo(lx - 7, baseY - 62);
  ctx.lineTo(lx + 9, baseY - 62);
  ctx.lineTo(lx + 12, baseY - 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(lx - 9, baseY - 46, 20, 12);
  ctx.fillStyle = '#2b2b33';
  ctx.fillRect(lx - 8, baseY - 70, 18, 9);
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : '#8a7a55';
  ctx.beginPath();
  ctx.arc(lx + 1, baseY - 66, 5, 0, Math.PI * 2);
  ctx.fill();

  // The beam sweeps slowly; brighter once the cottage lamp is lit.
  var angle = -0.5 + 0.45 * Math.sin(timeSec * 0.45);
  var beamLen = 150;
  var beamGrad = ctx.createLinearGradient(lx, baseY - 66, lx + Math.cos(angle) * beamLen, baseY - 66 + Math.sin(angle) * beamLen);
  beamGrad.addColorStop(0, state.lampLit ? 'rgba(255,233,168,0.85)' : 'rgba(255,233,168,0.4)');
  beamGrad.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(lx, baseY - 66);
  ctx.lineTo(lx + Math.cos(angle - 0.12) * beamLen, baseY - 66 + Math.sin(angle - 0.12) * beamLen);
  ctx.lineTo(lx + Math.cos(angle + 0.12) * beamLen, baseY - 66 + Math.sin(angle + 0.12) * beamLen);
  ctx.closePath();
  ctx.fill();
}

/** A small bookshelf with the keeper's logbooks, left of the keeper. */
function paintBookshelf(ctx) {
  ctx.fillStyle = '#3d2b18';
  ctx.fillRect(60, 300, 150, 240);
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(68, 308, 134, 224);
  var colors = ['#7a4a3a', '#4a6b7a', '#6b7a4a', '#8a6a3a', '#5d4a7a'];
  for (var shelf = 0; shelf < 3; shelf += 1) {
    var sy = 322 + shelf * 68;
    for (var b = 0; b < 6; b += 1) {
      ctx.fillStyle = colors[(shelf + b) % colors.length];
      ctx.fillRect(76 + b * 21, sy, 16, 52);
    }
    ctx.fillStyle = '#3d2b18';
    ctx.fillRect(68, sy + 52, 134, 8);
  }
}

/** The desk with its locked drawer, and the brass keyhole that glints. */
function paintDeskAndDrawer(ctx, state) {
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(620, 440, 380, 22);
  ctx.fillStyle = '#5d3f22';
  ctx.fillRect(640, 462, 20, 98);
  ctx.fillRect(960, 462, 20, 98);
  ctx.fillStyle = '#6b4e2e';
  ctx.fillRect(620, 440, 380, 100);

  // Drawer front, right side of the desk.
  ctx.fillStyle = state.drawerOpen ? '#7a5a38' : '#5d3f22';
  ctx.fillRect(660, 452, 170, 76);
  ctx.strokeStyle = '#2e1f10';
  ctx.lineWidth = 3;
  ctx.strokeRect(660, 452, 170, 76);
  if (state.drawerOpen) {
    ctx.fillStyle = '#2a1a0c';
    ctx.fillRect(668, 460, 154, 60);
    ctx.fillStyle = '#f4efe2';
    ctx.fillRect(700, 478, 90, 26);
    ctx.fillStyle = '#8a2f2f';
    ctx.fillRect(700, 478, 90, 5);
  } else {
    ctx.fillStyle = '#d8b25a';
    ctx.beginPath();
    ctx.arc(745, 490, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e1f10';
    ctx.beginPath();
    ctx.arc(745, 490, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // A logbook and an ink pot on the desk's left end.
  ctx.fillStyle = '#7a4a3a';
  ctx.fillRect(850, 420, 90, 20);
  ctx.fillStyle = '#f4efe2';
  ctx.fillRect(856, 424, 78, 12);
  ctx.fillStyle = '#1d1d24';
  ctx.fillRect(960, 424, 16, 16);
}

/** The oil lamp on the desk: dark until lit, then a flickering flame. */
function paintOilLamp(ctx, state, timeSec) {
  var x = 905;
  var y = 372;
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.ellipse(x, y + 58, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 10, y + 6, 20, 52);
  ctx.fillStyle = '#b08a3a';
  ctx.fillRect(x - 14, y, 28, 8);
  if (state.lampLit) {
    var flicker = 1 + 0.12 * Math.sin(timeSec * 9) + 0.06 * Math.sin(timeSec * 23);
    var glow = ctx.createRadialGradient(x, y - 12, 2, x, y - 12, 60);
    glow.addColorStop(0, 'rgba(255,200,90,0.85)');
    glow.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 12, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.ellipse(x, y - 14, 7 * flicker, 15 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.ellipse(x, y - 10, 3.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#5d5d5d';
    ctx.beginPath();
    ctx.ellipse(x, y - 10, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Maro the keeper: blue coat, white beard and cap, readable by silhouette. */
function paintKeeperMaro(ctx, state, timeSec) {
  var x = 405;
  var sway = Math.sin(timeSec * 0.8) * 2;
  // Coat.
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.moveTo(x - 52, 500);
  ctx.quadraticCurveTo(x - 58, 380, x - 34, 350);
  ctx.lineTo(x + 34, 350);
  ctx.quadraticCurveTo(x + 58, 380, x + 52, 500);
  ctx.closePath();
  ctx.fill();
  // Coat buttons and collar.
  ctx.fillStyle = '#d8b25a';
  for (var b = 0; b < 3; b += 1) {
    ctx.beginPath();
    ctx.arc(x + sway * 0.3, 380 + b * 32, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f4efe2';
  ctx.beginPath();
  ctx.moveTo(x - 22, 352);
  ctx.lineTo(x, 372);
  ctx.lineTo(x + 22, 352);
  ctx.closePath();
  ctx.fill();
  // Head and white beard.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(x + sway * 0.3, 312, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f4f4';
  ctx.beginPath();
  ctx.moveTo(x - 26, 322);
  ctx.quadraticCurveTo(x - 20, 372, x, 376);
  ctx.quadraticCurveTo(x + 20, 372, x + 26, 322);
  ctx.quadraticCurveTo(x + 12, 336, x, 336);
  ctx.quadraticCurveTo(x - 12, 336, x - 26, 322);
  ctx.closePath();
  ctx.fill();
  // Cap.
  ctx.fillStyle = '#1d2c4a';
  ctx.beginPath();
  ctx.arc(x + sway * 0.3, 296, 31, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 33 + sway * 0.3, 292, 66, 8);
  // Eyes: warm when the lamp is lit, tired before it.
  ctx.fillStyle = state.lampLit ? '#2b2b33' : '#5d5d5d';
  ctx.beginPath();
  ctx.arc(x - 11 + sway * 0.3, 310, 3, 0, Math.PI * 2);
  ctx.arc(x + 11 + sway * 0.3, 310, 3, 0, Math.PI * 2);
  ctx.fill();
  // Arms: one hand resting on a walking stick.
  ctx.strokeStyle = '#2e4a6b';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 40, 380);
  ctx.lineTo(x - 66, 460);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 40, 380);
  ctx.lineTo(x + 62, 470);
  ctx.stroke();
  ctx.strokeStyle = '#6b4e2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 64, 400);
  ctx.lineTo(x + 64, 540);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x - 34, 496, 26, 16);
  ctx.fillRect(x + 8, 496, 26, 16);
}

/** Warm light wash once the lamp is lit; a cool vignette while it is dark. */
function paintWarmLight(ctx, state, timeSec) {
  if (state.lampLit) {
    var wash = ctx.createRadialGradient(905, 380, 40, 905, 380, 520);
    wash.addColorStop(0, 'rgba(255,200,90,0.10)');
    wash.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 1280, 720);
    return;
  }
  var dark = ctx.createRadialGradient(640, 300, 180, 640, 300, 780);
  dark.addColorStop(0, 'rgba(8,12,22,0)');
  dark.addColorStop(1, 'rgba(8,12,22,0.32)');
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, 1280, 720);
}
