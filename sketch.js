/**
 * ============================================
 * 太空漫游 - 沉浸式星空穿梭交互场景
 * ============================================
 */

// ============================================
// 配置参数
// ============================================
const CONFIG = {
    STAR_COUNT: 400,
    BASE_SPEED: 2,
    MAX_SPEED: 25,
    ACCELERATION: 0.3,
    DECELERATION: 0.15,
    MIN_SIZE: 0.5,
    MAX_SIZE: 3,
    TWINKLE_SPEED: 0.05
};

// ============================================
// 全局变量
// ============================================
let stars = [];
let currentSpeed = CONFIG.BASE_SPEED;
let targetSpeed = CONFIG.BASE_SPEED;
let isAccelerating = false;

// ============================================
// 星星类
// ============================================
class Star {
    constructor() {
        this.reset();
    }

    reset() {
        let angle = random(TWO_PI);
        let distance = random(1, 50);
        this.x = cos(angle) * distance;
        this.y = sin(angle) * distance;
        this.z = random(width, height);
        this.baseSize = random(CONFIG.MIN_SIZE, CONFIG.MAX_SIZE);
        this.brightness = random(150, 255);
        this.twinkleOffset = random(TWO_PI);
        this.twinkleSpeed = random(0.02, 0.08);
    }

    update() {
        this.z -= currentSpeed;
        if (this.z < 1) {
            this.reset();
        }
    }

    show() {
        let sx = map(this.x / this.z, 0, 1, 0, width);
        let sy = map(this.y / this.z, 0, 1, 0, height);
        let size = map(this.z, 0, width, this.baseSize * 3, 0.5);
        size = constrain(size, 0.5, 8);

        let twinkle = sin(frameCount * this.twinkleSpeed + this.twinkleOffset);
        let alpha = map(this.z, 0, width, this.brightness, this.brightness * 0.3);
        alpha += twinkle * 30;
        alpha = constrain(alpha, 50, 255);

        let trailLength = map(currentSpeed, CONFIG.BASE_SPEED, CONFIG.MAX_SPEED, 0, 15);
        let prevZ = this.z + currentSpeed * trailLength;
        let prevSx = map(this.x / prevZ, 0, 1, 0, width);
        let prevSy = map(this.y / prevZ, 0, 1, 0, height);

        if (currentSpeed > CONFIG.BASE_SPEED + 2 && trailLength > 1) {
            stroke(255, alpha * 0.5);
            strokeWeight(size * 0.5);
            line(prevSx, prevSy, sx, sy);
        }

        noStroke();
        fill(255, alpha);
        ellipse(sx, sy, size, size);
    }
}

// ============================================
// p5.js 核心函数
// ============================================
function setup() {
    createCanvas(windowWidth, windowHeight);
    for (let i = 0; i < CONFIG.STAR_COUNT; i++) {
        stars.push(new Star());
    }
}

function draw() {
    background(0, 0, 0, 40);

    updateSpeed();

    translate(width / 2, height / 2);

    for (let star of stars) {
        star.update();
        star.show();
    }

    drawCenterGlow();
}

// ============================================
// 速度管理模块
// ============================================
function updateSpeed() {
    if (isAccelerating) {
        targetSpeed = CONFIG.MAX_SPEED;
    } else {
        targetSpeed = CONFIG.BASE_SPEED;
    }

    if (currentSpeed < targetSpeed) {
        currentSpeed += CONFIG.ACCELERATION;
        currentSpeed = min(currentSpeed, targetSpeed);
    } else if (currentSpeed > targetSpeed) {
        currentSpeed -= CONFIG.DECELERATION;
        currentSpeed = max(currentSpeed, targetSpeed);
    }
}

// ============================================
// 视觉效果模块
// ============================================
function drawCenterGlow() {
    let glowIntensity = map(currentSpeed, CONFIG.BASE_SPEED, CONFIG.MAX_SPEED, 0, 100);
    if (glowIntensity > 10) {
        noStroke();
        for (let r = 50; r > 0; r -= 5) {
            let alpha = map(r, 0, 50, glowIntensity, 0);
            fill(100, 150, 255, alpha);
            ellipse(0, 0, r * 2, r * 2);
        }
    }
}

// ============================================
// 交互控制模块
// ============================================
function mousePressed() {
    isAccelerating = true;
    hideHint();
}

function mouseReleased() {
    isAccelerating = false;
}

function touchStarted() {
    isAccelerating = true;
    hideHint();
    return false;
}

function touchEnded() {
    isAccelerating = false;
    return false;
}

function hideHint() {
    let hint = document.getElementById('hint');
    if (hint) {
        hint.style.opacity = '0';
    }
}

// ============================================
// 窗口适配
// ============================================
function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}
