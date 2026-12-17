(() => {
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");
  
    // UI
    const hudEl = document.getElementById("hud");
    const mobileControlsEl = document.getElementById("mobile-controls");
    const startScreenEl = document.getElementById("start-screen");
    const gameOverScreenEl = document.getElementById("gameover-screen");
  
    const hudScore = document.getElementById("hud-score");
    const hudTop = document.getElementById("hud-top");
    const hudRound = document.getElementById("hud-round");
    const hudChicks = document.getElementById("hud-chicks");
    const hudLives = document.getElementById("hud-lives");
  
    const finalScoreEl = document.getElementById("final-score");
    const finalTopEl = document.getElementById("final-top");
    const finalRoundEl = document.getElementById("final-round");
  
    const btnStart = document.getElementById("btn-start");
    const btnRestart = document.getElementById("btn-restart");
    const btnLeft = document.getElementById("btn-left");
    const btnRight = document.getElementById("btn-right");
    const btnJump = document.getElementById("btn-jump");
    const btnThrow = document.getElementById("btn-throw");
  
    const WORLD_W = 4200; // زمین بسیار بزرگ و باز با دیوار در چپ و راست
    const WORLD_H = 600;
    const WALL_W = 24;
    const GRAVITY = 1000;
    const SCORE_STAGE_STEP = 10000;
    const TOP_SCORE_KEY = "flicky_arcade_top_v1";
  
    const THEMES = [
      {
        name: "باغ سبز",
        bg: "#4d9a17",
        topBar: "#b91c1c",
        topAccent: "#f59e0b",
        wall: "#991b1b",
        plat: "#ea580c",
        platTop: "#fdba74",
        floor: "#ca8a04",
        floorTop: "#facc15",
        winBg: "#38bdf8",
        winFrame: "#eab308"
      },
      {
        name: "عمارت سنگی",
        bg: "#cbd5e1",
        topBar: "#991b1b",
        topAccent: "#fde047",
        wall: "#64748b",
        plat: "#4d7c0f",
        platTop: "#a3e635",
        floor: "#a16207",
        floorTop: "#fde047",
        winBg: "#60a5fa",
        winFrame: "#ca8a04"
      },
      {
        name: "شب نئونی",
        bg: "#1e293b",
        topBar: "#4338ca",
        topAccent: "#38bdf8",
        wall: "#312e81",
        plat: "#0284c7",
        platTop: "#7dd3fc",
        floor: "#334155",
        floorTop: "#94a3b8",
        winBg: "#fef08a",
        winFrame: "#64748b"
      },
      {
        name: "قلعه غروب",
        bg: "#7c2d12",
        topBar: "#451a03",
        topAccent: "#fb923c",
        wall: "#451a03",
        plat: "#d97706",
        platTop: "#fde68a",
        floor: "#92400e",
        floorTop: "#fbbf24",
        winBg: "#fdba74",
        winFrame: "#451a03"
      },
      {
        name: "کاخ بنفش",
        bg: "#4c1d95",
        topBar: "#831843",
        topAccent: "#f472b6",
        wall: "#581c87",
        plat: "#db2777",
        platTop: "#f9a8d4",
        floor: "#6d28d9",
        floorTop: "#c4b5fd",
        winBg: "#67e8f9",
        winFrame: "#facc15"
      }
    ];
  
    function drawPixelArt(ctx, grid, palette, px) {
      const rows = grid.length;
      const cols = grid[0].length;
      const ox = -(cols * px) / 2;
      const oy = -(rows * px) / 2;
      for (let r = 0; r < rows; r++) {
        const row = grid[r];
        for (let c = 0; c < cols; c++) {
          const ch = row[c];
          if (ch === "." || !palette[ch]) continue;
          ctx.fillStyle = palette[ch];
          ctx.fillRect(ox + c * px, oy + r * px, px + 0.3, px + 0.3);
        }
      }
    }
  
    const FLICKY_PALETTE = {
      B: "#1d4ed8",
      L: "#3b82f6",
      W: "#ffffff",
      K: "#000000",
      P: "#f472b6",
      Y: "#facc15",
      O: "#f97316"
    };
  
    const FLICKY_WALK = [
      [
        "....BBB.........",
        "...BBBBB........",
        "..BBWWWWB.......",
        ".BBWWKWWBB......",
        ".BBWWKWWBBYY....",
        ".BBBBWPWBBYYY...",
        "..LBBBBBBBBYO...",
        ".LLBBBBWWWWB....",
        ".LLBBBBWWWWB....",
        "..BBBBBBBBBB....",
        "...BBBBBBBB.....",
        "....Y....Y......",
        "...YY...YY......"
      ],
      [
        "....BBB.........",
        "...BBBBB........",
        "..BBWWWWB.......",
        ".BBWWKWWBB......",
        ".BBWWKWWBBYY....",
        "LLBBBWPWBBYYY...",
        "LLLBBBBBBBBYO...",
        "..BBBBWWWWB.....",
        "..BBBBWWWWB.....",
        "...BBBBBBBB.....",
        "....BBBBBB......",
        ".....Y..Y.......",
        "....YY..YY......"
      ]
    ];
  
    const FLICKY_FLY = [
      [
        ".....LL.........",
        "....LLL..BBB....",
        "...LLLLBBBBBB...",
        "....LLBBBBWWWB..",
        "..BBBBBBBBWKWWB.",
        ".BBBBBBBBBWKWWYY",
        "..BBBBBBBBWPWYYY",
        "....BBBBBBBBBBYO",
        "...YY..BBBBBB...",
        "..YY............"
      ],
      [
        ".........BBB....",
        "........BBBBBB..",
        "......BBBBWWWB..",
        "..BBBBBBBBWKWWB.",
        ".BBBBBBBBBWKWWYY",
        "..LLBBBBBBWPWYYY",
        "...LLLBBBBBBBBYO",
        "....LL..BBBBBB..",
        "...YY...........",
        "..YY............"
      ]
    ];
  
    const CHICK_PALETTE = {
      Y: "#fde047",
      D: "#eab308",
      W: "#ffffff",
      K: "#000000",
      O: "#f97316"
    };
  
    const CHICK_FRAMES = [
      [
        "...YYYY.....",
        "..YYYYYY....",
        ".YYYWKYYY...",
        ".YYYWKYYOO..",
        ".YYYYYYYOO..",
        "DYYYYYYYY...",
        ".DYYYYYD....",
        "..YYYYY.....",
        "...O.O......",
        "..OO.OO....."
      ],
      [
        "...YYYY.....",
        "..YYYYYY....",
        ".YYYWKYYY...",
        ".YYYWKYYOO..",
        "DYYYYYYYOO..",
        ".DYYYYYYY...",
        "..YYYYYD....",
        "...YYYY.....",
        "....O.O.....",
        "...OO.OO...."
      ]
    ];
  
    const CAT_PALETTE = {
      O: "#f59e0b",
      D: "#b45309",
      W: "#ffffff",
      K: "#000000",
      P: "#fb7185",
      G: "#22c55e"
    };
  
    const CAT_FRAMES = [
      [
        "..O......OO.....",
        ".OO.....OOOO....",
        ".O.....OOOOOO...",
        ".O....OODDDDOO..",
        "..O..OOOWGOWGO..",
        "..OO.OOOWKOWKO..",
        "...OOOOOOWPWOO..",
        "...OODDOOOWWOO..",
        "...OOOOOOWWOO...",
        "...OODDOOOOO....",
        "....OO....OO....",
        "...WW....WW....."
      ],
      [
        ".O.......OO.....",
        ".OO.....OOOO....",
        "..O....OOOOOO...",
        "..O...OODDDDOO..",
        "..OO.OOOWGOWGO..",
        "...OOOOOWKOWKO..",
        "...OOOOOOWPWOO..",
        "...OODDOOOWWOO..",
        "...OOOOOOWWOO...",
        "....OODDOOOO....",
        ".....OO..OO.....",
        "....WW..WW......"
      ]
    ];
  
    const LIZARD_PALETTE = {
      G: "#16a34a",
      L: "#4ade80",
      Y: "#facc15",
      R: "#ef4444",
      W: "#ffffff",
      K: "#000000"
    };
  
    const LIZARD_FRAMES = [
      [
        "....R.R.R.......",
        "...GGGGGGG......",
        "..GGLLLLGGW.....",
        ".GGGGGGGGWWK....",
        "GGGGGGGGGGGGG...",
        ".GGYYYYYYYYG....",
        "..GGGGGGGGG.....",
        "..G.G...G.G....."
      ],
      [
        ".....R.R.R......",
        "...GGGGGGG......",
        "..GGLLLLGGW.....",
        ".GGGGGGGGWWK....",
        "GGGGGGGGGGGGG...",
        ".GGYYYYYYYYG....",
        "..GGGGGGGGG.....",
        "...G.G.G.G......"
      ]
    ];
  
    const POT_PALETTE = {
      G: "#16a34a",
      L: "#4ade80",
      R: "#ef4444",
      Y: "#facc15",
      T: "#c2410c",
      B: "#7c2d12"
    };
  
    const POT_SPRITE = [
      "...RR...",
      "..RYRR..",
      ".GLGGLG.",
      "..GGGG..",
      ".TTTTTT.",
      "..TBBT..",
      "..TTTT..",
      "..BBBB.."
    ];
  
    class RetroSound {
      constructor() {
        this.ctx = null;
      }
  
      init() {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
      }
  
      beep(freq, endFreq, dur, type = "square", vol = 0.08) {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.01);
      }
  
      flap() { this.beep(300, 560, 0.09, "square", 0.06); }
      pickup() { this.beep(520, 880, 0.1, "triangle", 0.1); }
      deliver() {
        this.beep(520, 780, 0.08, "square", 0.09);
        setTimeout(() => this.beep(780, 1180, 0.12, "square", 0.09), 70);
      }
      throwItem() { this.beep(440, 170, 0.11, "sawtooth", 0.08); }
      catHit() { this.beep(320, 90, 0.2, "sawtooth", 0.12); }
      hurt() { this.beep(240, 70, 0.35, "sawtooth", 0.14); }
      roundClear() {
        [523, 659, 784, 1046].forEach((f, i) => {
          setTimeout(() => this.beep(f, f * 1.02, 0.12, "square", 0.09), i * 90);
        });
      }
    }
  
    const sfx = new RetroSound();
  
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener("resize", resize);
    resize();
  
    if ("ontouchstart" in window || navigator.maxTouchPoints > 0) {
      mobileControlsEl.classList.remove("hidden");
    }
  
    const input = {
      left: false,
      right: false,
      flyHeld: false,
      flyBoostTimer: 0,
      throwPressed: false
    };
  
    function startFlyAndThrow() {
      input.flyHeld = true;
      input.flyBoostTimer = 0.22;
      if (game.state === "playing" && game.player.heldItem) {
        input.throwPressed = true;
      }
    }
  
    window.addEventListener("keydown", (e) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = true;
      if (e.code === "ArrowRight" || e.code === "KeyD") input.right = true;
  
      if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) {
          startFlyAndThrow();
        } else {
          input.flyHeld = true;
        }
      }
  
      if (e.code === "Enter" || e.code === "NumpadEnter" || e.code === "KeyX" || e.code === "ShiftLeft" || e.code === "ShiftRight") {
        if (!e.repeat) input.throwPressed = true;
      }
    });
  
    window.addEventListener("keyup", (e) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = false;
      if (e.code === "ArrowRight" || e.code === "KeyD") input.right = false;
      if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
        input.flyHeld = false;
      }
    });
  
    function bindHold(el, key) {
      const down = (e) => { e.preventDefault(); e.stopPropagation(); sfx.init(); input[key] = true; };
      const up = (e) => { e.preventDefault(); e.stopPropagation(); input[key] = false; };
      el.addEventListener("touchstart", down, { passive: false });
      el.addEventListener("touchend", up, { passive: false });
      el.addEventListener("touchcancel", up, { passive: false });
      el.addEventListener("mousedown", down);
      window.addEventListener("mouseup", () => { input[key] = false; });
    }
  
    bindHold(btnLeft, "left");
    bindHold(btnRight, "right");
  
    btnJump.addEventListener("touchstart", (e) => {
      e.preventDefault();
      e.stopPropagation();
      sfx.init();
      startFlyAndThrow();
    }, { passive: false });
    btnJump.addEventListener("touchend", (e) => {
      e.preventDefault();
      e.stopPropagation();
      input.flyHeld = false;
    }, { passive: false });
    btnJump.addEventListener("touchcancel", (e) => {
      e.preventDefault();
      input.flyHeld = false;
    }, { passive: false });
    btnJump.addEventListener("mousedown", (e) => {
      e.stopPropagation();
      sfx.init();
      startFlyAndThrow();
    });
    window.addEventListener("mouseup", () => { input.flyHeld = false; });
  
    btnThrow.addEventListener("touchstart", (e) => {
      e.preventDefault();
      e.stopPropagation();
      sfx.init();
      input.throwPressed = true;
    }, { passive: false });
    btnThrow.addEventListener("mousedown", (e) => {
      e.stopPropagation();
      sfx.init();
      input.throwPressed = true;
    });
  
    let swipeStartY = null;
    let swipeTriggered = false;
  
    canvas.addEventListener("touchstart", (e) => {
      e.preventDefault();
      sfx.init();
      if (e.changedTouches.length > 0) {
        swipeStartY = e.changedTouches[0].clientY;
        swipeTriggered = false;
      }
    }, { passive: false });
  
    canvas.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (swipeStartY !== null && e.changedTouches.length > 0) {
        const dy = swipeStartY - e.changedTouches[0].clientY;
        if (dy > 26) {
          if (!swipeTriggered) {
            swipeTriggered = true;
            startFlyAndThrow();
          }
          input.flyHeld = true;
        }
      }
    }, { passive: false });
  
    canvas.addEventListener("touchend", (e) => {
      e.preventDefault();
      input.flyHeld = false;
      if (!swipeTriggered && game.state === "playing" && game.player.heldItem) {
        input.throwPressed = true;
      }
      swipeStartY = null;
      swipeTriggered = false;
    }, { passive: false });
  
    function clampX(x, halfW) {
      return Math.max(WALL_W + halfW, Math.min(WORLD_W - WALL_W - halfW, x));
    }
  
    class FloatingText {
      constructor(x, y, text, color = "#fde047") {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.life = 1.1;
      }
      update(dt) {
        this.y -= 38 * dt;
        this.life -= dt;
      }
      draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.fillStyle = "#000";
        ctx.font = "bold 17px Tahoma";
        ctx.fillText(this.text, this.x + 1, this.y + 1);
        ctx.fillStyle = this.color;
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
      }
    }
  
    class Flicky {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.w = 30;
        this.h = 30;
        this.vx = 0;
        this.vy = 0;
        this.facing = 1;
        this.onGround = false;
        this.invuln = 2.0;
        this.heldItem = null;
        this.trail = [];
        this.animTimer = 0;
        this.flapSoundCooldown = 0;
      }
  
      update(dt, game) {
        if (this.invuln > 0) this.invuln -= dt;
        if (this.flapSoundCooldown > 0) this.flapSoundCooldown -= dt;
        if (input.flyBoostTimer > 0) input.flyBoostTimer -= dt;
  
        const accel = 1850;
        const maxSpeed = 380;
        const friction = 0.87;
  
        if (input.left) {
          this.vx -= accel * dt;
          this.facing = -1;
        } else if (input.right) {
          this.vx += accel * dt;
          this.facing = 1;
        } else {
          this.vx *= Math.pow(friction, dt * 60);
          if (Math.abs(this.vx) < 8) this.vx = 0;
        }
  
        this.vx = Math.max(-maxSpeed, Math.min(maxSpeed, this.vx));
  
        const isFlyingInput = input.flyHeld || input.flyBoostTimer > 0;
        if (isFlyingInput) {
          this.vy = Math.max(-360, this.vy - 1950 * dt);
          this.onGround = false;
          this.animTimer += dt * 18;
          if (this.flapSoundCooldown <= 0) {
            sfx.flap();
            this.flapSoundCooldown = 0.18;
          }
        } else {
          this.vy += GRAVITY * dt;
          if (this.vy > 520) this.vy = 520;
          if (Math.abs(this.vx) > 15 || !this.onGround) {
            this.animTimer += dt * 10;
          }
        }
  
        if (input.throwPressed && this.heldItem) {
          game.projectiles.push({
            x: clampX(this.x + this.facing * 16, 10),
            y: this.y + 2,
            vx: this.facing * 480,
            vy: -40,
            type: this.heldItem,
            life: 16.0
          });
          this.heldItem = null;
          sfx.throwItem();
        }
        input.throwPressed = false;
  
        const prevBottom = this.y + this.h / 2;
  
        const nextX = this.x + this.vx * dt;
        const clamped = clampX(nextX, this.w / 2);
        if (clamped !== nextX) this.vx = 0;
        this.x = clamped;
  
        this.y += this.vy * dt;
        if (this.y < 58) {
          this.y = 58;
          if (this.vy < 0) this.vy = 0;
        }
  
        this.onGround = false;
  
        if (this.vy >= 0) {
          const currBottom = this.y + this.h / 2;
          for (const p of game.platforms) {
            const inX = this.x + this.w / 2 > p.x && this.x - this.w / 2 < p.x + p.w;
            if (inX && prevBottom <= p.y + 8 && currBottom >= p.y) {
              this.y = p.y - this.h / 2;
              this.vy = 0;
              this.onGround = true;
              break;
            }
          }
        }
  
        this.trail.unshift({ x: this.x, y: this.y });
        if (this.trail.length > 260) this.trail.pop();
      }
  
      draw(ctx) {
        if (this.invuln > 0 && Math.floor(this.invuln * 14) % 2 === 0) return;
  
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(this.facing, 1);
  
        const frame = Math.floor(this.animTimer) % 2;
        if (!this.onGround) {
          drawPixelArt(ctx, FLICKY_FLY[frame], FLICKY_PALETTE, 2.35);
        } else {
          drawPixelArt(ctx, FLICKY_WALK[frame], FLICKY_PALETTE, 2.3);
        }
  
        if (this.heldItem) {
          ctx.save();
          ctx.translate(15, -10);
          drawPixelArt(ctx, POT_SPRITE, POT_PALETTE, 2);
          ctx.restore();
        }
  
        ctx.restore();
      }
    }
  
    class Chick {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vy = 0;
        this.vx = (Math.random() < 0.5 ? -1 : 1) * 45;
        this.state = "idle";
        this.hopTimer = Math.random() * 2;
        this.facing = 1;
        this.animTimer = Math.random() * 5;
      }
  
      update(dt, game, followIndex) {
        if (this.state === "saved") return;
        this.animTimer += dt * 8;
  
        if (this.state === "following") {
          const idx = Math.min(game.player.trail.length - 1, (followIndex + 1) * 9);
          const target = game.player.trail[idx] || game.player;
          const dx = target.x - this.x;
          const dy = target.y - this.y;
          this.x = clampX(this.x + dx * Math.min(1, dt * 15), 10);
          this.y += dy * Math.min(1, dt * 15);
          if (Math.abs(dx) > 1) this.facing = dx > 0 ? 1 : -1;
          return;
        }
  
        this.hopTimer -= dt;
        if (this.hopTimer <= 0) {
          this.hopTimer = 1.1 + Math.random() * 1.4;
          this.vy = -210;
          if (Math.random() < 0.45) this.vx = -this.vx;
        }
  
        const prevBottom = this.y + 11;
        this.vy += GRAVITY * dt;
        this.x += this.vx * dt;
        if (this.x < WALL_W + 10) {
          this.x = WALL_W + 10;
          this.vx = Math.abs(this.vx);
        } else if (this.x > WORLD_W - WALL_W - 10) {
          this.x = WORLD_W - WALL_W - 10;
          this.vx = -Math.abs(this.vx);
        }
  
        this.y += this.vy * dt;
        if (this.vx !== 0) this.facing = this.vx > 0 ? 1 : -1;
  
        if (this.vy >= 0) {
          const currBottom = this.y + 11;
          for (const p of game.platforms) {
            if (this.x > p.x && this.x < p.x + p.w && prevBottom <= p.y + 6 && currBottom >= p.y) {
              this.y = p.y - 11;
              this.vy = 0;
              break;
            }
          }
        }
      }
  
      draw(ctx) {
        if (this.state === "saved") return;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(this.facing, 1);
  
        const frame = Math.floor(this.animTimer) % 2;
        drawPixelArt(ctx, CHICK_FRAMES[frame], CHICK_PALETTE, 2.2);
  
        ctx.restore();
      }
    }
  
    class Enemy {
      constructor(x, y, speed, kind = "cat", round = 1) {
        this.x = x;
        this.y = y;
        this.kind = kind;
        this.speed = kind === "lizard" ? speed * 1.22 : speed;
        this.vx = (Math.random() < 0.5 ? -1 : 1) * this.speed;
        this.vy = 0;
        this.facing = this.vx > 0 ? 1 : -1;
        this.onGround = false;
        this.round = round;
        this.jumpCooldown = Math.max(0.7, 2.0 - round * 0.15) + Math.random() * 1.2;
        this.knockedTimer = 0;
        this.animTimer = Math.random() * 5;
      }
  
      update(dt, game) {
        this.animTimer += dt * (this.kind === "lizard" ? 12 : 9);
  
        if (this.knockedTimer > 0) {
          this.knockedTimer -= dt;
          this.vy += GRAVITY * dt;
          this.y += this.vy * dt;
          if (this.knockedTimer <= 0) {
            this.x = WALL_W + 40 + Math.random() * (WORLD_W - WALL_W * 2 - 80);
            this.y = 80;
            this.vy = 0;
          }
          return;
        }
  
        const chaseRange = 460 + Math.min(this.round * 45, 300);
        const dxToPlayer = game.player.x - this.x;
        if (Math.abs(dxToPlayer) < chaseRange && Math.abs(this.y - game.player.y) < 190) {
          this.vx = (dxToPlayer >= 0 ? 1 : -1) * this.speed;
        }
  
        this.facing = this.vx >= 0 ? 1 : -1;
  
        this.jumpCooldown -= dt;
        if (this.onGround && this.jumpCooldown <= 0) {
          this.jumpCooldown = Math.max(0.65, 1.9 - this.round * 0.14) + Math.random() * 1.1;
          if (game.player.y < this.y - 35 || Math.random() < (0.3 + this.round * 0.05)) {
            this.vy = this.kind === "lizard" ? -520 : -480;
            this.onGround = false;
          }
        }
  
        const prevBottom = this.y + 15;
        this.vy += GRAVITY * dt;
        if (this.vy > 680) this.vy = 680;
  
        this.x += this.vx * dt;
        if (this.x < WALL_W + 16) {
          this.x = WALL_W + 16;
          this.vx = Math.abs(this.vx);
        } else if (this.x > WORLD_W - WALL_W - 16) {
          this.x = WORLD_W - WALL_W - 16;
          this.vx = -Math.abs(this.vx);
        }
  
        this.y += this.vy * dt;
        this.onGround = false;
  
        if (this.vy >= 0) {
          const currBottom = this.y + 15;
          for (const p of game.platforms) {
            if (this.x + 12 > p.x && this.x - 12 < p.x + p.w && prevBottom <= p.y + 8 && currBottom >= p.y) {
              this.y = p.y - 15;
              this.vy = 0;
              this.onGround = true;
              break;
            }
          }
        }
      }
  
      draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        if (this.knockedTimer > 0) {
          ctx.rotate(Math.PI);
        } else {
          ctx.scale(this.facing, 1);
        }
  
        const frame = Math.floor(this.animTimer) % 2;
        if (this.kind === "lizard") {
          drawPixelArt(ctx, LIZARD_FRAMES[frame], LIZARD_PALETTE, 2.4);
        } else {
          drawPixelArt(ctx, CAT_FRAMES[frame], CAT_PALETTE, 2.4);
        }
  
        ctx.restore();
      }
    }
  
    class Game {
      constructor() {
        this.state = "menu";
        this.score = 0;
        this.nextScoreStage = SCORE_STAGE_STEP;
        this.topScore = Number(localStorage.getItem(TOP_SCORE_KEY) || 10000);
        this.round = 1;
        this.lives = 3;
        this.bannerTimer = 0;
        this.bannerTitle = "";
        this.bannerSub = "";
  
        this.platforms = [];
        this.windows = [];
        this.items = [];
        this.projectiles = [];
        this.chicks = [];
        this.enemies = [];
        this.texts = [];
        this.door = { x: WORLD_W / 2 - 27, y: 472, w: 54, h: 78 };
        this.player = new Flicky(WORLD_W / 2, 520);
        this.lastTime = performance.now();
  
        this.updateHud();
      }
  
      startNewGame() {
        this.score = 0;
        this.nextScoreStage = SCORE_STAGE_STEP;
        this.round = 1;
        this.lives = 3;
        this.loadRound(this.round, "شروع بازی!");
        this.state = "playing";
        startScreenEl.classList.add("hidden");
        gameOverScreenEl.classList.add("hidden");
        hudEl.classList.remove("hidden");
        this.updateHud();
      }
  
      advanceRound(reasonText) {
        this.round += 1;
        sfx.roundClear();
        this.loadRound(this.round, reasonText);
      }
  
      loadRound(round, reasonText = "") {
        this.projectiles = [];
        this.texts = [];
  
        const theme = THEMES[(round - 1) % THEMES.length];
        this.bannerTitle = `ROUND ${round} - ${theme.name}`;
        this.bannerSub = reasonText;
        this.bannerTimer = 2.2;
  
        // تولید سکوها در کل عرض بزرگ ۴۲۰۰ با ۳ سبک مختلف
        this.platforms = [{ x: 0, y: 550, w: WORLD_W, h: 50, floor: true }];
        const layoutType = (round - 1) % 3;
  
        if (layoutType === 0) {
          for (let x = 100; x < WORLD_W - 360; x += 520) {
            this.platforms.push({ x, y: 440, w: 320, h: 16 });
          }
          for (let x = 320; x < WORLD_W - 420; x += 620) {
            this.platforms.push({ x, y: 330, w: 360, h: 16 });
          }
          for (let x = 140; x < WORLD_W - 380; x += 580) {
            this.platforms.push({ x, y: 220, w: 330, h: 16 });
          }
          this.door = { x: WORLD_W / 2 - 27, y: 472, w: 54, h: 78 };
        } else if (layoutType === 1) {
          for (let x = 140; x < WORLD_W - 440; x += 660) {
            this.platforms.push({ x, y: 450, w: 400, h: 16 });
          }
          for (let x = 420; x < WORLD_W - 480; x += 720) {
            this.platforms.push({ x, y: 340, w: 420, h: 16 });
          }
          for (let x = 160; x < WORLD_W - 400; x += 640) {
            this.platforms.push({ x, y: 230, w: 360, h: 16 });
          }
          this.platforms.push({ x: WORLD_W / 2 - 200, y: 150, w: 400, h: 16 });
          this.door = { x: WORLD_W / 2 - 27, y: 72, w: 54, h: 78 };
        } else {
          for (let x = 90; x < WORLD_W - 340; x += 480) {
            const y = ((x / 480) | 0) % 2 === 0 ? 445 : 385;
            this.platforms.push({ x, y, w: 300, h: 16 });
          }
          for (let x = 260; x < WORLD_W - 400; x += 600) {
            this.platforms.push({ x, y: 280, w: 340, h: 16 });
          }
          for (let x = 520; x < WORLD_W - 400; x += 780) {
            this.platforms.push({ x, y: 185, w: 320, h: 16 });
          }
          this.door = { x: 380, y: 202, w: 54, h: 78 };
        }
  
        // پنجره‌ها در سراسر زمین بزرگ
        this.windows = [];
        for (let x = 180; x < WORLD_W - 140; x += 340) {
          const y = 130 + (((x / 340) | 0) % 3) * 115;
          this.windows.push({ x, y });
        }
  
        this.player = new Flicky(WORLD_W / 2, 520);
  
        // گلدان‌های بیشتر در سراسر نقشه
        this.items = [];
        for (let i = 1; i < this.platforms.length; i += 3) {
          const p = this.platforms[i];
          this.items.push({ x: p.x + p.w / 2, y: p.y - 10, active: true });
        }
  
        // جوجه‌ها پخش شده در کل زمین
        const chickCount = Math.min(18, 7 + round);
        this.chicks = [];
        for (let i = 0; i < chickCount; i++) {
          const p = this.platforms[1 + ((i * 2) % (this.platforms.length - 1))];
          const cx = p.x + 30 + Math.random() * Math.max(20, p.w - 60);
          this.chicks.push(new Chick(cx, p.y - 12));
        }
  
        // دشمن‌ها
        const totalEnemies = Math.min(11, 4 + Math.floor(round / 2));
        this.enemies = [];
        for (let i = 0; i < totalEnemies; i++) {
          const cx = WALL_W + 150 + (i / Math.max(1, totalEnemies - 1)) * (WORLD_W - WALL_W * 2 - 300);
          const safeX = Math.abs(cx - WORLD_W / 2) < 260 ? cx + 380 : cx;
          const baseSpeed = 125 + Math.min((round - 1) * 16, 135);
          const kind = round >= 3 && i % 4 === 3 ? "lizard" : "cat";
          this.enemies.push(new Enemy(clampX(safeX, 20), 160 + (i % 3) * 110, baseSpeed, kind, round));
        }
      }
  
      addScore(points, x, y) {
        this.score += points;
        if (this.score > this.topScore) {
          this.topScore = this.score;
          localStorage.setItem(TOP_SCORE_KEY, String(this.topScore));
        }
        if (x !== undefined) {
          this.texts.push(new FloatingText(x, y, String(points)));
        }
  
        if (this.score >= this.nextScoreStage) {
          while (this.score >= this.nextScoreStage) {
            this.nextScoreStage += SCORE_STAGE_STEP;
          }
          this.advanceRound(`رکورد ${this.nextScoreStage - SCORE_STAGE_STEP} امتیاز!`);
        }
      }
  
      update(dt) {
        if (this.state !== "playing") return;
        if (this.bannerTimer > 0) this.bannerTimer -= dt;
  
        this.player.update(dt, this);
  
        if (!this.player.heldItem) {
          for (const it of this.items) {
            if (!it.active) continue;
            if (Math.abs(this.player.x - it.x) < 28 && Math.abs(this.player.y - it.y) < 28) {
              it.active = false;
              this.player.heldItem = "pot";
              sfx.pickup();
              break;
            }
          }
        }
  
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
          const pr = this.projectiles[i];
          const prevBottom = pr.y + 9;
          pr.vy += GRAVITY * dt;
          if (pr.vy > 700) pr.vy = 700;
  
          pr.x += pr.vx * dt;
          if (pr.x <= WALL_W + 10) {
            pr.x = WALL_W + 10;
            pr.vx = Math.abs(pr.vx);
          } else if (pr.x >= WORLD_W - WALL_W - 10) {
            pr.x = WORLD_W - WALL_W - 10;
            pr.vx = -Math.abs(pr.vx);
          }
  
          pr.y += pr.vy * dt;
          pr.life -= dt;
  
          if (pr.vy >= 0) {
            const currBottom = pr.y + 9;
            for (const p of this.platforms) {
              if (pr.x + 8 > p.x && pr.x - 8 < p.x + p.w && prevBottom <= p.y + 10 && currBottom >= p.y) {
                pr.y = p.y - 9;
                pr.vy = 0;
                break;
              }
            }
          }
  
          let hit = false;
          for (const en of this.enemies) {
            if (en.knockedTimer > 0) continue;
            if (Math.abs(pr.x - en.x) < 26 && Math.abs(pr.y - en.y) < 26) {
              en.knockedTimer = 2.6;
              en.vy = -260;
              sfx.catHit();
              this.addScore(en.kind === "lizard" ? 800 : 500, en.x, en.y - 20);
              hit = true;
              break;
            }
          }
          if (hit || pr.life <= 0) {
            this.projectiles.splice(i, 1);
          }
        }
  
        let followOrder = 0;
        for (const ch of this.chicks) {
          if (ch.state === "idle") {
            if (Math.abs(this.player.x - ch.x) < 28 && Math.abs(this.player.y - ch.y) < 28) {
              ch.state = "following";
              sfx.pickup();
            }
          }
          if (ch.state === "following") {
            ch.update(dt, this, followOrder);
            followOrder++;
          } else {
            ch.update(dt, this, 0);
          }
        }
  
        const inDoorX = Math.abs(this.player.x - (this.door.x + this.door.w / 2)) < 32;
        const inDoorY = this.player.y > this.door.y && this.player.y < this.door.y + this.door.h + 10;
        if (inDoorX && inDoorY && followOrder > 0) {
          let delivered = 0;
          for (const ch of this.chicks) {
            if (ch.state === "following") {
              ch.state = "saved";
              delivered++;
            }
          }
          const comboPoints = delivered * delivered * 250;
          sfx.deliver();
          this.addScore(comboPoints, this.door.x + 12, this.door.y - 10);
        }
  
        for (const en of this.enemies) {
          en.update(dt, this);
          if (en.knockedTimer > 0) continue;
  
          if (this.player.invuln <= 0) {
            if (Math.abs(this.player.x - en.x) < 24 && Math.abs(this.player.y - en.y) < 24) {
              this.lives -= 1;
              sfx.hurt();
              for (const ch of this.chicks) {
                if (ch.state === "following") {
                  ch.state = "idle";
                  ch.vy = -220;
                }
              }
              if (this.lives <= 0) {
                this.endGame();
                return;
              } else {
                this.player.x = WORLD_W / 2;
                this.player.y = 520;
                this.player.vx = 0;
                this.player.vy = 0;
                this.player.invuln = 2.4;
              }
            }
          }
  
          for (const ch of this.chicks) {
            if (ch.state === "following") {
              if (Math.abs(ch.x - en.x) < 20 && Math.abs(ch.y - en.y) < 20) {
                ch.state = "idle";
                ch.vy = -240;
                ch.vx = (Math.random() < 0.5 ? -1 : 1) * 70;
              }
            }
          }
        }
  
        for (let i = this.texts.length - 1; i >= 0; i--) {
          this.texts[i].update(dt);
          if (this.texts[i].life <= 0) this.texts.splice(i, 1);
        }
  
        const remaining = this.chicks.filter((c) => c.state !== "saved").length;
        if (remaining === 0) {
          this.score += 1000;
          if (this.score > this.topScore) {
            this.topScore = this.score;
            localStorage.setItem(TOP_SCORE_KEY, String(this.topScore));
          }
          this.advanceRound("تمام جوجه‌ها نجات پیدا کردند!");
        }
  
        this.updateHud();
      }
  
      endGame() {
        this.state = "gameover";
        hudEl.classList.add("hidden");
        gameOverScreenEl.classList.remove("hidden");
        finalScoreEl.textContent = String(this.score);
        finalTopEl.textContent = String(this.topScore);
        finalRoundEl.textContent = String(this.round);
      }
  
      updateHud() {
        hudScore.textContent = String(this.score);
        hudTop.textContent = String(this.topScore);
        hudRound.textContent = String(this.round);
        hudChicks.textContent = String(this.chicks.filter((c) => c.state !== "saved").length);
        hudLives.textContent = String(this.lives);
      }
  
      drawWorld() {
        const theme = THEMES[(this.round - 1) % THEMES.length];
  
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  
        ctx.fillStyle = theme.topBar;
        ctx.fillRect(0, 0, WORLD_W, 52);
        ctx.fillStyle = theme.topAccent;
        for (let x = 0; x < WORLD_W; x += 32) {
          ctx.fillRect(x + 8, 42, 16, 6);
        }
  
        ctx.fillStyle = theme.wall;
        ctx.fillRect(0, 0, WALL_W, WORLD_H);
        ctx.fillRect(WORLD_W - WALL_W, 0, WALL_W, WORLD_H);
        ctx.fillStyle = theme.topAccent;
        for (let y = 60; y < WORLD_H - 50; y += 36) {
          ctx.fillRect(6, y, 12, 14);
          ctx.fillRect(WORLD_W - WALL_W + 6, y, 12, 14);
        }
  
        for (const win of this.windows) {
          ctx.fillStyle = theme.winBg;
          ctx.fillRect(win.x, win.y, 38, 52);
          ctx.strokeStyle = theme.winFrame;
          ctx.lineWidth = 4;
          ctx.strokeRect(win.x, win.y, 38, 52);
          ctx.beginPath();
          ctx.moveTo(win.x + 19, win.y);
          ctx.lineTo(win.x + 19, win.y + 52);
          ctx.moveTo(win.x, win.y + 26);
          ctx.lineTo(win.x + 38, win.y + 26);
          ctx.stroke();
        }
  
        ctx.fillStyle = "#facc15";
        ctx.fillRect(this.door.x, this.door.y, this.door.w, this.door.h);
        ctx.strokeStyle = "#a16207";
        ctx.lineWidth = 4;
        ctx.strokeRect(this.door.x, this.door.y, this.door.w, this.door.h);
        ctx.fillStyle = "#1e3a8a";
        ctx.fillRect(this.door.x + 6, this.door.y - 16, this.door.w - 12, 16);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 11px Tahoma";
        ctx.fillText("EXIT", this.door.x + 13, this.door.y - 4);
  
        for (const p of this.platforms) {
          ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
          ctx.fillRect(p.x + 4, p.y + 6, p.w, p.h);
  
          ctx.fillStyle = p.floor ? theme.floor : theme.plat;
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = p.floor ? theme.floorTop : theme.platTop;
          ctx.fillRect(p.x, p.y, p.w, 5);
        }
  
        for (const it of this.items) {
          if (!it.active) continue;
          ctx.save();
          ctx.translate(it.x, it.y);
          drawPixelArt(ctx, POT_SPRITE, POT_PALETTE, 2.2);
          ctx.restore();
        }
  
        for (const pr of this.projectiles) {
          ctx.save();
          ctx.translate(pr.x, pr.y);
          drawPixelArt(ctx, POT_SPRITE, POT_PALETTE, 2.2);
          ctx.restore();
        }
  
        for (const ch of this.chicks) ch.draw(ctx);
        for (const en of this.enemies) en.draw(ctx);
        this.player.draw(ctx);
  
        for (const t of this.texts) t.draw(ctx);
      }
  
      draw() {
        const viewW = window.innerWidth;
        const viewH = window.innerHeight;
        ctx.fillStyle = "#0b0f19";
        ctx.fillRect(0, 0, viewW, viewH);
  
        const scale = viewH / WORLD_H;
        const logicalViewW = viewW / scale;
  
        let camLeft = 0;
        if (logicalViewW < WORLD_W) {
          camLeft = Math.max(0, Math.min(WORLD_W - logicalViewW, this.player.x - logicalViewW / 2));
        } else {
          camLeft = -(logicalViewW - WORLD_W) / 2;
        }
  
        ctx.save();
        ctx.scale(scale, scale);
        ctx.translate(-camLeft, 0);
        this.drawWorld();
        ctx.restore();
  
        if (this.bannerTimer > 0 && this.state === "playing") {
          ctx.save();
          ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
          ctx.fillRect(0, viewH * 0.36, viewW, 92);
          ctx.fillStyle = "#facc15";
          ctx.font = "bold 28px Tahoma";
          ctx.textAlign = "center";
          ctx.fillText(this.bannerTitle, viewW / 2, viewH * 0.36 + 42);
          if (this.bannerSub) {
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 15px Tahoma";
            ctx.fillText(this.bannerSub, viewW / 2, viewH * 0.36 + 72);
          }
          ctx.restore();
        }
      }
  
      loop(now) {
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        this.update(dt);
        this.draw();
        requestAnimationFrame((t) => this.loop(t));
      }
    }
  
    const game = new Game();
    btnStart.addEventListener("click", () => { sfx.init(); game.startNewGame(); });
    btnRestart.addEventListener("click", () => { sfx.init(); game.startNewGame(); });
    requestAnimationFrame((t) => game.loop(t));
  })();