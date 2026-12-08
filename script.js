// Collect a player name in the custom entry dialog, with a generic fallback.
let playerName = "";
let accountIsAuthenticated = false;
const instructionsDialog = document.getElementById('instructionsDialog');
const nameDialog = document.getElementById('nameDialog');
const nameInput = document.getElementById('nameInput');
const nameForm = document.getElementById('nameForm');
const settingsDialog = document.getElementById('settingsDialog');
const settingsForm = document.getElementById('settingsForm');
const settingsNameInput = document.getElementById('settingsNameInput');
const customArtworkOption = document.getElementById('customArtwork');
const classicArtworkOption = document.getElementById('classicArtwork');
const battleAnimationsOption = document.getElementById('battleAnimations');
let artworkStyle = 'custom';
let battleAnimations = true;

function setPlayerName(value) {
    playerName = value.trim() || "Player";
    document.getElementById('greeting').textContent = "Welcome, " + playerName + "!";
    document.getElementById('playerLabel').textContent = playerName;
    if (currentPlayerChoice) {
        playerImage.alt = `${currentPlayerChoice} chosen by ${playerName}`;
    }
    document.body.classList.add('page-ready');
}

nameForm.addEventListener('submit', function (event) {
    event.preventDefault();
    setPlayerName(nameInput.value);
    nameDialog.close();
});

document.getElementById('nameSkip').addEventListener('click', function () {
    setPlayerName("");
    nameDialog.close();
});

nameDialog.addEventListener('close', function () {
    if (!playerName) {
        setPlayerName(nameInput.value);
    }
});

function continueToNameEntry() {
    if (accountIsAuthenticated) {
        return;
    }
    nameDialog.showModal();
    nameInput.focus();
}

window.addEventListener('account:profile', function (event) {
    accountIsAuthenticated = event.detail.authenticated;
    const balance = Number.isFinite(event.detail.carmichaels)
        ? event.detail.carmichaels
        : 1000;
    const formattedBalance = balance.toLocaleString();
    document.getElementById('headerBalance').textContent = formattedBalance;
    const accountBalance = document.getElementById('accountBalance');
    if (accountBalance) {
        accountBalance.textContent = formattedBalance;
    }
    if (accountIsAuthenticated) {
        nameInput.value = event.detail.displayName;
        setPlayerName(event.detail.displayName);
        if (nameDialog.open) {
            nameDialog.close();
        }
        return;
    }
    setPlayerName('Player');
});

document.getElementById('instructionsStart').addEventListener('click', function () {
    instructionsDialog.close();
});

document.getElementById('instructionsSkip').addEventListener('click', function () {
    instructionsDialog.close();
});

instructionsDialog.addEventListener('close', continueToNameEntry);
window.setTimeout(function () {
    instructionsDialog.showModal();
    document.getElementById('instructionsStart').focus();
}, 3000);

document.getElementById('settingsButton').addEventListener('click', function () {
    settingsNameInput.value = playerName;
    customArtworkOption.checked = artworkStyle === 'custom';
    classicArtworkOption.checked = artworkStyle === 'classic';
    battleAnimationsOption.checked = battleAnimations;
    settingsDialog.showModal();
    settingsNameInput.focus();
});

document.getElementById('settingsClose').addEventListener('click', function () {
    settingsDialog.close();
});

document.getElementById('settingsCancel').addEventListener('click', function () {
    settingsDialog.close();
});

settingsForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (accountIsAuthenticated) {
        try {
            await window.saveAccountDisplayName(settingsNameInput.value);
        } catch (error) {
            console.error('Unable to save the account display name.', error);
            document.getElementById('accountMessage').textContent =
                'Your player name could not be saved. Check your connection and try again.';
            document.getElementById('accountDialog').showModal();
            return;
        }
    }
    setPlayerName(settingsNameInput.value);
    artworkStyle = classicArtworkOption.checked ? 'classic' : 'custom';
    battleAnimations = battleAnimationsOption.checked;
    if (currentPlayerChoice && currentComputerChoice) {
        playerImage.src = choiceImages[artworkStyle][currentPlayerChoice];
        computerImage.src = choiceImages[artworkStyle][currentComputerChoice];
    }
    settingsDialog.close();
});

// Track the series score, input lock, and moves that beat each other.
    let playerWins = 0;
    let computerWins = 0;
    let roundInProgress = false;
    let currentPlayerChoice = null;
    let currentComputerChoice = null;
    let activeGameMode = 'best-of-5';
    let activeMatchId = null;
    let activeWager = 0;
    let matchStarted = false;
    let endlessPlayerWins = 0;
    let endlessComputerWins = 0;
    const winningChoices = {
        rock: 'scissors',
        paper: 'rock',
        scissors: 'paper'
    };

// Reuse the existing move art and cache elements that the game updates.
const choiceImages = {
    custom: {
        rock: "images/Gemini_Generated_Image_wbept5wbept5wbep.png",
        paper: "images/Gemini_Generated_Image_wtbf64wtbf64wtbf.png",
        scissors: "images/Gemini_Generated_Image_dn6c1vdn6c1vdn6c.png"
    },
    classic: {
        rock: "images/rock.svg",
        paper: "images/paper.svg",
        scissors: "images/scissors.svg"
    }
};
const playerImage = document.getElementById('playerImg');
const computerImage = document.getElementById('computerImg');
const battleStage = document.getElementById('battleStage');
const choiceButtons = document.querySelectorAll('#choiceButtons button');

function clearBattleAnimation() {
    // Remove the previous round's classes and temporary particle elements.
    document.body.classList.remove('battle-active', 'battle-flash');
    battleStage.classList.remove('is-player-win', 'is-computer-win', 'is-tie', 'battle-impact');
    const sparks = battleStage.querySelector('.battle-sparks');
    if (sparks) {
        sparks.remove();
    }
}

function createSparks() {
    // Build the impact ring and a randomized burst of glowing sparks.
    const sparks = document.createElement('div');
    sparks.className = 'battle-sparks';
    const colors = ['#fff4a3', '#ffb347', '#ff5263', '#ffffff'];
    const ring = document.createElement('span');
    ring.className = 'battle-impact-ring';
    sparks.appendChild(ring);

    for (let index = 0; index < 32; index++) {
        const spark = document.createElement('span');
        const angle = (Math.PI * 2 * index) / 32 + Math.random() * 0.2;
        const distance = 70 + Math.random() * 130;
        spark.className = 'battle-spark';
        if (index % 4 === 0) {
            spark.classList.add('is-star');
        }
        spark.style.setProperty('--spark-x', `${Math.cos(angle) * distance}px`);
        spark.style.setProperty('--spark-y', `${Math.sin(angle) * distance}px`);
        spark.style.setProperty('--spark-size', `${4 + Math.random() * 7}px`);
        spark.style.setProperty('--spark-color', colors[index % colors.length]);
        sparks.appendChild(spark);
    }

    battleStage.appendChild(sparks);
}

// Resolve a round only after its battle animation has finished.
async function playRound(playerChoice){
    // Ignore repeated input during a battle or after the series is decided.
    const winTarget = activeGameMode === 'best-of-5' ? 3 : Infinity;
    if (roundInProgress ||
        (activeGameMode === 'best-of-5' &&
        (playerWins >= winTarget || computerWins >= winTarget))) {
        return;
    }

    const animateBattle = battleAnimations &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    roundInProgress = true;
    choiceButtons.forEach(button => button.disabled = true);
    clearBattleAnimation();
    battleStage.setAttribute('aria-busy', 'true');
    if (animateBattle) {
        document.body.classList.add('battle-active');
    }
    document.getElementById('roundResult').textContent =
        animateBattle ? 'The clash begins...' : 'Choosing moves...';

    let activeBoosts = [];
    if (accountIsAuthenticated && window.getActiveGameBoosts) {
        try {
            activeBoosts = await window.getActiveGameBoosts();
        } catch (error) {
            console.error('Unable to verify active boosts.', error);
            document.getElementById('roundResult').textContent =
                'Could not verify your active boosts; this round will use normal odds.';
        }
    }

    const luckActive = activeBoosts.some((boost) => boost.boost_type === 'luck');
    let computerChoice;
    if (luckActive) {
        const roll = Math.random();
        computerChoice = roll < 0.5
            ? winningChoices[playerChoice]
            : roll < 0.75
                ? playerChoice
                : Object.keys(winningChoices).find(
                    (choice) => winningChoices[choice] === playerChoice
                );
    } else {
        const choices = ['rock', 'paper', 'scissors'];
        computerChoice = choices[Math.floor(Math.random() * choices.length)];
    }
    // Show both choices and wait until their image files are decoded.
    playerImage.src = choiceImages[artworkStyle][playerChoice];
    currentPlayerChoice = playerChoice;
    playerImage.alt = `${playerChoice} chosen by ${playerName}`;
    computerImage.src = choiceImages[artworkStyle][computerChoice];
    currentComputerChoice = computerChoice;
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

    // Aim each image at the midpoint so they meet on desktop and mobile.
    const playerBounds = playerImage.getBoundingClientRect();
    const computerBounds = computerImage.getBoundingClientRect();
    const playerCenterX = playerBounds.left + playerBounds.width / 2;
    const playerCenterY = playerBounds.top + playerBounds.height / 2;
    const computerCenterX = computerBounds.left + computerBounds.width / 2;
    const computerCenterY = computerBounds.top + computerBounds.height / 2;
    const clashCenterX = (playerCenterX + computerCenterX) / 2;
    const clashCenterY = (playerCenterY + computerCenterY) / 2;
    playerImage.style.setProperty('--battle-shift', `translate(${clashCenterX - playerCenterX}px, ${clashCenterY - playerCenterY}px)`);
    computerImage.style.setProperty('--battle-shift', `translate(${clashCenterX - computerCenterX}px, ${clashCenterY - computerCenterY}px)`);

    // Determine the winner without changing the score yet.
    let outcome;
    if (playerChoice === computerChoice) {
        outcome = 'tie';
    } else if (winningChoices[playerChoice] === computerChoice) {
        outcome = 'player-win';
    } else {
        outcome = 'computer-win';
    }

    if (animateBattle) {
        // Apply the class change now so a repeated outcome restarts its animation.
        void battleStage.offsetWidth;
        battleStage.classList.add(`is-${outcome}`);
        await new Promise(resolve => window.setTimeout(resolve, 420));
        document.body.classList.add('battle-flash');
        battleStage.classList.add('battle-impact');
        createSparks();
        await new Promise(resolve => window.setTimeout(resolve, 830));
    }

    // Award at most one point after the animation; ties leave scores unchanged.
    if (outcome === 'player-win') {
        playerWins++;
        if (activeGameMode === 'endless') {
            endlessPlayerWins++;
        }
        document.getElementById('roundResult').textContent = 'YOU WIN!';
    } else if (outcome === 'computer-win') {
        computerWins++;
        if (activeGameMode === 'endless') {
            endlessComputerWins++;
        }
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

    const seriesFinished = activeGameMode === 'best-of-5' &&
        (playerWins === winTarget || computerWins === winTarget);

    // Show the series banner when the Best of 5 target is reached.
    if (seriesFinished) {
        const winner = playerWins === winTarget ? playerName : "Computer";
        document.getElementById('winMessage').textContent =
            winner + " wins the series " + playerWins + "-" + computerWins + "!";
        document.getElementById('winBanner').classList.remove('d-none');
        document.getElementById('choiceButtons').classList.add('d-none');
        settleActiveMatch(playerWins === winTarget ? 'win' : 'loss');
    }

}

async function settleActiveMatch(result) {
    if (!matchStarted || !activeMatchId) {
        return;
    }
    try {
        await window.settleWageredMatch(activeMatchId, result);
    } catch (error) {
        console.error('Unable to settle the wagered match.', error);
        document.getElementById('roundResult').textContent =
            'Match result could not be saved. Open your account and try again.';
    }
    matchStarted = false;
    activeMatchId = null;
    activeWager = 0;
    updateWagerControls();
}

document.getElementById('startMatchButton').addEventListener('click', async function () {
    if (matchStarted) {
        if (activeGameMode === 'endless') {
            matchStarted = false;
            playerWins = 0;
            computerWins = 0;
            document.getElementById('playerScore').textContent = '0';
            document.getElementById('computerScore').textContent = '0';
            document.getElementById('roundResult').textContent =
                'Endless session ended. No wager was placed.';
            updateWagerControls();
            return;
        }
        document.getElementById('roundResult').textContent =
            'Finish or reset your current match before starting another.';
        return;
    }

    const mode = document.getElementById('endlessMode').checked
        ? 'endless'
        : 'best-of-5';

    if (mode === 'endless') {
        activeMatchId = null;
        activeGameMode = 'endless';
        activeWager = 0;
        matchStarted = true;
        playerWins = 0;
        computerWins = 0;
        endlessPlayerWins = 0;
        endlessComputerWins = 0;
        document.getElementById('playerScore').textContent = '0';
        document.getElementById('computerScore').textContent = '0';
        document.getElementById('winBanner').classList.add('d-none');
        document.getElementById('choiceButtons').classList.remove('d-none');
        document.querySelector('.arena-stamp strong').textContent = '∞';
        document.querySelector('.rail-note span:last-child').textContent =
            'ENDLESS MODE — PLAY AS MANY ROUNDS AS YOU WANT';
        document.getElementById('roundResult').textContent =
            'Endless mode started. No wager — just have fun!';
        updateWagerControls();
        return;
    }

    if (!accountIsAuthenticated) {
        document.getElementById('accountDialog').showModal();
        document.getElementById('accountMessage').textContent =
            'Sign in before starting a wagered match.';
        return;
    }

    const wager = Number(document.getElementById('wagerInput').value);
    if (!Number.isInteger(wager) || wager < 1) {
        document.getElementById('roundResult').textContent =
            'Enter a valid whole-number wager.';
        return;
    }

    const button = document.getElementById('startMatchButton');
    button.disabled = true;
    try {
        activeMatchId = crypto.randomUUID();
        await window.startWageredMatch(activeMatchId, mode, wager);
        activeGameMode = mode;
        activeWager = wager;
        matchStarted = true;
        playerWins = 0;
        computerWins = 0;
        endlessPlayerWins = 0;
        endlessComputerWins = 0;
        document.getElementById('playerScore').textContent = '0';
        document.getElementById('computerScore').textContent = '0';
        document.getElementById('winBanner').classList.add('d-none');
        document.getElementById('choiceButtons').classList.remove('d-none');
        document.querySelector('.arena-stamp strong').textContent =
            mode === 'endless' ? '∞' : 'BO5';
        document.querySelector('.rail-note span:last-child').textContent =
            mode === 'endless'
                ? 'ENDLESS MODE — PLAY AS MANY ROUNDS AS YOU WANT'
                : 'FIRST TO 3 ROUND WINS TAKES THE SERIES';
        document.getElementById('roundResult').textContent =
            `Match started. Wager: ${wager.toLocaleString()} Carmichaels.`;
    } catch (error) {
        console.error('Unable to start wagered match.', error);
        document.getElementById('roundResult').textContent =
            error.message || 'Unable to start the wagered match.';
        activeMatchId = null;
    } finally {
        updateWagerControls();
    }
});

document.getElementById('endlessMode').addEventListener('change', function () {
    updateWagerControls();
});

document.getElementById('bestOf5Mode').addEventListener('change', function () {
    updateWagerControls();
});

function updateWagerControls() {
    const endlessSelected = document.getElementById('endlessMode').checked;
    const wagerField = document.getElementById('wagerField');
    const wagerInput = document.getElementById('wagerInput');
    const startButton = document.getElementById('startMatchButton');
    const modeInputs = document.querySelectorAll('input[name="gameMode"]');
    modeInputs.forEach((input) => {
        input.disabled = matchStarted;
    });
    wagerField.classList.toggle('is-disabled', endlessSelected);
    wagerInput.disabled = endlessSelected || matchStarted;
    startButton.disabled = matchStarted && activeGameMode !== 'endless';
    document.getElementById('wagerLabel').textContent =
        endlessSelected ? 'NO WAGER' : 'WAGER · CARMICHAELS';
    startButton.firstChild.textContent = matchStarted && activeGameMode === 'endless'
        ? 'End endless '
        : endlessSelected ? 'Start endless ' : 'Start match ';
    if (!matchStarted) {
        document.querySelector('.arena-stamp strong').textContent =
            endlessSelected ? '∞' : 'BO5';
    }
}

updateWagerControls();

document.getElementById('resetBtn').addEventListener('click', async function () {
    if (matchStarted && activeGameMode !== 'endless') {
        let resetResult = 'loss';
        if (activeGameMode === 'endless') {
            if (endlessPlayerWins > endlessComputerWins) {
                resetResult = 'win';
            } else if (endlessPlayerWins === endlessComputerWins) {
                resetResult = 'tie';
            }
        } else if (playerWins === computerWins) {
            resetResult = 'tie';
        } else if (playerWins > computerWins) {
            resetResult = 'win';
        }
        await settleActiveMatch(resetResult);
    }

    // Restore the opening state so a new match can begin.
    playerWins = 0;
    computerWins = 0;
    document.getElementById('playerScore').textContent = playerWins;
    document.getElementById('computerScore').textContent = computerWins;
    document.getElementById('roundResult').textContent = "Choose one attack above to start your round.";
    playerImage.src = "images/mystery.svg";
    playerImage.alt = "Player choice";
    computerImage.src = "images/mystery.svg";
    computerImage.alt = "Computer choice";
    currentPlayerChoice = null;
    currentComputerChoice = null;
    clearBattleAnimation();
    document.getElementById('winBanner').classList.add('d-none');
    document.getElementById('choiceButtons').classList.remove('d-none');
    choiceButtons.forEach(button => button.disabled = false);
    matchStarted = false;
    updateWagerControls();
});
