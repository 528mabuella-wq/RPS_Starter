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
    const winningChoices = {
        rock: 'scissors',
        paper: 'rock',
        scissors: 'paper'
    };

//function that plays the game
function playRound(playerChoice){
    if (playerWins === 2 || computerWins === 2) {
        return;
    }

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

const choiceImages = {
    rock: "images/Gemini_Generated_Image_wbept5wbept5wbep.png",
    paper: "images/Gemini_Generated_Image_wtbf64wtbf64wtbf.png",
    scissors: "images/Gemini_Generated_Image_dn6c1vdn6c1vdn6c.png"
}

document.getElementById('playerImg').src = choiceImages[playerChoice]
document.getElementById('computerImg').src = choiceImages[computerChoice]

if (playerChoice === computerChoice) {
    document.getElementById('roundResult').textContent = "It's a tie!";
} else if (winningChoices[playerChoice] === computerChoice) {
    playerWins++;
    document.getElementById('roundResult').textContent = playerName + " wins this round!";
} else {
    computerWins++;
    document.getElementById('roundResult').textContent = "Computer wins this round!";
}

document.getElementById('playerScore').textContent = playerWins;
document.getElementById('computerScore').textContent = computerWins;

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
    document.getElementById('playerImg').src = "images/mystery.svg";
    document.getElementById('computerImg').src = "images/mystery.svg";
    document.getElementById('winBanner').classList.add('d-none');
    document.getElementById('choiceButtons').classList.remove('d-none');
});
