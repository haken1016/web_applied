// 全体の流れ：毎回「動かす → 描く」をくり返す

let gameState = "title";   // ゲーム全体の状態："title"・"play"・"pause"（このあと "gameover" も足す）
 
let score = 0;             // 点数

// [画面の揺れ]
const SHAKE_TIME = 0.2;   // 揺れる時間（秒）
const SHAKE_POWER = 8;    // 揺れる強さ

let shakeTimer = 0;       // 揺れの残り時間

// ゲームを最初の値に戻す（後から足す値も、ここに足す）
function resetGame() {
  resetPlayer();
  resetEnemies();
  resetBars();               // ９-５
  resetBullets();            // １０-５
  resetChasers();            // １０-６
  score = 0;                 //８－４
  shakeTimer = 0;   // [画面の揺れ]
}
 
// 始める：最初の値に戻してから、プレイ中にする
function startGame() {
  resetGame();
  gameState = "play";
}

// ゲーム全体のキーボードイベント処理
document.addEventListener("keydown", (e) => {
  if (e.code === "Enter" && (gameState === "title" || gameState === "gameover")) {
     startGame();
  }
  if (e.code === "KeyP") {
    if (gameState === "play") {
      gameState = "pause";
    } else if (gameState === "pause") {
      gameState = "play";
    }
  }
});

// タイトルとゲームオーバーでは、クリックでも始められる
canvas.addEventListener("pointerdown", () => {
  if (gameState === "title" || gameState === "gameover") {
    startGame();
  }
});

// 役割ごとの「動かす」関数を呼ぶ
function update(dt) {
  if (gameState !== "play") {
    return;                 // プレイ中でなければ、動かさない
  }

    // [画面の揺れ]
  if (shakeTimer > 0) {
    shakeTimer = shakeTimer - dt;
  }

  const prevBottom = player.y + player.h;   // 動かす前（前の回）の、プレイヤーの下の辺
  updatePlayer(dt);
  spawnEnemies(dt);
  updateEnemies(dt);
  collideWithEnemies(prevBottom);
  updateBars(dt);           // ９-５
  collideWithBars();        // ９-５
  updateBullets(dt);        // １０-５
  collideBullets();         // １０-５
  updateChasers(dt);        // １０-６
  collideWithChasers();     // １０-６
    if (player.hp <= 0) {
    gameState = "gameover";
  }
}

// 画面のまん中に文字を書く
function drawMessage(text, sub) {
  ctx.fillStyle = "#e8eeff";
  ctx.textAlign = "center";
  ctx.font = "32px sans-serif";
  ctx.fillText(text, canvas.width / 2, 150);
  ctx.font = "16px sans-serif";
  ctx.fillText(sub, canvas.width / 2, 190);
  ctx.textAlign = "left";   // ほかの文字のために戻す
  ctx.font = "14px monospace";
}

// 点数と HP（HUD）
function drawHud() {
  ctx.fillStyle = "#e8eeff";
  ctx.fillText("SCORE " + score, 500, 20);
  ctx.strokeStyle = "#e8eeff";
  ctx.strokeRect(500, 30, 120, 12);                       // HP バーの枠
  ctx.fillStyle = "#7ef5e1";
  ctx.fillRect(500, 30, 120 * player.hp / MAX_HP, 12);   // HP の分だけ塗る
}

// 役割ごとの「描く」関数を呼ぶ
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameState === "title") {
    drawStage();
    drawMessage("jump bird", "Enter で始める");
    drawAim();
    return;
  }

  // [画面の揺れ]
  ctx.save();

  if (shakeTimer > 0) {
    const power = SHAKE_POWER * shakeTimer / SHAKE_TIME;

    ctx.translate(
      (Math.random() * 2 - 1) * power,
      (Math.random() * 2 - 1) * power
    );
  }

  // ここからゲーム画面を描く
  drawStage();
  drawEnemies();
  drawBars();
  drawChasers();
  drawPlayer();

  drawCannon();
  drawBullets();
  drawAim();

  // [画面の揺れ]
  ctx.restore();

  // ここからは揺らさない表示
  if (gameState === "pause") {
    drawMessage("PAUSE", "P でつづける");
  }

  if (gameState === "gameover") {
    drawMessage("GAME OVER", "Enter でもう一度");
  }

  drawHud();
}

let last = performance.now();

function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.033);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);