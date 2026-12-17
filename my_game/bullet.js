// 弾：作る・入れる・動かす・描く（足すものの形）（１０-５）
// 持つもの：createBullet・bullets・shootTimer・resetBullets
// 毎回どう変えるか：shoot・updateBullets・collideBullets
// どう描くか：drawBullets

const BULLET_SPEED = 500;     // 弾の速さ（px/秒）
const BULLET_SIZE = 8;
const SHOOT_TIME = 0.25;      // 次に撃てるまでの時間（秒）

// ① 作る：中心の位置と、向き（角度）から弾を作る
function createBullet(cx, cy, angle) {
  return {
    x: cx - BULLET_SIZE / 2,
    y: cy - BULLET_SIZE / 2,
    w: BULLET_SIZE,
    h: BULLET_SIZE,
    vx: Math.cos(angle) * BULLET_SPEED,
    vy: Math.sin(angle) * BULLET_SPEED,
    alive: true,
    bounced: false   // ★ まだ跳ね返っていない
  };
}

// ② 入れる
let bullets = [];
let shootTimer = 0;

// 最初の値（★ main.js の resetGame から呼ばれる）
function resetBullets() {
  bullets = [];
  shootTimer = 0;
}

// 撃つ：砲身の先から、照準の向きに1発
function shoot() {
  if (shootTimer > 0) {
    return;
  }

  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;
  const tipX = pcx + Math.cos(player.aim) * 28;
  const tipY = pcy + Math.sin(player.aim) * 28;

  bullets.push(createBullet(tipX, tipY, player.aim));
  shootTimer = SHOOT_TIME;
}

// プレイ中にクリックしたら撃つ
canvas.addEventListener("pointerdown", () => {
  if (gameState === "play") {
    shoot();
  }
});

// ③ 動かす：全部の弾を進める
function updateBullets(dt) {
  if (shootTimer > 0) {
    shootTimer = shootTimer - dt;
  }

  for (const b of bullets) {
    b.x = b.x + b.vx * dt;
    b.y = b.y + b.vy * dt;

    // ★ 壁に当たったら1回だけ跳ね返る
    if (!b.bounced) {

      // 左右の壁
      if (b.x <= 0 || b.x + b.w >= canvas.width) {
        b.vx = -b.vx;
        b.bounced = true;

        // 画面内に戻す
        b.x = Math.max(0, Math.min(b.x, canvas.width - b.w));
      }

      // 上下の壁
      else if (b.y <= 0 || b.y + b.h >= canvas.height) {
        b.vy = -b.vy;
        b.bounced = true;

        // 画面内に戻す
        b.y = Math.max(0, Math.min(b.y, canvas.height - b.h));
      }
    }

    // ★ 2回目は跳ね返らず、画面外に出たら消える
    if (
      b.x < -20 ||
      b.x > canvas.width + 20 ||
      b.y < -20 ||
      b.y > canvas.height + 20
    ) {
      b.alive = false;
    }
  }

  bullets = bullets.filter((b) => b.alive);
}

// 弾が敵に当たったら、両方を消して点数
function collideBullets() {
  for (const b of bullets) {
    for (const enemy of enemies) {
      if (b.alive && enemy.alive && aabb(b, enemy)) {
        b.alive = false;
        enemy.alive = false;
        score = score + 1;
        shakeTimer = SHAKE_TIME; // [画面の揺れ]
      }
    }
  }

  enemies = enemies.filter((enemy) => enemy.alive);
}

// ④ 描く
function drawBullets() {
  ctx.fillStyle = "#ffd166";

  for (const b of bullets) {
    ctx.fillRect(b.x, b.y, b.w, b.h);
  }

  ctx.fillStyle = "#e8eeff";
  ctx.fillText("弾 = " + bullets.length, 10, 60);
}