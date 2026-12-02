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

//function that plays the game
function playRound(playerChoice){
    console.log("Player has picked: " + playerChoice)


//get computer's choice//

let randomNumber = Math.floor(Math.random() * 3)
let computerChoice

if(randomNumber === 0){
    computerChoice = 'Rock';
} else if (randomNumber === 1){
    computerChoice = 'Paper'
}else {
    computerChoice = 'Scissors'
}
console.log("Computers choice: " + computerChoice)

}