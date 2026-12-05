(function (global) {
  'use strict';

  var IronDusk = global.IronDusk = global.IronDusk || {};

  var Input = (function () {
    var down = Object.create(null);
    var queuedPress = Object.create(null);
    var justPressed = Object.create(null);
    var initialized = false;

    var PREVENT_SCROLL_CODES = {
      ArrowUp: true,
      ArrowDown: true,
      ArrowLeft: true,
      ArrowRight: true,
      Space: true
    };

    function onKeyDown(e) {
      var code = e.code;
      if (PREVENT_SCROLL_CODES[code] && typeof e.preventDefault === 'function') {
        e.preventDefault();
      }
      if (!down[code]) {
        queuedPress[code] = true;
      }
      down[code] = true;
      if (IronDusk.Sound && typeof IronDusk.Sound.unlock === 'function') {
        IronDusk.Sound.unlock();
      }
    }

    function onKeyUp(e) {
      down[e.code] = false;
    }

    function onBlur() {
      clearAll();
    }

    function clearAll() {
      var key;
      for (key in down) {
        if (Object.prototype.hasOwnProperty.call(down, key)) {
          down[key] = false;
        }
      }
      for (key in queuedPress) {
        if (Object.prototype.hasOwnProperty.call(queuedPress, key)) {
          queuedPress[key] = false;
        }
      }
      for (key in justPressed) {
        if (Object.prototype.hasOwnProperty.call(justPressed, key)) {
          justPressed[key] = false;
        }
      }
    }

    function init(target) {
      if (initialized) {
        return;
      }
      var host = target || global;
      if (host && typeof host.addEventListener === 'function') {
        host.addEventListener('keydown', onKeyDown, { passive: false });
        host.addEventListener('keyup', onKeyUp);
        host.addEventListener('blur', onBlur);
      }
      initialized = true;
    }

    function beginFrame() {
      var key;
      for (key in justPressed) {
        if (Object.prototype.hasOwnProperty.call(justPressed, key)) {
          justPressed[key] = false;
        }
      }
      for (key in queuedPress) {
        if (Object.prototype.hasOwnProperty.call(queuedPress, key) && queuedPress[key]) {
          justPressed[key] = true;
          queuedPress[key] = false;
        }
      }
    }

    function endFrame() {
      for (var key in justPressed) {
        if (Object.prototype.hasOwnProperty.call(justPressed, key)) {
          justPressed[key] = false;
        }
      }
    }

    function isAnyDown(codes) {
      for (var i = 0; i < codes.length; i++) {
        if (down[codes[i]]) {
          return true;
        }
      }
      return false;
    }

    function isAnyPressed(codes) {
      for (var i = 0; i < codes.length; i++) {
        if (justPressed[codes[i]]) {
          return true;
        }
      }
      return false;
    }

    function setKeyState(code, isDown) {
      if (isDown && !down[code]) {
        queuedPress[code] = true;
      }
      down[code] = !!isDown;
    }

    function getPlayerInput(playerIndex) {
      var map = IronDusk.Config.CONTROLS[playerIndex];
      return {
        left: isAnyDown(map.left),
        right: isAnyDown(map.right),
        up: isAnyDown(map.up),
        down: isAnyDown(map.down),
        jumpPressed: isAnyPressed(map.up),
        light: isAnyPressed(map.light),
        medium: isAnyPressed(map.medium),
        heavy: isAnyPressed(map.heavy)
      };
    }

    function getGlobalActions() {
      return {
        startPressed: isAnyPressed(['Enter', 'Space']),
        pausePressed: isAnyPressed(['KeyP', 'Escape']),
        mutePressed: isAnyPressed(['KeyM']),
        restartPressed: isAnyPressed(['KeyR'])
      };
    }

    return {
      init: init,
      clearAll: clearAll,
      beginFrame: beginFrame,
      endFrame: endFrame,
      setKeyState: setKeyState,
      getPlayerInput: getPlayerInput,
      getGlobalActions: getGlobalActions
    };
  })();

  IronDusk.Input = Input;
})(typeof window !== 'undefined' ? window : globalThis);
