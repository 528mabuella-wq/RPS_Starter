//Get username to use in site

let playerName = prompt("what is your name?");

if (playerName === "" || playerName === null){
    playerName = "Nicholas Antonio Carmichael";

}

document.getElementById('greeting').textContent = "Welcome, " + playerName + "!";
document.getElementById('playerLabel').textContent = playerName

