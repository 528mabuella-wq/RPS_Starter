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

}
