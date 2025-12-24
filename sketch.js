// ===================================================================
// P5.JS 互動遊戲 - 百題大挑戰 (含開場特效版)
// ===================================================================

let standSheet, walkSheet, jumpSheet;
let character2Sheet, character2TouchSheet;
let character3Sheet, character3TouchSheet;
let character4Sheet, character4TouchSheet;
let character5Sheet, character5TouchSheet;
let backgroundTexture;

let gameState = 'intro'; // 初始狀態改為 intro
let playerName = "";
let nameInput, startBtn;
let welcomeTimer = 0;

let currentQuiz, currentTKQuiz;
let quizState = 'awaiting_question'; 
let tkQuizState = 'awaiting_question'; 
let singerQuizState = 'awaiting_question'; // 角色5的歌手測驗狀態
let score = 0;

let dontKnowCount2 = 0, dontKnowCount4 = 0, dontKnowCount5 = 0; // 新增角色5的不知次數
let activeHint = "";
let hintingCharacter = 0; 
let hintTimer = 0; 
const HINT_LIMIT = 180; 

const STAND_FRAMES = 2, WALK_FRAMES = 6, JUMP_FRAMES = 3;
const CHARACTER2_FRAMES = 21, CHARACTER2_TOUCH_FRAMES = 10;
const CHARACTER3_FRAMES = 4, CHARACTER3_TOUCH_FRAMES = 7;
const CHARACTER4_FRAMES = 10, CHARACTER4_TOUCH_FRAMES = 2;
const CHARACTER5_FRAMES = 14, CHARACTER5_TOUCH_FRAMES = 14;

const SCALE_FACTOR = 3, SCALE_FACTOR_2 = 2, SCALE_FACTOR_3 = 2, SCALE_FACTOR_4 = 1.5;
const SCALE_FACTOR_5 = 2;

let posX, posY, groundY;
let character2PosX, character4PosX, character3PosX, character5PosX;
let speed = 5, direction = 1, state = 'stand'; 
let char2State = 'stand', char3State = 'stand', char4State = 'stand', char5State = 'stand'; 
let velocityY = 0, gravity = 0.5, onGround = false;

let btnA, btnB, btnHint;
let char2FeedbackTimer = 0, char4FeedbackTimer = 0, char5FeedbackTimer = 0; // 新增角色5的回饋計時器
const FEEDBACK_DURATION = 150; 

let fireworks = [];  
let explosions = []; 
let shakeAmount = 0; 

const QUIZ_BANK = [
  { q: '綠色加黃色是什麼顏色？', options: ['黃綠色', '橙色'], ansIndex: 0, h: '就是這兩種顏色的混合' },
  { q: '一天有幾個小時？', options: ['12小時', '24小時'], ansIndex: 1, h: '時針轉兩圈' },
  { q: '狗的英文是什麼？', options: ['Dog', 'Cat'], ansIndex: 0, h: 'd開頭' },
  { q: '一年有幾個月？', options: ['10個月', '12個月'], ansIndex: 1, h: '跟一打一樣' },
  { q: '台灣最高的山是什麼？', options: ['玉山', '阿里山'], ansIndex: 0, h: '石頭中的珍寶' },
  { q: '蜘蛛有幾隻腳？', options: ['6隻', '8隻'], ansIndex: 1, h: '比昆蟲多2隻' },
  { q: '地球上最大的動物？', options: ['大象', '藍鯨'], ansIndex: 1, h: '海中的哺乳類' },
  { q: '太陽從哪邊升起？', options: ['東方', '西方'], ansIndex: 0, h: '日落西山的相反' },
  { q: '三角形內角和是多少度？', options: ['180度', '360度'], ansIndex: 0, h: '直線的角度' },
  { q: '人體最大的器官？', options: ['肝臟', '皮膚'], ansIndex: 1, h: '包裹全身的東西' }
];

const TAMKANG_QUIZ_BANK = [
  { q: '淡江校訓是什麼？', options: ['樸實剛毅', '誠正勤樸'], ansIndex: 0, h: '四個字，強調剛強意志' },
  { q: '淡江最著名的階梯？', options: ['百階坡', '克難坡'], ansIndex: 1, h: '新生第一關' },
  { q: '淡江在哪個行政區？', options: ['淡水區', '北投區'], ansIndex: 0, h: '紅線捷運終點' },
  { q: '淡江吉祥物是？', options: ['海豚', '海龜'], ansIndex: 0, h: '噴水池的主角' },
  { q: '書卷廣場的別稱？', options: ['甜甜圈廣場', '蛋捲廣場'], ansIndex: 1, h: '跟一種零食同名' },
  { q: '克難坡共有幾階？', options: ['132階', '150階'], ansIndex: 0, h: '一百三十幾階' },
  { q: '淡江有多少個學院？', options: ['8個', '10個'], ansIndex: 0, h: '目前總共有八個' },
  { q: '淡江創立於哪一年？', options: ['1950年', '1960年'], ansIndex: 0, h: '民國39年' },
  { q: '校內最高樓是？', options: ['驚聲大樓', '圖書館'], ansIndex: 1, h: '藏書最豐富的地方' },
  { q: '蛋捲廣場上的雕塑是？', options: ['五虎碑', '竹卷'], ansIndex: 1, h: '看起來像捲起來的書' }
];

let quizPool = []; 
let tkQuizPool = []; 
let singerQuizPool = []; // 角色5的歌手題庫
let currentSingerQuiz;

// 角色5的歌手題庫 (BTS, SEVENTEEN, KATSEYE, keshi, Kiss of Life, TWICE) - 50題
const SINGER_QUIZ_BANK = [
  { q: 'BTS的粉絲名稱是？', options: ['ARMY', 'NAVY'], ansIndex: 0, h: '軍隊的意思', correctMsg: '紫愛你！', wrongMsg: '不是海軍喔' },
  { q: 'BTS的隊長是？', options: ['RM', 'Jin'], ansIndex: 0, h: 'Rap Monster', correctMsg: '答對！', wrongMsg: '那是大哥' },
  { q: 'BTS哪一年出道？', options: ['2013年', '2015年'], ansIndex: 0, h: '13年', correctMsg: '答對了！', wrongMsg: '太晚了' },
  { q: 'BTS的第一首英文單曲？', options: ['Dynamite', 'Butter'], ansIndex: 0, h: '炸藥', correctMsg: 'Light it up like dynamite!', wrongMsg: '那是第二首' },
  { q: 'BTS成員V的本名？', options: ['金泰亨', '朴智旻'], ansIndex: 0, h: 'Taehyung', correctMsg: '答對了！', wrongMsg: '那是Jimin' },
  { q: 'BTS的大哥是誰？', options: ['Jin', '房時赫'], ansIndex: 0, h: '碩珍', correctMsg: 'Worldwide Handsome!', wrongMsg: '那是老闆' },
  { q: 'BTS的忙內是誰？', options: ['Jungkook', 'V'], ansIndex: 0, h: '柾國', correctMsg: '黃金忙內！', wrongMsg: '那是哥哥' },
  { q: 'BTS的經紀公司？', options: ['Big Hit', 'SM'], ansIndex: 0, h: 'HYBE', correctMsg: '答對了！', wrongMsg: '不是SM' },
  { q: 'BTS的應援色？', options: ['紫色', '黃色'], ansIndex: 0, h: 'I Purple You', correctMsg: 'Borahae!', wrongMsg: '不是黃色' },
  { q: 'SEVENTEEN有幾位成員？', options: ['13位', '17位'], ansIndex: 0, h: '13個人+3個分隊+1個團體', correctMsg: 'Say the name!', wrongMsg: '被團名騙了' },
  { q: 'SEVENTEEN的粉絲名？', options: ['Carat', 'Diamond'], ansIndex: 0, h: '克拉', correctMsg: '答對了！', wrongMsg: '雖然是鑽石' },
  { q: 'SEVENTEEN的小分隊BSS是指？', options: ['夫碩順', '婆娑羅'], ansIndex: 0, h: '三個人的名字', correctMsg: 'Fighting!', wrongMsg: '不是喔' },
  { q: 'SEVENTEEN的隊長？', options: ['S.COUPS', 'Hoshi'], ansIndex: 0, h: '大哥', correctMsg: '答對了！', wrongMsg: 'Hoshi是表演隊長' },
  { q: 'SEVENTEEN的自製綜藝叫？', options: ['Going Seventeen', 'Run Seventeen'], ansIndex: 0, h: 'GoSe', correctMsg: '答對了！', wrongMsg: 'Run是BTS的' },
  { q: 'SEVENTEEN的出道曲？', options: ['Adore U', 'Pretty U'], ansIndex: 0, h: '珍惜', correctMsg: 'Akkinda!', wrongMsg: '那是後來的一位曲' },
  { q: 'SEVENTEEN的製作人成員？', options: ['WOOZI', 'Dino'], ansIndex: 0, h: '知勳', correctMsg: '答對了！', wrongMsg: 'Dino是忙內' },
  { q: 'SEVENTEEN的問候語？', options: ['Say the name', 'We are one'], ansIndex: 0, h: '說出名字', correctMsg: 'Seventeen!', wrongMsg: '那是EXO' },
  { q: 'KATSEYE是透過哪個節目出道的？', options: ['Dream Academy', 'R U Next?'], ansIndex: 0, h: '夢想學院', correctMsg: '答對了！', wrongMsg: '那是ILLIT的' },
  { q: 'KATSEYE有幾位成員？', options: ['6位', '7位'], ansIndex: 0, h: '六人組', correctMsg: '答對了！', wrongMsg: '多了一個' },
  { q: 'KATSEYE的出道單曲？', options: ['Debut', 'Touch'], ansIndex: 0, h: '出道', correctMsg: '答對了！', wrongMsg: 'Touch是後來的' },
  { q: 'KATSEYE的成員Manon來自？', options: ['瑞士', '法國'], ansIndex: 0, h: '蘇黎世', correctMsg: '答對了！', wrongMsg: '不是法國' },
  { q: 'KATSEYE的成員Sophia來自？', options: ['菲律賓', '泰國'], ansIndex: 0, h: '東南亞', correctMsg: '答對了！', wrongMsg: '不是泰國' },
  { q: 'KATSEYE的官方粉絲名？', options: ['EYEKONS', 'KATIES'], ansIndex: 0, h: '眼睛圖標', correctMsg: '答對了！', wrongMsg: '不是這個' },
  { q: 'KATSEYE的所屬廠牌？', options: ['HYBE x Geffen', 'JYP'], ansIndex: 0, h: '跨國合作', correctMsg: '答對了！', wrongMsg: '不是JYP' },
  { q: 'KATSEYE的第一張EP名稱？', options: ['SIS (Soft Is Strong)', 'BRO'], ansIndex: 0, h: '姊妹', correctMsg: '答對了！', wrongMsg: '兄弟？' },
  { q: 'keshi的本名？', options: ['Casey Luong', 'Kevin Lin'], ansIndex: 0, h: 'Casey', correctMsg: '答對了！', wrongMsg: '不是Kevin' },
  { q: 'keshi曾從事什麼職業？', options: ['護理師', '醫生'], ansIndex: 0, h: '照顧病人', correctMsg: '答對了！', wrongMsg: '是護理師喔' },
  { q: 'keshi的成名曲之一？', options: ['like i need u', 'love u'], ansIndex: 0, h: '像我需要你', correctMsg: '答對了！', wrongMsg: '歌名不對' },
  { q: 'keshi的父母來自哪裡？', options: ['越南', '泰國'], ansIndex: 0, h: 'Vietnam', correctMsg: '答對了！', wrongMsg: '不是泰國' },
  { q: 'keshi的音樂風格？', options: ['Lo-fi Hip Hop', 'Heavy Metal'], ansIndex: 0, h: '很放鬆', correctMsg: '答對了！', wrongMsg: '太吵了' },
  { q: 'keshi的專輯《GABRIEL》發行於？', options: ['2022年', '2020年'], ansIndex: 0, h: '22年', correctMsg: '答對了！', wrongMsg: '沒那麼早' },
  { q: 'keshi的歌曲《beside you》是關於？', options: ['陪伴', '分手'], ansIndex: 0, h: '在你身邊', correctMsg: '答對了！', wrongMsg: '不是分手' },
  { q: 'keshi在哪裡出生？', options: ['休士頓', '紐約'], ansIndex: 0, h: '德州', correctMsg: '答對了！', wrongMsg: '不是紐約' },
  { q: 'Kiss of Life的出道曲？', options: ['Shhh', 'Hush'], ansIndex: 0, h: '噓', correctMsg: '答對了！', wrongMsg: '那是Miss A' },
  { q: 'Kiss of Life的粉絲名？', options: ['KISSY', 'LIFEY'], ansIndex: 0, h: '親親', correctMsg: '答對了！', wrongMsg: '不是這個' },
  { q: 'Kiss of Life成員Natty來自？', options: ['泰國', '越南'], ansIndex: 0, h: '跟Lisa同鄉', correctMsg: '答對了！', wrongMsg: '不是越南' },
  { q: 'Kiss of Life成員Belle的父親是？', options: ['沈信', '朴軫永'], ansIndex: 0, h: '歌手', correctMsg: '答對了！', wrongMsg: 'JYP是別人的爸爸' },
  { q: 'Kiss of Life有幾位成員？', options: ['4位', '5位'], ansIndex: 0, h: '四人組', correctMsg: '答對了！', wrongMsg: '多了一位' },
  { q: 'Kiss of Life的熱門歌曲《Sticky》發行於？', options: ['2024年', '2022年'], ansIndex: 0, h: '今年', correctMsg: '答對了！', wrongMsg: '那時候還沒出道' },
  { q: 'Kiss of Life的隊長？', options: ['Julie', 'Natty'], ansIndex: 0, h: '茱莉', correctMsg: '答對了！', wrongMsg: 'Natty是主舞' },
  { q: 'Kiss of Life的忙內？', options: ['Haneul', 'Belle'], ansIndex: 0, h: '荷娜', correctMsg: '答對了！', wrongMsg: 'Belle是主唱' },
  { q: 'TWICE的出道曲？', options: ['Like OOH-AHH', 'Cheer Up'], ansIndex: 0, h: '優雅地', correctMsg: '答對了！', wrongMsg: '那是第二首' },
  { q: 'TWICE的粉絲名？', options: ['ONCE', 'TWICE'], ansIndex: 0, h: '一次', correctMsg: '答對了！', wrongMsg: '那是團名' },
  { q: 'TWICE有幾位成員？', options: ['9位', '8位'], ansIndex: 0, h: '九人九色', correctMsg: '答對了！', wrongMsg: '少了一位' },
  { q: 'TWICE的台灣成員？', options: ['子瑜', 'Sana'], ansIndex: 0, h: 'Tzuyu', correctMsg: '太美了！', wrongMsg: 'Sana是日本成員' },
  { q: 'TWICE的隊長？', options: ['志效', 'JYP'], ansIndex: 0, h: 'Jihyo', correctMsg: 'God Jihyo!', wrongMsg: '娜璉是大姊' },
  { q: 'TWICE的應援色？', options: ['杏桃黃與螢光洋紅', '粉黑'], ansIndex: 0, h: '雙色', correctMsg: '答對了！', wrongMsg: '那是BLACKPINK' },
  { q: '《Cheer Up》中的經典歌詞？', options: ['Shy Shy Shy', 'No No No'], ansIndex: 0, h: '害羞', correctMsg: 'Sana名場面！', wrongMsg: '那是Apink' },
  { q: 'TWICE是透過哪個節目出道的？', options: ['SIXTEEN', 'Produce 101'], ansIndex: 0, h: '16', correctMsg: '答對了！', wrongMsg: '不是那個' },
  { q: 'TWICE的日本成員有幾位？', options: ['3位', '4位'], ansIndex: 0, h: 'Misamo', correctMsg: '答對了！', wrongMsg: '只有三位' }
];

function preload() {
    standSheet = loadImage('stand/1all.png');
    walkSheet = loadImage('walk/2all.png');
    jumpSheet = loadImage('jump/3all.png');
    character2Sheet = loadImage('2/stop/all.png');
    character2TouchSheet = loadImage('2/touch/3all.png');
    character3Sheet = loadImage('3/stand/2all.png');
    character3TouchSheet = loadImage('3/touch/3all.png');
    character4Sheet = loadImage('4/stand/2all.png');
    character4TouchSheet = loadImage('4/touch/3all.png');
    character5Sheet = loadImage('5/stand/2all.png');
    character5TouchSheet = loadImage('5/touch/1all.png');
    backgroundTexture = loadImage('jump/Backgrounds.png');
}

function setup() {
    createCanvas(windowWidth, windowHeight);
    resetPositions();
    shufflePool(2); shufflePool(4);
    generateSingerQuestions(); // 產生角色5的歌手題目

    nameInput = createInput(''); nameInput.hide();

    btnA = createButton('A'); btnA.hide();
    btnB = createButton('B'); btnB.hide();
    btnHint = createButton('不知道 (求助)'); btnHint.hide();
    
    styleQuizButton(btnA); styleQuizButton(btnB); styleQuizButton(btnHint, true);
}

// 產生歌手測驗題目 (從題庫中隨機抽取)
function generateSingerQuestions() {
    singerQuizPool = JSON.parse(JSON.stringify(SINGER_QUIZ_BANK));
    for (let i = singerQuizPool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [singerQuizPool[i], singerQuizPool[j]] = [singerQuizPool[j], singerQuizPool[i]];
    }
}

function styleQuizButton(btn, isHint=false) {
    btn.size(160, 40);
    btn.style('background-color', isHint ? '#FFCC00' : 'rgba(255, 255, 255, 0.9)');
    btn.style('border', '2px solid #333');
    btn.style('border-radius', '8px');
    btn.style('font-weight', 'bold');
}

function draw() {
    if (shakeAmount > 0) {
        translate(random(-shakeAmount, shakeAmount), random(-shakeAmount, shakeAmount));
        shakeAmount *= 0.9;
    }
    backgroundTexture ? image(backgroundTexture, 0, 0, width, height) : background(220);
    
    if (gameState === 'intro') drawIntroOverlay();
    else if (gameState === 'naming') drawNamingOverlay();
    else if (gameState === 'welcome') {
        drawWelcomeOverlay();
        if (frameCount > welcomeTimer + 120) gameState = 'playing';
    }
    else if (gameState === 'playing') runGameLogic();
}

// 新增：開場動畫畫面
function drawIntroOverlay() {
    push();
    textAlign(CENTER, CENTER);
    
    // 飄浮文字效果
    let bounce = sin(frameCount * 0.05) * 15;
    
    // 繪製背景遮罩
    fill(0, 100);
    rect(0, 0, width, height);

    // 主標題
    fill(255);
    textSize(60);
    text("教科一B 洪千涵", width/2, height/2 + bounce - 40);
    
    // 副標題
    textSize(24);
    fill(255, 200);
    text("按下 Enter 後輸入名字進入遊戲", width/2, height/2 + 80);
    pop();
}

function keyPressed() {
    if (gameState === 'intro' && keyCode === ENTER) {
        gameState = 'naming';
        nameInput.show();
        updateUI_Position();
    } else if (gameState === 'naming' && keyCode === ENTER) {
        handleNaming();
    }
}

function handleNaming() {
    let val = nameInput.value().trim();
    if (val !== "") {
        playerName = val;
        gameState = 'welcome';
        nameInput.hide();
        welcomeTimer = frameCount;
    }
}

function runGameLogic() {
    handleMovement();
    checkCollision2(); checkCollision3(); checkCollision4(); checkCollision5();
    
    if ((quizState === 'seeking_hint' || tkQuizState === 'seeking_hint' || singerQuizState === 'seeking_hint') && frameCount > hintTimer + HINT_LIMIT) {
        if (quizState === 'seeking_hint') quizState = 'awaiting_answer';
        if (tkQuizState === 'seeking_hint') tkQuizState = 'awaiting_answer';
        if (singerQuizState === 'seeking_hint') singerQuizState = 'awaiting_answer';
    }
    if (quizState === 'feedback' && frameCount > char2FeedbackTimer + FEEDBACK_DURATION) resetQuiz(2);
    if (tkQuizState === 'feedback' && frameCount > char4FeedbackTimer + FEEDBACK_DURATION) resetQuiz(4);
    if (singerQuizState === 'feedback' && frameCount > char5FeedbackTimer + FEEDBACK_DURATION) resetQuiz(5); // 角色5回饋結束重置
    
    drawCharacter4(); drawCharacter3(); drawCharacter2(); drawCharacter5();
    drawCharacter(); 
    drawPlayerName(); 
    drawAllBubbles();
    drawScore();

    for (let i = fireworks.length - 1; i >= 0; i--) {
        fireworks[i].update(); fireworks[i].draw();
        if (fireworks[i].isDone()) fireworks.splice(i, 1);
    }
    for (let i = explosions.length - 1; i >= 0; i--) {
        explosions[i].update(); explosions[i].draw();
        if (explosions[i].isDone()) explosions.splice(i, 1);
    }
}

function drawPlayerName() {
    push();
    let nameY = posY + 15;
    fill(0, 120); noStroke(); rectMode(CENTER);
    let nameW = textWidth(playerName) + 12;
    rect(posX, nameY, nameW, 20, 5);
    fill(255); textSize(13); textAlign(CENTER, CENTER);
    text(playerName, posX, nameY);
    pop();
}

function drawAllBubbles() {
    let interacting = false;
    if (char2State === 'touch' && currentQuiz) {
        interacting = true;
        if (quizState === 'seeking_hint') {
            drawBubble(character2PosX, groundY - 260, "居然要提示... 看右邊！", color(255, 200, 200));
            hideQuizButtons();
        } else if (quizState === 'awaiting_answer') {
            drawBubble(character2PosX, groundY - 260, currentQuiz.q, color(255));
            showQuizButtons(currentQuiz, 2);
        } else {
            drawBubble(character2PosX, groundY - 260, currentQuiz.q, color(255, 255, 200));
            hideQuizButtons();
        }
    }

    if (char4State === 'touch' && currentTKQuiz) {
        interacting = true;
        if (tkQuizState === 'seeking_hint') {
            drawBubble(character4PosX, groundY - 260, "淡江人還要提示？去右邊看！", color(200, 220, 255));
            hideQuizButtons();
        } else if (tkQuizState === 'awaiting_answer') {
            drawBubble(character4PosX, groundY - 260, currentTKQuiz.q, color(255));
            showQuizButtons(currentTKQuiz, 4);
        } else {
            drawBubble(character4PosX, groundY - 260, currentTKQuiz.q, color(200, 255, 200));
            hideQuizButtons();
        }
    }

    // 角色5 (河馬) 的對話氣泡邏輯
    if (char5State === 'touch' && currentSingerQuiz) {
        interacting = true;
        let bubbleX = constrain(character5PosX, 140, width - 140); // 確保氣泡不超出螢幕邊界
        if (singerQuizState === 'seeking_hint') {
            drawBubble(bubbleX, groundY - 260, "看右邊的提示！", color(255, 200, 255));
            hideQuizButtons();
        } else if (singerQuizState === 'awaiting_answer') {
            drawBubble(bubbleX, groundY - 260, currentSingerQuiz.q, color(255));
            showQuizButtons(currentSingerQuiz, 5);
        } else {
            drawBubble(bubbleX, groundY - 260, currentSingerQuiz.q, color(255, 255, 200)); // 顯示回饋訊息
            hideQuizButtons();
        }
    }

    if (!interacting) hideQuizButtons();

    let isWithinTime = frameCount < hintTimer + HINT_LIMIT;
    let needToShowHint = (quizState === 'seeking_hint' && hintingCharacter === 2 && isWithinTime) || 
                         (tkQuizState === 'seeking_hint' && hintingCharacter === 4 && isWithinTime) ||
                         (singerQuizState === 'seeking_hint' && hintingCharacter === 5 && isWithinTime);
    
    if (needToShowHint) {
        drawBubble(character3PosX, groundY - 260, "提示在此：\n" + activeHint, color(255, 255, 150));
    } else if (char3State === 'touch') {
        drawBubble(character3PosX, groundY - 260, "我是救命稻草提示員！", color(255, 255, 200));
    }
}

function showQuizButtons(quizData, charNum) {
    btnA.html("A: " + quizData.options[0]);
    btnB.html("B: " + quizData.options[1]);
    let baseX, baseY = posY - 220; 
    if (charNum === 2) baseX = posX + 60;
    else if (charNum === 4) baseX = posX - 220;
    else if (charNum === 5) baseX = posX + 60; // 角色5按鈕位置
    btnA.position(baseX, baseY);
    btnB.position(baseX, baseY + 45);
    btnHint.position(baseX, baseY + 90);
    btnA.show(); btnB.show(); btnHint.show();
    btnA.mousePressed(() => handleChoice(0, charNum));
    btnB.mousePressed(() => handleChoice(1, charNum));
    btnHint.mousePressed(() => handleHintRequest(charNum));
}

function hideQuizButtons() { btnA.hide(); btnB.hide(); btnHint.hide(); }

function handleChoice(idx, charNum) {
    let quiz = (charNum === 2) ? currentQuiz : (charNum === 4) ? currentTKQuiz : currentSingerQuiz;
    let isCorrect = (idx === quiz.ansIndex);
    if (isCorrect) {
        score += 1; 
        // 根據角色設定回饋文字
        if (charNum === 5) quiz.q = quiz.correctMsg; 
        else quiz.q = "答對了！太厲害了！";
        fireworks.push(new Firework(posX, posY - 100));
    } else {
        score -= 1; 
        if (charNum === 5) quiz.q = quiz.wrongMsg;
        else quiz.q = "答錯了！正解是：" + quiz.options[quiz.ansIndex];
        triggerExplosion(posX, posY);
    }
    
    if (charNum === 2) { quizState = 'feedback'; char2FeedbackTimer = frameCount; }
    else if (charNum === 4) { tkQuizState = 'feedback'; char4FeedbackTimer = frameCount; }
    else if (charNum === 5) { singerQuizState = 'feedback'; char5FeedbackTimer = frameCount; }
    hideQuizButtons();
}

function handleHintRequest(charNum) {
    if (charNum === 2) {
        dontKnowCount2++;
        if (dontKnowCount2 >= 2) {
            currentQuiz.q = "機會用盡！正解是：" + currentQuiz.options[currentQuiz.ansIndex];
            score -= 1; triggerExplosion(posX, posY);
            quizState = 'feedback'; char2FeedbackTimer = frameCount;
        } else { quizState = 'seeking_hint'; activeHint = currentQuiz.h; hintingCharacter = 2; hintTimer = frameCount; }
    } else if (charNum === 4) {
        dontKnowCount4++;
        if (dontKnowCount4 >= 2) {
            currentTKQuiz.q = "別問了！正解是：" + currentTKQuiz.options[currentTKQuiz.ansIndex];
            score -= 1; triggerExplosion(posX, posY);
            tkQuizState = 'feedback'; char4FeedbackTimer = frameCount;
        } else { tkQuizState = 'seeking_hint'; activeHint = currentTKQuiz.h; hintingCharacter = 4; hintTimer = frameCount; }
    } else if (charNum === 5) {
        dontKnowCount5++;
        if (dontKnowCount5 >= 2) {
            currentSingerQuiz.q = currentSingerQuiz.wrongMsg + " (答案: " + currentSingerQuiz.options[currentSingerQuiz.ansIndex] + ")";
            score -= 1; triggerExplosion(posX, posY);
            singerQuizState = 'feedback'; char5FeedbackTimer = frameCount;
        } else { singerQuizState = 'seeking_hint'; activeHint = currentSingerQuiz.h; hintingCharacter = 5; hintTimer = frameCount; }
    }
    hideQuizButtons();
}

function drawBubble(x, y, txt, col) {
    push(); textSize(16); textAlign(LEFT, TOP);
    let maxW = 260; let padding = 20;
    let lines = splitText(txt, maxW - padding * 2);
    let bubbleH = lines.length * 22 + padding * 2;
    rectMode(CENTER); fill(col); stroke(50); strokeWeight(2);
    rect(x, y, maxW, bubbleH, 15);
    triangle(x - 10, y + bubbleH / 2, x + 10, y + bubbleH / 2, x, y + bubbleH / 2 + 15);
    fill(0); noStroke(); textAlign(CENTER, CENTER);
    for (let i = 0; i < lines.length; i++) { text(lines[i], x, y - (lines.length-1)*11 + i*22); }
    pop();
}

function splitText(txt, maxW) {
    let words = txt.split('');
    let currentLine = ''; let lines = [];
    for (let i = 0; i < words.length; i++) {
        let testLine = currentLine + words[i];
        if (textWidth(testLine) > maxW) { lines.push(currentLine); currentLine = words[i]; } 
        else { currentLine = testLine; }
    }
    lines.push(currentLine); return lines;
}

function drawScore() { push(); fill(255); textSize(24); textAlign(RIGHT, TOP); text("分數: " + score, width - 20, 20); pop(); }
function triggerExplosion(x, y) { explosions.push(new Explosion(x, y - 50)); shakeAmount = 15; }

function resetQuiz(num) {
    if (num === 2) {
        dontKnowCount2 = 0; if (quizPool.length === 0) shufflePool(2);
        currentQuiz = quizPool.pop(); quizState = 'awaiting_answer';
    } else if (num === 4) {
        dontKnowCount4 = 0; if (tkQuizPool.length === 0) shufflePool(4);
        currentTKQuiz = tkQuizPool.pop(); tkQuizState = 'awaiting_answer';
    } else if (num === 5) {
        dontKnowCount5 = 0; 
        if (singerQuizPool.length === 0) generateSingerQuestions(); // 重新產生題目
        currentSingerQuiz = singerQuizPool.pop(); singerQuizState = 'awaiting_answer';
    }
}

function shufflePool(num) {
    let rawData = (num === 2) ? QUIZ_BANK : TAMKANG_QUIZ_BANK;
    let newPool = JSON.parse(JSON.stringify(rawData));
    for (let i = newPool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1)); [newPool[i], newPool[j]] = [newPool[j], newPool[i]];
    }
    if (num === 2) quizPool = newPool; else tkQuizPool = newPool;
}

function resetPositions() { 
    groundY = height * 0.85; let spacing = width / 5; 
    posX = width / 2; character2PosX = posX - spacing - 50; 
    character5PosX = character2PosX - 250;
    character4PosX = posX + spacing; character3PosX = posX + spacing * 2; 
    posY = groundY; 
}

function handleMovement() { 
    velocityY += gravity; posY += velocityY; 
    if (posY >= groundY) { posY = groundY; velocityY = 0; onGround = true; } 
    if (keyIsDown(UP_ARROW) && onGround) { velocityY = -12; state = 'jump'; onGround = false; } 
    else if (keyIsDown(RIGHT_ARROW)) { posX += speed; direction = 1; state = 'walk'; } 
    else if (keyIsDown(LEFT_ARROW)) { posX -= speed; direction = -1; state = 'walk'; } 
    else if (onGround) state = 'stand'; 
    posX = constrain(posX, 50, width-50); 
}

function checkCollision2() { 
    if (abs(posX - character2PosX) < 100) { 
        if (char2State !== 'touch') { char2State = 'touch'; if (quizState === 'awaiting_question') resetQuiz(2); } 
    } else { char2State = 'stand'; } 
}
function checkCollision4() { 
    if (abs(posX - character4PosX) < 100) { 
        if (char4State !== 'touch') { char4State = 'touch'; if (tkQuizState === 'awaiting_question') resetQuiz(4); } 
    } else { char4State = 'stand'; } 
}
function checkCollision3() { char3State = (abs(posX - character3PosX) < 100) ? 'touch' : 'stand'; }
function checkCollision5() { 
    if (abs(posX - character5PosX) < 100) { 
        if (char5State !== 'touch') { char5State = 'touch'; if (singerQuizState === 'awaiting_question') resetQuiz(5); } 
    } else { 
        char5State = 'stand'; 
    } 
}

function drawCharacter() { 
    let sheet = (state==='walk')?walkSheet:(state==='jump')?jumpSheet:standSheet; 
    let fc = (state==='walk')?WALK_FRAMES:(state==='jump')?JUMP_FRAMES:STAND_FRAMES; 
    drawSprite(sheet, sheet.width/fc, floor(frameCount/8)%fc, posX, posY, SCALE_FACTOR, direction); 
}
function drawCharacter2() { 
    let fc = (char2State==='touch')?CHARACTER2_TOUCH_FRAMES:CHARACTER2_FRAMES; 
    let sheet = (char2State==='touch')?character2TouchSheet:character2Sheet; 
    drawSprite(sheet, sheet.width/fc, floor(frameCount/8)%fc, character2PosX, groundY, SCALE_FACTOR_2, (posX < character2PosX)?-1:1); 
}
function drawCharacter3() { 
    let fc = (char3State==='touch')?CHARACTER3_TOUCH_FRAMES:CHARACTER3_FRAMES; 
    let sheet = (char3State==='touch')?character3TouchSheet:character3Sheet; 
    drawSprite(sheet, sheet.width/fc, floor(frameCount/8)%fc, character3PosX, groundY, SCALE_FACTOR_3, (posX < character3PosX)?-1:1); 
}
function drawCharacter4() { 
    let fc = (char4State==='touch')?CHARACTER4_TOUCH_FRAMES:CHARACTER4_FRAMES; 
    let sheet = (char4State==='touch')?character4TouchSheet:character4Sheet; 
    drawSprite(sheet, sheet.width/fc, floor(frameCount/8)%fc, character4PosX, groundY, SCALE_FACTOR_4, (posX < character4PosX)?-1:1); 
}
function drawCharacter5() { 
    let fc = (char5State==='touch')?CHARACTER5_TOUCH_FRAMES:CHARACTER5_FRAMES; 
    let sheet = (char5State==='touch')?character5TouchSheet:character5Sheet; 
    drawSprite(sheet, sheet.width/fc, floor(frameCount/8)%fc, character5PosX, groundY, SCALE_FACTOR_5, (posX < character5PosX)?1:-1); 
}

function drawSprite(sheet, fw, idx, x, y, sc, dir) { 
    if (!sheet || sheet.width === 0) return; 
    push(); translate(x, y); scale(dir, 1); 
    image(sheet, -fw*sc/2, -sheet.height*sc, fw*sc, sheet.height*sc, idx*fw, 0, fw, sheet.height); pop(); 
}

function updateUI_Position() { nameInput.position(width/2-85, height/2); }
function drawNamingOverlay() { 
    push(); 
    fill(255, 230); rect(0,0,width,height); 
    textAlign(CENTER); fill(0); textSize(24); 
    text("請問您叫什麼名字？", width/2, height/2-40); 
    let bounce = sin(frameCount * 0.1) * 5;
    textSize(16); fill(100);
    text("輸入完畢後請按 Enter 進入遊戲", width/2, height/2 + 60 + bounce);
    pop(); 
}
function drawWelcomeOverlay() { 
    push(); 
    fill(255, 230); rect(0,0,width,height); 
    textAlign(CENTER, CENTER); fill(0); 
    let s = 1 + sin(frameCount * 0.1) * 0.2; // 計算縮放比例
    translate(width/2, height/2-20);
    scale(s); // 套用縮放
    textSize(28); 
    text(playerName + "，歡迎您！", 0, 0); 
    pop(); 
}
function windowResized() { resizeCanvas(windowWidth, windowHeight); resetPositions(); updateUI_Position(); }

// 特效類別
class Firework {
  constructor(x, y) { this.particles = []; for (let i = 0; i < 40; i++) this.particles.push(new Particle(x, y, 'firework')); }
  update() { for (let i = this.particles.length-1; i >= 0; i--) { this.particles[i].update(); if (this.particles[i].alpha <= 0) this.particles.splice(i,1); } }
  draw() { for (let p of this.particles) p.draw(); }
  isDone() { return this.particles.length === 0; }
}
class Explosion {
  constructor(x, y) { this.particles = []; for (let i = 0; i < 50; i++) this.particles.push(new Particle(x, y, 'explosion')); }
  update() { for (let i = this.particles.length-1; i >= 0; i--) { this.particles[i].update(); if (this.particles[i].alpha <= 0) this.particles.splice(i,1); } }
  draw() { for (let p of this.particles) p.draw(); }
  isDone() { return this.particles.length === 0; }
}
class Particle {
  constructor(x, y, type) {
    this.x = x; this.y = y; this.type = type;
    let angle = random(TWO_PI); let speed = (type === 'firework') ? random(2, 8) : random(4, 12);
    this.vx = cos(angle) * speed; this.vy = sin(angle) * speed;
    this.alpha = 255; this.size = random(4, 10);
    if (type === 'firework') this.col = color(random(100,255), random(100,255), random(100,255));
    else { let r = random(1); if (r < 0.4) this.col = color(50); else if (r < 0.7) this.col = color(255, random(50), 0); else this.col = color(255, 150, 0); }
  }
  update() { this.x += this.vx; this.y += this.vy; this.vy += 0.2; this.alpha -= (this.type === 'firework' ? 4 : 7); }
  draw() { push(); noStroke(); fill(red(this.col), green(this.col), blue(this.col), this.alpha); if (this.type === 'explosion') rect(this.x, this.y, this.size, this.size); else ellipse(this.x, this.y, this.size); pop(); }
}