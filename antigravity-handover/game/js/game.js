(function (global) {
  'use strict';

  var IronDusk = global.IronDusk = global.IronDusk || {};

  var Game = (function () {
    var cfg = IronDusk.Config;
    var Fighter = IronDusk.Fighter;

    var state = {
      phase: 'TITLE',
      prevPhase: 'FIGHTING',
      phaseTimer: 0,
      elapsed: 0,
      roundNumber: 1,
      timer: cfg.ROUND_TIME,
      lastTickSec: cfg.ROUND_TIME,
      hitstopFrames: 0,
      cameraShake: 0,
      koFlash: 0,
      roundBannerMain: '',
      roundBannerSub: '',
      roundBannerColor: '#fbbf24',
      matchWinner: null,
      fighters: [
        new Fighter(0, cfg.FIGHTERS.kensei, 390, 1),
        new Fighter(1, cfg.FIGHTERS.nyx, 890, -1)
      ]
    };

    function aabbOverlap(a, b) {
      return (
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
      );
    }

    function resolvePushboxes() {
      var f1 = state.fighters[0];
      var f2 = state.fighters[1];
      var b1 = f1.getPushbox();
      var b2 = f2.getPushbox();

      if (!aabbOverlap(b1, b2)) {
        return;
      }

      var overlapX = Math.min(b1.x + b1.w, b2.x + b2.w) - Math.max(b1.x, b2.x);
      if (overlapX <= 0) {
        return;
      }

      var dir = f1.x <= f2.x ? -1 : 1;
      var half = overlapX * 0.5 + 0.5;
      f1.x += dir * half;
      f2.x -= dir * half;

      var minX = cfg.STAGE_LEFT + cfg.PUSHBOX_WIDTH * 0.5;
      var maxX = cfg.STAGE_RIGHT - cfg.PUSHBOX_WIDTH * 0.5;
      if (f1.x < minX) {
        f2.x += minX - f1.x;
        f1.x = minX;
      } else if (f1.x > maxX) {
        f2.x -= f1.x - maxX;
        f1.x = maxX;
      }
      if (f2.x < minX) {
        f1.x += minX - f2.x;
        f2.x = minX;
      } else if (f2.x > maxX) {
        f1.x -= f2.x - maxX;
        f2.x = maxX;
      }
    }

    function startNewMatch() {
      state.roundNumber = 1;
      state.matchWinner = null;
      state.fighters[0].resetMatch(390, 1);
      state.fighters[1].resetMatch(890, -1);
      startRound();
    }

    function startRound() {
      state.phase = 'ROUND_INTRO';
      state.phaseTimer = 0;
      state.timer = cfg.ROUND_TIME;
      state.lastTickSec = cfg.ROUND_TIME;
      state.hitstopFrames = 0;
      state.cameraShake = 0;
      state.koFlash = 0;
      state.fighters[0].resetRound(390, 1);
      state.fighters[1].resetRound(890, -1);
      if (IronDusk.Particles) {
        IronDusk.Particles.reset();
      }
      if (IronDusk.Sound) {
        IronDusk.Sound.playRoundVoice();
      }
    }

    function togglePause() {
      if (state.phase === 'FIGHTING') {
        state.prevPhase = state.phase;
        state.phase = 'PAUSED';
      } else if (state.phase === 'PAUSED') {
        state.phase = state.prevPhase || 'FIGHTING';
      }
    }

    function finishRound(reason) {
      var p1 = state.fighters[0];
      var p2 = state.fighters[1];
      var winner = null;

      if (reason === 'KO') {
        if (p1.hp <= 0 && p2.hp <= 0) {
          state.roundBannerMain = 'DOUBLE K.O.!';
          state.roundBannerSub = 'DRAW ROUND — REMATCH';
          state.roundBannerColor = '#fbbf24';
        } else if (p2.hp <= 0) {
          winner = p1;
          state.roundBannerMain = 'K.O.!';
          state.roundBannerSub = p1.name + ' WINS ROUND ' + state.roundNumber;
          state.roundBannerColor = '#f87171';
        } else {
          winner = p2;
          state.roundBannerMain = 'K.O.!';
          state.roundBannerSub = p2.name + ' WINS ROUND ' + state.roundNumber;
          state.roundBannerColor = '#38bdf8';
        }
        state.koFlash = 1;
        state.cameraShake = 14;
        if (IronDusk.Sound) {
          IronDusk.Sound.playKO();
        }
      } else {
        if (p1.hp === p2.hp) {
          state.roundBannerMain = 'TIME OVER!';
          state.roundBannerSub = 'DRAW ROUND — EQUAL HEALTH';
          state.roundBannerColor = '#fbbf24';
        } else if (p1.hp > p2.hp) {
          winner = p1;
          state.roundBannerMain = 'TIME OVER!';
          state.roundBannerSub = p1.name + ' WINS ROUND ' + state.roundNumber;
          state.roundBannerColor = '#f87171';
        } else {
          winner = p2;
          state.roundBannerMain = 'TIME OVER!';
          state.roundBannerSub = p2.name + ' WINS ROUND ' + state.roundNumber;
          state.roundBannerColor = '#38bdf8';
        }
      }

      if (winner) {
        winner.roundsWon += 1;
        winner.state = 'victory';
        if (winner.roundsWon >= cfg.ROUNDS_TO_WIN) {
          state.matchWinner = winner;
        }
      }

      state.phase = 'ROUND_OVER';
      state.phaseTimer = 0;
    }

    function processCombat() {
      var p1 = state.fighters[0];
      var p2 = state.fighters[1];

      var h1 = p1.getActiveHitbox();
      var h2 = p2.getActiveHitbox();
      var b1 = p1.getHurtbox();
      var b2 = p2.getHurtbox();

      var p1HitsP2 = h1 && aabbOverlap(h1, b2);
      var p2HitsP1 = h2 && aabbOverlap(h2, b1);

      var p2WasStartup = p2.isInStartup();
      var p1WasStartup = p1.isInStartup();

      var maxHitstop = 0;
      var maxShake = 0;

      if (p1HitsP2) {
        p1.hitConnected = true;
        var res1 = p2.receiveHit(h1.move, p1.facing, p2WasStartup);
        p1.registerAttackSuccess(res1.blocked, res1.damage);

        var impactX1 = (Math.max(h1.x, b2.x) + Math.min(h1.x + h1.w, b2.x + b2.w)) * 0.5;
        var impactY1 = (Math.max(h1.y, b2.y) + Math.min(h1.y + h1.h, b2.y + b2.h)) * 0.5;

        if (res1.blocked) {
          if (IronDusk.Particles) {
            IronDusk.Particles.spawnBlockSparks(impactX1, impactY1, p2.facing);
            IronDusk.Particles.spawnCallout(p2.x, p2.y - 165, 'GUARD -' + res1.damage, '#67e8f9');
          }
          if (IronDusk.Sound) {
            IronDusk.Sound.playBlock(h1.move.key);
          }
        } else {
          if (IronDusk.Particles) {
            IronDusk.Particles.spawnHitSparks(impactX1, impactY1, h1.move.arcColor, h1.move.key, p1.facing);
            if (p2WasStartup) {
              IronDusk.Particles.spawnCallout(p2.x, p2.y - 165, 'COUNTER!', '#fbbf24');
            } else if (h1.move.key === 'heavy') {
              IronDusk.Particles.spawnCallout(p2.x, p2.y - 165, 'HEAVY!', '#fca5a5');
            }
          }
          if (IronDusk.Sound) {
            IronDusk.Sound.playHit(h1.move.key);
          }
        }

        maxHitstop = Math.max(maxHitstop, res1.hitstop);
        maxShake = Math.max(maxShake, res1.blocked ? 3 : h1.move.shake);
      }

      if (p2HitsP1) {
        p2.hitConnected = true;
        var res2 = p1.receiveHit(h2.move, p2.facing, p1WasStartup);
        p2.registerAttackSuccess(res2.blocked, res2.damage);

        var impactX2 = (Math.max(h2.x, b1.x) + Math.min(h2.x + h2.w, b1.x + b1.w)) * 0.5;
        var impactY2 = (Math.max(h2.y, b1.y) + Math.min(h2.y + h2.h, b1.y + b1.h)) * 0.5;

        if (res2.blocked) {
          if (IronDusk.Particles) {
            IronDusk.Particles.spawnBlockSparks(impactX2, impactY2, p1.facing);
            IronDusk.Particles.spawnCallout(p1.x, p1.y - 165, 'GUARD -' + res2.damage, '#67e8f9');
          }
          if (IronDusk.Sound) {
            IronDusk.Sound.playBlock(h2.move.key);
          }
        } else {
          if (IronDusk.Particles) {
            IronDusk.Particles.spawnHitSparks(impactX2, impactY2, h2.move.arcColor, h2.move.key, p2.facing);
            if (p1WasStartup) {
              IronDusk.Particles.spawnCallout(p1.x, p1.y - 165, 'COUNTER!', '#fbbf24');
            } else if (h2.move.key === 'heavy') {
              IronDusk.Particles.spawnCallout(p1.x, p1.y - 165, 'HEAVY!', '#7dd3fc');
            }
          }
          if (IronDusk.Sound) {
            IronDusk.Sound.playHit(h2.move.key);
          }
        }

        maxHitstop = Math.max(maxHitstop, res2.hitstop);
        maxShake = Math.max(maxShake, res2.blocked ? 3 : h2.move.shake);
      }

      if (maxHitstop > 0) {
        state.hitstopFrames = Math.max(state.hitstopFrames, maxHitstop);
      }
      if (maxShake > 0) {
        state.cameraShake = Math.max(state.cameraShake, maxShake);
      }

      if (p1.hp <= 0 || p2.hp <= 0) {
        finishRound('KO');
      }
    }

    function step(dt) {
      var inputMod = IronDusk.Input;
      var actions = inputMod ? inputMod.getGlobalActions() : {};

      if (actions.mutePressed && IronDusk.Sound) {
        IronDusk.Sound.toggleMute();
      }
      if (actions.pausePressed && (state.phase === 'FIGHTING' || state.phase === 'PAUSED')) {
        togglePause();
      }
      if (actions.restartPressed && state.phase !== 'TITLE') {
        startNewMatch();
        return;
      }

      if (state.phase === 'PAUSED') {
        return;
      }

      state.elapsed += dt;
      if (state.cameraShake > 0) {
        state.cameraShake = Math.max(0, state.cameraShake - 34 * dt);
      }
      if (state.koFlash > 0) {
        state.koFlash = Math.max(0, state.koFlash - 2.6 * dt);
      }

      if (IronDusk.Stage) {
        IronDusk.Stage.update(dt);
      }

      if (state.phase === 'TITLE') {
        state.fighters[0].updateDisplayOnly(dt);
        state.fighters[1].updateDisplayOnly(dt);
        if (actions.startPressed) {
          startNewMatch();
        }
        return;
      }

      if (state.phase === 'ROUND_INTRO') {
        var prevT = state.phaseTimer;
        state.phaseTimer += dt;
        if (prevT < 1.15 && state.phaseTimer >= 1.15 && IronDusk.Sound) {
          IronDusk.Sound.playFight();
        }
        state.fighters[0].update(dt, null, state.fighters[1], false);
        state.fighters[1].update(dt, null, state.fighters[0], false);
        if (IronDusk.Particles) {
          IronDusk.Particles.update(dt, false);
        }
        if (state.phaseTimer >= cfg.ROUND_INTRO_DURATION) {
          state.phase = 'FIGHTING';
          state.phaseTimer = 0;
        }
        return;
      }

      if (state.phase === 'ROUND_OVER') {
        state.phaseTimer += dt;
        var slowScale = state.phaseTimer < cfg.KO_SLOWMO_DURATION ? 0.3 : 1;
        var simDt = dt * slowScale;
        state.fighters[0].update(simDt, null, state.fighters[1], false);
        state.fighters[1].update(simDt, null, state.fighters[0], false);
        if (IronDusk.Particles) {
          IronDusk.Particles.update(simDt, false);
        }
        if (state.phaseTimer >= cfg.ROUND_OVER_DURATION) {
          if (state.matchWinner) {
            state.phase = 'MATCH_OVER';
            state.phaseTimer = 0;
            if (IronDusk.Sound) {
              IronDusk.Sound.playVictory();
            }
          } else {
            state.roundNumber += 1;
            startRound();
          }
        }
        return;
      }

      if (state.phase === 'MATCH_OVER') {
        state.fighters[0].updateDisplayOnly(dt);
        state.fighters[1].updateDisplayOnly(dt);
        if (IronDusk.Particles) {
          IronDusk.Particles.update(dt, false);
        }
        if (actions.startPressed) {
          startNewMatch();
        }
        return;
      }

      // FIGHTING phase
      if (state.hitstopFrames > 0) {
        state.hitstopFrames -= 1;
        state.fighters[0].updateDisplayOnly(dt);
        state.fighters[1].updateDisplayOnly(dt);
        if (IronDusk.Particles) {
          IronDusk.Particles.update(dt, true);
        }
        return;
      }

      state.timer = Math.max(0, state.timer - dt);
      var sec = Math.ceil(state.timer);
      if (sec !== state.lastTickSec) {
        state.lastTickSec = sec;
        if (sec > 0 && sec <= 10 && IronDusk.Sound) {
          IronDusk.Sound.playTick();
        }
      }

      var in1 = inputMod ? inputMod.getPlayerInput(0) : null;
      var in2 = inputMod ? inputMod.getPlayerInput(1) : null;

      state.fighters[0].update(dt, in1, state.fighters[1], true);
      state.fighters[1].update(dt, in2, state.fighters[0], true);

      resolvePushboxes();
      processCombat();

      if (IronDusk.Particles) {
        IronDusk.Particles.update(dt, false);
      }

      if (state.phase === 'FIGHTING' && state.timer <= 0) {
        finishRound('TIME');
      }
    }

    function getState() {
      return state;
    }

    return {
      step: step,
      getState: getState,
      startNewMatch: startNewMatch,
      startRound: startRound,
      togglePause: togglePause
    };
  })();

  IronDusk.Game = Game;
})(typeof window !== 'undefined' ? window : globalThis);
