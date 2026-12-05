(function (global) {
  'use strict';

  var IronDusk = global.IronDusk = global.IronDusk || {};

  var Config = {
    WIDTH: 1280,
    HEIGHT: 720,
    GROUND_Y: 602,
    STAGE_LEFT: 88,
    STAGE_RIGHT: 1192,

    FIXED_DT: 1 / 60,
    ROUND_TIME: 60,
    ROUNDS_TO_WIN: 2,
    MAX_HP: 100,

    GRAVITY: 2450,
    JUMP_VELOCITY: -880,
    GROUND_FRICTION: 2600,
    AIR_DRAG: 180,

    PUSHBOX_WIDTH: 66,
    HURTBOX_WIDTH: 62,
    HURTBOX_HEIGHT: 152,
    CROUCH_HEIGHT: 106,

    ROUND_INTRO_DURATION: 1.8,
    ROUND_OVER_DURATION: 2.7,
    KO_SLOWMO_DURATION: 0.45,
    COMBO_RESET_TIME: 1.35,
    COUNTER_MULTIPLIER: 1.15,

    CONTROLS: [
      {
        left: ['KeyA'],
        right: ['KeyD'],
        up: ['KeyW'],
        down: ['KeyS'],
        light: ['KeyF'],
        medium: ['KeyG'],
        heavy: ['KeyH']
      },
      {
        left: ['ArrowLeft'],
        right: ['ArrowRight'],
        up: ['ArrowUp'],
        down: ['ArrowDown'],
        light: ['KeyJ', 'Numpad1'],
        medium: ['KeyK', 'Numpad2'],
        heavy: ['KeyL', 'Numpad3']
      }
    ],

    FIGHTERS: {
      kensei: {
        id: 'kensei',
        name: 'KENSEI',
        title: 'CRIMSON BLADE',
        walkSpeed: 360,
        backWalkRatio: 0.84,
        airControl: 0.78,
        palette: {
          primary: '#dc2626',
          primaryDark: '#7f1d1d',
          secondary: '#f5efe2',
          trim: '#f59e0b',
          skin: '#f0c4a0',
          skinShadow: '#c7926b',
          hair: '#1e1b2e',
          eye: '#fbbf24',
          band: '#ef4444',
          glow: '#fb923c',
          guard: '#fde68a'
        },
        moves: {
          light: {
            key: 'light',
            name: 'Snap Jab',
            startupFrames: 4,
            activeFrames: 5,
            recoveryFrames: 9,
            range: 84,
            hitboxY: -124,
            hitboxH: 40,
            damage: 8,
            chipDamage: 1,
            knockbackX: 250,
            knockbackY: 0,
            lungeX: 45,
            hitstop: 4,
            blockHitstop: 3,
            hitstun: 13,
            blockstun: 8,
            shake: 3,
            arcColor: '#fbbf24'
          },
          medium: {
            key: 'medium',
            name: 'Crescent Kick',
            startupFrames: 8,
            activeFrames: 6,
            recoveryFrames: 15,
            range: 118,
            hitboxY: -102,
            hitboxH: 52,
            damage: 14,
            chipDamage: 2,
            knockbackX: 420,
            knockbackY: -90,
            lungeX: 95,
            hitstop: 7,
            blockHitstop: 5,
            hitstun: 19,
            blockstun: 12,
            shake: 6,
            arcColor: '#f97316'
          },
          heavy: {
            key: 'heavy',
            name: 'Blazing Breaker',
            startupFrames: 14,
            activeFrames: 7,
            recoveryFrames: 22,
            range: 104,
            hitboxY: -134,
            hitboxH: 70,
            damage: 24,
            chipDamage: 4,
            knockbackX: 640,
            knockbackY: -290,
            lungeX: 310,
            hitstop: 11,
            blockHitstop: 7,
            hitstun: 27,
            blockstun: 16,
            shake: 12,
            arcColor: '#ef4444'
          }
        }
      },

      nyx: {
        id: 'nyx',
        name: 'NYX',
        title: 'CYBER PHANTOM',
        walkSpeed: 385,
        backWalkRatio: 0.86,
        airControl: 0.82,
        palette: {
          primary: '#1e293b',
          primaryDark: '#0f172a',
          secondary: '#38bdf8',
          trim: '#a855f7',
          skin: '#e5c1ad',
          skinShadow: '#b88c79',
          hair: '#0f172a',
          eye: '#22d3ee',
          band: '#22d3ee',
          glow: '#38bdf8',
          guard: '#a5f3fc'
        },
        moves: {
          light: {
            key: 'light',
            name: 'Pulse Palm',
            startupFrames: 4,
            activeFrames: 5,
            recoveryFrames: 9,
            range: 82,
            hitboxY: -122,
            hitboxH: 40,
            damage: 8,
            chipDamage: 1,
            knockbackX: 245,
            knockbackY: 0,
            lungeX: 50,
            hitstop: 4,
            blockHitstop: 3,
            hitstun: 13,
            blockstun: 8,
            shake: 3,
            arcColor: '#67e8f9'
          },
          medium: {
            key: 'medium',
            name: 'Volt Spin Kick',
            startupFrames: 8,
            activeFrames: 6,
            recoveryFrames: 15,
            range: 120,
            hitboxY: -104,
            hitboxH: 54,
            damage: 14,
            chipDamage: 2,
            knockbackX: 430,
            knockbackY: -90,
            lungeX: 100,
            hitstop: 7,
            blockHitstop: 5,
            hitstun: 19,
            blockstun: 12,
            shake: 6,
            arcColor: '#38bdf8'
          },
          heavy: {
            key: 'heavy',
            name: 'Plasma Cleaver',
            startupFrames: 14,
            activeFrames: 7,
            recoveryFrames: 22,
            range: 106,
            hitboxY: -136,
            hitboxH: 72,
            damage: 24,
            chipDamage: 4,
            knockbackX: 640,
            knockbackY: -290,
            lungeX: 310,
            hitstop: 11,
            blockHitstop: 7,
            hitstun: 27,
            blockstun: 16,
            shake: 12,
            arcColor: '#c084fc'
          }
        }
      }
    }
  };

  IronDusk.Config = Config;
})(typeof window !== 'undefined' ? window : globalThis);
