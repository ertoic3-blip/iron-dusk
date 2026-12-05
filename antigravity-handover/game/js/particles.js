(function (global) {
  'use strict';

  var IronDusk = global.IronDusk = global.IronDusk || {};

  var Particles = (function () {
    var sparks = [];
    var rings = [];
    var dust = [];
    var slashes = [];
    var callouts = [];

    function reset() {
      sparks.length = 0;
      rings.length = 0;
      dust.length = 0;
      slashes.length = 0;
      callouts.length = 0;
    }

    function spawnHitSparks(x, y, color, weight, facing) {
      var count = weight === 'heavy' ? 24 : weight === 'medium' ? 15 : 9;
      var maxRadius = weight === 'heavy' ? 92 : weight === 'medium' ? 62 : 42;
      var dir = facing || 1;

      rings.push({
        x: x,
        y: y,
        radius: 10,
        maxRadius: maxRadius,
        color: color || '#fbbf24',
        life: 0,
        maxLife: weight === 'heavy' ? 0.28 : 0.2,
        hex: false
      });

      if (weight === 'heavy') {
        rings.push({
          x: x,
          y: y,
          radius: 4,
          maxRadius: 126,
          color: '#ffffff',
          life: 0,
          maxLife: 0.22,
          hex: false
        });
      }

      for (var i = 0; i < count; i++) {
        var spread = (Math.random() - 0.5) * Math.PI * 1.4;
        var baseAngle = dir > 0 ? 0 : Math.PI;
        var angle = Math.random() < 0.35 ? Math.random() * Math.PI * 2 : baseAngle + spread;
        var speed = (weight === 'heavy' ? 420 : 280) + Math.random() * 440;
        sparks.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          size: (weight === 'heavy' ? 4.5 : 3) + Math.random() * 3.5,
          color: i % 3 === 0 ? '#ffffff' : (color || '#fbbf24'),
          life: 0,
          maxLife: 0.16 + Math.random() * 0.2,
          gravity: 850
        });
      }
    }

    function spawnBlockSparks(x, y, facing) {
      var dir = -(facing || 1);
      rings.push({
        x: x,
        y: y,
        radius: 18,
        maxRadius: 68,
        color: '#67e8f9',
        life: 0,
        maxLife: 0.22,
        hex: true
      });

      for (var i = 0; i < 12; i++) {
        var angle = (dir > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 1.8;
        var speed = 220 + Math.random() * 320;
        sparks.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2.5 + Math.random() * 2.5,
          color: i % 2 === 0 ? '#a5f3fc' : '#ffffff',
          life: 0,
          maxLife: 0.15 + Math.random() * 0.14,
          gravity: 500
        });
      }
    }

    function spawnDust(x, y, count, dir) {
      var total = count || 6;
      for (var i = 0; i < total; i++) {
        dust.push({
          x: x + (Math.random() - 0.5) * 26,
          y: y - Math.random() * 8,
          vx: (dir || 0) * (40 + Math.random() * 90) + (Math.random() - 0.5) * 110,
          vy: -25 - Math.random() * 75,
          radius: 6 + Math.random() * 9,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.22
        });
      }
    }

    function spawnSlashTrail(x, y, radius, startAng, endAng, color, facing) {
      slashes.push({
        x: x,
        y: y,
        radius: radius,
        startAng: startAng,
        endAng: endAng,
        color: color,
        facing: facing,
        life: 0,
        maxLife: 0.16
      });
    }

    function spawnCallout(x, y, text, color) {
      callouts.push({
        x: x,
        y: y,
        vy: -55,
        text: text,
        color: color || '#fde68a',
        life: 0,
        maxLife: 0.72
      });
    }

    function updateList(list, dt, stepFn) {
      for (var i = list.length - 1; i >= 0; i--) {
        var item = list[i];
        item.life += dt;
        if (item.life >= item.maxLife) {
          list.splice(i, 1);
        } else if (stepFn) {
          stepFn(item, dt);
        }
      }
    }

    function update(dt, inHitstop) {
      var simDt = inHitstop ? dt * 0.18 : dt;

      updateList(sparks, simDt, function (p, d) {
        p.vy += p.gravity * d;
        p.x += p.vx * d;
        p.y += p.vy * d;
      });

      updateList(rings, simDt);

      updateList(dust, simDt, function (p, d) {
        p.x += p.vx * d;
        p.y += p.vy * d;
        p.vx *= 0.94;
        p.radius += 16 * d;
      });

      updateList(slashes, simDt);

      updateList(callouts, dt, function (c, d) {
        c.y += c.vy * d;
        c.vy *= 0.94;
      });
    }

    function drawHexagon(ctx, x, y, r) {
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        var a = (Math.PI / 3) * i - Math.PI / 6;
        var px = x + Math.cos(a) * r;
        var py = y + Math.sin(a) * r;
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
    }

    function draw(ctx) {
      var i;

      for (i = 0; i < dust.length; i++) {
        var d = dust[i];
        var dAlpha = (1 - d.life / d.maxLife) * 0.42;
        ctx.fillStyle = 'rgba(224, 208, 185, ' + dAlpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      for (i = 0; i < slashes.length; i++) {
        var sl = slashes[i];
        var sProg = sl.life / sl.maxLife;
        ctx.save();
        ctx.translate(sl.x, sl.y);
        ctx.scale(sl.facing, 1);
        ctx.globalAlpha = (1 - sProg) * 0.85;
        ctx.strokeStyle = sl.color;
        ctx.lineWidth = (1 - sProg) * 14 + 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, sl.radius, sl.startAng, sl.endAng);
        ctx.stroke();
        ctx.restore();
      }

      for (i = 0; i < rings.length; i++) {
        var r = rings[i];
        var prog = r.life / r.maxLife;
        var rad = r.radius + (r.maxRadius - r.radius) * (1 - Math.pow(1 - prog, 2));
        ctx.save();
        ctx.globalAlpha = 1 - prog;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.hex ? 4 : (1 - prog) * 6 + 1.5;
        if (r.hex) {
          drawHexagon(ctx, r.x, r.y, rad);
        } else {
          ctx.beginPath();
          ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
        }
        ctx.stroke();
        ctx.restore();
      }

      for (i = 0; i < sparks.length; i++) {
        var sp = sparks[i];
        var spAlpha = 1 - sp.life / sp.maxLife;
        ctx.save();
        ctx.globalAlpha = spAlpha;
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = sp.size * 0.65;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y);
        ctx.lineTo(sp.x - sp.vx * 0.025, sp.y - sp.vy * 0.025);
        ctx.stroke();
        ctx.restore();
      }

      for (i = 0; i < callouts.length; i++) {
        var c = callouts[i];
        var cProg = c.life / c.maxLife;
        var cAlpha = cProg < 0.7 ? 1 : 1 - (cProg - 0.7) / 0.3;
        ctx.save();
        ctx.globalAlpha = Math.max(0, cAlpha);
        ctx.font = '900 20px Impact, "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(10, 8, 18, 0.9)';
        ctx.strokeText(c.text, c.x, c.y);
        ctx.fillStyle = c.color;
        ctx.fillText(c.text, c.x, c.y);
        ctx.restore();
      }
    }

    return {
      reset: reset,
      spawnHitSparks: spawnHitSparks,
      spawnBlockSparks: spawnBlockSparks,
      spawnDust: spawnDust,
      spawnSlashTrail: spawnSlashTrail,
      spawnCallout: spawnCallout,
      update: update,
      draw: draw
    };
  })();

  IronDusk.Particles = Particles;
})(typeof window !== 'undefined' ? window : globalThis);
