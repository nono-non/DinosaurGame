const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');//2Dオブジェクトを呼び出すために書くctxはcontextの略

const imageNames = ['bird', 'cactus', 'dino'];
const bgmNames = ['fieldSong', 'jump'];
//グローバルなゲームオブジェクト
const game = {
  counter : 0, 
  enemies : [],
  image: {},
  isGameOver: true,
  score: 0,
  timer: null,
  groundOne: [25, 225, 425, 625, 825],
  groundTwo: [50, 250, 450, 650, 850],
  bgm:{}
};

let imageLoadCounter = 0;
for (const imageName of imageNames) {//配列の要素分だけループを繰り返す。constになっているのはスコープの中がそれぞれ独立しているかららしい？？この場合imageNameに入っているのは数値ではなく'bird'など中身の文字列らしい
  const imagePath = `image/${imageName}.png`;
  game.image[imageName] = new Image();//[imageName]の中身は['bird']らしいここでオブジェクトのプロパティーと値を両方作成しているgame{ image: bird : image}//new imageは関数ではなくイメージをつくるためのものらしいこのコードがないとこの下のsrcで画像を取り込めないらしい
  game.image[imageName].src = imagePath;
  game.image[imageName].onload = ()=>{
    imageLoadCounter += 1;
    if(imageLoadCounter === imageNames.length){
      console.log('画像のロードが完了しました');
      
      
    }//ロードが完了したら右の作業に入るらしい
  }
}

let bgmLoadCounter = 0;
for (const bgmName of bgmNames){
  const bgmPath = `bgm/${bgmName}.mp3`;
  game.bgm[bgmName] = new Audio();
  game.bgm[bgmName].src = bgmPath;
  game.bgm[bgmName].onloadeddata = () =>{
    bgmLoadCounter += 1;
    if(bgmLoadCounter === bgmNames.length){
      console.log('BGMのロードが完了しました。')
     
    }
  }
}

function init(){
  game.counter = 0;
  game.enemies = [];
  game.isGameOver = false;
  game.score = 0;
  //ctx.drawImage(game.image.bird, 500, 320);
  //ctx.drawImage(game.image.cactus, 300, 320);
  //ctx.drawImage(game.image.dino, 100, 320);//もうロードはできてる、それを描写
  createDino();
  game.timer = setInterval(ticker, 30);
  playFieldBgm();
  console.log(game.timer);
}

document.onkeydown = function(e){
  if (e.key === ' ' && game.dino.moveY === 0){
    game.dino.moveY = -41;
    playJumpBgm();
  }
  if(e.key === 'Enter' && game.isGameOver === true){
    init();
  }
  if (e.key === 's'){
     init();//初期化関数、今から自分で作る
  }

}

function ticker(){
  //指定した視覚のところを画面クリア、0、0ということは左上からキャンバスのサイズ全部分全部消すということ
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  //敵キャラクターの生成
  if(Math.floor(Math.random() * (100 - game.score / 100)) === 0){
    createCactus();
  }//randomは0〜1の範囲つまり0〜1 ＊100ということは100の割合を表してる。そもそも0〜1は割り算のこと0.1は1・10だし100という数を10で割っている。つまり分子の数が以上になることはない。100が90.80と下がっていけば割り算破れていけば85.95になることは無くなっていくということつまり出現確率が上がる
  if(Math.floor(Math.random() * (200 - game.score / 100)) === 0){
    createBird();
  }
  //キャラクターの移動
  moveDino(); //恐竜の移動関数
  moveEnemies();//敵キャラクターの移動
  drawDino();//恐竜の描写
  drawEnemies();//敵キャラの描写
  drawScore();//スコアの描写
  //当たり判定
  hitCheck();
  //カウンターの更新
  game.score += 1;
  game.counter = (game.counter + 1) % 1000000;//この変数がなぜ必要なのかと思ったが、フレーム数をカウントすることで、主人公と敵など主要キャラは30フレームで動かすが、地面やその他あまり重要でないオブジェクトは10フレームにしたりするためにこうやっている

  //地面を作成
  drawGround();
}

function createDino() {
  game.dino = {
    x: game.image.dino.width / 2,
    y: canvas.height - game.image.dino.height / 2,
    moveY: 0,
    width: game.image.dino.width,
    height: game.image.dino.height,
    image: game.image.dino
  }//dinoがgameオブジェクトのプロパティで右が値
}



function moveDino(){
  game.dino.y += game.dino.moveY;//1秒間に30回座標が-41足される（つまり上に行く）のでパラパラ漫画でジャンプしているように映るgame.dino.y = game.dino.y + dino.dino.moveYの略
  if (game.dino.y >= canvas.height - game.dino.height / 2){
    game.dino.y = canvas.height - game.dino.height / 2;
    game.dino.moveY = 0;
  }//ｙ座標が初期値より大きくなるつまり地面を貫通する場合貫通しないようにｙ座標の値を初期値と同じにしている。そしてmoveYを0にして動かないようにする＝ジャンプの動きは停止したまま
  else{
    game.dino.moveY += 3;//数値が大きいほどジャンプが早く終わる、小さければ小さいほど重力が小さくゆっくり動くらしい
  }
}

function drawDino() {
  ctx.drawImage(game.image.dino, game.dino.x - game.dino.width / 2, game.dino.y - game.dino.height / 2);
}//drawImage(画像,ｘ座標,Y座標)で指定した座標を画像の左端として画像が展開されるが恐竜の画像の中身の座標をせっていしているのでその分ずらす必要がある。このままの変数だとずれて画像が表示されてしまうのでgame.dino.xとyから勝手に引いてくれる関数を作っている

function createCactus(){
  if(game.enemies.length === 0 || game.enemies.at(-1).x <= 773){
    game.enemies.push({
    x: canvas.width + game.image.cactus.width / 2,//画面からはみ出ているが画面外から敵が出てくるのでこれでOK
    y: canvas.height - game.image.cactus.height / 2,
    width: game.image.cactus.width,
    height: game.image.cactus.height,
    moveX: -10,
    image: game.image.cactus
    });
  }
}

function createBird(){
  const birdY = Math.random() * (300 - game.image.bird.height) + 150;
  if(game.enemies.length === 0 || game.enemies.at(-1).x <= 773){
    game.enemies.push({
    x: canvas.width + game.image.bird.width / 2,
    y: birdY,
    width: game.image.bird.width,
    height: game.image.bird.height,
    moveX: -15,
    image: game.image.bird
    });
  }
}

function moveEnemies(){
  for(const enemy of game.enemies){
    enemy.x += enemy.moveX;
  }
  game.enemies = game.enemies.filter(enemy => enemy.x > -enemy.width);//ｘ座標がマイナス1かけた敵の幅（つまり敵の半身座標がキャンバス範囲から全身が完全に出た状態）よりも小さい場合（もう写っていないのにさらにどんどん左に行こうとしている作り出された敵たち）は敵の配列から削除してくださいということ
}

function drawEnemies(){
  for(const enemy of game.enemies){
    ctx.drawImage(enemy.image, enemy.x - enemy.width / 2, enemy.y - enemy.height / 2);//中身座標になっているので左上に戻す。そのためにｘもｙも数を減らす
  }
}

function hitCheck(){
  for (const enemy of game.enemies){
    if(Math.abs(game.dino.x - enemy.x) < game.dino.width * 0.8/ 2 + enemy.width * 0.9 / 2 && Math.abs(game.dino.y - enemy.y) < game.dino.height * 0.5 / 2 + enemy.height * 0.9 / 2){
      game.isGameOver = true;
      ctx.font = 'bold 100px serif';
      ctx.fillStyle = 'black';
      ctx.fillText(`Game Over!!`, 150, 200);
      clearInterval(game.timer);
      PauseFieldBgm();
    }//値を小さくすると緩くなる、値が大きいと当たり判定が厳しくなる
  }
}

function drawScore(){
  ctx.fillStyle = 'black';
  ctx.font = '24px serif';
  ctx.fillText(`score:${game.score}`, 0, 30);
}

function drawGround(){
  ctx.fillStyle = 'brown';
  ctx.fillRect(0 ,445 ,800 ,5);
  for(let i = 0; i < game.groundOne.length; i++){
    ctx.fillRect(game.groundOne[i] ,440 ,150 ,5);
    game.groundOne[i] -= 5;
    if(game.groundOne[i] <= -150){
    game.groundOne[i] = Math.max(...game.groundOne) + 200;
    }
  }
    for(let i = 0; i < game.groundTwo.length; i++){
    ctx.fillRect(game.groundTwo[i] ,435 ,100 ,5);
    game.groundTwo[i] -= 5;
    if(game.groundTwo[i] <= -150){
    game.groundTwo[i] = Math.max(...game.groundTwo) + 200;
    }
  }
}   

function playFieldBgm(){
  game.bgm.fieldSong.loop = true;
  game.bgm.fieldSong.play();
}
function PauseFieldBgm(){
  game.bgm.fieldSong.pause();
  game.bgm.fieldSong.currentTime = 0;
}
function playJumpBgm(){
  game.bgm.jump.play();
}
