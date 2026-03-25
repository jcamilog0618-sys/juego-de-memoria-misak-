const symbols = [
    "imagenes/1.jpg",
    "imagenes/2.jpg",
    "imagenes/3.jpg",
    "imagenes/4.jpg",
    "imagenes/5.webp",
    "imagenes/6.jpg",
    "imagenes/7.jpg",
    "imagenes/8.jpg"
];
const totalpairs = symbols.length;

const flipSound = new Audio("sounds/seleccion de carta.mp3");
const wrongSound = new Audio("sounds/equivocado.mp3");
const correctSound = new Audio("sounds/correcto.mp3");
const victorySound = new Audio("sounds/winner.mp3");





let cards = [];
let flippedCards = []; 
let pairsFound = 0; 
let score = 0;
let streak = 0;
let lastMatchTime = 0;
let timeLeft = 30; // 30 segundos
let timerInterval = null;

// programar en ingles es una buena practica 
 function shuffle(array){
     return array.slice().sort( () => Math.random() - 0.5 );
 }

function createCard(imagePath){
    const card = document.createElement("div");
    card.classList.add("card")

    const symbolContainer = document.createElement("div");
    symbolContainer.classList.add("symbol");
    
    const img = document.createElement("img");
    img.src = imagePath;
    img.alt = "Misak Image";
    
    symbolContainer.appendChild(img);
    card.appendChild(symbolContainer);

    card.addEventListener("click", () => flipCard (card) );
    return card;
}

// funcion para voltear las cartas 
function flipCard(card){
    if( flippedCards.length < 2 
    && !flippedCards.includes(card) 
    && !card.classList.contains("flipped"))
        {
        card.classList.add("flipped");
        flippedCards.push(card);
        flipSound.play();
        }
    if (flippedCards.length === 2 ){
        setTimeout(checkMatch, 1000); // Fixed typo checkMath -> checkMatch
    }

}

function checkMatch(){
    const [card1, card2] = flippedCards;
    const img1 = card1.querySelector("img").src;
    const img2 = card2.querySelector("img").src;

    if( img1 === img2 ){
        correctSound.play();
        
        // --- Lógica de Puntuación ---
        const currentTime = Date.now();
        const timeElapsed = lastMatchTime === 0 ? 0 : currentTime - lastMatchTime;
        
        // Bono de tiempo: más puntos si es más rápido (máximo 1000 de bono)
        const speedBonus = lastMatchTime === 0 ? 500 : Math.max(0, 1000 - Math.floor(timeElapsed / 10));
        
        // Multiplicador racha: cada acierto seguido multiplica x1.2, x1.4, x1.6...
        const streakMultiplier = 1 + (streak * 0.2);
        
        const basePoints = 100;
        const totalPoints = Math.round((basePoints + speedBonus) * streakMultiplier);
        
        score += totalPoints;
        streak++;
        lastMatchTime = currentTime;

        // Añadir 5 segundos por acierto
        timeLeft += 5;
        
        updateUI();
        // ----------------------------

        pairsFound++;
        
        if(pairsFound === totalpairs){
            showVictory();
        }
    } else {
        wrongSound.play();
        card1.classList.remove("flipped")
        card2.classList.remove("flipped")
        
        // Reset racha si te equivocas
        streak = 0;
        updateUI();
    }

    flippedCards = []; 
}

function updateUI() {
    document.getElementById("score").innerText = score;
    document.getElementById("streak").innerText = streak;
    document.getElementById("timer").innerText = timeLeft;
}

function startTimer() {
    stopTimer(); // Limpiar cualquier timer previo
    timeLeft = 30;
    updateUI();
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateUI();
        
        if (timeLeft <= 0) {
            gameOver();
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function gameOver() {
    stopTimer();
    wrongSound.play();
    
    if (!checkHighScore(score)) {
        document.getElementById("game-over").classList.add("show");
    }
}

function showVictory() {
    stopTimer();
    victorySound.play();
    const victoryDiv = document.getElementById("victory-message");
    const finalScoreSpan = document.getElementById("final-score");

    finalScoreSpan.innerText = `Puntaje final: ${score}`;
    
    if (!checkHighScore(score)) {
        victoryDiv.classList.add("show");
        
        // Opcional: reiniciar después de unos segundos
        setTimeout(() => {
            victoryDiv.classList.remove("show");
            initializeGame();
        }, 6000);
    }
}


// Esta funcion va a iniciar nuestro juego  
function initializeGame(){
    cards = shuffle([...symbols, ...symbols]);
    pairsFound = 0
    flippedCards = [];
    score = 0;
    streak = 0;
    lastMatchTime = 0;
    timeLeft = 30;
    
    // Ocultar mensajes previos si existen
    document.getElementById("game-over").classList.remove("show");
    document.getElementById("victory-message").classList.remove("show");
    
    updateUI();
    startTimer();
    
    const gameContainer = document.querySelector(".memory-game");
    gameContainer.innerHTML = "";

    cards.forEach( imagePath => {
        const card = createCard(imagePath);
        gameContainer.appendChild(card);
    });

}

initializeGame();

// --- Leaderboard System ---
const MAX_HIGH_SCORES = 5;
const HIGH_SCORES_KEY = 'highScoresMisak';
let pendingScore = 0;

function loadLeaderboard() {
    const highScores = JSON.parse(localStorage.getItem(HIGH_SCORES_KEY)) || [];
    const list = document.getElementById("leaderboard-list");
    if (!list) return;
    
    list.innerHTML = highScores.map(scoreItem => {
        return `<li><span>${scoreItem.initials}</span> <span class="score-val">${scoreItem.score}</span></li>`;
    }).join('');
}

function checkHighScore(finalScore) {
    const highScores = JSON.parse(localStorage.getItem(HIGH_SCORES_KEY)) || [];
    const lowestScore = highScores.length < MAX_HIGH_SCORES ? 0 : highScores[highScores.length - 1].score;
    
    if (finalScore > lowestScore && finalScore > 0) {
        pendingScore = finalScore;
        
        // Esconder otros modales
        document.getElementById("game-over").classList.remove("show");
        document.getElementById("victory-message").classList.remove("show");
        
        // Mostrar modal de récord
        document.getElementById("record-score-display").innerText = finalScore;
        document.getElementById("player-initials").value = "";
        document.getElementById("new-record-modal").classList.add("show");
        
        // Focar el input para escribir de inmediato
        setTimeout(() => { document.getElementById("player-initials").focus(); }, 100);
        return true;
    }
    return false;
}

function saveHighScore() {
    const initialsInput = document.getElementById("player-initials");
    let initials = initialsInput.value.toUpperCase() || "AAA";
    if (initials.trim() === "") initials = "AAA";
    
    const highScores = JSON.parse(localStorage.getItem(HIGH_SCORES_KEY)) || [];
    
    const newScore = {
        score: pendingScore,
        initials: initials
    };
    
    highScores.push(newScore);
    highScores.sort((a, b) => b.score - a.score); // Orden descendente
    highScores.splice(MAX_HIGH_SCORES); // Mantener solo los mejores 5
    
    localStorage.setItem(HIGH_SCORES_KEY, JSON.stringify(highScores));
    
    document.getElementById("new-record-modal").classList.remove("show");
    loadLeaderboard();
    initializeGame();
}

document.addEventListener('DOMContentLoaded', loadLeaderboard);
loadLeaderboard();
