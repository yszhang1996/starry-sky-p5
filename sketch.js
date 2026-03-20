// ==================== 全局配置 ====================
const CONFIG = {
  starCount: 600,      // 增加星星数量，增强视觉效果
  minSpeed: 3,         // 初始速度
  maxSpeed: 20,        // 最大速度
  acceleration: 0.4,   // 加速度（推背感）
  deceleration: 0.2,   // 减速度
  minStarSize: 2,      // 最小星星尺寸
  maxStarSize: 6,      // 最大星星尺寸
  twinkleIntensity: 0.4 // 闪烁强度
};

// ==================== 全局变量 ====================
let stars = [];        // 星星数组
let currentSpeed;      // 当前速度
let targetSpeed;       // 目标速度
let centerX, centerY;  // 画布中心点

// ==================== 星星类 ====================
class Star {
  constructor() {
    this.reset();
  }

  // 重置星星位置（从中心开始）
  reset() {
    // 极坐标随机角度
    const angle = random(TWO_PI);
    // 随机半径（从中心向外）
    const radius = random(10, 50);
    
    // 转换为笛卡尔坐标
    this.x = cos(angle) * radius;
    this.y = sin(angle) * radius;
    
    // 随机深度（影响大小和速度）
    this.z = random(0, 1);
    
    // 随机基础亮度
    this.baseBrightness = random(100, 255);
    // 闪烁相位
    this.twinklePhase = random(TWO_PI);
    // 闪烁速度
    this.twinkleSpeed = random(0.02, 0.05);
  }

  // 更新星星位置
  update(speed) {
    // 根据深度计算实际移动速度
    const actualSpeed = speed * (0.5 + this.z * 0.5);
    
    // 计算到中心的角度，沿径向向外移动
    const angle = atan2(this.y, this.x);
    this.x += cos(angle) * actualSpeed;
    this.y += sin(angle) * actualSpeed;
    
    // 更新闪烁相位
    this.twinklePhase += this.twinkleSpeed;
    
    // 超出边界则重置
    const dist = sqrt(this.x * this.x + this.y * this.y);
    if (dist > max(width, height) * 0.8) {
      this.reset();
    }
  }

  // 绘制星星
  draw() {
    // 根据深度计算星星大小
    const size = map(this.z, 0, 1, CONFIG.minStarSize, CONFIG.maxStarSize);
    
    // 计算闪烁效果
    const twinkle = sin(this.twinklePhase) * CONFIG.twinkleIntensity + 1;
    const brightness = this.baseBrightness * twinkle;
    
    // 绘制星星（根据距离中心远近调整透明度）
    const dist = sqrt(this.x * this.x + this.y * this.y);
    const maxDist = max(width, height) * 0.8;
    const alpha = map(dist, 0, maxDist, 255, 100);
    
    fill(255, 255, 255, alpha * (brightness / 255));
    noStroke();
    circle(centerX + this.x, centerY + this.y, size);
  }
}

// ==================== 速度管理模块 ====================
const SpeedManager = {
  // 初始化
  init() {
    currentSpeed = CONFIG.minSpeed;
    targetSpeed = CONFIG.minSpeed;
  },

  // 开始加速
  accelerate() {
    targetSpeed = CONFIG.maxSpeed;
  },

  // 开始减速
  decelerate() {
    targetSpeed = CONFIG.minSpeed;
  },

  // 更新速度（平滑过渡）
  update() {
    if (currentSpeed < targetSpeed) {
      // 加速过程
      currentSpeed = min(currentSpeed + CONFIG.acceleration, targetSpeed);
    } else if (currentSpeed > targetSpeed) {
      // 减速过程
      currentSpeed = max(currentSpeed - CONFIG.deceleration, targetSpeed);
    }
    return currentSpeed;
  }
};

// ==================== 星空渲染模块 ====================
const StarField = {
  // 初始化星星
  init() {
    stars = [];
    for (let i = 0; i < CONFIG.starCount; i++) {
      const star = new Star();
      // 初始分布在不同距离（避免一开始只有中心点）
      const angle = random(TWO_PI);
      const radius = random(10, max(width, height) * 0.7);
      star.x = cos(angle) * radius;
      star.y = sin(angle) * radius;
      stars.push(star);
    }
  },

  // 更新所有星星
  update(speed) {
    for (const star of stars) {
      star.update(speed);
    }
  },

  // 绘制所有星星
  draw() {
    for (const star of stars) {
      star.draw();
    }
  }
};

// ==================== 交互控制模块 ====================
const Interaction = {
  // 初始化交互事件
  init() {
    // 获取画布 DOM 元素
    const canvasElement = canvas.elt;
    
    // 鼠标事件
    canvasElement.addEventListener('mousedown', () => SpeedManager.accelerate());
    canvasElement.addEventListener('mouseup', () => SpeedManager.decelerate());
    canvasElement.addEventListener('mouseleave', () => SpeedManager.decelerate());

    // 触摸事件（移动端）
    canvasElement.addEventListener('touchstart', (e) => {
      e.preventDefault();
      SpeedManager.accelerate();
    });
    canvasElement.addEventListener('touchend', (e) => {
      e.preventDefault();
      SpeedManager.decelerate();
    });
  }
};

// ==================== p5.js 主函数 ====================
let canvas;

function setup() {
  // 创建全屏画布
  canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent('canvas-container');
  
  // 更新中心点
  centerX = width / 2;
  centerY = height / 2;
  
  // 初始化各模块
  SpeedManager.init();
  StarField.init();
  Interaction.init();
  
  // 不使用 ADD 混合模式，避免某些浏览器兼容性问题
  // blendMode(ADD);
}

function draw() {
  // 绘制黑色背景（带透明度，产生拖尾效果）
  background(0, 30);
  
  // 更新速度
  const speed = SpeedManager.update();
  
  // 更新和绘制星星
  StarField.update(speed);
  StarField.draw();
}

// 窗口大小变化时重新调整
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  centerX = width / 2;
  centerY = height / 2;
  StarField.init();
}