const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const timerDisplay = document.getElementById("timer");
const levelDisplay = document.getElementById("level");
const speedDisplay = document.getElementById("speed");

const overlay = document.getElementById("overlay");
const message = document.getElementById("message");
const description = document.getElementById("description");
const startBtn = document.getElementById("startBtn");

let gameRunning = false;
let level = 1;
let score = 0;
let timeLeft = 60;
let speed = 0;
let boatX = 160;
let waterOffset = 0;
let obstacles = [];
let particles = [];
let lastRowTime = 0;
let rhythmGood = true;
let animationId;
let timerInterval;

const boatY = 310;

function resetGame() {
    cancelAnimationFrame(animationId);
    clearInterval(timerInterval);

    gameRunning = false;
    level = 1;
    score = 0;
    timeLeft = 60;
    speed = 0;
    boatX = 160;
    waterOffset = 0;
    obstacles = [];
    particles = [];

    updateHUD();
    drawScene();

    overlay.style.display = "flex";
    message.textContent = "READY TO ROW?";
    description.textContent =
        "Press SPACE in rhythm to move your boat!";
    startBtn.textContent = "START GAME";
}

function startGame() {
    level = 1;
    score = 0;
    timeLeft = 60;
    speed = 0;
    boatX = 160;
    obstacles = [];
    particles = [];

    overlay.style.display = "none";
    gameRunning = true;

    updateHUD();

    lastRowTime = performance.now();

    timerInterval = setInterval(() => {
        if (!gameRunning) return;

        timeLeft--;
        updateHUD();

        if (timeLeft <= 0) {
            endGame(false);
        }
    }, 1000);

    gameLoop();
}

function updateHUD() {
    scoreDisplay.textContent = score;
    timerDisplay.textContent = timeLeft;
    levelDisplay.textContent = level;
    speedDisplay.textContent = Math.round(speed);
}

function drawWater() {
    ctx.fillStyle = "#1687b9";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;

    for (let i = 0; i < 10; i++) {
        let y = 50 + i * 40;

        ctx.beginPath();

        for (let x = 0; x <= canvas.width; x += 20) {
            let waveY = y + Math.sin(
                (x + waterOffset + i * 30) * 0.025
            ) * 5;

            if (x === 0) {
                ctx.moveTo(x, waveY);
            } else {
                ctx.lineTo(x, waveY);
            }
        }

        ctx.stroke();
    }
}

function drawBoat() {
    ctx.save();
    ctx.translate(boatX, boatY);

    // Boat body
    ctx.fillStyle = "#9b542c";
    ctx.beginPath();
    ctx.moveTo(-55, 0);
    ctx.lineTo(55, 0);
    ctx.lineTo(35, 20);
    ctx.lineTo(-35, 20);
    ctx.closePath();
    ctx.fill();

    // Boat top
    ctx.fillStyle = "#f6b34c";
    ctx.fillRect(-28, -8, 56, 10);

    // Rowing player
    ctx.fillStyle = "#ffe0ac";
    ctx.beginPath();
    ctx.arc(0, -23, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#172b48";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, 0);
    ctx.stroke();

    // Oars
    let swing = Math.sin(performance.now() / 120) * 15;

    ctx.strokeStyle = "#f4d28a";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-65, swing);
    ctx.moveTo(10, -8);
    ctx.lineTo(65, swing);
    ctx.stroke();

    ctx.restore();
}

function drawObstacles() {
    obstacles.forEach(obstacle => {
        ctx.fillStyle = obstacle.color;
        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.fillStyle = "rgba(255,255,255,0.4)";
        ctx.fillRect(
            obstacle.x + 5,
            obstacle.y + 5,
            obstacle.width - 10,
            5
        );
    });
}

function spawnObstacle() {
    let y = level === 1
        ? 290
        : 250 + Math.random() * 90;

    obstacles.push({
        x: canvas.width + 20,
        y: y,
        width: 35,
        height: 45,
        color: level === 1 ? "#ffcf48" : "#ff5252"
    });
}

function moveObstacles() {
    obstacles.forEach(obstacle => {
        obstacle.x -= 2 + speed * 0.12;
    });

    obstacles = obstacles.filter(
        obstacle => obstacle.x > -50
    );

    obstacles.forEach(obstacle => {
        if (
            boatX + 35 > obstacle.x &&
            boatX - 35 < obstacle.x + obstacle.width &&
            boatY + 15 > obstacle.y &&
            boatY - 20 < obstacle.y + obstacle.height
        ) {
            endGame(false);
        }
    });
}

function drawParticles() {
    particles.forEach(p => {
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        p.x -= 2;
        p.size -= 0.05;
    });

    particles = particles.filter(p => p.size > 0);
}

function createSplash() {
    for (let i = 0; i < 10; i++) {
        particles.push({
            x: boatX + Math.random() * 50 - 25,
            y: boatY + 15 + Math.random() * 15,
            size: 2 + Math.random() * 4
        });
    }
}

function drawRhythm() {
    const beat = performance.now() % 1000;
    const center = 450;

    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(center - 100, 25, 200, 38);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";
    ctx.fillText("ROW ON THE BEAT", center, 18);

    ctx.fillStyle = "#00e6a8";
    ctx.fillRect(center - 12, 30, 24, 28);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(
        center - 100 + beat / 1000 * 200,
        30,
        8,
        28
    );
}

function drawScene() {
    drawWater();
    drawRhythm();
    drawObstacles();
    drawBoat();
    drawParticles();
}

function gameLoop() {
    if (!gameRunning) return;

    waterOffset += 2 + speed * 0.1;

    if (Math.random() < 0.012) {
        spawnObstacle();
    }

    moveObstacles();
    drawScene();
    updateHUD();

    if (gameRunning) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

function row() {
    if (!gameRunning) return;

    const now = performance.now();
    const interval = now - lastRowTime;

    if (interval >= 650 && interval <= 1350) {
        score += 10;
        speed = Math.min(speed + 3, 35);
        boatX = Math.min(boatX + 12, 500);
        createSplash();

        rhythmGood = true;
    } else {
        score = Math.max(0, score - 2);
        speed = Math.max(0, speed - 2);
        rhythmGood = false;
    }

    lastRowTime = now;

    updateHUD();

    if (level === 1 && score >= 100) {
        nextLevel();
    }

    if (score >= 300) {
        endGame(true);
    }
}

function nextLevel() {
    level = 2;
    speed = 0;
    obstacles = [];

    levelDisplay.textContent = level;
    message.textContent = "LEVEL 2!";
    description.textContent =
        "Faster current! Avoid the moving obstacles!";

    overlay.style.display = "flex";

    gameRunning = false;
    cancelAnimationFrame(animationId);

    startBtn.textContent = "CONTINUE";

    startBtn.onclick = () => {
        overlay.style.display = "none";
        gameRunning = true;
        lastRowTime = performance.now();
        gameLoop();
    };
}

function endGame(won) {
    if (!gameRunning) return;

    gameRunning = false;
    clearInterval(timerInterval);
    cancelAnimationFrame(animationId);

    overlay.style.display = "flex";

    message.textContent = won
        ? "🏆 YOU WIN!"
        : "🌊 RACE OVER!";

    description.textContent = won
        ? "Excellent rowing! Final score: " + score
        : "Final score: " + score + ". Try again!";

    startBtn.textContent = "PLAY AGAIN";
    startBtn.onclick = resetAndStart;
}

function resetAndStart() {
    startBtn.onclick = startGame;
    startGame();
}

document.addEventListener("keydown", event => {
    if (event.code === "Space") {
        event.preventDefault();
        row();
    }
});

canvas.addEventListener("click", row);

startBtn.addEventListener("click", startGame);

document.getElementById("restartBtn").addEventListener(
    "click",
    () => {
        startBtn.onclick = startGame;
        resetGame();
    }
);

resetGame();