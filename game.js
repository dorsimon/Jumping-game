// משתנים גלובליים
let scene, camera, renderer;
let player;
let obstacles = [];
let gameState = 'start'; // 'start', 'playing', 'gameover'
let score = 0;
let isJumping = false;
let playerVelocity = 0;
let gameSpeed = 0.15;
let obstacleSpawnTimer = 0;
let lastObstacleZ = -10;
let groundLines = [];
let playerLane = 1; // 0 = שמאל, 1 = מרכז, 2 = ימין
let targetLaneX = 0;
let laneChangeSpeed = 0.1;
let touchStartX = 0;
let touchStartY = 0;

// קבועים
const GRAVITY = -0.02;
// כוח הקפיצה מחושב כך שהגובה המקסימלי יהיה פי 2 מהמכשול הגבוה ביותר
// המכשול הגבוה ביותר: 0.7 גובה, ממוקם ב-0.35, אז החלק העליון ב-0.7 מהקרקע
// השחקן מתחיל ב--1, צריך לקפוץ ל-0.9 מהקרקע (1.9 מהמיקום ההתחלתי)
// h = v^2 / (2*|g|) => v = sqrt(2*g*h) = sqrt(2*0.02*1.9) ≈ 0.28
const JUMP_STRENGTH = 0.28;
const GROUND_Y = -1;
const PLAYER_START_Y = GROUND_Y;
const OBSTACLE_SPAWN_DISTANCE = 15;
const OBSTACLE_MIN_DISTANCE = 5;
const MAX_OBSTACLE_HEIGHT = 0.7; // המכשול הגבוה ביותר
const LANE_WIDTH = 1.5; // רוחב כל מסלול
const LANE_POSITIONS = [-LANE_WIDTH, 0, LANE_WIDTH]; // מיקומי המסלולים

// אתחול המשחק
function init() {
    // יצירת סצנה
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    scene.fog = new THREE.Fog(0x87CEEB, 10, 50);

    // יצירת מצלמה
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2, 5);
    camera.lookAt(0, 0, 0);

    // יצירת רנדרר
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.getElementById('gameContainer').appendChild(renderer.domElement);

    // תאורה
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // יצירת קרקע
    createGround();

    // יצירת שחקן
    createPlayer();

    // טעינת לוח תוצאות
    loadLeaderboard();

    // אירועי מקלדת
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onWindowResize);
    
    // אירועי מגע
    setupTouchControls();

    // כפתורים
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('restartBtn').addEventListener('click', restartGame);
    document.getElementById('saveScore').addEventListener('click', saveScore);
    
    // הגדרת שדה שם שחקן - מאפשר רווחים
    const playerNameInput = document.getElementById('playerName');
    playerNameInput.addEventListener('keydown', (e) => {
        // מאפשר רווחים - לא מונע אותם
        if (e.key === ' ') {
            e.stopPropagation();
        }
    });
    
    // כפתורי מגע למובייל
    setupMobileControls();

    // בדיקת כיוון מסך
    checkOrientation();
    window.addEventListener('orientationchange', checkOrientation);
    window.addEventListener('resize', checkOrientation);

    // אנימציה
    animate();
}

// בדיקת כיוון מסך
function checkOrientation() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
                     (window.innerWidth <= 768);
    const isPortrait = window.innerHeight > window.innerWidth;
    const orientationWarning = document.getElementById('orientationWarning');
    
    if (isMobile && isPortrait && gameState === 'playing') {
        orientationWarning.classList.remove('hidden');
    } else {
        orientationWarning.classList.add('hidden');
    }
}

// הגדרת כפתורי מגע
function setupMobileControls() {
    const leftBtn = document.getElementById('leftBtn');
    const rightBtn = document.getElementById('rightBtn');
    const jumpBtn = document.getElementById('jumpBtn');
    const mobileControls = document.getElementById('mobileControls');
    
    // זיהוי אם זה מכשיר מובייל
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
                     (window.innerWidth <= 768);
    
    if (isMobile) {
        mobileControls.classList.remove('hidden');
    }
    
    // אירועי כפתורים
    leftBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (gameState === 'playing' && playerLane > 0) {
            playerLane--;
        }
    });
    
    leftBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (gameState === 'playing' && playerLane > 0) {
            playerLane--;
        }
    });
    
    rightBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (gameState === 'playing' && playerLane < 2) {
            playerLane++;
        }
    });
    
    rightBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (gameState === 'playing' && playerLane < 2) {
            playerLane++;
        }
    });
    
    jumpBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (gameState === 'start') {
            startGame();
        } else if (gameState === 'playing') {
            jump();
        }
    });
    
    jumpBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (gameState === 'start') {
            startGame();
        } else if (gameState === 'playing') {
            jump();
        }
    });
    
    // מניעת התנהגות ברירת מחדל של מגע
    [leftBtn, rightBtn, jumpBtn].forEach(btn => {
        btn.addEventListener('touchend', (e) => e.preventDefault());
        btn.addEventListener('touchcancel', (e) => e.preventDefault());
    });
}

// יצירת קרקע
function createGround() {
    const groundGeometry = new THREE.PlaneGeometry(100, 1000);
    const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x90EE90 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = GROUND_Y - 0.1;
    ground.receiveShadow = true;
    scene.add(ground);

    // קווי רחוב
    for (let i = 0; i < 200; i++) {
        const lineGeometry = new THREE.BoxGeometry(0.1, 0.01, 2);
        const lineMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
        const line = new THREE.Mesh(lineGeometry, lineMaterial);
        line.position.set(0, GROUND_Y, -i * 5);
        scene.add(line);
        groundLines.push(line);
    }
    
    // קווי הפרדה בין מסלולים
    for (let i = 0; i < 200; i++) {
        // קו שמאלי (בין מסלול שמאל למרכז)
        const leftLineGeometry = new THREE.BoxGeometry(0.05, 0.01, 2);
        const leftLineMaterial = new THREE.MeshStandardMaterial({ color: 0xFFFF00 });
        const leftLine = new THREE.Mesh(leftLineGeometry, leftLineMaterial);
        leftLine.position.set(-LANE_WIDTH / 2, GROUND_Y + 0.01, -i * 5);
        scene.add(leftLine);
        
        // קו ימני (בין מסלול מרכז לימין)
        const rightLineGeometry = new THREE.BoxGeometry(0.05, 0.01, 2);
        const rightLineMaterial = new THREE.MeshStandardMaterial({ color: 0xFFFF00 });
        const rightLine = new THREE.Mesh(rightLineGeometry, rightLineMaterial);
        rightLine.position.set(LANE_WIDTH / 2, GROUND_Y + 0.01, -i * 5);
        scene.add(rightLine);
    }
}

// יצירת שחקן
function createPlayer() {
    const playerGroup = new THREE.Group();

    // גוף
    const bodyGeometry = new THREE.BoxGeometry(0.4, 0.6, 0.3);
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x4169E1 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.3;
    body.castShadow = true;
    playerGroup.add(body);

    // ראש
    const headGeometry = new THREE.SphereGeometry(0.2, 16, 16);
    const headMaterial = new THREE.MeshStandardMaterial({ color: 0xFFDBB3 });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 0.8;
    head.castShadow = true;
    playerGroup.add(head);

    // רגליים
    const legGeometry = new THREE.BoxGeometry(0.15, 0.4, 0.15);
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x000080 });
    
    const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
    leftLeg.position.set(-0.1, -0.1, 0);
    leftLeg.castShadow = true;
    playerGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
    rightLeg.position.set(0.1, -0.1, 0);
    rightLeg.castShadow = true;
    playerGroup.add(rightLeg);

    playerGroup.position.set(0, PLAYER_START_Y, 0);
    scene.add(playerGroup);
    player = playerGroup;
    targetLaneX = LANE_POSITIONS[playerLane];
}

// יצירת מכשול - מגוון סוגי מכשולים במסלולים שונים
function createObstacle(z) {
    // בחירת מספר מכשולים ליצירה (1-3)
    const numObstacles = Math.random() < 0.3 ? 2 : (Math.random() < 0.1 ? 3 : 1);
    const usedLanes = [];
    
    for (let i = 0; i < numObstacles; i++) {
        const obstacleGroup = new THREE.Group();
        
        // בחירת מסלול שלא בשימוש
        let lane;
        do {
            lane = Math.floor(Math.random() * 3);
        } while (usedLanes.includes(lane) && numObstacles < 3);
        usedLanes.push(lane);
        
        // בחירת סוג מכשול אקראי
        const obstacleType = Math.floor(Math.random() * 6);
        let width, height, depth, yPos, color;
        
        switch(obstacleType) {
            case 0: // מכשול נמוך
                width = 0.6;
                height = 0.3;
                depth = 0.6;
                yPos = 0.15;
                color = 0xFF4500; // כתום
                break;
            case 1: // מכשול בינוני
                width = 0.7;
                height = 0.5;
                depth = 0.7;
                yPos = 0.25;
                color = 0xFF6347; // אדום-כתום
                break;
            case 2: // מכשול גבוה (הגבוה ביותר)
                width = 0.8;
                height = 0.7;
                depth = 0.8;
                yPos = 0.35;
                color = 0xDC143C; // אדום כהה
                break;
            case 3: // מכשול רחב ונמוך
                width = 1.2;
                height = 0.4;
                depth = 0.8;
                yPos = 0.2;
                color = 0xFF8C00; // כתום כהה
                break;
            case 4: // מכשול צר וגבוה
                width = 0.4;
                height = 0.6;
                depth = 0.4;
                yPos = 0.3;
                color = 0xFF1493; // ורוד
                break;
            case 5: // מכשול קטן מאוד
                width = 0.5;
                height = 0.25;
                depth = 0.5;
                yPos = 0.125;
                color = 0xFFA500; // כתום בהיר
                break;
        }
        
        const obstacleGeometry = new THREE.BoxGeometry(width, height, depth);
        const obstacleMaterial = new THREE.MeshStandardMaterial({ color: color });
        const obstacle = new THREE.Mesh(obstacleGeometry, obstacleMaterial);
        obstacle.position.y = yPos;
        obstacle.castShadow = true;
        obstacle.receiveShadow = true;
        obstacleGroup.add(obstacle);

        // מיקום המכשול במסלול הנבחר
        const laneX = LANE_POSITIONS[lane];
        obstacleGroup.position.set(laneX, GROUND_Y, z);
        obstacleGroup.lane = lane; // שמירת מידע על המסלול
        scene.add(obstacleGroup);
        obstacles.push(obstacleGroup);
    }
}

// עדכון משחק
function updateGame() {
    if (gameState !== 'playing') return;

    // פיזיקה של שחקן
    playerVelocity += GRAVITY;
    player.position.y += playerVelocity;

    // בדיקת נחיתה
    if (player.position.y <= PLAYER_START_Y) {
        player.position.y = PLAYER_START_Y;
        playerVelocity = 0;
        isJumping = false;
    }

    // תנועה הצידה - מעבר בין מסלולים
    targetLaneX = LANE_POSITIONS[playerLane];
    const diff = targetLaneX - player.position.x;
    if (Math.abs(diff) > 0.01) {
        player.position.x += Math.sign(diff) * Math.min(Math.abs(diff), laneChangeSpeed);
    }

    // תנועת קווי הקרקע - יוצרים תחושת תנועה קדימה
    groundLines.forEach((line, index) => {
        line.position.z += gameSpeed;
        // אם הקו עבר את השחקן, העבר אותו אחורה
        if (line.position.z > 10) {
            line.position.z -= 200 * 5; // 200 קווים * 5 יחידות מרחק
        }
    });

    // תנועת מכשולים - זזים קדימה לעבר השחקן
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obstacle = obstacles[i];
        obstacle.position.z += gameSpeed;
        
        // הסרת מכשולים שעברו את השחקן
        if (obstacle.position.z > 5) {
            scene.remove(obstacle);
            obstacles.splice(i, 1);
        }
    }

    // יצירת מכשולים חדשים - תזמון מגוון
    obstacleSpawnTimer++;
    const minSpawnTime = 80;
    const maxSpawnTime = 180;
    const spawnTime = minSpawnTime + Math.random() * (maxSpawnTime - minSpawnTime);
    
    const shouldSpawn = obstacles.length === 0 || 
        (obstacleSpawnTimer > spawnTime && obstacles[obstacles.length - 1].position.z > -OBSTACLE_MIN_DISTANCE);
    
    if (shouldSpawn) {
        createObstacle(-OBSTACLE_SPAWN_DISTANCE);
        obstacleSpawnTimer = 0;
    }

    // בדיקת התנגשות
    checkCollisions();

    // עדכון מהירות המשחק
    gameSpeed += 0.00005;
}

// בדיקת התנגשויות
function checkCollisions() {
    const playerBox = new THREE.Box3().setFromObject(player);
    
    obstacles.forEach((obstacle) => {
        const obstacleBox = new THREE.Box3().setFromObject(obstacle);
        
        // בדיקה מדויקת יותר - גם במסלול וגם בגובה
        if (playerBox.intersectsBox(obstacleBox)) {
            // בדיקה נוספת - האם השחקן במסלול של המכשול
            const playerX = player.position.x;
            const obstacleX = obstacle.position.x;
            const laneTolerance = 0.4; // סובלנות למסלול
            
            if (Math.abs(playerX - obstacleX) < laneTolerance) {
                gameOver();
            }
        }
    });
}

// קפיצה
function jump() {
    if (!isJumping && gameState === 'playing') {
        isJumping = true;
        playerVelocity = JUMP_STRENGTH;
        // הניקוד עולה בכל קפיצה
        score++;
        updateScore();
    }
}

// התחלת משחק
function startGame() {
    gameState = 'playing';
    score = 0;
    isJumping = false;
    playerVelocity = 0;
    gameSpeed = 0.15;
    obstacleSpawnTimer = 0;
    lastObstacleZ = -10;
    
    // איפוס מיקום שחקן
    player.position.y = PLAYER_START_Y;
    player.position.z = 0;
    player.position.x = 0;
    playerLane = 1; // מסלול מרכזי
    targetLaneX = LANE_POSITIONS[playerLane];
    
    // ניקוי מכשולים קודמים
    obstacles.forEach(obstacle => scene.remove(obstacle));
    obstacles = [];
    
    // איפוס קווי הקרקע
    groundLines.forEach((line, index) => {
        line.position.z = -index * 5;
    });
    
    // יצירת מכשול ראשון
    createObstacle(-OBSTACLE_SPAWN_DISTANCE);
    
    // הסתרת מסך התחלה
    document.getElementById('startScreen').classList.add('hidden');
    document.getElementById('gameOverScreen').classList.add('hidden');
    
    // איפוס אלמנטים של מסך סיום המשחק
    const playerNameInput = document.getElementById('playerName');
    const saveScoreBtn = document.getElementById('saveScore');
    const restartBtn = document.getElementById('restartBtn');
    const successMessage = document.getElementById('successMessage');
    
    playerNameInput.style.display = 'block';
    playerNameInput.value = '';
    saveScoreBtn.style.display = 'block';
    restartBtn.style.display = 'block';
    if (successMessage) {
        successMessage.style.display = 'none';
    }
    
    // הצגת כפתורי מגע אם צריך
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
                     (window.innerWidth <= 768);
    if (isMobile) {
        document.getElementById('mobileControls').classList.remove('hidden');
    }
    
    updateScore();
}

// סיום משחק
function gameOver() {
    gameState = 'gameover';
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOverScreen').classList.remove('hidden');
    document.getElementById('playerName').value = '';
    // הסתרת כפתורי מגע במסך סיום
    document.getElementById('mobileControls').classList.add('hidden');
}

// הפעלה מחדש
function restartGame() {
    startGame();
}

// שמירת תוצאה לשרת
async function saveScore() {
    let playerName = document.getElementById('playerName').value;
    // הסרת רווחים מהתחלה ומהסוף, אבל שמירה על רווחים באמצע
    playerName = playerName.trim();
    if (!playerName) {
        alert('אנא הכנס שם');
        return;
    }

    const saveButton = document.getElementById('saveScore');
    const originalText = saveButton.textContent;
    saveButton.textContent = 'שומר...';
    saveButton.disabled = true;

    try {
        const response = await fetch('/api/leaderboard-save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: playerName,
                score: score,
                date: new Date().toLocaleDateString('he-IL')
            }),
        });

        if (!response.ok) {
            throw new Error('Failed to save score');
        }

        // שמירה מוצלחת - טעינה מחדש של לוח התוצאות
        await loadLeaderboard();
        
        // הסתרת שדה הקלט וכפתור שמירה, הצגת הודעה וכפתור שחק שוב
        document.getElementById('playerName').style.display = 'none';
        document.getElementById('saveScore').style.display = 'none';
        
        // הוספת הודעה על שמירה מוצלחת
        const gameOverScreen = document.getElementById('gameOverScreen');
        let successMessage = document.getElementById('successMessage');
        if (!successMessage) {
            successMessage = document.createElement('p');
            successMessage.id = 'successMessage';
            successMessage.style.color = '#27ae60';
            successMessage.style.fontWeight = 'bold';
            successMessage.style.marginBottom = '15px';
            gameOverScreen.insertBefore(successMessage, document.getElementById('restartBtn'));
        }
        successMessage.textContent = 'התוצאה נשמרה בהצלחה!';
        successMessage.style.display = 'block';
        
        // הצגת כפתור שחק שוב
        document.getElementById('restartBtn').style.display = 'block';
    } catch (error) {
        console.error('Error saving score:', error);
        alert('שגיאה בשמירת התוצאה. נסה שוב מאוחר יותר.');
        
        // נסיגה ל-localStorage
        const localLeaderboard = getLocalLeaderboard();
        localLeaderboard.push({
            name: playerName,
            score: score,
            date: new Date().toLocaleDateString('he-IL')
        });
        localLeaderboard.sort((a, b) => b.score - a.score);
        const topScores = localLeaderboard.slice(0, 10);
        localStorage.setItem('classD1KingsLeaderboard', JSON.stringify(topScores));
        
        loadLeaderboard();
        
        // הסתרת שדה הקלט וכפתור שמירה
        document.getElementById('playerName').style.display = 'none';
        document.getElementById('saveScore').style.display = 'none';
        
        const gameOverScreen = document.getElementById('gameOverScreen');
        let successMessage = document.getElementById('successMessage');
        if (!successMessage) {
            successMessage = document.createElement('p');
            successMessage.id = 'successMessage';
            successMessage.style.color = '#ff9800';
            successMessage.style.fontWeight = 'bold';
            successMessage.style.marginBottom = '15px';
            gameOverScreen.insertBefore(successMessage, document.getElementById('restartBtn'));
        }
        successMessage.textContent = 'התוצאה נשמרה מקומית (השרת לא זמין)';
        successMessage.style.display = 'block';
        
        document.getElementById('restartBtn').style.display = 'block';
    } finally {
        saveButton.textContent = originalText;
        saveButton.disabled = false;
    }
}

// טעינת לוח תוצאות מהשרת
async function loadLeaderboard() {
    const leaderboardList = document.getElementById('leaderboardList');
    
    try {
        // ניסיון לטעון מהשרת
        const response = await fetch('/api/leaderboard');
        
        if (!response.ok) {
            throw new Error('Failed to load leaderboard');
        }
        
        const leaderboard = await response.json();
        
        if (leaderboard.length === 0) {
            leaderboardList.innerHTML = '<p style="text-align: center; color: #666;">אין תוצאות עדיין</p>';
            return;
        }

        leaderboardList.innerHTML = '';
        leaderboard.forEach((entry, index) => {
            const item = document.createElement('div');
            item.className = 'leaderboard-item';
            if (index === 0) {
                item.classList.add('highlight');
            }
            item.innerHTML = `
                <span>${index + 1}. ${entry.name}</span>
                <span>${entry.score}</span>
            `;
            leaderboardList.appendChild(item);
        });
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        // נסיגה ל-localStorage אם השרת לא זמין
        const localLeaderboard = getLocalLeaderboard();
        if (localLeaderboard.length === 0) {
            leaderboardList.innerHTML = '<p style="text-align: center; color: #666;">אין תוצאות עדיין</p>';
        } else {
            leaderboardList.innerHTML = '';
            localLeaderboard.forEach((entry, index) => {
                const item = document.createElement('div');
                item.className = 'leaderboard-item';
                if (index === 0) {
                    item.classList.add('highlight');
                }
                item.innerHTML = `
                    <span>${index + 1}. ${entry.name}</span>
                    <span>${entry.score}</span>
                `;
                leaderboardList.appendChild(item);
            });
        }
    }
}

// קבלת לוח תוצאות מ-localStorage (גיבוי)
function getLocalLeaderboard() {
    const stored = localStorage.getItem('classD1KingsLeaderboard');
    return stored ? JSON.parse(stored) : [];
}

// עדכון ניקוד
function updateScore() {
    document.getElementById('score').textContent = `ניקוד: ${score}`;
}

// אירועי מקלדת
function onKeyDown(event) {
    if (event.code === 'Space') {
        event.preventDefault();
        if (gameState === 'start') {
            startGame();
        } else if (gameState === 'playing') {
            jump();
        }
    } else if (gameState === 'playing') {
        // תזוזה שמאלה
        if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
            event.preventDefault();
            if (playerLane > 0) {
                playerLane--;
            }
        }
        // תזוזה ימינה
        else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
            event.preventDefault();
            if (playerLane < 2) {
                playerLane++;
            }
        }
    }
}

// שינוי גודל חלון
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// הגדרת בקרות מגע
function setupTouchControls() {
    const canvas = renderer.domElement;
    
    canvas.addEventListener('touchstart', (e) => {
        if (gameState === 'playing') {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }
    }, { passive: true });
    
    canvas.addEventListener('touchend', (e) => {
        if (gameState === 'playing' && touchStartX !== 0) {
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;
            
            // אם זה swipe אופקי (יותר אופקי מאנכי)
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
                if (deltaX > 0) {
                    // swipe ימינה - תזוזה שמאלה (כי המסך RTL)
                    if (playerLane > 0) {
                        playerLane--;
                    }
                } else {
                    // swipe שמאלה - תזוזה ימינה
                    if (playerLane < 2) {
                        playerLane++;
                    }
                }
            } else if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 50) {
                // swipe אנכי - קפיצה
                if (deltaY < 0) { // swipe למעלה
                    jump();
                }
            }
            
            touchStartX = 0;
            touchStartY = 0;
        }
    }, { passive: true });
    
    // מגע על המסך לקפיצה (tap)
    canvas.addEventListener('touchstart', (e) => {
        if (gameState === 'start') {
            startGame();
        }
    }, { passive: true });
}

// לולאת אנימציה
function animate() {
    requestAnimationFrame(animate);
    
    updateGame();
    
    // עדכון מצלמה - עוקבת אחרי השחקן
    if (gameState === 'playing') {
        camera.position.set(0, 2, player.position.z + 5);
        camera.lookAt(0, player.position.y + 1, player.position.z);
    }
    
    // בדיקת כיוון מסך
    if (gameState === 'playing') {
        checkOrientation();
    }
    
    renderer.render(scene, camera);
}

// אתחול
init();

