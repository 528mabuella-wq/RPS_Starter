//Get username to use in site

let playerName = prompt("what is your name?");

if (playerName === "" || playerName === null){
    playerName = "Nicholas Antonio Carmichael";

}

document.getElementById('greeting').textContent = "Welcome, " + playerName + "!";
document.getElementById('playerLabel').textContent = playerName

//Set scoring variables
    let playerWins = 0;
    let computerWins = 0;
    let roundInProgress = false;
    const winningChoices = {
        rock: 'scissors',
        paper: 'rock',
        scissors: 'paper'
    };

const choiceImages = {
    rock: "images/Gemini_Generated_Image_wbept5wbept5wbep.png",
    paper: "images/Gemini_Generated_Image_wtbf64wtbf64wtbf.png",
    scissors: "images/Gemini_Generated_Image_dn6c1vdn6c1vdn6c.png"
};
const playerImage = document.getElementById('playerImg');
const computerImage = document.getElementById('computerImg');
const battleStage = document.getElementById('battleStage');
const choiceButtons = document.querySelectorAll('#choiceButtons button');

function clearBattleAnimation() {
    document.body.classList.remove('battle-active', 'battle-flash');
    battleStage.classList.remove('is-player-win', 'is-computer-win', 'is-tie');
    const sparks = battleStage.querySelector('.battle-sparks');
    if (sparks) {
        sparks.remove();
    }
}

function createSparks() {
    const sparks = document.createElement('div');
    sparks.className = 'battle-sparks';
    const colors = ['#fff4a3', '#ffb347', '#ff5263', '#ffffff'];

    for (let index = 0; index < 16; index++) {
        const spark = document.createElement('span');
        const angle = (Math.PI * 2 * index) / 16 + Math.random() * 0.25;
        const distance = 55 + Math.random() * 75;
        spark.className = 'battle-spark';
        spark.style.setProperty('--spark-x', `${Math.cos(angle) * distance}px`);
        spark.style.setProperty('--spark-y', `${Math.sin(angle) * distance}px`);
        spark.style.setProperty('--spark-size', `${3 + Math.random() * 5}px`);
        spark.style.setProperty('--spark-color', colors[index % colors.length]);
        sparks.appendChild(spark);
    }

    battleStage.appendChild(sparks);
}

//function that plays the game
async function playRound(playerChoice){
    if (roundInProgress || playerWins === 2 || computerWins === 2) {
        return;
    }

    roundInProgress = true;
    choiceButtons.forEach(button => button.disabled = true);
    clearBattleAnimation();
    battleStage.setAttribute('aria-busy', 'true');
    document.body.classList.add('battle-active');
    document.getElementById('roundResult').textContent = 'The clash begins...';

    console.log("Player has picked: " + playerChoice)


//get computer's choice//

let randomNumber = Math.floor(Math.random() * 3)
let computerChoice

if(randomNumber === 0){
    computerChoice = 'rock';
} else if (randomNumber === 1){
    computerChoice = 'paper'
}else {
    computerChoice = 'scissors'
}
console.log("Computers choice: " + computerChoice)


//show choices as images on screen

    playerImage.src = choiceImages[playerChoice];
    playerImage.alt = `${playerChoice} chosen by ${playerName}`;
    computerImage.src = choiceImages[computerChoice];
    computerImage.alt = `${computerChoice} chosen by the computer`;

    try {
        await Promise.all([playerImage.decode(), computerImage.decode()]);
    } catch (error) {
        console.error('Unable to load a choice image.', error);
        document.getElementById('roundResult').textContent =
            'Unable to load a choice image. Check the images folder and try again.';
        clearBattleAnimation();
        battleStage.removeAttribute('aria-busy');
        roundInProgress = false;
        choiceButtons.forEach(button => button.disabled = false);
        return;
    }

    let outcome;
    if (playerChoice === computerChoice) {
        outcome = 'tie';
    } else if (winningChoices[playerChoice] === computerChoice) {
        outcome = 'player-win';
    } else {
        outcome = 'computer-win';
    }

    void battleStage.offsetWidth;
    battleStage.classList.add(`is-${outcome}`);
    await new Promise(resolve => window.setTimeout(resolve, 420));
    document.body.classList.add('battle-flash');
    createSparks();
    await new Promise(resolve => window.setTimeout(resolve, 830));

    if (outcome === 'player-win') {
        playerWins++;
        document.getElementById('roundResult').textContent = 'YOU WIN!';
    } else if (outcome === 'computer-win') {
        computerWins++;
        document.getElementById('roundResult').textContent = 'COMPUTER WINS!';
    } else {
        document.getElementById('roundResult').textContent = 'TIE!';
    }

    document.getElementById('playerScore').textContent = playerWins;
    document.getElementById('computerScore').textContent = computerWins;

    document.body.classList.remove('battle-active', 'battle-flash');
    battleStage.removeAttribute('aria-busy');
    roundInProgress = false;
    choiceButtons.forEach(button => button.disabled = false);

    if (playerWins === 2 || computerWins === 2) {
        const winner = playerWins === 2 ? playerName : "Computer";
        document.getElementById('winMessage').textContent =
            winner + " wins the series " + playerWins + "-" + computerWins + "!";
        document.getElementById('winBanner').classList.remove('d-none');
        document.getElementById('choiceButtons').classList.add('d-none');
    }

}

document.getElementById('resetBtn').addEventListener('click', function () {
    playerWins = 0;
    computerWins = 0;
    document.getElementById('playerScore').textContent = playerWins;
    document.getElementById('computerScore').textContent = computerWins;
    document.getElementById('roundResult').textContent = "Pick rock, paper or scissors to start.";
    playerImage.src = "images/mystery.svg";
    playerImage.alt = "Player choice";
    computerImage.src = "images/mystery.svg";
    computerImage.alt = "Computer choice";
    clearBattleAnimation();
    document.getElementById('winBanner').classList.add('d-none');
    document.getElementById('choiceButtons').classList.remove('d-none');
    choiceButtons.forEach(button => button.disabled = false);
});
