/**
 * 沉浸式太空漫游交互场景
 * 
 * 模块说明：
 * - Star 类: 单个星星的渲染和行为
 * - 速度管理: 处理加速/减速的平滑过渡
 * - 交互控制: 监听鼠标/触摸事件
 * - 星空渲染: 管理所有星星的更新和绘制
 */

// ==================== 配置参数 ====================
const CONFIG = {
    STAR_COUNT: 800,        // 星星数量（平衡视觉效果和性能）
    BASE_SPEED: 2,          // 基础移动速度
    MAX_SPEED: 25,          // 最大加速速度
    ACCELERATION: 0.15,     // 加速度（数值越小越平滑）
    DECELERATION: 0.08,     // 减速度
    STAR_SIZE_MIN: 0.5,     // 最小星星尺寸
    STAR_SIZE_MAX: 3,       // 最大星星尺寸
    TWINKLE_SPEED: 0.03     // 闪烁速度
};

// ==================== 全局变量 ====================
let stars = [];            // 星星数组
let currentSpeed = 0;      // 当前速度
let targetSpeed = 0;       // 目标速度
let isPressed = false;     // 是否正在按压
let centerX, centerY;      // 画布中心点

// ==================== Star 类 ====================
/**
 * 星星类 - 负责单个星星的状态更新和渲染
 * 每个星星从中心向四周放射状移动，产生透视穿梭效果
 */
class Star {
    constructor() {
        this.reset(true);
    }

    /**
     * 重置星星位置
     * @param {boolean} randomDistance - 是否使用随机初始距离（首次初始化用）
     */
    reset(randomDistance = false) {
        // 随机角度（0 到 2π）
        this.angle = random(TWO_PI);
        
        // 初始距离：randomDistance为true时随机分布，否则从中心附近开始
        if (randomDistance) {
            this.distance = random(0, max(width, height) * 0.8);
        } else {
            this.distance = random(0, 50);
        }
        
        // 星星属性
        this.size = random(CONFIG.STAR_SIZE_MIN, CONFIG.STAR_SIZE_MAX);
        this.baseBrightness = random(100, 255);
        this.brightness = this.baseBrightness;
        this.twinkleOffset = random(TWO_PI); // 闪烁相位偏移
        this.twinkleSpeed = random(0.5, 1.5) * CONFIG.TWINKLE_SPEED;
        
        // 设置星星颜色：白色或淡黄色（在初始化时固定，避免闪烁）
        // 80% 白色，20% 淡黄色
        let isWhite = random() < 0.8;
        this.colorR = 255;
        this.colorG = isWhite ? 255 : random(245, 255); // 淡黄色：G略低
        this.colorB = isWhite ? 255 : random(220, 240); // 淡黄色：B更低一些
        
        // 计算初始位置
        this.updatePosition();
    }

    /**
     * 根据距离和角度计算屏幕坐标
     */
    updatePosition() {
        this.x = centerX + cos(this.angle) * this.distance;
        this.y = centerY + sin(this.angle) * this.distance;
    }

    /**
     * 更新星星状态
     * @param {number} speed - 当前移动速度
     */
    update(speed) {
        // 距离增加（向外移动）
        this.distance += speed * (0.5 + this.size * 0.2);
        
        // 更新位置
        this.updatePosition();
        
        // 闪烁效果
        this.brightness = this.baseBrightness + 
            sin(frameCount * this.twinkleSpeed + this.twinkleOffset) * 50;
        this.brightness = constrain(this.brightness, 50, 255);
        
        // 检查是否超出屏幕，超出则重置
        if (this.isOutOfScreen()) {
            this.reset();
        }
    }

    /**
     * 检查星星是否完全超出屏幕
     */
    isOutOfScreen() {
        return this.x < -this.size || 
               this.x > width + this.size || 
               this.y < -this.size || 
               this.y > height + this.size;
    }

    /**
     * 绘制星星
     * 使用线条绘制拖尾效果，速度越快拖尾越长
     */
    draw(speed) {
        // 根据速度计算拖尾长度
        let trailLength = map(speed, CONFIG.BASE_SPEED, CONFIG.MAX_SPEED, 2, 30);
        trailLength = constrain(trailLength, 2, this.distance * 0.3);
        
        // 计算拖尾起点（向中心方向）
        let tailX = this.x - cos(this.angle) * trailLength;
        let tailY = this.y - sin(this.angle) * trailLength;
        
        // 根据距离计算透明度（越远越淡）
        let alpha = map(this.distance, 0, max(width, height), 255, 100);
        alpha = constrain(alpha, 50, 255);
        
        // 计算当前亮度比例
        let brightnessRatio = this.brightness / 255;
        
        // 绘制拖尾
        let c = color(
            this.colorR * brightnessRatio,
            this.colorG * brightnessRatio,
            this.colorB * brightnessRatio
        );
        c.setAlpha(alpha);
        stroke(c);
        strokeWeight(this.size);
        line(tailX, tailY, this.x, this.y);
        
        // 绘制星星头部（亮点）
        noStroke();
        fill(
            this.colorR * brightnessRatio,
            this.colorG * brightnessRatio,
            this.colorB * brightnessRatio,
            alpha
        );
        ellipse(this.x, this.y, this.size * 1.5);
    }
}

// ==================== p5.js 生命周期函数 ====================

function setup() {
    createCanvas(windowWidth, windowHeight);
    centerX = width / 2;
    centerY = height / 2;
    
    // 初始化星星数组
    for (let i = 0; i < CONFIG.STAR_COUNT; i++) {
        stars.push(new Star());
    }
    
    // 设置初始速度
    currentSpeed = CONFIG.BASE_SPEED;
    targetSpeed = CONFIG.BASE_SPEED;
}

function draw() {
    // 黑色背景（带轻微透明度可产生拖影效果，但这里用纯黑更清爽）
    background(0);
    
    // 更新中心点（窗口大小可能改变）
    centerX = width / 2;
    centerY = height / 2;
    
    // 平滑速度过渡（线性插值）
    updateSpeed();
    
    // 更新和绘制所有星星
    for (let star of stars) {
        star.update(currentSpeed);
        star.draw(currentSpeed);
    }
    
    // 绘制中心提示（可选，增加沉浸感）
    drawCenterEffect();
}

// ==================== 速度管理 ====================

/**
 * 使用线性插值实现平滑的速度变化
 * 加速和减速有不同的系数，产生不同的手感
 */
function updateSpeed() {
    let lerpAmount = isPressed ? CONFIG.ACCELERATION : CONFIG.DECELERATION;
    currentSpeed = lerp(currentSpeed, targetSpeed, lerpAmount);
}

// ==================== 交互控制 ====================

function mousePressed() {
    isPressed = true;
    targetSpeed = CONFIG.MAX_SPEED;
    return false;
}

function mouseReleased() {
    isPressed = false;
    targetSpeed = CONFIG.BASE_SPEED;
    return false;
}

function touchStarted() {
    isPressed = true;
    targetSpeed = CONFIG.MAX_SPEED;
    return false;
}

function touchEnded() {
    isPressed = false;
    targetSpeed = CONFIG.BASE_SPEED;
    return false;
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    centerX = width / 2;
    centerY = height / 2;
}

// ==================== 视觉效果 ====================

/**
 * 绘制中心效果（速度线或光晕）
 * 增强速度感
 */
function drawCenterEffect() {
    // 根据速度绘制中心光晕
    let glowSize = map(currentSpeed, CONFIG.BASE_SPEED, CONFIG.MAX_SPEED, 0, 100);
    if (glowSize > 5) {
        noFill();
        for (let i = 3; i > 0; i--) {
            let alpha = map(i, 3, 0, 0, 30);
            stroke(200, 220, 255, alpha);
            strokeWeight(i * 2);
            ellipse(centerX, centerY, glowSize * i * 0.5);
        }
    }
}
