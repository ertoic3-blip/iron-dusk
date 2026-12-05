(function (global) {
  'use strict';

  var IronDusk = global.IronDusk = global.IronDusk || {};

  var Sound = (function () {
    var ctx = null;
    var muted = false;
    var noiseBuffer = null;

    function getAudioConstructor() {
      if (typeof global === 'undefined') {
        return null;
      }
      return global.AudioContext || global.webkitAudioContext || null;
    }

    function ensureContext() {
      if (muted) {
        return null;
      }
      var AudioCtx = getAudioConstructor();
      if (!AudioCtx) {
        return null;
      }
      if (!ctx) {
        try {
          ctx = new AudioCtx();
        } catch (err) {
          return null;
        }
      }
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(function () {});
      }
      if (!noiseBuffer && ctx) {
        var sampleCount = Math.floor(ctx.sampleRate * 0.45);
        noiseBuffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        var data = noiseBuffer.getChannelData(0);
        for (var i = 0; i < sampleCount; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      return ctx;
    }

    function unlock() {
      ensureContext();
    }

    function isMuted() {
      return muted;
    }

    function setMuted(value) {
      muted = !!value;
    }

    function toggleMute() {
      muted = !muted;
      if (!muted) {
        ensureContext();
      }
      return muted;
    }

    function playTone(type, freqStart, freqEnd, duration, volume, delay) {
      var audio = ensureContext();
      if (!audio) {
        return;
      }
      var startAt = audio.currentTime + (delay || 0);
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, startAt);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startAt + duration);

      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(volume, startAt + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(startAt);
      osc.stop(startAt + duration + 0.02);
    }

    function playNoise(filterType, freqStart, freqEnd, q, duration, volume, delay) {
      var audio = ensureContext();
      if (!audio || !noiseBuffer) {
        return;
      }
      var startAt = audio.currentTime + (delay || 0);
      var src = audio.createBufferSource();
      src.buffer = noiseBuffer;

      var filter = audio.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freqStart, startAt);
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startAt + duration);
      filter.Q.value = q;

      var gain = audio.createGain();
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(volume, startAt + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      src.start(startAt);
      src.stop(startAt + duration + 0.02);
    }

    function playWhoosh(weight) {
      if (weight === 'heavy') {
        playNoise('bandpass', 750, 210, 1.4, 0.22, 0.2);
        playTone('triangle', 220, 75, 0.2, 0.11);
      } else if (weight === 'medium') {
        playNoise('bandpass', 1100, 340, 1.6, 0.14, 0.16);
      } else {
        playNoise('bandpass', 1500, 620, 1.8, 0.09, 0.12);
      }
    }

    function playHit(weight) {
      if (weight === 'heavy') {
        playTone('sawtooth', 165, 36, 0.28, 0.34);
        playTone('sine', 110, 28, 0.32, 0.38);
        playNoise('lowpass', 2200, 260, 0.8, 0.24, 0.32);
      } else if (weight === 'medium') {
        playTone('triangle', 190, 48, 0.18, 0.26);
        playNoise('bandpass', 1700, 380, 0.9, 0.16, 0.24);
      } else {
        playTone('triangle', 240, 72, 0.11, 0.2);
        playNoise('highpass', 900, 400, 0.8, 0.09, 0.16);
      }
    }

    function playBlock(weight) {
      var pitch = weight === 'heavy' ? 680 : weight === 'medium' ? 860 : 1020;
      playTone('square', pitch, pitch * 0.58, 0.11, 0.14);
      playTone('triangle', pitch * 1.45, pitch * 0.92, 0.13, 0.14);
      playNoise('bandpass', 2600, 1200, 2.2, 0.08, 0.11);
    }

    function playJump() {
      playTone('sine', 190, 410, 0.12, 0.12);
    }

    function playLand() {
      playTone('sine', 115, 48, 0.09, 0.14);
      playNoise('lowpass', 480, 140, 1.0, 0.07, 0.09);
    }

    function playRoundVoice() {
      playTone('sawtooth', 220, 220, 0.18, 0.12, 0);
      playTone('triangle', 330, 330, 0.24, 0.15, 0.1);
    }

    function playFight() {
      playTone('sawtooth', 330, 440, 0.16, 0.16, 0);
      playTone('sawtooth', 440, 660, 0.28, 0.18, 0.08);
      playNoise('bandpass', 1800, 700, 1.2, 0.2, 0.12, 0);
    }

    function playKO() {
      playTone('sawtooth', 180, 34, 0.72, 0.34, 0);
      playTone('sine', 130, 26, 0.85, 0.4, 0.02);
      playNoise('lowpass', 1900, 160, 0.7, 0.55, 0.28, 0);
    }

    function playTick() {
      playTone('square', 920, 760, 0.055, 0.09);
    }

    function playVictory() {
      playTone('triangle', 392, 392, 0.15, 0.16, 0);
      playTone('triangle', 493.88, 493.88, 0.15, 0.16, 0.12);
      playTone('triangle', 587.33, 587.33, 0.2, 0.18, 0.24);
      playTone('sawtooth', 783.99, 783.99, 0.42, 0.16, 0.38);
    }

    return {
      unlock: unlock,
      isMuted: isMuted,
      setMuted: setMuted,
      toggleMute: toggleMute,
      playWhoosh: playWhoosh,
      playHit: playHit,
      playBlock: playBlock,
      playJump: playJump,
      playLand: playLand,
      playRoundVoice: playRoundVoice,
      playFight: playFight,
      playKO: playKO,
      playTick: playTick,
      playVictory: playVictory
    };
  })();

  IronDusk.Sound = Sound;
})(typeof window !== 'undefined' ? window : globalThis);
