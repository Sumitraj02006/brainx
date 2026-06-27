class SoundController {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.init();
    }

    init() {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
        } catch (e) {
        }
    }

    ensureContext() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        return this.muted;
    }

    playTone(freq, type, duration, gainVal = 0.1) {
        if (this.muted || !this.ctx) return;
        this.ensureContext();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playClick() {
        this.playTone(600, 'sine', 0.05, 0.05);
    }

    playCorrect() {
        if (this.muted || !this.ctx) return;
        this.ensureContext();
        this.playTone(523.25, 'sine', 0.1, 0.08);
        setTimeout(() => this.playTone(659.25, 'sine', 0.15, 0.08), 80);
        setTimeout(() => this.playTone(783.99, 'sine', 0.25, 0.1), 160);
    }

    playWrong() {
        if (this.muted || !this.ctx) return;
        this.ensureContext();
        this.playTone(180, 'sawtooth', 0.25, 0.12);
    }

    playLevelUp() {
        if (this.muted || !this.ctx) return;
        this.ensureContext();
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 'triangle', 0.2, 0.1), i * 100);
        });
    }

    playAchievement() {
        if (this.muted || !this.ctx) return;
        this.ensureContext();
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 'sine', 0.25, 0.1), i * 90);
        });
    }
}

class ParticleEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.maxParticles = 45;
        this.resize();
        this.init();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    init() {
        this.particles = [];
        for (let i = 0; i < this.maxParticles; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                radius: Math.random() * 2 + 1,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                alpha: Math.random() * 0.5 + 0.2
            });
        }
        this.animate();
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() || '#00f2fe';
        
        for (let i = 0; i < this.particles.length; i++) {
            let p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0) p.x = this.canvas.width;
            if (p.x > this.canvas.width) p.x = 0;
            if (p.y < 0) p.y = this.canvas.height;
            if (p.y > this.canvas.height) p.y = 0;

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = accentColor;
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fill();

            for (let j = i + 1; j < this.particles.length; j++) {
                let p2 = this.particles[j];
                let dist = Math.hypot(p.x - p2.x, p.y - p2.y);
                if (dist < 120) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.strokeStyle = accentColor;
                    this.ctx.globalAlpha = (1 - dist / 120) * 0.15;
                    this.ctx.stroke();
                }
            }
        }
        requestAnimationFrame(() => this.animate());
    }
}

class ConfettiEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.pieces = [];
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    burst() {
        this.pieces = [];
        const colors = ['#00f2fe', '#4facfe', '#7000ff', '#ff007f', '#ffe600', '#00e676'];
        for (let i = 0; i < 100; i++) {
            this.pieces.push({
                x: this.canvas.width / 2,
                y: this.canvas.height / 2,
                w: Math.random() * 8 + 4,
                h: Math.random() * 8 + 4,
                vx: (Math.random() - 0.5) * 16,
                vy: (Math.random() - 0.7) * 16,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 10,
                alpha: 1
            });
        }
        this.animate();
    }

    animate() {
        if (this.pieces.length === 0) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = 0; i < this.pieces.length; i++) {
            let p = this.pieces[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.3;
            p.rotation += p.rotSpeed;
            p.alpha -= 0.015;

            if (p.alpha > 0) {
                this.ctx.save();
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate((p.rotation * Math.PI) / 180);
                this.ctx.fillStyle = p.color;
                this.ctx.globalAlpha = Math.max(0, p.alpha);
                this.ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                this.ctx.restore();
            }
        }
        this.pieces = this.pieces.filter(p => p.alpha > 0);
        if (this.pieces.length > 0) {
            requestAnimationFrame(() => this.animate());
        }
    }
}

class StorageManager {
    constructor() {
        this.KEY = 'BRAINX_STATE_V1';
        this.state = this.loadState();
    }

    getDefaultState() {
        return {
            profile: {
                username: 'CyberThinker',
                level: 1,
                xp: 0,
                coins: 50,
                highScore: 0,
                dailyStreak: 1,
                lastPlayedDate: new Date().toISOString().split('T')[0],
                totalGamesPlayed: 0,
                totalTimePlayedSec: 0,
                accuracyHits: 0,
                accuracyTotal: 0
            },
            settings: {
                theme: 'cyber',
                soundOn: true,
                animSpeed: 'normal',
                defaultDiff: 'easy'
            },
            dailyChallenge: {
                date: new Date().toISOString().split('T')[0],
                game: 'memory',
                completed: false
            },
            achievements: {
                memoryMaster: false,
                mathGenius: false,
                quickReflex: false,
                brainLegend: false,
                perfectScore: false,
                level50: false,
                streak7: false,
                coinCollector: false
            },
            gameHistory: [],
            leaderboard: [
                { name: 'NeuronKing', level: 14, score: 12500, accuracy: 98, trophies: 'GOLD' },
                { name: 'SynapsePro', level: 11, score: 9800, accuracy: 95, trophies: 'SILVER' },
                { name: 'MindMaster', level: 9, score: 7400, accuracy: 92, trophies: 'BRONZE' }
            ]
        };
    }

    loadState() {
        try {
            const data = localStorage.getItem(this.KEY);
            if (data) {
                const parsed = JSON.parse(data);
                return Object.assign(this.getDefaultState(), parsed);
            }
        } catch (e) {
        }
        return this.getDefaultState();
    }

    save() {
        try {
            localStorage.setItem(this.KEY, JSON.stringify(this.state));
        } catch (e) {
        }
    }

    reset() {
        localStorage.removeItem(this.KEY);
        this.state = this.getDefaultState();
        this.save();
    }
}

class GameEngine {
    constructor(sound, storage, ui) {
        this.sound = sound;
        this.storage = storage;
        this.ui = ui;

        this.activeGame = null;
        this.difficulty = 'easy';
        this.timer = 0;
        this.timerInterval = null;
        this.isPaused = false;
        this.score = 0;
        this.hits = 0;
        this.attempts = 0;
        this.gameLevel = 1;

        this.multipliers = {
            easy: 1.0,
            medium: 1.5,
            hard: 2.0,
            expert: 3.0,
            impossible: 5.0
        };
    }

    setDifficulty(diff) {
        this.difficulty = diff;
    }

    setLevel(lvl) {
        this.gameLevel = lvl;
        const elem = document.getElementById('arena-level-badge');
        if (elem) elem.textContent = `LVL ${lvl}`;
    }

    startCountdown(gameMode, callback) {
        this.activeGame = gameMode;
        this.score = 0;
        this.hits = 0;
        this.attempts = 0;
        this.isPaused = false;
        this.setLevel(1);

        this.ui.showModal(`
            <h2>GET READY!</h2>
            <div class="big-number-display" id="cnt-val">3</div>
            <p>Training Domain: <strong>${gameMode.toUpperCase()}</strong></p>
        `);

        let count = 3;
        this.sound.playClick();
        const interval = setInterval(() => {
            count--;
            const elem = document.getElementById('cnt-val');
            if (elem) {
                if (count > 0) {
                    elem.textContent = count;
                    this.sound.playClick();
                } else if (count === 0) {
                    elem.textContent = 'GO!';
                    this.sound.playCorrect();
                } else {
                    clearInterval(interval);
                    this.ui.hideModal();
                    callback();
                }
            } else {
                clearInterval(interval);
            }
        }, 800);
    }

    startTimer(mode = 'up', secondsLimit = 60, onExpire = null) {
        this.stopTimer();
        this.timer = mode === 'down' ? secondsLimit : 0;
        this.updateTimerUI();

        this.timerInterval = setInterval(() => {
            if (this.isPaused) return;

            if (mode === 'up') {
                this.timer++;
            } else {
                this.timer--;
                if (this.timer <= 0) {
                    this.stopTimer();
                    if (onExpire) onExpire();
                }
            }
            this.updateTimerUI();
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    updateTimerUI() {
        const mins = Math.floor(Math.abs(this.timer) / 60).toString().padStart(2, '0');
        const secs = (Math.abs(this.timer) % 60).toString().padStart(2, '0');
        const elem = document.getElementById('arena-timer');
        if (elem) elem.textContent = `${mins}:${secs}`;
    }

    addScore(points) {
        const mult = this.multipliers[this.difficulty] || 1;
        const added = Math.round(points * mult);
        this.score += added;
        const elem = document.getElementById('arena-score');
        if (elem) elem.textContent = this.score;
    }

    finishGame(stats = {}) {
        this.stopTimer();
        const p = this.storage.state.profile;

        const acc = this.attempts > 0 ? Math.round((this.hits / this.attempts) * 100) : 100;

        const xpEarned = Math.round((this.score / 10) + (acc * 0.5));
        const coinsEarned = Math.round(xpEarned * 0.2);

        p.xp += xpEarned;
        p.coins += coinsEarned;
        p.totalGamesPlayed += 1;
        p.accuracyHits += this.hits;
        p.accuracyTotal += this.attempts;
        p.totalTimePlayedSec += (stats.timeSpent || 30);

        if (this.score > p.highScore) {
            p.highScore = this.score;
        }

        const nextLevelXP = p.level * 150;
        let leveledUp = false;
        if (p.xp >= nextLevelXP) {
            p.level += 1;
            leveledUp = true;
            this.sound.playLevelUp();
            this.ui.confetti.burst();
        } else {
            this.sound.playCorrect();
        }

        this.storage.state.gameHistory.unshift({
            date: new Date().toLocaleDateString(),
            mode: this.activeGame.toUpperCase(),
            diff: this.difficulty.toUpperCase(),
            score: this.score,
            acc: `${acc}%`,
            xp: `+${xpEarned}`
        });
        if (this.storage.state.gameHistory.length > 15) this.storage.state.gameHistory.pop();

        this.storage.save();
        this.ui.updateDashboardUI();

        this.ui.showModal(`
            <h2>GAME OVER</h2>
            <p style="color: var(--text-secondary); margin-top:4px;">Domain: ${this.activeGame.toUpperCase()} (Level ${this.gameLevel})</p>
            
            <div style="margin: 20px 0;" class="glass-panel">
                <div style="font-size: 2.5rem; font-weight: 800; color: var(--accent-primary);">${this.score} PTS</div>
                <div style="display:flex; justify-content:space-around; margin-top:10px; font-size:0.9rem;">
                    <span>Accuracy: <strong>${acc}%</strong></span>
                    <span>XP: <strong style="color:var(--accent-green);">+${xpEarned}</strong></span>
                    <span>Coins: <strong>+${coinsEarned}</strong></span>
                </div>
            </div>
            ${leveledUp ? `<div style="color: var(--accent-warn); font-weight:800; margin-bottom:15px;">LEVEL UP! YOU ARE NOW LEVEL ${p.level}!</div>` : ''}

            <div style="display:flex; gap:12px; justify-content:center;">
                <button class="btn-secondary" onclick="window.app.ui.navigate('games-screen'); window.app.ui.hideModal();">Exit</button>
                <button class="btn-primary" onclick="window.app.startGame('${this.activeGame}');">Play Again</button>
            </div>
        `);
    }
}

const GameModules = {
    memory: {
        cards: [],
        flippedCards: [],
        matchedPairs: 0,
        totalPairs: 2,

        init(engine, stage) {
            engine.setLevel(1);
            this.setupLevel(engine, stage);
            engine.startTimer('up');
        },

        setupLevel(engine, stage) {
            const lvl = engine.gameLevel;
            this.totalPairs = lvl === 1 ? 2 : lvl === 2 ? 4 : lvl === 3 ? 6 : lvl === 4 ? 8 : 10;
            this.matchedPairs = 0;
            this.flippedCards = [];

            const symbols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'];
            const selected = symbols.slice(0, this.totalPairs);
            const deck = [...selected, ...selected].sort(() => Math.random() - 0.5);

            let cols = this.totalPairs <= 4 ? 4 : (this.totalPairs <= 8 ? 4 : 5);
            stage.innerHTML = `
                <div style="text-align:center; margin-bottom:12px; font-weight:700; color:var(--accent-primary);">
                    LEVEL ${lvl} - Match ${this.totalPairs} Pairs
                </div>
                <div class="memory-grid" style="grid-template-columns: repeat(${cols}, 1fr);"></div>
            `;
            const grid = stage.querySelector('.memory-grid');

            deck.forEach((sym, index) => {
                const card = document.createElement('div');
                card.className = 'memory-card';
                card.dataset.emoji = sym;
                card.dataset.index = index;
                card.innerHTML = `
                    <div class="memory-card-front"></div>
                    <div class="memory-card-back">${sym}</div>
                `;
                card.addEventListener('click', () => this.flip(card, engine, stage));
                grid.appendChild(card);
            });
        },

        flip(card, engine, stage) {
            if (engine.isPaused || card.classList.contains('flipped') || card.classList.contains('matched') || this.flippedCards.length >= 2) return;

            engine.sound.playClick();
            card.classList.add('flipped');
            this.flippedCards.push(card);

            if (this.flippedCards.length === 2) {
                engine.attempts++;
                const [c1, c2] = this.flippedCards;
                if (c1.dataset.emoji === c2.dataset.emoji) {
                    engine.hits++;
                    engine.sound.playCorrect();
                    c1.classList.add('matched');
                    c2.classList.add('matched');
                    this.matchedPairs++;
                    engine.addScore(100 * engine.gameLevel);
                    this.flippedCards = [];

                    if (this.matchedPairs === this.totalPairs) {
                        if (engine.gameLevel >= 5) {
                            setTimeout(() => engine.finishGame(), 600);
                        } else {
                            setTimeout(() => {
                                engine.sound.playLevelUp();
                                engine.setLevel(engine.gameLevel + 1);
                                engine.ui.showToast(`Level ${engine.gameLevel} Reached!`);
                                this.setupLevel(engine, stage);
                            }, 600);
                        }
                    }
                } else {
                    engine.sound.playWrong();
                    setTimeout(() => {
                        c1.classList.remove('flipped');
                        c2.classList.remove('flipped');
                        this.flippedCards = [];
                    }, 800);
                }
            }
        }
    },

    number: {
        currentNumber: '',
        level: 1,

        init(engine, stage) {
            this.level = 1;
            engine.setLevel(1);
            this.nextRound(engine, stage);
        },

        nextRound(engine, stage) {
            engine.setLevel(this.level);
            const length = 2 + this.level;
            let num = '';
            for (let i = 0; i < length; i++) num += Math.floor(Math.random() * 10);
            this.currentNumber = num;

            stage.innerHTML = `
                <div class="number-stage">
                    <p style="color:var(--accent-primary); font-weight:700;">LEVEL ${this.level} (${length} Digits)</p>
                    <p style="color:var(--text-secondary);">Memorize the sequence:</p>
                    <div class="big-number-display" id="num-disp">${num}</div>
                </div>
            `;

            engine.sound.playClick();
            setTimeout(() => {
                stage.innerHTML = `
                    <div class="number-stage">
                        <p style="color:var(--accent-primary); font-weight:700;">LEVEL ${this.level}</p>
                        <p style="color:var(--text-secondary);">What was the sequence?</p>
                        <div class="number-input-box">
                            <input type="text" id="num-in" class="text-input" autofocus autocomplete="off">
                            <button class="btn-primary" id="num-submit">Submit</button>
                        </div>
                    </div>
                `;
                const input = document.getElementById('num-in');
                const btn = document.getElementById('num-submit');
                if (input) input.focus();

                const check = () => {
                    engine.attempts++;
                    const val = input.value.trim();
                    if (val === this.currentNumber) {
                        engine.hits++;
                        engine.sound.playCorrect();
                        engine.addScore(150 * this.level);
                        this.level++;
                        engine.ui.showToast(`Advanced to Level ${this.level}!`);
                        this.nextRound(engine, stage);
                    } else {
                        engine.sound.playWrong();
                        engine.finishGame();
                    }
                };

                if (btn) btn.addEventListener('click', check);
                if (input) input.addEventListener('keypress', (e) => { if (e.key === 'Enter') check(); });
            }, 3000);
        }
    },

    color: {
        correctCount: 0,
        colors: [
            { name: 'RED', hex: '#ff1744' },
            { name: 'GREEN', hex: '#00e676' },
            { name: 'BLUE', hex: '#00f2fe' },
            { name: 'YELLOW', hex: '#ffe600' },
            { name: 'PURPLE', hex: '#7000ff' }
        ],

        init(engine, stage) {
            this.correctCount = 0;
            engine.setLevel(1);
            engine.startTimer('down', 35, () => engine.finishGame());
            this.nextRound(engine, stage);
        },

        nextRound(engine, stage) {
            const calcLvl = Math.floor(this.correctCount / 4) + 1;
            if (calcLvl !== engine.gameLevel) {
                engine.setLevel(calcLvl);
                engine.sound.playLevelUp();
                engine.ui.showToast(`Stroop Speed Level ${calcLvl}!`);
            }

            const availColors = this.colors.slice(0, Math.min(5, 2 + engine.gameLevel));
            const wordObj = availColors[Math.floor(Math.random() * availColors.length)];
            const colorObj = availColors[Math.floor(Math.random() * availColors.length)];

            stage.innerHTML = `
                <div class="stroop-stage">
                    <div style="font-weight:700; color:var(--accent-primary);">LEVEL ${engine.gameLevel}</div>
                    <p style="color:var(--text-secondary);">Select the text COLOR (Ignore word text!)</p>
                    <div class="stroop-word" style="color: ${colorObj.hex}">${wordObj.name}</div>
                    <div class="stroop-options" id="stroop-opts"></div>
                </div>
            `;

            const optsBox = document.getElementById('stroop-opts');
            availColors.forEach(c => {
                const btn = document.createElement('button');
                btn.className = 'color-opt-btn';
                btn.style.backgroundColor = c.hex;
                btn.textContent = c.name;
                btn.addEventListener('click', () => {
                    engine.attempts++;
                    if (c.name === colorObj.name) {
                        this.correctCount++;
                        engine.hits++;
                        engine.sound.playCorrect();
                        engine.addScore(80 * engine.gameLevel);
                    } else {
                        engine.sound.playWrong();
                    }
                    this.nextRound(engine, stage);
                });
                optsBox.appendChild(btn);
            });
        }
    },

    math: {
        correctCount: 0,

        init(engine, stage) {
            this.correctCount = 0;
            engine.setLevel(1);
            engine.startTimer('down', 40, () => engine.finishGame());
            this.nextQuestion(engine, stage);
        },

        nextQuestion(engine, stage) {
            const calcLvl = Math.floor(this.correctCount / 3) + 1;
            if (calcLvl !== engine.gameLevel) {
                engine.setLevel(calcLvl);
                engine.sound.playLevelUp();
                engine.ui.showToast(`Math Level ${calcLvl}! Operations Expanded!`);
            }

            const lvl = engine.gameLevel;
            const ops = ['+'];
            if (lvl >= 2) ops.push('-');
            if (lvl >= 3) ops.push('×');
            if (lvl >= 4) ops.push('÷');
            const op = ops[Math.floor(Math.random() * ops.length)];

            let a, b, ans;
            const maxNum = lvl * 20;
            if (op === '+') {
                a = Math.floor(Math.random() * maxNum) + 5;
                b = Math.floor(Math.random() * maxNum) + 5;
                ans = a + b;
            } else if (op === '-') {
                a = Math.floor(Math.random() * maxNum) + 10;
                b = Math.floor(Math.random() * a);
                ans = a - b;
            } else if (op === '×') {
                a = Math.floor(Math.random() * (6 + lvl)) + 2;
                b = Math.floor(Math.random() * 10) + 2;
                ans = a * b;
            } else {
                b = Math.floor(Math.random() * 10) + 2;
                ans = Math.floor(Math.random() * 10) + 2;
                a = ans * b;
            }

            const options = new Set([ans]);
            while (options.size < 4) {
                const diff = (Math.floor(Math.random() * 8) + 1) * (Math.random() > 0.5 ? 1 : -1);
                if (ans + diff >= 0) options.add(ans + diff);
            }
            const optsArr = Array.from(options).sort(() => Math.random() - 0.5);

            stage.innerHTML = `
                <div class="math-stage">
                    <div style="font-weight:700; color:var(--accent-primary);">MATH LEVEL ${lvl}</div>
                    <p style="color:var(--text-secondary);">Solve equation:</p>
                    <div class="math-equation">${a} ${op} ${b} = ?</div>
                    <div class="math-answers-grid" id="math-opts"></div>
                </div>
            `;

            const box = document.getElementById('math-opts');
            optsArr.forEach(val => {
                const btn = document.createElement('button');
                btn.className = 'math-ans-btn';
                btn.textContent = val;
                btn.addEventListener('click', () => {
                    engine.attempts++;
                    if (val === ans) {
                        this.correctCount++;
                        engine.hits++;
                        engine.sound.playCorrect();
                        engine.addScore(100 * lvl);
                    } else {
                        engine.sound.playWrong();
                    }
                    this.nextQuestion(engine, stage);
                });
                box.appendChild(btn);
            });
        }
    },

    pattern: {
        sequence: [],
        playerSeq: [],

        init(engine, stage) {
            this.sequence = [];
            engine.setLevel(1);
            stage.innerHTML = `
                <div class="number-stage">
                    <div style="font-weight:700; color:var(--accent-primary); margin-bottom:6px;" id="pat-lvl-text">LEVEL 1</div>
                    <p style="color:var(--text-secondary);">Repeat pattern sequence:</p>
                    <div class="pattern-grid" id="pat-grid">
                        ${Array.from({length: 9}).map((_, i) => `<div class="pattern-pad" data-id="${i}"></div>`).join('')}
                    </div>
                </div>
            `;

            const pads = stage.querySelectorAll('.pattern-pad');
            pads.forEach(pad => {
                pad.addEventListener('click', () => {
                    if (engine.isPaused) return;
                    const id = parseInt(pad.dataset.id);
                    this.handlePadClick(id, engine, stage);
                });
            });

            this.nextStep(engine, stage);
        },

        nextStep(engine, stage) {
            this.playerSeq = [];
            this.sequence.push(Math.floor(Math.random() * 9));
            engine.setLevel(this.sequence.length);
            const txt = stage.querySelector('#pat-lvl-text');
            if (txt) txt.textContent = `LEVEL ${this.sequence.length} (${this.sequence.length} Steps)`;
            this.playSequence(engine, stage);
        },

        playSequence(engine, stage) {
            const pads = stage.querySelectorAll('.pattern-pad');
            let i = 0;
            const interval = setInterval(() => {
                if (i >= this.sequence.length) {
                    clearInterval(interval);
                    return;
                }
                const padId = this.sequence[i];
                const pad = pads[padId];
                if (pad) {
                    pad.classList.add('active');
                    engine.sound.playClick();
                    setTimeout(() => pad.classList.remove('active'), 350);
                }
                i++;
            }, 600);
        },

        handlePadClick(id, engine, stage) {
            const pads = stage.querySelectorAll('.pattern-pad');
            const pad = pads[id];
            if (pad) {
                pad.classList.add('active');
                engine.sound.playClick();
                setTimeout(() => pad.classList.remove('active'), 200);
            }

            this.playerSeq.push(id);
            const currIdx = this.playerSeq.length - 1;

            if (this.playerSeq[currIdx] !== this.sequence[currIdx]) {
                engine.attempts++;
                engine.sound.playWrong();
                engine.finishGame();
                return;
            }

            if (this.playerSeq.length === this.sequence.length) {
                engine.attempts++;
                engine.hits++;
                engine.sound.playCorrect();
                engine.addScore(120 * this.sequence.length);
                setTimeout(() => this.nextStep(engine, stage), 800);
            }
        }
    },

    reaction: {
        startTime: 0,
        timeoutId: null,
        state: 'idle',
        roundTimes: [],

        init(engine, stage) {
            this.state = 'idle';
            this.roundTimes = [];
            engine.setLevel(1);
            this.renderStage(engine, stage);
        },

        renderStage(engine, stage) {
            stage.innerHTML = `
                <div class="reaction-box waiting" id="react-box">
                    <div style="font-weight:800; font-size:1.2rem; color:var(--accent-primary); margin-bottom:10px;">LEVEL ${engine.gameLevel} OF 5</div>
                    <h2>Click to Start Test</h2>
                    <p>Wait for screen to flash green!</p>
                </div>
            `;
            const box = document.getElementById('react-box');
            box.addEventListener('click', () => this.handleClick(engine, stage, box));
        },

        handleClick(engine, stage, box) {
            if (this.state === 'idle') {
                this.state = 'waiting';
                box.className = 'reaction-box waiting';
                box.querySelector('h2').textContent = 'Wait for Green...';
                box.querySelector('p').textContent = 'Do not click yet!';

                const delay = Math.floor(Math.random() * 2500) + 1200;
                this.timeoutId = setTimeout(() => {
                    this.state = 'ready';
                    this.startTime = performance.now();
                    box.className = 'reaction-box ready';
                    box.querySelector('h2').textContent = 'CLICK NOW!';
                    box.querySelector('p').textContent = 'Tap instantly!';
                }, delay);
            } else if (this.state === 'waiting') {
                clearTimeout(this.timeoutId);
                engine.sound.playWrong();
                box.querySelector('h2').textContent = 'Too Early!';
                box.querySelector('p').textContent = 'Click to retry level.';
                this.state = 'idle';
            } else if (this.state === 'ready') {
                const reactionMs = Math.round(performance.now() - this.startTime);
                this.roundTimes.push(reactionMs);
                engine.attempts++;
                engine.hits++;
                engine.sound.playCorrect();
                let pts = Math.max(50, 1000 - reactionMs);
                engine.addScore(pts);

                if (engine.gameLevel < 5) {
                    box.className = 'reaction-box waiting';
                    box.querySelector('h2').textContent = `${reactionMs} ms`;
                    box.querySelector('p').textContent = `Round complete! Advancing to Level ${engine.gameLevel + 1}...`;
                    this.state = 'idle';
                    setTimeout(() => {
                        engine.setLevel(engine.gameLevel + 1);
                        this.renderStage(engine, stage);
                    }, 1000);
                } else {
                    const avg = Math.round(this.roundTimes.reduce((a,b)=>a+b, 0) / 5);
                    box.className = 'reaction-box waiting';
                    box.querySelector('h2').textContent = `Avg: ${avg} ms`;
                    box.querySelector('p').textContent = 'Completed all 5 Levels!';
                    this.state = 'idle';
                    setTimeout(() => engine.finishGame({ timeSpent: avg / 1000 }), 1200);
                }
            }
        }
    }
};

class UIController {
    constructor(storage, sound) {
        this.storage = storage;
        this.sound = sound;
        this.particles = new ParticleEngine('bg-canvas');
        this.confetti = new ConfettiEngine('confetti-canvas');
        this.initEvents();
        this.applyTheme(this.storage.state.settings.theme);
        this.updateDashboardUI();
        this.renderLeaderboard();
        this.renderAchievements();
        this.renderCharts();
    }

    initEvents() {
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.sound.playClick();
                const target = e.target.dataset.target;
                this.navigate(target);
            });
        });

        document.getElementById('btn-hero-start')?.addEventListener('click', () => {
            this.sound.playClick();
            this.navigate('games-screen');
        });
        document.getElementById('btn-hero-dash')?.addEventListener('click', () => {
            this.sound.playClick();
            this.navigate('dashboard-screen');
        });

        document.querySelectorAll('[data-theme-set]').forEach(dot => {
            dot.addEventListener('click', (e) => {
                const theme = e.target.dataset.themeSet;
                this.applyTheme(theme);
            });
        });

        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.sound.playClick();
                document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const diff = btn.dataset.diff;
                window.app.engine.setDifficulty(diff);

                const mults = { easy: '1.0x', medium: '1.5x', hard: '2.0x', expert: '3.0x', impossible: '5.0x' };
                document.querySelectorAll('.diff-mult-val').forEach(el => el.textContent = mults[diff]);
            });
        });

        document.querySelectorAll('.game-card').forEach(card => {
            const btn = card.querySelector('.btn-play-game');
            if (btn) {
                btn.addEventListener('click', () => {
                    const gameMode = card.dataset.game;
                    window.app.startGame(gameMode);
                });
            }
        });

        document.getElementById('btn-quit-game')?.addEventListener('click', () => {
            window.app.engine.stopTimer();
            this.navigate('games-screen');
        });

        document.getElementById('btn-pause-game')?.addEventListener('click', () => {
            const engine = window.app.engine;
            engine.isPaused = true;
            this.showModal(`
                <h2>GAME PAUSED</h2>
                <p style="color: var(--text-secondary); margin: 10px 0 20px;">Take a breather and keep focused.</p>
                <div style="display:flex; gap:12px; justify-content:center;">
                    <button class="btn-secondary" onclick="window.app.engine.stopTimer(); window.app.ui.navigate('games-screen'); window.app.ui.hideModal();">Quit Game</button>
                    <button class="btn-primary" onclick="window.app.engine.isPaused = false; window.app.ui.hideModal();">Resume</button>
                </div>
            `);
        });

        document.getElementById('btn-sound-toggle')?.addEventListener('click', () => {
            const muted = this.sound.toggleMute();
            document.getElementById('sound-icon').textContent = muted ? 'MUTED' : 'SND';
            this.showToast(muted ? 'Audio Muted' : 'Audio Unmuted');
        });

        document.getElementById('btn-settings')?.addEventListener('click', () => {
            this.navigate('settings-screen');
        });
        document.getElementById('btn-save-username')?.addEventListener('click', () => {
            const input = document.getElementById('set-username');
            if (input && input.value.trim()) {
                this.storage.state.profile.username = input.value.trim();
                this.storage.save();
                this.updateDashboardUI();
                this.showToast('Username updated!');
            }
        });
        document.getElementById('btn-reset-data')?.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all progress? This action cannot be undone.')) {
                this.storage.reset();
                location.reload();
            }
        });

        document.addEventListener('contextmenu', (e) => e.preventDefault());

        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) || (e.ctrlKey && (key === 'u' || key === 's'))) {
                e.preventDefault();
                return false;
            }

            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
                return;
            }

            if (key === 'm') {
                e.preventDefault();
                document.getElementById('btn-sound-toggle')?.click();
            }
            else if (key === 'f') {
                e.preventDefault();
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(e => {});
                } else {
                    document.exitFullscreen().catch(e => {});
                }
            }
            else if (e.key === 'Escape') {
                e.preventDefault();
                const modal = document.getElementById('game-modal');
                if (modal && modal.classList.contains('active')) {
                    if (window.app.engine.isPaused) {
                        window.app.engine.isPaused = false;
                    }
                    this.hideModal();
                } else if (document.getElementById('arena-screen').classList.contains('active')) {
                    document.getElementById('btn-pause-game')?.click();
                }
            }
            else if (e.code === 'Space') {
                if (document.getElementById('arena-screen').classList.contains('active')) {
                    const reactBox = document.getElementById('react-box');
                    if (reactBox) {
                        e.preventDefault();
                        reactBox.click();
                    }
                }
            }
            else if (key === 'h') { this.navigate('hero-screen'); }
            else if (key === 'd') { this.navigate('dashboard-screen'); }
            else if (key === 'g') { this.navigate('games-screen'); }
            else if (key === 's') { this.navigate('stats-screen'); }
            else if (key === 'r') { this.navigate('leaderboard-screen'); }
            else if (key === 'b') { this.navigate('achievements-screen'); }
        });
    }

    navigate(screenId) {
        document.querySelectorAll('.view-screen').forEach(s => s.classList.remove('active'));
        const target = document.getElementById(screenId);
        if (target) {
            target.classList.add('active');
        }
        document.querySelectorAll('.nav-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.target === screenId);
        });
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.storage.state.settings.theme = theme;
        this.storage.save();
        document.querySelectorAll('.dot').forEach(d => {
            d.classList.toggle('active', d.dataset.themeSet === theme);
        });
        const nameElem = document.getElementById('current-theme-name');
        if (nameElem) nameElem.textContent = theme.toUpperCase();
    }

    updateDashboardUI() {
        const p = this.storage.state.profile;
        document.getElementById('head-level').textContent = p.level;
        document.getElementById('head-coins').textContent = p.coins;
        document.getElementById('head-streak').textContent = p.dailyStreak;

        document.getElementById('dash-username').textContent = p.username;
        document.getElementById('dash-level').textContent = p.level;
        document.getElementById('dash-score').textContent = p.highScore;
        document.getElementById('dash-best-score').textContent = p.highScore;
        document.getElementById('dash-streak').textContent = p.dailyStreak;
        document.getElementById('dash-total-games').textContent = p.totalGamesPlayed;
        document.getElementById('dash-time-played').textContent = `${Math.round(p.totalTimePlayedSec / 60)}m`;
        document.getElementById('dash-coins-total').textContent = p.coins;

        const nextXP = p.level * 150;
        document.getElementById('dash-xp-curr').textContent = p.xp;
        document.getElementById('dash-xp-next').textContent = nextXP;
        const fillPct = Math.min(100, Math.round((p.xp / nextXP) * 100));
        document.getElementById('xp-progress-fill').style.width = `${fillPct}%`;

        const acc = p.accuracyTotal > 0 ? Math.round((p.accuracyHits / p.accuracyTotal) * 100) : 100;
        document.getElementById('dash-accuracy').textContent = acc;
        document.getElementById('acc-progress-fill').style.width = `${acc}%`;

        const dc = this.storage.state.dailyChallenge;
        document.getElementById('dc-title').textContent = `Daily ${dc.game.toUpperCase()} Challenge`;
        const playBtn = document.getElementById('btn-play-daily');
        if (playBtn) {
            playBtn.onclick = () => window.app.startGame(dc.game);
        }

        this.renderHistory();
    }

    renderHistory() {
        const tbody = document.getElementById('history-rows');
        if (!tbody) return;
        const history = this.storage.state.gameHistory;
        if (history.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="text-center">No games played yet. Start training!</td></tr>`;
            return;
        }
        tbody.innerHTML = history.map(item => `
            <tr>
                <td>${item.date}</td>
                <td><strong>${item.mode}</strong></td>
                <td><span class="badge" style="font-size:0.65rem;">${item.diff}</span></td>
                <td>${item.score}</td>
                <td>${item.acc}</td>
                <td style="color:var(--accent-green); font-weight:700;">${item.xp}</td>
            </tr>
        `).join('');
    }

    renderLeaderboard() {
        const tbody = document.getElementById('leaderboard-rows');
        if (!tbody) return;
        const list = this.storage.state.leaderboard;
        tbody.innerHTML = list.map((item, index) => `
            <tr>
                <td><strong>#${index + 1}</strong></td>
                <td>${item.name}</td>
                <td>Level ${item.level}</td>
                <td style="color:var(--accent-primary); font-weight:700;">${item.score}</td>
                <td>${item.accuracy}%</td>
                <td>${item.trophies}</td>
            </tr>
        `).join('');
    }

    renderAchievements() {
        const box = document.getElementById('achievements-list');
        if (!box) return;
        const badges = [
            { id: 'memoryMaster', name: 'Memory Master', desc: 'Complete Memory Grid on Hard', icon: '[MEM]' },
            { id: 'mathGenius', name: 'Math Genius', desc: 'Score 1,000+ points in Math', icon: '[MTH]' },
            { id: 'quickReflex', name: 'Quick Reflex', desc: 'Reaction speed under 250ms', icon: '[RFX]' },
            { id: 'brainLegend', name: 'Brain Legend', desc: 'Reach Player Level 10', icon: '[LVL]' },
            { id: 'perfectScore', name: 'Perfect Score', desc: 'Achieve 100% accuracy in a game', icon: '[ACC]' },
            { id: 'streak7', name: 'Streak Pioneer', desc: 'Maintain a 7-day training streak', icon: '[STRK]' }
        ];

        const state = this.storage.state.achievements;
        box.innerHTML = badges.map(b => `
            <div class="badge-card glass-card ${state[b.id] ? 'unlocked' : ''}">
                <div class="badge-icon" style="font-size:1.2rem; font-weight:800; color:var(--accent-primary);">${b.icon}</div>
                <div class="badge-info">
                    <h4>${b.name}</h4>
                    <p>${b.desc}</p>
                </div>
            </div>
        `).join('');
    }

    renderCharts() {
        const canvasXP = document.getElementById('chart-xp-growth');
        if (canvasXP) {
            const ctx = canvasXP.getContext('2d');
            canvasXP.width = canvasXP.parentElement.clientWidth;
            canvasXP.height = 240;
            ctx.clearRect(0,0, canvasXP.width, canvasXP.height);

            ctx.strokeStyle = 'rgba(255,255,255,0.05)';
            for(let i=0; i<4; i++) {
                ctx.beginPath();
                ctx.moveTo(0, i*60); ctx.lineTo(canvasXP.width, i*60);
                ctx.stroke();
            }

            ctx.beginPath();
            ctx.moveTo(20, 200);
            ctx.quadraticCurveTo(canvasXP.width * 0.5, 150, canvasXP.width - 20, 40);
            ctx.strokeStyle = '#00f2fe';
            ctx.lineWidth = 4;
            ctx.stroke();
        }
    }

    showToast(msg) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = 'toast-msg';
        toast.innerHTML = `<span style="font-weight:800; color:var(--accent-primary);">[INFO]</span> <span>${msg}</span>`;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    showModal(htmlContent) {
        const modal = document.getElementById('game-modal');
        const content = document.getElementById('modal-card-content');
        if (modal && content) {
            content.innerHTML = htmlContent;
            modal.classList.add('active');
        }
    }

    hideModal() {
        const modal = document.getElementById('game-modal');
        if (modal) modal.classList.remove('active');
    }
}

class BrainXApp {
    constructor() {
        this.sound = new SoundController();
        this.storage = new StorageManager();
        this.ui = new UIController(this.storage, this.sound);
        this.engine = new GameEngine(this.sound, this.storage, this.ui);
    }

    startGame(gameMode) {
        if (!GameModules[gameMode]) {
            return;
        }
        this.ui.navigate('arena-screen');

        document.getElementById('arena-game-title').textContent = gameMode.toUpperCase();
        document.getElementById('arena-diff-badge').textContent = this.engine.difficulty.toUpperCase();
        document.getElementById('arena-score').textContent = '0';

        const stage = document.getElementById('arena-stage');
        this.engine.startCountdown(gameMode, () => {
            GameModules[gameMode].init(this.engine, stage);
        });
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.app = new BrainXApp();
});
