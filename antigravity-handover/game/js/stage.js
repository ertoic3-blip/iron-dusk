(function (global) {
  'use strict';

  var IronDusk = global.IronDusk = global.IronDusk || {};

  var Stage = (function () {
    var time = 0;
    var buildings = [];
    var lanterns = [];
    var petals = [];
    var clouds = [];
    var train = { x: -300, timer: 4, active: false };
    var initialized = false;

    function seededRandom(seed) {
      var s = seed % 2147483647;
      if (s <= 0) {
        s += 2147483646;
      }
      return function () {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    }

    function init() {
      var rand = seededRandom(20261129);
      var i;

      buildings.length = 0;
      var x = -20;
      while (x < 1320) {
        var w = 44 + Math.floor(rand() * 74);
        var h = 110 + Math.floor(rand() * 210);
        var windows = [];
        var cols = Math.max(2, Math.floor((w - 14) / 14));
        var rows = Math.max(3, Math.floor((h - 24) / 20));
        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) {
            if (rand() < 0.42) {
              windows.push({
                rx: 8 + c * 14,
                ry: 14 + r * 19,
                warm: rand() < 0.72,
                phase: rand() * Math.PI * 2
              });
            }
          }
        }
        buildings.push({
          x: x,
          w: w,
          h: h,
          spire: rand() < 0.28,
          windows: windows
        });
        x += w + 4 + Math.floor(rand() * 14);
      }

      lanterns = [
        { x: 170, y: 245, phase: 0.2 },
        { x: 350, y: 256, phase: 1.5 },
        { x: 930, y: 256, phase: 2.7 },
        { x: 1110, y: 245, phase: 3.9 }
      ];

      clouds.length = 0;
      for (i = 0; i < 6; i++) {
        clouds.push({
          x: rand() * 1280,
          y: 78 + rand() * 170,
          w: 170 + rand() * 190,
          h: 28 + rand() * 22,
          speed: 7 + rand() * 11,
          alpha: 0.08 + rand() * 0.1
        });
      }

      petals.length = 0;
      for (i = 0; i < 26; i++) {
        petals.push({
          x: rand() * 1280,
          y: rand() * 600,
          vx: -24 - rand() * 26,
          vy: 26 + rand() * 34,
          size: 3 + rand() * 4,
          rot: rand() * Math.PI * 2,
          vrot: (rand() - 0.5) * 3.5,
          ember: rand() < 0.35
        });
      }

      initialized = true;
    }

    function update(dt) {
      if (!initialized) {
        init();
      }
      time += dt;

      var i;
      for (i = 0; i < clouds.length; i++) {
        var cl = clouds[i];
        cl.x += cl.speed * dt;
        if (cl.x - cl.w > 1340) {
          cl.x = -cl.w;
        }
      }

      if (train.active) {
        train.x += 920 * dt;
        if (train.x > 1650) {
          train.active = false;
          train.timer = 6 + Math.random() * 6;
        }
      } else {
        train.timer -= dt;
        if (train.timer <= 0) {
          train.active = true;
          train.x = -420;
        }
      }

      for (i = 0; i < petals.length; i++) {
        var p = petals[i];
        p.x += (p.vx + Math.sin(time * 1.4 + i) * 14) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.y > 604) {
          p.y = -12;
          p.x = Math.random() * 1380;
        }
        if (p.x < -30) {
          p.x = 1310;
        }
      }
    }

    function drawPagoda(ctx, cx, baseY) {
      ctx.fillStyle = '#171124';
      var tiers = 5;
      for (var t = 0; t < tiers; t++) {
        var tierW = 94 - t * 14;
        var tierY = baseY - t * 34;
        ctx.fillRect(cx - tierW * 0.32, tierY - 30, tierW * 0.64, 30);

        ctx.beginPath();
        ctx.moveTo(cx - tierW * 0.58, tierY - 24);
        ctx.quadraticCurveTo(cx, tierY - 40, cx + tierW * 0.58, tierY - 24);
        ctx.lineTo(cx + tierW * 0.42, tierY - 34);
        ctx.lineTo(cx - tierW * 0.42, tierY - 34);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillRect(cx - 2.5, baseY - tiers * 34 - 44, 5, 44);
    }

    function drawLantern(ctx, lx, ly, phase) {
      var sway = Math.sin(time * 1.9 + phase) * 4.5;
      var cx = lx + sway;
      var cy = ly + 22;

      ctx.strokeStyle = '#1a1220';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, ly - 18);
      ctx.lineTo(cx, cy - 18);
      ctx.stroke();

      var glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 62);
      glow.addColorStop(0, 'rgba(255, 198, 92, 0.55)');
      glow.addColorStop(0.45, 'rgba(249, 115, 22, 0.18)');
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 62, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 13, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 8, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#18111f';
      ctx.fillRect(cx - 8, cy - 20, 16, 4);
      ctx.fillRect(cx - 8, cy + 16, 16, 4);
    }

    function draw(ctx) {
      if (!initialized) {
        init();
      }
      var cfg = IronDusk.Config;
      var w = cfg.WIDTH;
      var groundY = cfg.GROUND_Y;
      var i;

      var skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      skyGrad.addColorStop(0, '#0f0c24');
      skyGrad.addColorStop(0.36, '#2e1640');
      skyGrad.addColorStop(0.72, '#8b2942');
      skyGrad.addColorStop(1, '#e67e35');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, groundY);

      var sunX = w * 0.5;
      var sunY = 335;
      var sunHalo = ctx.createRadialGradient(sunX, sunY, 35, sunX, sunY, 270);
      sunHalo.addColorStop(0, 'rgba(255, 228, 150, 0.88)');
      sunHalo.addColorStop(0.38, 'rgba(251, 146, 60, 0.36)');
      sunHalo.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = sunHalo;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 270, 0, Math.PI * 2);
      ctx.fill();

      var sunDisc = ctx.createLinearGradient(0, sunY - 115, 0, sunY + 115);
      sunDisc.addColorStop(0, '#fff1b8');
      sunDisc.addColorStop(0.55, '#fb923c');
      sunDisc.addColorStop(1, '#dc2626');
      ctx.fillStyle = sunDisc;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 114, 0, Math.PI * 2);
      ctx.fill();

      for (i = 0; i < clouds.length; i++) {
        var cl = clouds[i];
        ctx.fillStyle = 'rgba(255, 198, 165, ' + cl.alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.ellipse(cl.x, cl.y, cl.w * 0.5, cl.h * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      var horizonY = groundY - 82;
      for (i = 0; i < buildings.length; i++) {
        var b = buildings[i];
        var topY = horizonY - b.h;
        ctx.fillStyle = '#1b142c';
        ctx.fillRect(b.x, topY, b.w, b.h + 85);
        if (b.spire) {
          ctx.fillRect(b.x + b.w * 0.5 - 2, topY - 28, 4, 28);
          if (Math.sin(time * 3 + i) > 0.2) {
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(b.x + b.w * 0.5, topY - 30, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        for (var j = 0; j < b.windows.length; j++) {
          var win = b.windows[j];
          var flicker = 0.55 + 0.35 * Math.sin(time * 1.3 + win.phase);
          ctx.fillStyle = win.warm
            ? 'rgba(253, 224, 130, ' + flicker.toFixed(2) + ')'
            : 'rgba(103, 232, 249, ' + (flicker * 0.8).toFixed(2) + ')';
          ctx.fillRect(b.x + win.rx, topY + win.ry, 6, 9);
        }
      }

      drawPagoda(ctx, 255, horizonY + 18);
      drawPagoda(ctx, 1025, horizonY + 18);

      ctx.fillStyle = '#140f22';
      ctx.fillRect(0, horizonY + 18, w, 12);
      if (train.active) {
        var tGrad = ctx.createLinearGradient(train.x, 0, train.x + 280, 0);
        tGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        tGrad.addColorStop(0.5, 'rgba(103, 232, 249, 0.95)');
        tGrad.addColorStop(1, '#ffffff');
        ctx.fillStyle = tGrad;
        ctx.fillRect(train.x, horizonY + 12, 280, 6);
      }

      ctx.fillStyle = '#151020';
      ctx.fillRect(0, groundY - 56, w, 56);
      for (var px = 38; px < w; px += 96) {
        ctx.fillStyle = '#241a33';
        ctx.fillRect(px, groundY - 62, 16, 62);
        ctx.fillStyle = '#332546';
        ctx.fillRect(px - 4, groundY - 66, 24, 6);
      }
      ctx.fillStyle = '#2a1f3b';
      ctx.fillRect(0, groundY - 46, w, 7);

      ctx.fillStyle = '#120d1c';
      ctx.beginPath();
      ctx.moveTo(0, 228);
      ctx.lineTo(435, 228);
      ctx.lineTo(410, 250);
      ctx.lineTo(0, 250);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w, 228);
      ctx.lineTo(845, 228);
      ctx.lineTo(870, 250);
      ctx.lineTo(w, 250);
      ctx.closePath();
      ctx.fill();

      for (i = 0; i < lanterns.length; i++) {
        drawLantern(ctx, lanterns[i].x, lanterns[i].y, lanterns[i].phase);
      }

      var floorGrad = ctx.createLinearGradient(0, groundY, 0, cfg.HEIGHT);
      floorGrad.addColorStop(0, '#3a241f');
      floorGrad.addColorStop(0.28, '#28181a');
      floorGrad.addColorStop(1, '#120b12');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, groundY, w, cfg.HEIGHT - groundY);

      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, groundY, w, 4);
      ctx.fillStyle = 'rgba(255, 224, 150, 0.35)';
      ctx.fillRect(0, groundY + 4, w, 2);

      ctx.strokeStyle = 'rgba(255, 190, 120, 0.12)';
      ctx.lineWidth = 2;
      for (var gx = -200; gx <= w + 200; gx += 95) {
        var bottomX = w * 0.5 + (gx - w * 0.5) * 1.48;
        ctx.beginPath();
        ctx.moveTo(gx, groundY + 6);
        ctx.lineTo(bottomX, cfg.HEIGHT);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.2)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, groundY + 48, 175, 26, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(251, 146, 60, 0.26)';
      ctx.fillRect(cfg.STAGE_LEFT - 10, groundY + 4, 8, 22);
      ctx.fillRect(cfg.STAGE_RIGHT + 2, groundY + 4, 8, 22);

      for (i = 0; i < petals.length; i++) {
        var pt = petals[i];
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.ember ? 'rgba(251, 146, 60, 0.72)' : 'rgba(255, 196, 212, 0.65)';
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    return {
      init: init,
      update: update,
      draw: draw
    };
  })();

  IronDusk.Stage = Stage;
})(typeof window !== 'undefined' ? window : globalThis);
