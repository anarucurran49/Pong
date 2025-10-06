const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game constants
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 100;
const BALL_SIZE = 16;
const PLAYER_X = 30;
const AI_X = canvas.width - 30 - PADDLE_WIDTH;
const PADDLE_SPEED = 6;
const BALL_SPEED = 6;

// Game state
let playerY = canvas.height / 2 - PADDLE_HEIGHT / 2;
let aiY = canvas.height / 2 - PADDLE_HEIGHT / 2;
let ballX = canvas.width / 2 - BALL_SIZE / 2;
let ballY = canvas.height / 2 - BALL_SIZE / 2;
let ballDX = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1);
let ballDY = BALL_SPEED * (Math.random() * 2 - 1);

function drawRect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function drawBall(x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x + size/2, y + size/2, size/2, 0, Math.PI * 2);
  ctx.fill();
}

function draw() {
  // Clear
  drawRect(0, 0, canvas.width, canvas.height, '#333');
  // Middle line
  for (let i = 0; i < canvas.height; i += 30) {
    drawRect(canvas.width / 2 - 2, i, 4, 20, '#666');
  }
  // Paddles
  drawRect(PLAYER_X, playerY, PADDLE_WIDTH, PADDLE_HEIGHT, '#fff');
  drawRect(AI_X, aiY, PADDLE_WIDTH, PADDLE_HEIGHT, '#fff');
  // Ball
  drawBall(ballX, ballY, BALL_SIZE, '#ff4');
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// Mouse control for player's paddle
canvas.addEventListener('mousemove', (e) => {
  let rect = canvas.getBoundingClientRect();
  let mouseY = e.clientY - rect.top;
  playerY = clamp(mouseY - PADDLE_HEIGHT / 2, 0, canvas.height - PADDLE_HEIGHT);
});

function updateAI() {
  // Simple AI: Follows ball, but with max speed
  let aiCenter = aiY + PADDLE_HEIGHT / 2;
  let target = ballY + BALL_SIZE / 2;
  if (aiCenter < target - 8) {
    aiY += PADDLE_SPEED;
  } else if (aiCenter > target + 8) {
    aiY -= PADDLE_SPEED;
  }
  aiY = clamp(aiY, 0, canvas.height - PADDLE_HEIGHT);
}

function resetBall() {
  ballX = canvas.width / 2 - BALL_SIZE / 2;
  ballY = canvas.height / 2 - BALL_SIZE / 2;
  ballDX = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1);
  ballDY = BALL_SPEED * (Math.random() * 2 - 1);
}

function updateBall() {
  ballX += ballDX;
  ballY += ballDY;

  // Top/bottom wall collision
  if (ballY < 0) {
    ballY = 0;
    ballDY = -ballDY;
  }
  if (ballY + BALL_SIZE > canvas.height) {
    ballY = canvas.height - BALL_SIZE;
    ballDY = -ballDY;
  }

  // Player paddle collision
  if (
    ballX < PLAYER_X + PADDLE_WIDTH &&
    ballY + BALL_SIZE > playerY &&
    ballY < playerY + PADDLE_HEIGHT
  ) {
    ballX = PLAYER_X + PADDLE_WIDTH;
    ballDX = -ballDX;
    // Add some randomness
    ballDY += (Math.random() - 0.5) * 2;
  }

  // AI paddle collision
  if (
    ballX + BALL_SIZE > AI_X &&
    ballY + BALL_SIZE > aiY &&
    ballY < aiY + PADDLE_HEIGHT
  ) {
    ballX = AI_X - BALL_SIZE;
    ballDX = -ballDX;
    ballDY += (Math.random() - 0.5) * 2;
  }

  // Left/right wall: reset ball
  if (ballX < 0 || ballX + BALL_SIZE > canvas.width) {
    resetBall();
  }
}

function gameLoop() {
  updateAI();
  updateBall();
  draw();
  requestAnimationFrame(gameLoop);
}

resetBall();
gameLoop();