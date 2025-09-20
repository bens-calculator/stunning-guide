const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const gameOverDiv = document.getElementById('gameOver');
const restartBtn = document.getElementById('restartBtn');

let width, height;
function resizeCanvas() {
  // Maintain aspect ratio
  width = Math.min(window.innerWidth * 0.9, 800);
  height = width * 0.4;  // e.g. 2.5× width : height ratio
  canvas.width = width;
  canvas.height = height;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Game constants
const GROUND_Y = height * 0.8;
const GRAVITY = 0.6;
const JUMP_STRENGTH = -12;
const OBSTACLE_SPEED_START = 6;
const OBSTACLE_FREQ = 1500; // milliseconds

// Dino
const dino = {
  x: width * 0.1,
  y: GROUND_Y,
  width: 50,
  height: 50,
  dy: 0,
  isJumping: false,
  // image: null,  // you can load a sprite here
  draw: function() {
    ctx.fillStyle = '#555';
    ctx.fillRect(this.x, this.y - this.height, this.width, this.height);
    // If you have sprite:
    // ctx.drawImage(this.image, this.x, this.y - this.height, this.width, this.height);
  },
  update: function() {
    this.dy += GRAVITY;
    this.y += this.dy;
    if (this.y > GROUND_Y) {
      this.y = GROUND_Y;
      this.dy = 0;
      this.isJumping = false;
    }
  },
  jump: function() {
    if (!this.isJumping) {
      this.dy = JUMP_STRENGTH;
      this.isJumping = true;
    }
  }
};

// Obstacles
class Obstacle {
  constructor() {
    this.width = 30 + Math.random()*20;
    this.height = 30 + Math.random()*20;
    this.x = width + this.width;
    this.y = GROUND_Y;
  }
  draw() {
    ctx.fillStyle = '#333';
    ctx.fillRect(this.x, this.y - this.height, this.width, this.height);
  }
  update(speed) {
    this.x -= speed;
  }
}

let obstacles = [];
let obstacleTimer = 0;

// Score & game status
let score = 0;
let lastTime = 0;
let gameSpeed = OBSTACLE_SPEED_START;
let isGameOver = false;

// Input
document.addEventListener('keydown', function(e) {
  if ((e.code === 'Space' || e.code === 'ArrowUp') && !isGameOver) {
    dino.jump();
  }
});
restartBtn.addEventListener('click', function() {
  resetGame();
});

function resetGame() {
  obstacles = [];
  score = 0;
  gameSpeed = OBSTACLE_SPEED_START;
  isGameOver = false;
  dino.y = GROUND_Y;
  dino.dy = 0;
  dino.isJumping = false;
  gameOverDiv.classList.add('hidden');
  scoreDisplay.textContent = 'Score: 0';
  lastTime = 0;
  requestAnimationFrame(gameLoop);
}

function checkCollision(obs) {
  // Simple AABB collision
  if (dino.x < obs.x + obs.width &&
      dino.x + dino.width > obs.x &&
      dino.y - dino.height < obs.y &&
      dino.y > obs.y - obs.height) {
    return true;
  }
  return false;
}

function gameLoop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const delta = timestamp - lastTime;
  lastTime = timestamp;

  ctx.clearRect(0, 0, width, height);

  // Ground line
  ctx.strokeStyle = '#777';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(width, GROUND_Y);
  ctx.stroke();

  // Dino
  dino.update();
  dino.draw();

  // Obstacles
  obstacleTimer += delta;
  if (obstacleTimer > OBSTACLE_FREQ) {
    obstacles.push(new Obstacle());
    obstacleTimer = 0;
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obs = obstacles[i];
    obs.update(gameSpeed);
    obs.draw();

    if (checkCollision(obs)) {
      isGameOver = true;
    }

    // Remove off-screen
    if (obs.x + obs.width < 0) {
      obstacles.splice(i,1);
      score += 1;
      scoreDisplay.textContent = `Score: ${score}`;
      // Increase speed gradually
      if (score % 5 === 0) {
        gameSpeed += 1;
      }
    }
  }

  if (!isGameOver) {
    requestAnimationFrame(gameLoop);
  } else {
    // Show game over
    gameOverDiv.classList.remove('hidden');
  }
}

// Start the loop
requestAnimationFrame(gameLoop);
