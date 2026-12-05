(function (global) {
  'use strict';

  var IronDusk = global.IronDusk = global.IronDusk || {};

  var Render = (function () {
    function drawLimb(ctx, x1, y1, x2, y2, width, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    function drawRibbon(ctx, fighter) {
      var pts = fighter.ribbon;
      if (!pts || pts.length < 2) {
        return;
      }
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = fighter.palette.band;
      ctx.lineWidth = fighter.id === 'kensei' ? 7 : 6;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (var i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();

      ctx.strokeStyle = fighter.palette.trim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + 4);
      for (var j = 1; j < pts.length; j++) {
        ctx.lineTo(pts[j].x, pts[j].y + 5);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawFighter(ctx, fighter) {
      var cfg = IronDusk.Config;
      var pal = fighter.palette;
      var pose = fighter.getPose();
      var shakeX = fighter.shakeFrames > 0 ? (Math.random() - 0.5) * 7 : 0;

      var groundScale = Math.max(0.45, 1 - (cfg.GROUND_Y - fighter.y) / 360);
      ctx.fillStyle = 'rgba(8, 5, 14, ' + (0.48 * groundScale).toFixed(2) + ')';
      ctx.beginPath();
      ctx.ellipse(fighter.x, cfg.GROUND_Y + 6, 46 * groundScale, 11 * groundScale, 0, 0, Math.PI * 2);
      ctx.fill();

      drawRibbon(ctx, fighter);

      ctx.save();
      ctx.translate(fighter.x + shakeX, fighter.y);
      ctx.scale(fighter.facing, 1);

      if (pose.koFlat) {
        ctx.fillStyle = pal.primaryDark;
        ctx.beginPath();
        ctx.roundRect(-64, -26, 78, 22, 9);
        ctx.fill();

        ctx.fillStyle = pal.primary;
        ctx.beginPath();
        ctx.roundRect(-24, -30, 56, 24, 9);
        ctx.fill();

        ctx.fillStyle = pal.skin;
        ctx.beginPath();
        ctx.arc(-44, -22, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pal.hair;
        ctx.beginPath();
        ctx.arc(-48, -26, 15, Math.PI * 0.7, Math.PI * 2.1);
        ctx.fill();
        ctx.restore();
        return;
      }

      // Back leg
      drawLimb(ctx, pose.hipX - 6, pose.hipY, pose.backKnee.x, pose.backKnee.y, 18, pal.primaryDark);
      drawLimb(ctx, pose.backKnee.x, pose.backKnee.y, pose.backFoot.x, pose.backFoot.y, 15, pal.primaryDark);
      ctx.fillStyle = pal.trim;
      ctx.beginPath();
      ctx.roundRect(pose.backFoot.x - 10, pose.backFoot.y - 10, 26, 11, 5);
      ctx.fill();

      // Back arm
      drawLimb(ctx, pose.backShoulder.x, pose.backShoulder.y, pose.backElbow.x, pose.backElbow.y, 14, pal.skinShadow);
      drawLimb(ctx, pose.backElbow.x, pose.backElbow.y, pose.backHand.x, pose.backHand.y, 13, pal.skinShadow);
      ctx.fillStyle = pal.primaryDark;
      ctx.beginPath();
      ctx.arc(pose.backHand.x, pose.backHand.y, 9, 0, Math.PI * 2);
      ctx.fill();

      // Torso
      ctx.save();
      ctx.translate(pose.hipX, pose.hipY);
      ctx.rotate(pose.torsoLean);
      ctx.fillStyle = pal.primary;
      ctx.beginPath();
      ctx.roundRect(-20, -48, 40, 52, 10);
      ctx.fill();

      // Chest motif
      if (fighter.id === 'kensei') {
        ctx.fillStyle = pal.secondary;
        ctx.beginPath();
        ctx.moveTo(-14, -46);
        ctx.lineTo(14, -46);
        ctx.lineTo(4, -8);
        ctx.lineTo(-10, -8);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = pal.trim;
        ctx.fillRect(-20, -10, 40, 8);
      } else {
        ctx.fillStyle = pal.secondary;
        ctx.fillRect(-14, -42, 28, 6);
        ctx.fillStyle = pal.trim;
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(11, -18);
        ctx.lineTo(0, -4);
        ctx.lineTo(-11, -18);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Front leg
      drawLimb(ctx, pose.hipX + 6, pose.hipY, pose.frontKnee.x, pose.frontKnee.y, 19, fighter.id === 'kensei' ? pal.secondary : pal.primary);
      drawLimb(ctx, pose.frontKnee.x, pose.frontKnee.y, pose.frontFoot.x, pose.frontFoot.y, 16, fighter.id === 'kensei' ? pal.secondary : pal.primaryDark);
      ctx.fillStyle = fighter.id === 'kensei' ? pal.primary : pal.secondary;
      ctx.beginPath();
      ctx.roundRect(pose.frontFoot.x - 10, pose.frontFoot.y - 11, 28, 12, 5);
      ctx.fill();

      // Head
      ctx.fillStyle = pal.skin;
      ctx.beginPath();
      ctx.arc(pose.headX, pose.headY, 17, 0, Math.PI * 2);
      ctx.fill();

      if (fighter.id === 'kensei') {
        ctx.fillStyle = pal.hair;
        ctx.beginPath();
        ctx.moveTo(pose.headX - 18, pose.headY - 2);
        ctx.lineTo(pose.headX - 12, pose.headY - 22);
        ctx.lineTo(pose.headX + 4, pose.headY - 20);
        ctx.lineTo(pose.headX + 18, pose.headY - 12);
        ctx.lineTo(pose.headX + 14, pose.headY - 4);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = pal.band;
        ctx.fillRect(pose.headX - 17, pose.headY - 10, 34, 6);
      } else {
        ctx.fillStyle = pal.hair;
        ctx.beginPath();
        ctx.arc(pose.headX - 2, pose.headY - 5, 17, Math.PI * 0.85, Math.PI * 2.15);
        ctx.fill();

        ctx.fillStyle = pal.eye;
        ctx.beginPath();
        ctx.roundRect(pose.headX + 2, pose.headY - 7, 15, 6, 3);
        ctx.fill();
      }

      // Eye glint for Kensei
      if (fighter.id === 'kensei') {
        ctx.fillStyle = pal.eye;
        ctx.fillRect(pose.headX + 8, pose.headY - 3, 6, 3);
      }

      // Front arm
      drawLimb(ctx, pose.frontShoulder.x, pose.frontShoulder.y, pose.frontElbow.x, pose.frontElbow.y, 15, pal.skin);
      drawLimb(ctx, pose.frontElbow.x, pose.frontElbow.y, pose.frontHand.x, pose.frontHand.y, 14, pal.skin);
      ctx.fillStyle = pal.trim;
      ctx.beginPath();
      ctx.roundRect(pose.frontElbow.x - 4, pose.frontElbow.y - 6, 14, 12, 4);
      ctx.fill();

      ctx.fillStyle = fighter.state === 'attack' ? pal.glow : pal.primary;
      ctx.beginPath();
      ctx.arc(pose.frontHand.x, pose.frontHand.y, 10, 0, Math.PI * 2);
      ctx.fill();

      // Attack glow aura during active frames
      if (fighter.state === 'attack' && fighter.moveKey) {
        var mv = fighter.moves[fighter.moveKey];
        if (fighter.moveFrame >= mv.startupFrames && fighter.moveFrame < mv.startupFrames + mv.activeFrames) {
          ctx.save();
          ctx.globalAlpha = 0.65;
          ctx.fillStyle = mv.arcColor;
          var strikeX = fighter.moveKey === 'medium' ? pose.frontFoot.x : pose.frontHand.x;
          var strikeY = fighter.moveKey === 'medium' ? pose.frontFoot.y : pose.frontHand.y;
          ctx.beginPath();
          ctx.arc(strikeX, strikeY, fighter.moveKey === 'heavy' ? 24 : 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (fighter.moveKey === 'heavy' && fighter.moveFrame < mv.startupFrames) {
          ctx.save();
          ctx.globalAlpha = 0.45;
          ctx.strokeStyle = mv.arcColor;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(pose.frontHand.x, pose.frontHand.y, 18 - fighter.moveFrame * 0.6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Guard shield indicator
      if (fighter.guardFlash > 0 || fighter.state === 'blockstun') {
        ctx.save();
        ctx.globalAlpha = fighter.state === 'blockstun' ? 0.55 : 0.35;
        ctx.strokeStyle = pal.guard;
        ctx.fillStyle = 'rgba(103, 232, 249, 0.16)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(24, -84, 54, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
        ctx.fill();
        ctx.restore();
      }

      // Hit flash overlay
      if (fighter.flashFrames > 0 && fighter.flashFrames % 2 === 1) {
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(-28, -150, 58, 150, 18);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    }

    function drawPortrait(ctx, x, y, size, fighter, alignRight) {
      var pal = fighter.palette;
      ctx.save();
      ctx.fillStyle = '#141022';
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x, y, size, size, 8);
      ctx.fill();
      ctx.stroke();

      var cx = x + size * 0.5;
      var cy = y + size * 0.54;
      ctx.save();
      ctx.translate(cx, cy);
      if (alignRight) {
        ctx.scale(-1, 1);
      }

      ctx.fillStyle = pal.primary;
      ctx.beginPath();
      ctx.roundRect(-16, 6, 32, 18, 6);
      ctx.fill();

      ctx.fillStyle = pal.skin;
      ctx.beginPath();
      ctx.arc(0, -6, 13, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.hair;
      ctx.beginPath();
      ctx.arc(-1, -10, 13, Math.PI * 0.85, Math.PI * 2.15);
      ctx.fill();

      if (fighter.id === 'kensei') {
        ctx.fillStyle = pal.band;
        ctx.fillRect(-13, -13, 26, 5);
        ctx.fillStyle = pal.eye;
        ctx.fillRect(4, -7, 5, 2.5);
      } else {
        ctx.fillStyle = pal.eye;
        ctx.beginPath();
        ctx.roundRect(1, -10, 11, 5, 2.5);
        ctx.fill();
      }
      ctx.restore();
      ctx.restore();
    }

    function drawHealthBar(ctx, fighter, isLeft, pulseTime) {
      var maxHp = IronDusk.Config.MAX_HP;
      var barW = 456;
      var barH = 28;
      var y = 34;
      var x = isLeft ? 104 : IronDusk.Config.WIDTH - 104 - barW;

      var hpRatio = Math.max(0, Math.min(1, fighter.hp / maxHp));
      var trailRatio = Math.max(hpRatio, Math.min(1, fighter.displayHp / maxHp));

      ctx.save();
      ctx.fillStyle = 'rgba(10, 8, 18, 0.86)';
      ctx.strokeStyle = 'rgba(255, 218, 148, 0.5)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x - 3, y - 3, barW + 6, barH + 6, 6);
      ctx.fill();
      ctx.stroke();

      var trailW = barW * trailRatio;
      var hpW = barW * hpRatio;
      var lowHp = hpRatio > 0 && hpRatio <= 0.25;
      var lowFlash = lowHp ? 0.65 + 0.35 * Math.sin(pulseTime * 11) : 1;

      if (trailW > 0) {
        ctx.fillStyle = '#dc2626';
        var tx = isLeft ? x + barW - trailW : x;
        ctx.fillRect(tx, y, trailW, barH);
      }

      if (hpW > 0) {
        var fillGrad = ctx.createLinearGradient(x, y, x, y + barH);
        if (lowHp) {
          fillGrad.addColorStop(0, 'rgba(254, 202, 202, ' + lowFlash.toFixed(2) + ')');
          fillGrad.addColorStop(1, 'rgba(239, 68, 68, ' + lowFlash.toFixed(2) + ')');
        } else if (isLeft) {
          fillGrad.addColorStop(0, '#fde047');
          fillGrad.addColorStop(0.55, '#f59e0b');
          fillGrad.addColorStop(1, '#b45309');
        } else {
          fillGrad.addColorStop(0, '#a5f3fc');
          fillGrad.addColorStop(0.55, '#0ea5e9');
          fillGrad.addColorStop(1, '#1d4ed8');
        }
        ctx.fillStyle = fillGrad;
        var hx = isLeft ? x + barW - hpW : x;
        ctx.fillRect(hx, y, hpW, barH);
      }

      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(x, y + 2, barW, 6);

      ctx.font = '800 16px Impact, "Arial Black", sans-serif';
      ctx.fillStyle = '#fff5df';
      ctx.textAlign = isLeft ? 'left' : 'right';
      ctx.fillText('P' + (fighter.slot + 1) + ' // ' + fighter.name, isLeft ? x : x + barW, y - 9);

      // Numeric HP readout
      ctx.font = '700 13px Consolas, monospace';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = isLeft ? 'right' : 'left';
      ctx.fillText(Math.ceil(fighter.hp) + ' HP', isLeft ? x + barW - 8 : x + 8, y + 19);

      // Round win pips
      var roundsToWin = IronDusk.Config.ROUNDS_TO_WIN;
      for (var r = 0; r < roundsToWin; r++) {
        var pipX = isLeft ? x + barW - 14 - r * 24 : x + 14 + r * 24;
        var pipY = y + barH + 16;
        var won = r < fighter.roundsWon;
        ctx.beginPath();
        ctx.arc(pipX, pipY, 8, 0, Math.PI * 2);
        ctx.fillStyle = won ? '#fbbf24' : 'rgba(22, 18, 36, 0.85)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = won ? '#fffbeb' : 'rgba(255, 255, 255, 0.25)';
        ctx.stroke();
      }

      ctx.restore();
    }

    function drawHUD(ctx, state) {
      var w = IronDusk.Config.WIDTH;
      var p1 = state.fighters[0];
      var p2 = state.fighters[1];

      drawPortrait(ctx, 34, 24, 58, p1, false);
      drawPortrait(ctx, w - 92, 24, 58, p2, true);

      drawHealthBar(ctx, p1, true, state.elapsed);
      drawHealthBar(ctx, p2, false, state.elapsed);

      // Center timer box
      var cx = w * 0.5;
      var cy = 48;
      var secs = Math.max(0, Math.ceil(state.timer));
      var urgent = secs <= 10 && state.phase === 'FIGHTING';
      ctx.save();
      ctx.fillStyle = '#130f22';
      ctx.strokeStyle = urgent ? '#ef4444' : '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cx - 46, cy - 30, 92, 60, 12);
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 34px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = urgent ? '#fca5a5' : '#fff7e0';
      ctx.fillText(secs < 10 ? '0' + secs : String(secs), cx, cy - 1);

      ctx.font = '700 11px "Segoe UI", sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('ROUND ' + state.roundNumber, cx, cy + 42);
      ctx.restore();

      // Combo counters
      for (var i = 0; i < 2; i++) {
        var f = state.fighters[i];
        if (f.comboCount >= 2 && f.comboTimer > 0) {
          ctx.save();
          ctx.font = '900 28px Impact, "Arial Black", sans-serif';
          ctx.textAlign = i === 0 ? 'left' : 'right';
          var cxPos = i === 0 ? 104 : w - 104;
          ctx.strokeStyle = '#09070f';
          ctx.lineWidth = 5;
          var label = f.comboCount + ' HIT COMBO!';
          ctx.strokeText(label, cxPos, 118);
          ctx.fillStyle = i === 0 ? '#fbbf24' : '#67e8f9';
          ctx.fillText(label, cxPos, 118);
          ctx.restore();
        }
      }
    }

    function drawBanner(ctx, mainText, subText, accentColor) {
      var w = IronDusk.Config.WIDTH;
      var h = IronDusk.Config.HEIGHT;
      ctx.save();
      ctx.fillStyle = 'rgba(10, 8, 18, 0.78)';
      ctx.fillRect(0, h * 0.34, w, 152);

      ctx.fillStyle = accentColor || '#fbbf24';
      ctx.fillRect(0, h * 0.34, w, 4);
      ctx.fillRect(0, h * 0.34 + 148, w, 4);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 68px Impact, "Arial Black", sans-serif';
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#09060e';
      ctx.strokeText(mainText, w * 0.5, h * 0.34 + 62);
      ctx.fillStyle = '#fff8e7';
      ctx.fillText(mainText, w * 0.5, h * 0.34 + 62);

      if (subText) {
        ctx.font = '700 22px "Segoe UI", sans-serif';
        ctx.fillStyle = accentColor || '#fde68a';
        ctx.fillText(subText, w * 0.5, h * 0.34 + 116);
      }
      ctx.restore();
    }

    function drawTitleOverlay(ctx, state) {
      var w = IronDusk.Config.WIDTH;
      var h = IronDusk.Config.HEIGHT;
      ctx.save();
      ctx.fillStyle = 'rgba(10, 8, 18, 0.62)';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(18, 14, 30, 0.9)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - 360, 128, 720, 464, 16);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = '900 76px Impact, "Arial Black", sans-serif';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#09060e';
      ctx.strokeText('IRON DUSK', w * 0.5, 224);
      ctx.fillStyle = '#ffe5ad';
      ctx.fillText('IRON DUSK', w * 0.5, 224);

      ctx.font = '700 18px "Segoe UI", sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('TWO-PLAYER ROOFTOP DUEL  •  BEST OF 3 ROUNDS  •  60s TIMER', w * 0.5, 272);

      // Fighter cards
      ctx.fillStyle = 'rgba(220, 38, 38, 0.16)';
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - 316, 308, 290, 160, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(w * 0.5 + 26, 308, 290, 160, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '800 22px Impact, "Arial Black", sans-serif';
      ctx.fillStyle = '#fca5a5';
      ctx.fillText('P1: KENSEI', w * 0.5 - 171, 342);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('P2: NYX', w * 0.5 + 171, 342);

      ctx.font = '600 15px "Segoe UI", sans-serif';
      ctx.fillStyle = '#f1f5f9';
      ctx.fillText('Move: W A S D  |  Guard: Back / S', w * 0.5 - 171, 378);
      ctx.fillText('F Light  •  G Mid Kick  •  H Heavy', w * 0.5 - 171, 406);
      ctx.fillText('Balanced Martial Striker', w * 0.5 - 171, 438);

      ctx.fillText('Move: Arrow Keys  |  Guard: Back / Down', w * 0.5 + 171, 378);
      ctx.fillText('J/1 Light  •  K/2 Mid Kick  •  L/3 Heavy', w * 0.5 + 171, 406);
      ctx.fillText('Agile Cyber Phantom', w * 0.5 + 171, 438);

      var blink = 0.65 + 0.35 * Math.sin(state.elapsed * 5);
      ctx.fillStyle = 'rgba(251, 191, 36, ' + blink.toFixed(2) + ')';
      ctx.font = '900 26px Impact, "Arial Black", sans-serif';
      ctx.fillText('PRESS ENTER / SPACE OR CLICK TO FIGHT', w * 0.5, 535);
      ctx.restore();
    }

    function drawMatchOverOverlay(ctx, state) {
      var w = IronDusk.Config.WIDTH;
      var winner = state.matchWinner;
      var p1 = state.fighters[0];
      var p2 = state.fighters[1];
      var accent = winner.slot === 0 ? '#f87171' : '#38bdf8';

      drawBanner(
        ctx,
        winner.name + ' WINS THE MATCH!',
        'FINAL SCORE  ' + p1.roundsWon + ' - ' + p2.roundsWon + '   •   PRESS ENTER / SPACE OR CLICK FOR REMATCH',
        accent
      );

      ctx.save();
      ctx.fillStyle = 'rgba(14, 11, 24, 0.88)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - 290, 420, 580, 96, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '700 15px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fca5a5';
      ctx.fillText(
        'P1 KENSEI — Hits: ' + p1.stats.hitsLanded + ' | Blocks: ' + p1.stats.blocksMade + ' | Max Combo: ' + p1.stats.maxCombo,
        w * 0.5,
        454
      );
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(
        'P2 NYX — Hits: ' + p2.stats.hitsLanded + ' | Blocks: ' + p2.stats.blocksMade + ' | Max Combo: ' + p2.stats.maxCombo,
        w * 0.5,
        486
      );
      ctx.restore();
    }

    function drawFrame(ctx, state) {
      var w = IronDusk.Config.WIDTH;
      var h = IronDusk.Config.HEIGHT;

      ctx.save();
      if (state.cameraShake > 0) {
        var mag = state.cameraShake;
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      IronDusk.Stage.draw(ctx);

      drawFighter(ctx, state.fighters[0]);
      drawFighter(ctx, state.fighters[1]);

      IronDusk.Particles.draw(ctx);
      ctx.restore();

      if (state.koFlash > 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (state.koFlash * 0.65).toFixed(2) + ')';
        ctx.fillRect(0, 0, w, h);
      }

      drawHUD(ctx, state);

      if (state.phase === 'TITLE') {
        drawTitleOverlay(ctx, state);
      } else if (state.phase === 'ROUND_INTRO') {
        var introProg = state.phaseTimer;
        if (introProg < 1.15) {
          var roundLabel = (state.fighters[0].roundsWon === 1 && state.fighters[1].roundsWon === 1)
            ? 'FINAL ROUND'
            : 'ROUND ' + state.roundNumber;
          drawBanner(ctx, roundLabel, 'GET READY!', '#fbbf24');
        } else {
          drawBanner(ctx, 'FIGHT!', 'KENSEI VS NYX', '#ef4444');
        }
      } else if (state.phase === 'ROUND_OVER') {
        drawBanner(ctx, state.roundBannerMain, state.roundBannerSub, state.roundBannerColor);
      } else if (state.phase === 'MATCH_OVER' && state.matchWinner) {
        drawMatchOverOverlay(ctx, state);
      } else if (state.phase === 'PAUSED') {
        drawBanner(ctx, 'PAUSED', 'PRESS P OR ESC TO RESUME', '#fde68a');
      }
    }

    return {
      drawFrame: drawFrame
    };
  })();

  IronDusk.Render = Render;
})(typeof window !== 'undefined' ? window : globalThis);
