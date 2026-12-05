(function (global) {
  'use strict';

  var IronDusk = global.IronDusk = global.IronDusk || {};

  var Main = (function () {
    var canvas = null;
    var ctx = null;
    var lastTime = 0;
    var accumulator = 0;
    var btnMute = null;
    var btnPause = null;
    var btnRestart = null;

    function syncToolbarUI() {
      var st = IronDusk.Game.getState();
      if (btnMute && IronDusk.Sound) {
        btnMute.textContent = IronDusk.Sound.isMuted() ? 'SOUND: OFF' : 'SOUND: ON';
      }
      if (btnPause) {
        btnPause.textContent = st.phase === 'PAUSED' ? 'RESUME' : 'PAUSE';
      }
    }

    function handleCanvasClick() {
      if (IronDusk.Sound) {
        IronDusk.Sound.unlock();
      }
      var st = IronDusk.Game.getState();
      if (st.phase === 'TITLE' || st.phase === 'MATCH_OVER') {
        IronDusk.Game.startNewMatch();
      }
      if (canvas) {
        canvas.focus();
      }
    }

    function loop(timestamp) {
      if (!lastTime) {
        lastTime = timestamp;
      }
      var frameDt = Math.min(0.05, Math.max(0, (timestamp - lastTime) / 1000));
      lastTime = timestamp;
      accumulator += frameDt;

      var fixedDt = IronDusk.Config.FIXED_DT;
      while (accumulator >= fixedDt) {
        IronDusk.Input.beginFrame();
        IronDusk.Game.step(fixedDt);
        IronDusk.Input.endFrame();
        accumulator -= fixedDt;
      }

      if (ctx) {
        IronDusk.Render.drawFrame(ctx, IronDusk.Game.getState());
      }
      syncToolbarUI();
      global.requestAnimationFrame(loop);
    }

    function init() {
      canvas = global.document.getElementById('game-canvas');
      if (!canvas) {
        return;
      }
      ctx = canvas.getContext('2d');

      IronDusk.Stage.init();
      IronDusk.Input.init(global);

      btnMute = global.document.getElementById('btn-mute');
      btnPause = global.document.getElementById('btn-pause');
      btnRestart = global.document.getElementById('btn-restart');

      if (btnMute) {
        btnMute.addEventListener('click', function () {
          IronDusk.Sound.toggleMute();
          syncToolbarUI();
          canvas.focus();
        });
      }
      if (btnPause) {
        btnPause.addEventListener('click', function () {
          IronDusk.Sound.unlock();
          IronDusk.Game.togglePause();
          syncToolbarUI();
          canvas.focus();
        });
      }
      if (btnRestart) {
        btnRestart.addEventListener('click', function () {
          IronDusk.Sound.unlock();
          IronDusk.Game.startNewMatch();
          syncToolbarUI();
          canvas.focus();
        });
      }

      canvas.addEventListener('click', handleCanvasClick);
      syncToolbarUI();
      canvas.focus();
      global.requestAnimationFrame(loop);
    }

    if (global.document) {
      if (global.document.readyState === 'loading') {
        global.document.addEventListener('DOMContentLoaded', init);
      } else {
        init();
      }
    }

    return {
      init: init
    };
  })();

  IronDusk.Main = Main;
})(typeof window !== 'undefined' ? window : globalThis);
