(function (global) {
  'use strict';

  var IronDusk = global.IronDusk = global.IronDusk || {};

  function Fighter(slotIndex, spec, startX, facing) {
    this.slot = slotIndex;
    this.spec = spec;
    this.id = spec.id;
    this.name = spec.name;
    this.title = spec.title;
    this.palette = spec.palette;
    this.moves = spec.moves;

    this.x = startX;
    this.y = IronDusk.Config.GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.grounded = true;

    this.hp = IronDusk.Config.MAX_HP;
    this.displayHp = IronDusk.Config.MAX_HP;
    this.roundsWon = 0;

    this.state = 'idle';
    this.stateTimer = 0;
    this.animTime = slotIndex * 1.1;

    this.moveKey = null;
    this.moveFrame = 0;
    this.attackId = 0;
    this.hitConnected = false;

    this.stunFrames = 0;
    this.shakeFrames = 0;
    this.flashFrames = 0;
    this.guardFlash = 0;
    this.crouching = false;
    this.guardIntent = false;

    this.comboCount = 0;
    this.comboTimer = 0;

    this.stats = {
      hitsLanded: 0,
      blocksMade: 0,
      maxCombo: 0,
      damageDealt: 0
    };

    this.ribbon = [];
    this.resetRound(startX, facing);
  }

  Fighter.prototype.resetRound = function (startX, facing) {
    this.x = startX;
    this.y = IronDusk.Config.GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.grounded = true;

    this.hp = IronDusk.Config.MAX_HP;
    this.displayHp = IronDusk.Config.MAX_HP;

    this.state = 'idle';
    this.stateTimer = 0;
    this.moveKey = null;
    this.moveFrame = 0;
    this.hitConnected = false;

    this.stunFrames = 0;
    this.shakeFrames = 0;
    this.flashFrames = 0;
    this.guardFlash = 0;
    this.crouching = false;
    this.guardIntent = false;

    this.comboCount = 0;
    this.comboTimer = 0;

    this.ribbon = [];
    for (var i = 0; i < 6; i++) {
      this.ribbon.push({
        x: this.x - facing * (12 + i * 10),
        y: this.y - 134 + i * 4
      });
    }
  };

  Fighter.prototype.resetMatch = function (startX, facing) {
    this.roundsWon = 0;
    this.stats.hitsLanded = 0;
    this.stats.blocksMade = 0;
    this.stats.maxCombo = 0;
    this.stats.damageDealt = 0;
    this.resetRound(startX, facing);
  };

  Fighter.prototype.canAct = function () {
    return (
      this.state === 'idle' ||
      this.state === 'walk' ||
      this.state === 'crouch' ||
      this.state === 'jump'
    );
  };

  Fighter.prototype.isGuardReady = function () {
    return this.grounded && this.canAct() && this.guardIntent;
  };

  Fighter.prototype.isInStartup = function () {
    if (this.state !== 'attack' || !this.moveKey) {
      return false;
    }
    var move = this.moves[this.moveKey];
    return this.moveFrame < move.startupFrames;
  };

  Fighter.prototype.startAttack = function (moveKey) {
    var move = this.moves[moveKey];
    if (!move) {
      return;
    }
    this.state = 'attack';
    this.moveKey = moveKey;
    this.moveFrame = 0;
    this.attackId += 1;
    this.hitConnected = false;
    this.crouching = false;
    if (this.grounded) {
      this.vx *= 0.35;
    }
    if (IronDusk.Sound) {
      IronDusk.Sound.playWhoosh(moveKey);
    }
  };

  Fighter.prototype.updateDisplayOnly = function (dt) {
    this.animTime += dt;
    if (this.displayHp > this.hp) {
      this.displayHp = Math.max(this.hp, this.displayHp - 52 * dt);
    } else {
      this.displayHp = this.hp;
    }
    if (this.shakeFrames > 0) {
      this.shakeFrames -= 1;
    }
    if (this.flashFrames > 0) {
      this.flashFrames -= 1;
    }
    if (this.guardFlash > 0) {
      this.guardFlash -= 1;
    }
    this.updateRibbon(dt);
  };

  Fighter.prototype.update = function (dt, input, opponent, canControl) {
    var cfg = IronDusk.Config;
    this.animTime += dt;

    if (this.displayHp > this.hp) {
      this.displayHp = Math.max(this.hp, this.displayHp - 48 * dt);
    } else {
      this.displayHp = this.hp;
    }

    if (this.shakeFrames > 0) {
      this.shakeFrames -= 1;
    }
    if (this.flashFrames > 0) {
      this.flashFrames -= 1;
    }
    if (this.guardFlash > 0) {
      this.guardFlash -= 1;
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
      }
    }

    if (this.state === 'ko' || this.state === 'victory') {
      this.applyPhysics(dt);
      this.updateRibbon(dt);
      return;
    }

    if (this.grounded && this.canAct() && opponent) {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }

    if (this.state === 'hitstun' || this.state === 'blockstun') {
      this.stunFrames -= 1;
      if (this.stunFrames <= 0 && this.grounded) {
        this.state = 'idle';
      }
      this.applyPhysics(dt);
      this.updateRibbon(dt);
      return;
    }

    if (this.state === 'attack') {
      var move = this.moves[this.moveKey];
      var totalFrames = move.startupFrames + move.activeFrames + move.recoveryFrames;

      if (this.moveFrame === move.startupFrames) {
        if (this.grounded && move.lungeX) {
          this.vx = this.facing * move.lungeX;
        }
        if (IronDusk.Particles) {
          var slashY = this.y + move.hitboxY + move.hitboxH * 0.4;
          var rad = move.range * 0.72;
          if (this.moveKey === 'heavy') {
            IronDusk.Particles.spawnSlashTrail(this.x + this.facing * 24, slashY, rad, -1.35, 0.65, move.arcColor, this.facing);
          } else if (this.moveKey === 'medium') {
            IronDusk.Particles.spawnSlashTrail(this.x + this.facing * 20, slashY, rad, -0.7, 0.7, move.arcColor, this.facing);
          }
        }
      }

      this.moveFrame += 1;
      if (this.moveFrame >= totalFrames) {
        this.state = this.grounded ? 'idle' : 'jump';
        this.moveKey = null;
        this.moveFrame = 0;
      }
      this.applyPhysics(dt);
      this.updateRibbon(dt);
      return;
    }

    this.guardIntent = false;
    this.crouching = false;

    if (canControl && input) {
      var moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      var holdingBack = moveDir !== 0 && moveDir === -this.facing;

      if (input.heavy) {
        this.startAttack('heavy');
        this.applyPhysics(dt);
        this.updateRibbon(dt);
        return;
      }
      if (input.medium) {
        this.startAttack('medium');
        this.applyPhysics(dt);
        this.updateRibbon(dt);
        return;
      }
      if (input.light) {
        this.startAttack('light');
        this.applyPhysics(dt);
        this.updateRibbon(dt);
        return;
      }

      if (this.grounded) {
        this.guardIntent = holdingBack || input.down;

        if (input.jumpPressed && !input.down) {
          this.vy = cfg.JUMP_VELOCITY;
          this.vx = moveDir * this.spec.walkSpeed * 0.92;
          this.grounded = false;
          this.state = 'jump';
          this.guardIntent = false;
          if (IronDusk.Particles) {
            IronDusk.Particles.spawnDust(this.x, cfg.GROUND_Y, 7, -moveDir);
          }
          if (IronDusk.Sound) {
            IronDusk.Sound.playJump();
          }
        } else if (input.down) {
          this.crouching = true;
          this.state = 'crouch';
          this.vx = 0;
        } else if (moveDir !== 0) {
          var speed = this.spec.walkSpeed * (holdingBack ? this.spec.backWalkRatio : 1);
          this.vx = moveDir * speed;
          this.state = 'walk';
        } else {
          this.vx = 0;
          this.state = 'idle';
        }
      } else {
        this.state = 'jump';
        if (moveDir !== 0) {
          var targetVx = moveDir * this.spec.walkSpeed * this.spec.airControl;
          this.vx += (targetVx - this.vx) * Math.min(1, 7 * dt);
        }
      }
    } else if (this.grounded) {
      this.state = 'idle';
      this.vx = 0;
    }

    this.applyPhysics(dt);
    this.updateRibbon(dt);
  };

  Fighter.prototype.applyPhysics = function (dt) {
    var cfg = IronDusk.Config;

    if (!this.grounded) {
      this.vy += cfg.GRAVITY * dt;
      if (this.vx > 0) {
        this.vx = Math.max(0, this.vx - cfg.AIR_DRAG * dt);
      } else if (this.vx < 0) {
        this.vx = Math.min(0, this.vx + cfg.AIR_DRAG * dt);
      }
    } else if (this.state !== 'walk') {
      var friction = this.state === 'ko' ? cfg.GROUND_FRICTION * 0.45 : cfg.GROUND_FRICTION;
      if (this.vx > 0) {
        this.vx = Math.max(0, this.vx - friction * dt);
      } else if (this.vx < 0) {
        this.vx = Math.min(0, this.vx + friction * dt);
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.y >= cfg.GROUND_Y) {
      var wasAirborne = !this.grounded;
      this.y = cfg.GROUND_Y;
      this.vy = 0;
      this.grounded = true;
      if (wasAirborne) {
        if (this.state === 'jump') {
          this.state = 'idle';
        }
        if (IronDusk.Particles) {
          IronDusk.Particles.spawnDust(this.x, cfg.GROUND_Y, 6, 0);
        }
        if (IronDusk.Sound) {
          IronDusk.Sound.playLand();
        }
      }
    }

    var halfPush = cfg.PUSHBOX_WIDTH * 0.5;
    if (this.x < cfg.STAGE_LEFT + halfPush) {
      this.x = cfg.STAGE_LEFT + halfPush;
      if (this.vx < 0) {
        this.vx = 0;
      }
    } else if (this.x > cfg.STAGE_RIGHT - halfPush) {
      this.x = cfg.STAGE_RIGHT - halfPush;
      if (this.vx > 0) {
        this.vx = 0;
      }
    }
  };

  Fighter.prototype.updateRibbon = function (dt) {
    if (!this.ribbon.length) {
      return;
    }
    var headAnchorX = this.x - this.facing * 12;
    var headAnchorY = this.state === 'ko'
      ? this.y - 26
      : this.y - (this.crouching ? 96 : 138);

    this.ribbon[0].x = headAnchorX;
    this.ribbon[0].y = headAnchorY;

    for (var i = 1; i < this.ribbon.length; i++) {
      var prev = this.ribbon[i - 1];
      var node = this.ribbon[i];
      var targetX = prev.x - this.facing * 11 + Math.sin(this.animTime * 9 + i * 0.9) * 3.2;
      var targetY = prev.y + 4.2 + Math.cos(this.animTime * 7 + i) * 2.2;
      var follow = Math.min(1, 22 * dt);
      node.x += (targetX - node.x) * follow;
      node.y += (targetY - node.y) * follow;
    }
  };

  Fighter.prototype.getHurtbox = function () {
    var cfg = IronDusk.Config;
    var h = this.crouching ? cfg.CROUCH_HEIGHT : cfg.HURTBOX_HEIGHT;
    return {
      x: this.x - cfg.HURTBOX_WIDTH * 0.5,
      y: this.y - h,
      w: cfg.HURTBOX_WIDTH,
      h: h
    };
  };

  Fighter.prototype.getPushbox = function () {
    var cfg = IronDusk.Config;
    var h = this.crouching ? cfg.CROUCH_HEIGHT : cfg.HURTBOX_HEIGHT;
    return {
      x: this.x - cfg.PUSHBOX_WIDTH * 0.5,
      y: this.y - h,
      w: cfg.PUSHBOX_WIDTH,
      h: h
    };
  };

  Fighter.prototype.getActiveHitbox = function () {
    if (this.state !== 'attack' || !this.moveKey || this.hitConnected) {
      return null;
    }
    var move = this.moves[this.moveKey];
    if (
      this.moveFrame < move.startupFrames ||
      this.moveFrame >= move.startupFrames + move.activeFrames
    ) {
      return null;
    }
    var startX = this.facing === 1 ? this.x + 14 : this.x - 14 - move.range;
    return {
      x: startX,
      y: this.y + move.hitboxY,
      w: move.range,
      h: move.hitboxH,
      move: move,
      attackId: this.attackId
    };
  };

  Fighter.prototype.receiveHit = function (move, attackerFacing, isCounter) {
    var blocked = this.isGuardReady() && attackerFacing !== this.facing;
    var damage;
    var hitstop;

    if (blocked) {
      damage = move.chipDamage;
      this.hp = Math.max(0, this.hp - damage);
      this.state = 'blockstun';
      this.stunFrames = move.blockstun;
      this.guardFlash = 10;
      this.shakeFrames = 4;
      this.vx = attackerFacing * move.knockbackX * 0.45;
      this.moveKey = null;
      this.stats.blocksMade += 1;
      hitstop = move.blockHitstop;
    } else {
      damage = isCounter ? Math.round(move.damage * IronDusk.Config.COUNTER_MULTIPLIER) : move.damage;
      this.hp = Math.max(0, this.hp - damage);
      this.state = this.hp <= 0 ? 'ko' : 'hitstun';
      this.stunFrames = move.hitstun;
      this.flashFrames = 8;
      this.shakeFrames = move.hitstop + 3;
      this.vx = attackerFacing * move.knockbackX;
      if (move.knockbackY < 0 || this.hp <= 0) {
        this.vy = Math.min(move.knockbackY, this.hp <= 0 ? -360 : move.knockbackY);
        if (this.vy < 0) {
          this.grounded = false;
        }
      }
      this.moveKey = null;
      this.crouching = false;
      hitstop = move.hitstop;
    }

    return {
      blocked: blocked,
      damage: damage,
      hitstop: hitstop,
      ko: this.hp <= 0
    };
  };

  Fighter.prototype.registerAttackSuccess = function (blocked, damage) {
    if (blocked) {
      return;
    }
    this.stats.hitsLanded += 1;
    this.stats.damageDealt += damage;
    this.comboCount += 1;
    this.comboTimer = IronDusk.Config.COMBO_RESET_TIME;
    if (this.comboCount > this.stats.maxCombo) {
      this.stats.maxCombo = this.comboCount;
    }
  };

  Fighter.prototype.getPose = function () {
    var breath = Math.sin(this.animTime * 4.5) * 2.5;
    var pose = {
      hipX: 0,
      hipY: -72 + breath * 0.4,
      torsoLean: 0.14,
      headX: 4,
      headY: -134 + breath,
      frontShoulder: { x: 8, y: -110 + breath * 0.5 },
      frontElbow: { x: 24, y: -96 + breath * 0.5 },
      frontHand: { x: 38, y: -104 + breath * 0.5 },
      backShoulder: { x: -8, y: -112 + breath * 0.5 },
      backElbow: { x: -16, y: -96 + breath * 0.5 },
      backHand: { x: 8, y: -98 + breath * 0.5 },
      frontKnee: { x: 20, y: -38 },
      frontFoot: { x: 24, y: 0 },
      backKnee: { x: -14, y: -38 },
      backFoot: { x: -24, y: 0 },
      koFlat: false
    };

    if (this.state === 'walk') {
      var stride = Math.sin(this.animTime * 13);
      var liftF = Math.max(0, Math.cos(this.animTime * 13)) * 11;
      var liftB = Math.max(0, -Math.cos(this.animTime * 13)) * 11;
      pose.hipY = -72 + Math.abs(stride) * 3;
      pose.torsoLean = 0.2;
      pose.frontKnee = { x: 10 + stride * 18, y: -38 - liftF * 0.4 };
      pose.frontFoot = { x: 14 + stride * 24, y: -liftF };
      pose.backKnee = { x: -10 - stride * 18, y: -38 - liftB * 0.4 };
      pose.backFoot = { x: -14 - stride * 24, y: -liftB };
      pose.frontHand = { x: 34 - stride * 6, y: -104 };
      pose.backHand = { x: 6 + stride * 8, y: -98 };
    } else if (this.state === 'crouch') {
      pose.hipY = -48;
      pose.torsoLean = 0.28;
      pose.headX = 10;
      pose.headY = -98;
      pose.frontShoulder = { x: 12, y: -80 };
      pose.frontElbow = { x: 26, y: -68 };
      pose.frontHand = { x: 34, y: -88 };
      pose.backShoulder = { x: -4, y: -82 };
      pose.backElbow = { x: 12, y: -66 };
      pose.backHand = { x: 24, y: -84 };
      pose.frontKnee = { x: 28, y: -26 };
      pose.frontFoot = { x: 28, y: 0 };
      pose.backKnee = { x: -8, y: -24 };
      pose.backFoot = { x: -26, y: 0 };
    } else if (this.state === 'jump') {
      pose.hipY = -82;
      pose.torsoLean = 0.18;
      pose.headY = -142;
      pose.frontKnee = { x: 24, y: -52 };
      pose.frontFoot = { x: 16, y: -20 };
      pose.backKnee = { x: -10, y: -46 };
      pose.backFoot = { x: -24, y: -14 };
      pose.frontHand = { x: 34, y: -116 };
      pose.backHand = { x: -18, y: -112 };
    } else if (this.state === 'blockstun' || (this.isGuardReady() && this.guardIntent)) {
      pose.torsoLean = -0.05;
      pose.headX = -2;
      pose.frontShoulder = { x: 8, y: -108 };
      pose.frontElbow = { x: 26, y: -92 };
      pose.frontHand = { x: 24, y: -124 };
      pose.backShoulder = { x: -6, y: -110 };
      pose.backElbow = { x: 16, y: -96 };
      pose.backHand = { x: 18, y: -122 };
    } else if (this.state === 'hitstun') {
      pose.torsoLean = -0.35;
      pose.headX = -16;
      pose.headY = -126;
      pose.frontShoulder = { x: -6, y: -104 };
      pose.frontElbow = { x: 12, y: -88 };
      pose.frontHand = { x: 22, y: -76 };
      pose.backShoulder = { x: -18, y: -106 };
      pose.backElbow = { x: -34, y: -94 };
      pose.backHand = { x: -38, y: -116 };
      pose.frontFoot = { x: 26, y: 0 };
      pose.backFoot = { x: -28, y: 0 };
    } else if (this.state === 'ko') {
      pose.koFlat = true;
    } else if (this.state === 'victory') {
      var pulse = Math.sin(this.animTime * 4) * 3;
      pose.torsoLean = -0.04;
      pose.headY = -138;
      pose.frontElbow = { x: 20, y: -130 + pulse };
      pose.frontHand = { x: 22, y: -162 + pulse };
      pose.backElbow = { x: -22, y: -96 };
      pose.backHand = { x: -14, y: -78 };
    } else if (this.state === 'attack' && this.moveKey) {
      var move = this.moves[this.moveKey];
      var f = this.moveFrame;
      var inStartup = f < move.startupFrames;
      var inActive = !inStartup && f < move.startupFrames + move.activeFrames;

      if (this.moveKey === 'light') {
        var ext = inActive ? 1 : inStartup ? -0.35 : 0.35;
        pose.torsoLean = inActive ? 0.28 : 0.1;
        pose.headX = inActive ? 10 : 2;
        pose.frontElbow = { x: 22 + ext * 22, y: -108 };
        pose.frontHand = { x: 34 + ext * 52, y: -112 };
        pose.backHand = { x: 0, y: -102 };
      } else if (this.moveKey === 'medium') {
        var kickProg = inActive ? 1 : inStartup ? 0.25 : 0.4;
        pose.hipY = -76;
        pose.torsoLean = -0.22 * kickProg;
        pose.headX = -8 * kickProg;
        pose.frontKnee = { x: 18 + kickProg * 36, y: -78 };
        pose.frontFoot = { x: 24 + kickProg * 84, y: -88 * kickProg };
        pose.backKnee = { x: -10, y: -38 };
        pose.backFoot = { x: -14, y: 0 };
        pose.frontHand = { x: -10, y: -102 };
        pose.backHand = { x: -24, y: -118 };
      } else if (this.moveKey === 'heavy') {
        if (inStartup) {
          pose.torsoLean = -0.26;
          pose.headX = -10;
          pose.frontElbow = { x: -18, y: -104 };
          pose.frontHand = { x: -32, y: -118 };
          pose.backHand = { x: 14, y: -104 };
        } else if (inActive) {
          pose.hipY = -66;
          pose.torsoLean = 0.44;
          pose.headX = 18;
          pose.headY = -124;
          pose.frontShoulder = { x: 16, y: -102 };
          pose.frontElbow = { x: 52, y: -106 };
          pose.frontHand = { x: 96, y: -104 };
          pose.backHand = { x: -24, y: -96 };
          pose.frontKnee = { x: 34, y: -34 };
          pose.frontFoot = { x: 42, y: 0 };
          pose.backFoot = { x: -38, y: 0 };
        } else {
          pose.torsoLean = 0.26;
          pose.headX = 10;
          pose.frontElbow = { x: 34, y: -96 };
          pose.frontHand = { x: 52, y: -92 };
        }
      }
    }

    return pose;
  };

  IronDusk.Fighter = Fighter;
})(typeof window !== 'undefined' ? window : globalThis);
