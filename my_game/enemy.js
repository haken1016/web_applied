// 敵：作る・入れる・動かす・描く（足すものの形）

// ① 作る：敵を1体作って返す関数（呼ぶたびに、新しい敵が1体できる）
function createEnemy(x, vx) {
  return {
    x: x,
    y: floor.y - 32,
    w: 32,
    h: 32,
    vx: vx,
    alive: true
  };
}

// ② 入れる：敵をまとめて入れる配列（７-６で入れ直すので let）
let enemies = [];

// 最初の敵を入れ直す（★ main.js の resetGame から呼ばれる）
function resetEnemies() {
  enemies = [];
  enemies.push(createEnemy(200, 80));
  enemies.push(createEnemy(380, -120));
  enemies.push(createEnemy(540, 60));
  enemies.push(createEnemy(400, 80));
  // ↑ 授業でくじの敵を足した人は、その行（const special = … から enemies.push(special); まで）もここへ
}

enemies.push(createEnemy(200, 80));     // 普通の敵
enemies.push(createEnemy(380, -120));   // 普通の敵
enemies.push(createEnemy(540, 60));     // 普通の敵

// ★追加：見張り敵
const watcher = createEnemy(400, 80);
watcher.startX = 400;   // 生まれた場所を覚える
watcher.watch = true;   // 見張りモード
enemies.push(watcher);

// ③ 動かす：配列の敵を1体ずつ取り出して、同じ処理をする
function updateEnemies(dt) {
  for (const enemy of enemies) {

    enemy.x = enemy.x + enemy.vx * dt;

    // ★見張り敵だけの処理
    if (enemy.watch) {

      if (enemy.x < enemy.startX - 80) {
        enemy.x = enemy.startX - 80;
        enemy.vx = -enemy.vx;
      }

      if (enemy.x > enemy.startX + 80) {
        enemy.x = enemy.startX + 80;
        enemy.vx = -enemy.vx;
      }

    } else {

      // 元の敵の処理はそのまま
      if (enemy.x < 0) {
        enemy.x = 0;
        enemy.vx = -enemy.vx;
      }

      if (enemy.x + enemy.w > canvas.width) {
        enemy.x = canvas.width - enemy.w;
        enemy.vx = -enemy.vx;
      }

    }
  }
}

// プレイヤーとぶつかったとき：上から落ちてきたときだけ、敵を倒す
function collideWithEnemies(prevBottom) {
  for (const enemy of enemies) {
    if (aabb(player, enemy) && prevBottom <= enemy.y && player.vy > 0) {
      enemy.alive = false;            // 上から踏んだ：倒す
      player.vy = -JUMP_SPEED / 2;
      score = score + 1;              // 点数を足す（★ main.js の score を書き換える）      
    } else if (aabb(player, enemy) && player.hitTimer <= 0) {
      player.hp = player.hp - 1;      // 横から当たった：HP を減らす（★ player.js の値を書き換える）
      player.hitTimer = HIT_TIME;     // しばらく当たらない
    }
  }

  enemies = enemies.filter((enemy) => enemy.alive);
}

// ④ 描く：配列の敵を1体ずつ取り出して描く
function drawEnemies() {
  ctx.fillStyle = "#ff6b6b";

  for (const enemy of enemies) {
    ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
  }

  ctx.fillStyle = "#e8eeff";
  ctx.fillText("敵 = " + enemies.length, 10, 40);
}