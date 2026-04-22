const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-button');
const restartBtn = document.getElementById('restart-button');
const currentScoreElement = document.getElementById('current-score');
const finalScoreElement = document.getElementById('final-score');

// 게임 상태
let isGameRunning = false;
let score = 0;
let animationId;
let mouseX = 0;
let mouseY = 0;

// 이미지 자산 로드
const planeImg = new Image();
planeImg.src = 'assets/plane.png';

const obstacleImg = new Image();
obstacleImg.src = 'assets/obstacle.png';

const bgImg = new Image();
bgImg.src = 'assets/background.png';

// 캔버스 크기 설정
function resizeCanvas() {
    const container = document.getElementById('game-container');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// 플레이어 비행기 객체
const player = {
    x: canvas.width / 2,
    y: canvas.height - 100,
    width: 60,
    height: 60,
    targetX: canvas.width / 2,
    speed: 0.15 // 반응 속도
};

// 장애물 관리
let obstacles = [];
let obstacleFrequency = 0.02; // 생성 확률
let obstacleSpeed = 3;

// 배경 스크롤 관리
let bgY1 = 0;
let bgY2 = -canvas.height;
const bgScrollSpeed = 1;

// 입력 이벤트
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    player.targetX = e.clientX - rect.left;
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    player.targetX = e.touches[0].clientX - rect.left;
}, { passive: false });

// 게임 시작/재시작
function startGame() {
    isGameRunning = true;
    score = 0;
    obstacles = [];
    obstacleSpeed = 3;
    obstacleFrequency = 0.02;
    player.x = canvas.width / 2;
    currentScoreElement.innerText = score;
    
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    
    gameLoop();
}

function gameOver() {
    isGameRunning = false;
    cancelAnimationFrame(animationId);
    finalScoreElement.innerText = Math.floor(score);
    gameOverScreen.classList.remove('hidden');
}

// 장애물 생성
function spawnObstacle() {
    if (Math.random() < obstacleFrequency) {
        const size = 40 + Math.random() * 40;
        obstacles.push({
            x: Math.random() * (canvas.width - size),
            y: -size,
            width: size,
            height: size,
            speed: obstacleSpeed + Math.random() * 2
        });
    }
}

// 충돌 감지
function checkCollision(rect1, rect2) {
    // 실제 비행기 모양에 맞게 히트박스를 살짝 줄여서 보정 (관대하게)
    const margin = 10;
    return rect1.x + margin < rect2.x + rect2.width - margin &&
           rect1.x + rect1.width - margin > rect2.x + margin &&
           rect1.y + margin < rect2.y + rect2.height - margin &&
           rect1.y + rect1.height - margin > rect2.y + margin;
}

// 게임 업데이트 및 그리기
function gameLoop() {
    if (!isGameRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. 배경 스크롤
    bgY1 += bgScrollSpeed;
    bgY2 += bgScrollSpeed;
    if (bgY1 >= canvas.height) bgY1 = -canvas.height;
    if (bgY2 >= canvas.height) bgY2 = -canvas.height;
    
    ctx.drawImage(bgImg, 0, bgY1, canvas.width, canvas.height);
    ctx.drawImage(bgImg, 0, bgY2, canvas.width, canvas.height);

    // 2. 플레이어 위치 업데이트 (부드럽게 따라가기)
    player.x += (player.targetX - (player.x + player.width/2)) * player.speed;
    
    // 화면 밖으로 나가지 않게 제한
    if (player.x < 0) player.x = 0;
    if (player.x > canvas.width - player.width) player.x = canvas.width - player.width;

    // 3. 플레이어 그리기
    ctx.drawImage(planeImg, player.x, player.y, player.width, player.height);

    // 4. 장애물 처리
    spawnObstacle();
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.y += o.speed;

        // 장애물 그리기
        ctx.drawImage(obstacleImg, o.x, o.y, o.width, o.height);

        // 충돌 체크
        if (checkCollision(player, o)) {
            gameOver();
        }

        // 화면 밖으로 나간 장애물 제거 및 점수 획득
        if (o.y > canvas.height) {
            obstacles.splice(i, 1);
            score += 1;
            currentScoreElement.innerText = Math.floor(score);
            
            // 난이도 상승
            obstacleSpeed += 0.01;
            if (obstacleFrequency < 0.08) obstacleFrequency += 0.0005;
        }
    }

    animationId = requestAnimationFrame(gameLoop);
}

// 버튼 리스너
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);
