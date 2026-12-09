// Collect a player name in the custom entry dialog, with a generic fallback.
let playerName = "";
let accountIsAuthenticated = false;
let guestNameChosen = false;
const instructionsDialog = document.getElementById('instructionsDialog');
const firstTimeWelcome = document.getElementById('firstTimeWelcome');
const howToPlayButton = document.getElementById('howToPlayButton');
const playModeDialog = document.getElementById('playModeDialog');
const playComputerOption = document.getElementById('playComputerOption');
const playPublicOption = document.getElementById('playPublicOption');
const publicLobbyBrowser = document.getElementById('publicLobbyBrowser');
const publicLobbyList = document.getElementById('publicLobbyList');
const publicLobbyListStatus = document.getElementById('publicLobbyListStatus');
const refreshPublicLobbyButton = document.getElementById('refreshPublicLobby');
const publicLobbyEntryButton = document.getElementById('publicLobbyEntryButton');
const nameDialog = document.getElementById('nameDialog');
const nameInput = document.getElementById('nameInput');
const nameForm = document.getElementById('nameForm');
const playerBannerName = document.getElementById('playerBannerName');
const settingsDialog = document.getElementById('settingsDialog');
const settingsForm = document.getElementById('settingsForm');
const settingsNameInput = document.getElementById('settingsNameInput');
const customArtworkOption = document.getElementById('customArtwork');
const classicArtworkOption = document.getElementById('classicArtwork');
const battleAnimationsOption = document.getElementById('battleAnimations');
const firstTimeGuideStorageKey = 'neonArenaHasSeenFirstTimeGuide';
let isFirstTimeVisitor = false;
try {
    isFirstTimeVisitor =
        window.localStorage.getItem(firstTimeGuideStorageKey) !== 'true';
} catch (error) {
    isFirstTimeVisitor = true;
    console.warn('First-time guide status cannot be saved in this browser.', error);
}
let artworkStyle = 'custom';
let battleAnimations = true;
let selectedPlayMode = null;
let initialModeFlowStarted = false;
let returnToModeAfterGuide = false;
let publicLobbyMatchId = null;
let publicPlayerId = null;
let publicPlayerIsGuest = false;
let publicLobbyState = 'idle';
let publicJoinPending = false;
let pendingOnlineChoice = null;
let onlineChoiceSubmitted = false;
let publicMoveSubmitting = false;
let lastPublicRoundShown = 0;
let publicPollTimer = null;
let publicPollInProgress = false;
let publicLobbyRefreshTimer = null;
let publicLobbyRefreshInProgress = false;
let publicChallengePending = false;
let publicLobbyPlayers = [];
try {
    publicLobbyMatchId = window.sessionStorage.getItem('neonArenaPublicMatchId');
    publicPlayerIsGuest = window.sessionStorage.getItem('neonArenaPublicMatchIsGuest') === 'true';
} catch (error) {
    console.warn('Public match cannot be restored after a page refresh.', error);
}

function setPlayerName(value) {
    playerName = value.trim() || "Player";
    document.getElementById('greeting').textContent = "Welcome, " + playerName + "!";
    document.getElementById('playerLabel').textContent = playerName;
    playerBannerName.textContent = playerName;
    if (currentPlayerChoice) {
        playerImage.alt = `${currentPlayerChoice} chosen by ${playerName}`;
    }
    document.body.classList.add('page-ready');
}

nameForm.addEventListener('submit', function (event) {
    event.preventDefault();
    setPlayerName(nameInput.value);
    guestNameChosen = true;
    nameDialog.close();
});

document.getElementById('nameSkip').addEventListener('click', function () {
    setPlayerName("");
    guestNameChosen = true;
    nameDialog.close();
});

nameDialog.addEventListener('close', function () {
    if (!guestNameChosen && !accountIsAuthenticated) {
        setPlayerName(nameInput.value);
        guestNameChosen = true;
    }
    if (selectedPlayMode === 'public') {
        void refreshPublicLobbyPlayers();
    }
});

function continueToNameEntry() {
    playModeDialog.showModal();
    playComputerOption.focus();
}

function openHowToPlayGuide() {
    firstTimeWelcome.hidden = !isFirstTimeVisitor;
    if (!instructionsDialog.open) {
        instructionsDialog.showModal();
    }
    document.getElementById('instructionsStart').focus();
}

function markFirstTimeGuideSeen() {
    if (!isFirstTimeVisitor) return;
    isFirstTimeVisitor = false;
    firstTimeWelcome.hidden = true;
    try {
        window.localStorage.setItem(firstTimeGuideStorageKey, 'true');
    } catch (error) {
        console.warn('First-time guide status could not be saved in this browser.', error);
    }
}

function configurePlayMode(mode) {
    selectedPlayMode = mode;
    setYourTurnCue(false);
    const publicMode = mode === 'public';
    const lobbyNavigationMark = publicLobbyEntryButton.querySelector('.public-lobby-entry-mark');
    lobbyNavigationMark.textContent = publicMode ? 'BO5' : 'PVP';
    publicLobbyEntryButton.querySelector('.public-lobby-entry-label').textContent =
        publicMode ? 'Back to 3o5 lobby' : 'Join public lobbies';
    publicLobbyEntryButton.setAttribute(
        'aria-label',
        publicMode ? 'Return to the Best of 5 lobby' : 'Browse public lobbies'
    );
    publicLobbyBrowser.hidden = !publicMode;
    if (!publicMode && publicLobbyRefreshTimer) {
        window.clearTimeout(publicLobbyRefreshTimer);
        publicLobbyRefreshTimer = null;
    }
    document.getElementById('modePicker').hidden = publicMode;
    document.getElementById('publicMatchHint').hidden = !publicMode;
    document.getElementById('onlineStatus').hidden = !publicMode;
    document.getElementById('endlessModeLabel').hidden = publicMode;
    document.getElementById('endlessMode').disabled = publicMode;
    document.getElementById('bestOf5Mode').checked = true;
    document.getElementById('bestOf5Mode').disabled = publicMode;
    document.getElementById('wagerInput').min = publicMode ? '11' : '1';
    document.getElementById('wagerInput').max = publicMode ? '100000000' : '100000';
    document.querySelector('.score-computer .score-label').textContent =
        publicMode ? 'OPPONENT' : 'COMPUTER';
    document.querySelector('.score-computer .score-caption').textContent =
        publicMode ? 'OPPONENT SCORE' : 'CPU SCORE';
    document.getElementById('opponentLabel').textContent =
        publicMode ? 'OPPONENT' : 'THE MACHINE';
    document.getElementById('computerImg').alt =
        publicMode ? "Opponent's choice" : 'Computer choice';
    document.querySelector('.fighter-tag-cpu').textContent =
        publicMode ? 'PLAYER 2' : 'CPU';
    document.getElementById('opponentMoveCaption').textContent =
        publicMode ? "OPPONENT'S MOVE" : "COMPUTER'S MOVE";
    document.querySelector('.matchup-explainer').textContent = publicMode
        ? "Your move is revealed against your opponent's move."
        : 'Your move is revealed against the computer’s move.';
    document.getElementById('battleStage').setAttribute(
        'aria-label',
        publicMode
            ? 'Your move versus your opponent’s move'
            : "Your move versus the computer's move"
    );
    document.querySelector('.arena-title').textContent =
        publicMode ? 'Find a challenger' : 'Choose your attack';
    document.querySelector('.arena-instructions').textContent = publicMode
        ? 'Challenge someone in the live lobby or search for a random opponent, then lock in your moves.'
        : 'Click rock, paper, or scissors below. Then see how your move matches up against the computer.';
    document.querySelector('.rail-note span:last-child').textContent = publicMode
        ? 'PUBLIC LOBBY — FIRST TO 3 WINS'
        : 'CHOOSE ENDLESS OR FIRST TO 3 ROUND WINS';
    document.getElementById('onlineStatus').textContent = publicMode
        ? 'Choose your own stake of at least 11 Carmichaels. It does not need to match your opponent’s.'
        : '';
    document.getElementById('confirmOnlineChoice').hidden = true;
    document.getElementById('confirmOnlineChoice').disabled = true;
    document.getElementById('choiceButtons').classList.remove('d-none');
    document.getElementById('winBanner').classList.add('d-none');
    choiceButtons.forEach((button) => {
        button.disabled = publicMode;
    });
    updateWagerControls();
    if (publicMode) {
        document.getElementById('roundResult').textContent =
            'Find a public match to start playing against another person.';
        if (accountIsAuthenticated || guestNameChosen) {
            void refreshPublicLobbyPlayers();
        }
        if (publicLobbyMatchId) {
            void resumePublicLobbyMatch();
        }
    } else {
        document.getElementById('roundResult').textContent =
            'Choose one attack above to start your round.';
    }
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
        guestNameChosen = true;
        setPlayerName(event.detail.displayName);
        if (nameDialog.open) {
            nameDialog.close();
        }
        return;
    }
    setPlayerName('Player');
});

window.addEventListener('wallet:balance', function (event) {
    document.getElementById('headerBalance').textContent =
        Number(event.detail.balance).toLocaleString();
});

playModeDialog.addEventListener('cancel', (event) => event.preventDefault());

playComputerOption.addEventListener('click', function () {
    playModeDialog.close();
    configurePlayMode('computer');
    if (!accountIsAuthenticated && !guestNameChosen) {
        nameDialog.showModal();
        nameInput.focus();
    }
});

playPublicOption.addEventListener('click', function () {
    playModeDialog.close();
    configurePlayMode('public');
    if (!accountIsAuthenticated && !guestNameChosen) {
        nameDialog.showModal();
        nameInput.focus();
    }
});

publicLobbyEntryButton.addEventListener('click', function () {
    if (selectedPlayMode === 'public') {
        void returnToComputerMode();
        return;
    }

    configurePlayMode('public');
    if (!accountIsAuthenticated && !guestNameChosen) {
        nameDialog.showModal();
        nameInput.focus();
    }
});

document.getElementById('instructionsStart').addEventListener('click', function () {
    instructionsDialog.close();
});

document.getElementById('instructionsSkip').addEventListener('click', function () {
    instructionsDialog.close();
});

howToPlayButton.addEventListener('click', function () {
    if (!initialModeFlowStarted) {
        initialModeFlowStarted = true;
        returnToModeAfterGuide = true;
    }
    openHowToPlayGuide();
});

instructionsDialog.addEventListener('close', function () {
    markFirstTimeGuideSeen();
    if (returnToModeAfterGuide) {
        returnToModeAfterGuide = false;
        continueToNameEntry();
    }
});

window.setTimeout(function () {
    if (initialModeFlowStarted) return;
    initialModeFlowStarted = true;
    if (isFirstTimeVisitor) {
        returnToModeAfterGuide = true;
        openHowToPlayGuide();
    } else {
        continueToNameEntry();
    }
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

function setYourTurnCue(visible, message = '') {
    const moveSelector = document.getElementById('choiceButtons');
    const banner = document.getElementById('yourTurnBanner');
    banner.hidden = !visible;
    moveSelector.classList.toggle('is-your-turn', visible);
    if (message) {
        document.getElementById('yourTurnMessage').textContent = message;
    }
}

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

function updatePublicMatchButton() {
    const startButton = document.getElementById('startMatchButton');
    const wagerInput = document.getElementById('wagerInput');
    const searching = publicLobbyState === 'searching';
    const active = publicLobbyState === 'active';
    startButton.disabled = active || publicJoinPending || publicChallengePending;
    publicLobbyEntryButton.disabled = active || publicJoinPending || publicChallengePending;
    startButton.firstChild.textContent = searching
        ? publicJoinPending ? 'Joining lobby ' : 'Cancel search '
        : active
            ? 'Match in progress '
            : publicLobbyState === 'complete'
                ? 'Find another opponent '
                : 'Find opponent ';
    wagerInput.disabled = searching || active || publicChallengePending;
}

function renderPublicLobbyPlayers(players) {
    publicLobbyPlayers = Array.isArray(players) ? players : [];
    publicLobbyList.replaceChildren();

    if (!publicLobbyPlayers.length) {
        publicLobbyListStatus.textContent = 'No other players are searching right now.';
        return;
    }

    publicLobbyListStatus.textContent =
        `${publicLobbyPlayers.length} player${publicLobbyPlayers.length === 1 ? '' : 's'} looking for a match`;
    const wagerValue = document.getElementById('wagerInput').value.trim();
    const selectedWager = Number(wagerValue);
    publicLobbyPlayers.forEach((player) => {
        const row = document.createElement('article');
        row.className = 'public-lobby-player';

        const copy = document.createElement('div');
        copy.className = 'public-lobby-player-copy';
        const name = document.createElement('strong');
        name.textContent = player.player_name || 'Player';
        const wager = Number(player.wager);
        const details = document.createElement('span');
        details.textContent = `Best of 5 · Their stake: ${wager.toLocaleString()} Carmichaels`;
        copy.append(name, details);

        const challengeButton = document.createElement('button');
        challengeButton.className = 'public-lobby-challenge';
        challengeButton.type = 'button';
        challengeButton.dataset.matchId = player.match_id;
        const wagerIsValid = wagerValue !== '' &&
            Number.isInteger(selectedWager) &&
            selectedWager >= 11 &&
            selectedWager <= 100000000;
        challengeButton.textContent = 'Challenge';
        challengeButton.disabled = !wagerIsValid ||
            publicChallengePending ||
            publicJoinPending ||
            publicLobbyState === 'active';
        if (!wagerIsValid) {
            challengeButton.title = 'Choose a whole-number stake from 11 to 100,000,000.';
        } else {
            challengeButton.title = 'Your stake can differ from this player’s stake.';
        }

        row.append(copy, challengeButton);
        publicLobbyList.appendChild(row);
    });
}

function schedulePublicLobbyRefresh() {
    if (publicLobbyRefreshTimer) {
        window.clearTimeout(publicLobbyRefreshTimer);
    }
    if (selectedPlayMode !== 'public' || publicLobbyState === 'active') return;
    publicLobbyRefreshTimer = window.setTimeout(() => {
        void refreshPublicLobbyPlayers();
    }, 5000);
}

async function refreshPublicLobbyPlayers() {
    if (selectedPlayMode !== 'public' ||
        publicLobbyState === 'active' ||
        publicLobbyRefreshInProgress) return;
    publicLobbyRefreshInProgress = true;
    refreshPublicLobbyButton.disabled = true;
    try {
        const players = await window.getPublicLobbyPlayers(playerName);
        renderPublicLobbyPlayers(players);
    } catch (error) {
        console.error('Unable to load public lobby players.', error);
        publicLobbyListStatus.textContent =
            'Could not load players. Check the Supabase setup and refresh the list.';
    } finally {
        publicLobbyRefreshInProgress = false;
        refreshPublicLobbyButton.disabled = false;
        schedulePublicLobbyRefresh();
    }
}

function rememberPublicMatch(match) {
    publicLobbyMatchId = match.match_id;
    publicPlayerId = match.player_id;
    publicPlayerIsGuest = match.is_guest;
    activeWager = Number(match.wager);
    lastPublicRoundShown = 0;
    onlineChoiceSubmitted = false;
    pendingOnlineChoice = null;
    try {
        window.sessionStorage.setItem('neonArenaPublicMatchId', publicLobbyMatchId);
        window.sessionStorage.setItem('neonArenaPublicMatchIsGuest', String(publicPlayerIsGuest));
    } catch (error) {
        console.warn('Public match cannot be restored after a page refresh.', error);
    }
}

async function challengePublicPlayer(matchId) {
    if (publicChallengePending || publicJoinPending || publicLobbyState === 'active') return;
    const wagerValue = document.getElementById('wagerInput').value.trim();
    const wager = Number(wagerValue);
    if (wagerValue === '' || !Number.isInteger(wager) || wager < 11 || wager > 100000000) {
        document.getElementById('onlineStatus').textContent =
            'Choose a whole-number stake from 11 to 100,000,000.';
        return;
    }

    publicChallengePending = true;
    document.getElementById('onlineStatus').textContent = 'Sending your challenge...';
    updatePublicMatchButton();
    renderPublicLobbyPlayers(publicLobbyPlayers);
    try {
        const match = await window.challengePublicLobbyPlayer(matchId, wager, playerName);
        if (match.status !== 'active') {
            document.getElementById('onlineStatus').textContent =
                `${match.opponent_name || 'That player'} is no longer available. Refresh the lobby and try another player.`;
            void refreshPublicLobbyPlayers();
            return;
        }

        rememberPublicMatch(match);
        activatePublicMatch(match);
        updateWagerControls();
        schedulePublicMatchPoll();
    } catch (error) {
        console.error('Unable to challenge the selected public player.', error);
        document.getElementById('onlineStatus').textContent =
            error.message || 'The challenge could not be sent. Refresh the lobby and try again.';
        void refreshPublicLobbyPlayers();
    } finally {
        publicChallengePending = false;
        updateWagerControls();
        renderPublicLobbyPlayers(publicLobbyPlayers);
    }
}

async function returnToComputerMode() {
    if (publicLobbyState === 'active' || publicJoinPending || publicChallengePending) return;
    publicLobbyEntryButton.disabled = true;
    try {
        if (publicLobbyState === 'searching' && publicLobbyMatchId) {
            await window.cancelPublicLobbyMatch(publicLobbyMatchId, publicPlayerIsGuest);
        }

        if (publicPollTimer) {
            window.clearTimeout(publicPollTimer);
            publicPollTimer = null;
        }
        if (publicLobbyRefreshTimer) {
            window.clearTimeout(publicLobbyRefreshTimer);
            publicLobbyRefreshTimer = null;
        }
        publicLobbyState = 'idle';
        publicLobbyMatchId = null;
        publicPlayerId = null;
        publicJoinPending = false;
        try {
            window.sessionStorage.removeItem('neonArenaPublicMatchId');
            window.sessionStorage.removeItem('neonArenaPublicMatchIsGuest');
        } catch (error) {
            console.warn('Public match could not be cleared from this browser.', error);
        }
        configurePlayMode('computer');
    } catch (error) {
        console.error('Unable to leave the public lobby.', error);
        await pollPublicMatch();
        if (publicLobbyState !== 'active') {
            document.getElementById('onlineStatus').textContent =
                error.message || 'Could not leave the public lobby. Try again.';
        }
    } finally {
        publicLobbyEntryButton.disabled =
            publicLobbyState === 'active' || publicJoinPending || publicChallengePending;
    }
}

function schedulePublicMatchPoll() {
    if (publicPollTimer) {
        window.clearTimeout(publicPollTimer);
    }
    if (!publicLobbyMatchId || !['searching', 'active'].includes(publicLobbyState)) return;
    publicPollTimer = window.setTimeout(pollPublicMatch, 1200);
}

function updatePublicScore(data) {
    playerWins = Number(data.your_score) || 0;
    computerWins = Number(data.opponent_score) || 0;
    document.getElementById('playerScore').textContent = String(playerWins);
    document.getElementById('computerScore').textContent = String(computerWins);
    if (data.opponent_name) {
        document.getElementById('opponentLabel').textContent = data.opponent_name;
    }
}

function setPublicPlayerMoveControls(enabled) {
    choiceButtons.forEach((button) => {
        button.disabled = !enabled;
    });
    document.getElementById('confirmOnlineChoice').hidden = true;
    document.getElementById('confirmOnlineChoice').disabled = true;
}

function activatePublicMatch(data) {
    const newlyActive = publicLobbyState !== 'active';
    const hasUnseenRound = Number(data.completed_round) > lastPublicRoundShown;
    publicLobbyState = 'active';
    publicJoinPending = false;
    publicLobbyBrowser.hidden = true;
    if (publicLobbyRefreshTimer) {
        window.clearTimeout(publicLobbyRefreshTimer);
        publicLobbyRefreshTimer = null;
    }
    activeGameMode = 'best-of-5';
    activeWager = Number(data.wager) || 0;
    if (data.player_id) publicPlayerId = data.player_id;
    if (typeof data.is_guest === 'boolean') publicPlayerIsGuest = data.is_guest;
    updatePublicScore(data);
    if (newlyActive) {
        lastPublicRoundShown = 0;
        onlineChoiceSubmitted = false;
        pendingOnlineChoice = null;
        document.getElementById('winBanner').classList.add('d-none');
        document.getElementById('choiceButtons').classList.remove('d-none');
        playerImage.src = 'images/mystery.svg';
        computerImage.src = 'images/mystery.svg';
        playerImage.alt = 'Your move';
        computerImage.alt = 'Opponent move';
    }

    if (data.your_move_submitted) {
        onlineChoiceSubmitted = true;
        pendingOnlineChoice = null;
        setPublicPlayerMoveControls(false);
    } else if (publicMoveSubmitting || hasUnseenRound) {
        onlineChoiceSubmitted = publicMoveSubmitting;
        setPublicPlayerMoveControls(false);
    } else if (data.status !== 'completed') {
        onlineChoiceSubmitted = false;
        choiceButtons.forEach((button) => {
            button.disabled = false;
        });
    }

    if (data.opponent_name) {
        document.getElementById('onlineStatus').textContent =
            data.your_move_submitted
                ? 'Your move is locked in. Waiting for your opponent to choose theirs...'
                : data.opponent_move_submitted
                    ? `${data.opponent_name} has locked in a move. Choose yours and confirm it.`
                    : `Matched with ${data.opponent_name}. Choose a move, then confirm it.`;
    } else {
        document.getElementById('onlineStatus').textContent =
            'Opponent found. Choose a move, then confirm it.';
    }
    document.getElementById('roundResult').textContent = 'First to 3 round wins takes the match.';
    updatePublicMatchButton();
}

async function showPublicRoundResult(data) {
    lastPublicRoundShown = Number(data.completed_round);
    updatePublicScore(data);
    pendingOnlineChoice = null;
    onlineChoiceSubmitted = false;
    const playerMove = data.last_your_move;
    const opponentMove = data.last_opponent_move;
    playerImage.src = choiceImages[artworkStyle][playerMove];
    playerImage.alt = `${playerMove} chosen by ${playerName}`;
    computerImage.src = choiceImages[artworkStyle][opponentMove];
    computerImage.alt = `${opponentMove} chosen by ${data.opponent_name || 'the opponent'}`;

    try {
        await Promise.all([playerImage.decode(), computerImage.decode()]);
    } catch (error) {
        console.error('Unable to load public match move images.', error);
        document.getElementById('roundResult').textContent =
            'The round finished, but a move image could not be loaded.';
    }

    const outcome = data.last_outcome === 'win'
        ? 'player-win'
        : data.last_outcome === 'loss'
            ? 'computer-win'
            : 'tie';
    const animateBattle = battleAnimations &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    clearBattleAnimation();
    if (animateBattle) {
        document.body.classList.add('battle-active');
        battleStage.classList.add(`is-${outcome}`);
        await new Promise((resolve) => window.setTimeout(resolve, 420));
        document.body.classList.add('battle-flash');
        battleStage.classList.add('battle-impact');
        createSparks();
        await new Promise((resolve) => window.setTimeout(resolve, 830));
        document.body.classList.remove('battle-active', 'battle-flash');
    }

    document.getElementById('roundResult').textContent =
        outcome === 'player-win'
            ? 'You won that round!'
            : outcome === 'computer-win'
                ? 'Your opponent won that round.'
                : 'Tie round — no point awarded.';
    setPublicPlayerMoveControls(false);
    onlineStatusForNextRound(data);
}

function onlineStatusForNextRound(data) {
    if (data.status === 'completed') {
        finishPublicMatch(data);
        return;
    }
    document.getElementById('onlineStatus').textContent =
        `Round ${Number(data.completed_round) + 1} of your Best of 5. Choose and confirm your next move.`;
    choiceButtons.forEach((button) => {
        button.disabled = false;
    });
}

function finishPublicMatch(data) {
    publicLobbyState = 'complete';
    publicLobbyMatchId = null;
    publicLobbyBrowser.hidden = false;
    if (publicPollTimer) {
        window.clearTimeout(publicPollTimer);
        publicPollTimer = null;
    }
    try {
        window.sessionStorage.removeItem('neonArenaPublicMatchId');
        window.sessionStorage.removeItem('neonArenaPublicMatchIsGuest');
    } catch (error) {
        console.warn('Completed public match could not be cleared from this browser.', error);
    }
    document.getElementById('choiceButtons').classList.add('d-none');
    document.getElementById('confirmOnlineChoice').hidden = true;
    document.getElementById('winBanner').classList.remove('d-none');
    document.getElementById('winMessage').textContent =
        `${data.winner_name || 'A player'} wins the public match ${data.your_score}-${data.opponent_score}!`;
    document.getElementById('roundResult').textContent = data.you_won_match
        ? `You won! Your wager payout was added to your balance.`
        : 'Match complete. Your wager has been settled.';
    document.getElementById('onlineStatus').textContent =
        data.you_won_match
            ? 'You won the match and your payout has been credited, including any active Money boost.'
            : 'The match is over. Start a new search whenever you are ready.';
    window.dispatchEvent(new Event('game:quests-changed'));
    updatePublicMatchButton();
    void refreshPublicLobbyPlayers();
}

async function pollPublicMatch() {
    if (!publicLobbyMatchId || !['searching', 'active'].includes(publicLobbyState)) return;
    if (publicPollInProgress) {
        schedulePublicMatchPoll();
        return;
    }
    publicPollInProgress = true;
    const polledMatchId = publicLobbyMatchId;
    try {
        const status = await window.getPublicLobbyStatus(polledMatchId, publicPlayerIsGuest);
        if (publicLobbyMatchId !== polledMatchId) return;
        if (status.player_id) publicPlayerId = status.player_id;
        if (typeof status.is_guest === 'boolean') publicPlayerIsGuest = status.is_guest;

        if (status.status === 'cancelled') {
            publicLobbyState = 'idle';
            publicJoinPending = false;
            publicLobbyMatchId = null;
            publicLobbyBrowser.hidden = true;
            try {
                window.sessionStorage.removeItem('neonArenaPublicMatchId');
                window.sessionStorage.removeItem('neonArenaPublicMatchIsGuest');
            } catch (error) {
                console.warn('Cancelled public match could not be cleared from this browser.', error);
            }
            document.getElementById('onlineStatus').textContent =
                status.cancel_reason === 'opponent_insufficient_balance'
                    ? 'A queued player no longer had enough balance. Search again to find another opponent.'
                    : status.cancel_reason === 'inactive_timeout'
                        ? 'The match timed out after 5 minutes without a move. Both wagers were refunded.'
                        : status.cancel_reason === 'search_timeout'
                            ? 'Your lobby search expired after 5 minutes. Search again to join the lobby.'
                            : status.cancel_reason === 'below_minimum_wager'
                                ? 'Public lobby stakes must be at least 11 Carmichaels. Join again with a higher stake.'
                            : 'Lobby search cancelled.';
            updateWagerControls();
            if (selectedPlayMode === 'public') {
                publicLobbyBrowser.hidden = false;
                void refreshPublicLobbyPlayers();
            }
            return;
        }

        if (status.status === 'waiting') {
            publicLobbyState = 'searching';
            publicJoinPending = false;
            updatePublicMatchButton();
            renderPublicLobbyPlayers(publicLobbyPlayers);
            document.getElementById('onlineStatus').textContent =
                `Searching public lobbies with your ${Number(status.wager).toLocaleString()}-Carmichael stake. Your balance is only charged when matched.`;
            schedulePublicMatchPoll();
            return;
        }

        activatePublicMatch(status);
        if (Number(status.completed_round) > lastPublicRoundShown) {
            await showPublicRoundResult(status);
        }
        if (status.status === 'completed') {
            finishPublicMatch(status);
            return;
        }
        if (status.your_move_submitted) {
            onlineChoiceSubmitted = true;
            pendingOnlineChoice = null;
            setPublicPlayerMoveControls(false);
            document.getElementById('onlineStatus').textContent = status.opponent_move_submitted
                ? 'Both moves are locked. Revealing the round...'
                : 'Your move is locked in. Waiting for your opponent to choose theirs...';
        } else if (status.opponent_move_submitted) {
            document.getElementById('onlineStatus').textContent =
                `${status.opponent_name} has locked in a move. Choose yours and confirm it.`;
        }
        schedulePublicMatchPoll();
    } catch (error) {
        if (publicLobbyMatchId !== polledMatchId) return;
        console.error('Unable to refresh public match status.', error);
        publicJoinPending = false;
        updatePublicMatchButton();
        renderPublicLobbyPlayers(publicLobbyPlayers);
        document.getElementById('onlineStatus').textContent =
            'Lost connection to the lobby. Retrying...';
        schedulePublicMatchPoll();
    } finally {
        publicPollInProgress = false;
    }
}

async function resumePublicLobbyMatch() {
    if (!publicLobbyMatchId) return;
    publicLobbyState = 'searching';
    publicJoinPending = true;
    document.getElementById('onlineStatus').textContent = 'Reconnecting to your public match...';
    updatePublicMatchButton();
    renderPublicLobbyPlayers(publicLobbyPlayers);
    await pollPublicMatch();
}

async function startPublicLobbySearch() {
    if (publicLobbyState === 'searching') {
        try {
            await window.cancelPublicLobbyMatch(publicLobbyMatchId, publicPlayerIsGuest);
            publicLobbyState = 'idle';
            publicLobbyMatchId = null;
            if (publicPollTimer) window.clearTimeout(publicPollTimer);
            try {
                window.sessionStorage.removeItem('neonArenaPublicMatchId');
                window.sessionStorage.removeItem('neonArenaPublicMatchIsGuest');
            } catch (error) {
                console.warn('Cancelled public match could not be cleared from this browser.', error);
            }
            document.getElementById('onlineStatus').textContent = 'Lobby search cancelled.';
        } catch (error) {
            console.error('Unable to cancel the public lobby search.', error);
            document.getElementById('onlineStatus').textContent =
                error.message || 'The lobby search could not be cancelled.';
        }
        updateWagerControls();
        void refreshPublicLobbyPlayers();
        return;
    }

    if (publicLobbyState === 'active') return;
    const wagerValue = document.getElementById('wagerInput').value.trim();
    const wager = Number(wagerValue);
    if (wagerValue === '' || !Number.isInteger(wager) || wager < 11 || wager > 100000000) {
        document.getElementById('onlineStatus').textContent =
            'Choose a whole-number stake from 11 to 100,000,000.';
        return;
    }

    publicLobbyState = 'searching';
    publicJoinPending = true;
    document.getElementById('winBanner').classList.add('d-none');
    document.getElementById('choiceButtons').classList.remove('d-none');
    document.getElementById('playerScore').textContent = '0';
    document.getElementById('computerScore').textContent = '0';
    playerWins = 0;
    computerWins = 0;
    playerImage.src = 'images/mystery.svg';
    computerImage.src = 'images/mystery.svg';
    document.getElementById('onlineStatus').textContent =
        'Joining the public lobby...';
    updatePublicMatchButton();
    renderPublicLobbyPlayers(publicLobbyPlayers);
    try {
        const match = await window.findPublicLobbyMatch(wager, playerName);
        publicJoinPending = false;
        rememberPublicMatch(match);
        if (match.status === 'active') {
            activatePublicMatch(match);
        } else {
            document.getElementById('onlineStatus').textContent =
                `Searching public lobbies with your ${wager.toLocaleString()}-Carmichael stake. Your balance is only charged when matched.`;
            renderPublicLobbyPlayers(publicLobbyPlayers);
        }
        updateWagerControls();
        void refreshPublicLobbyPlayers();
        schedulePublicMatchPoll();
    } catch (error) {
        console.error('Unable to join public matchmaking.', error);
        publicJoinPending = false;
        publicLobbyState = 'idle';
        document.getElementById('onlineStatus').textContent =
            error.message || 'Could not join the public lobby.';
        updateWagerControls();
        renderPublicLobbyPlayers(publicLobbyPlayers);
    }
}

function selectPublicMove(move) {
    if (publicLobbyState !== 'active' || onlineChoiceSubmitted) return;
    pendingOnlineChoice = move;
    playerImage.src = choiceImages[artworkStyle][move];
    playerImage.alt = `${move} selected by ${playerName}, awaiting confirmation`;
    document.getElementById('confirmOnlineChoice').hidden = false;
    document.getElementById('confirmOnlineChoice').disabled = false;
    document.getElementById('onlineStatus').textContent =
        `${move[0].toUpperCase()}${move.slice(1)} selected. Confirm it to lock in your move and wait for your opponent.`;
}

async function confirmPublicMove() {
    if (publicLobbyState !== 'active' || !pendingOnlineChoice || onlineChoiceSubmitted) return;
    const move = pendingOnlineChoice;
    onlineChoiceSubmitted = true;
    publicMoveSubmitting = true;
    pendingOnlineChoice = null;
    setPublicPlayerMoveControls(false);
    document.getElementById('onlineStatus').textContent =
        'Move locked. Waiting for your opponent to choose theirs...';
    try {
        await window.submitPublicLobbyMove(publicLobbyMatchId, move, publicPlayerIsGuest);
    } catch (error) {
        console.error('Unable to submit your public match move.', error);
        document.getElementById('onlineStatus').textContent =
            error.message || 'Your move could not be submitted. Checking the match state...';
    } finally {
        publicMoveSubmitting = false;
    }
    await pollPublicMatch();
}

// Resolve a round only after its battle animation has finished.
async function playRound(playerChoice){
    if (selectedPlayMode === 'public') {
        selectPublicMove(playerChoice);
        return;
    }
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
    setYourTurnCue(false);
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

    const luckBoost = activeBoosts.find((boost) => boost.boost_type === 'luck');
    const luckWinChance = Number(luckBoost?.boost_value);
    const luckActive = Boolean(luckBoost) && luckWinChance > 1 / 3;
    let computerChoice;
    if (luckActive) {
        const roll = Math.random();
        const tieThreshold = luckWinChance + (1 - luckWinChance) / 2;
        computerChoice = roll < luckWinChance
            ? winningChoices[playerChoice]
            : roll < tieThreshold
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
        if (matchStarted && activeGameMode === 'best-of-5') {
            setYourTurnCue(true, 'Your move could not load. Choose again to retry this round.');
        }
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
        setYourTurnCue(false);
        const winner = playerWins === winTarget ? playerName : "Computer";
        document.getElementById('winMessage').textContent =
            winner + " wins the series " + playerWins + "-" + computerWins + "!";
        document.getElementById('winBanner').classList.remove('d-none');
        document.getElementById('choiceButtons').classList.add('d-none');
        settleActiveMatch(playerWins === winTarget ? 'win' : 'loss');
    } else if (matchStarted && activeGameMode === 'best-of-5') {
        setYourTurnCue(true, 'Round complete. Choose your next move!');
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
    if (selectedPlayMode === 'public') {
        await startPublicLobbySearch();
        return;
    }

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
    button.setAttribute('aria-busy', 'true');
    button.firstChild.textContent = 'Starting match... ';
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
            `Match started. Wager: ${wager.toLocaleString()} Carmichaels. Choose your move now.`;
        setYourTurnCue(true, 'Your wager is in. Choose rock, paper, or scissors to play your first round.');
    } catch (error) {
        setYourTurnCue(false);
        console.error('Unable to start wagered match.', error);
        document.getElementById('roundResult').textContent =
            error.message || 'Unable to start the wagered match.';
        activeMatchId = null;
    } finally {
        button.removeAttribute('aria-busy');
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
    const publicMode = selectedPlayMode === 'public';
    const wagerField = document.getElementById('wagerField');
    const wagerInput = document.getElementById('wagerInput');
    const startButton = document.getElementById('startMatchButton');
    publicLobbyEntryButton.hidden =
        !publicMode && (endlessSelected || matchStarted);
    const modeInputs = document.querySelectorAll('input[name="gameMode"]');
    modeInputs.forEach((input) => {
        input.disabled = matchStarted || publicMode;
    });
    wagerField.classList.toggle('is-disabled', endlessSelected && !publicMode);
    wagerInput.disabled = publicMode
        ? ['searching', 'active'].includes(publicLobbyState)
        : endlessSelected || matchStarted;
    startButton.disabled = matchStarted && activeGameMode !== 'endless';
    document.getElementById('wagerLabel').textContent =
        publicMode
            ? 'YOUR MATCH STAKE · CARMICHAELS'
            : endlessSelected ? 'NO WAGER' : 'WAGER · CARMICHAELS';
    if (publicMode) {
        updatePublicMatchButton();
        return;
    }
    startButton.firstChild.textContent = matchStarted
        ? activeGameMode === 'endless' ? 'End endless ' : 'Match in progress '
        : endlessSelected ? 'Start endless ' : 'Start match ';
    startButton.title = matchStarted && activeGameMode !== 'endless'
        ? 'Your wagered match is in progress. Choose a move to continue.'
        : '';
    if (!matchStarted) {
        document.querySelector('.arena-stamp strong').textContent =
            endlessSelected ? '∞' : 'BO5';
    }
}

updateWagerControls();
refreshPublicLobbyButton.addEventListener('click', function () {
    if (publicLobbyRefreshTimer) {
        window.clearTimeout(publicLobbyRefreshTimer);
        publicLobbyRefreshTimer = null;
    }
    void refreshPublicLobbyPlayers();
});
publicLobbyList.addEventListener('click', function (event) {
    if (!(event.target instanceof Element)) return;
    const challengeButton = event.target.closest('button[data-match-id]');
    if (!challengeButton || challengeButton.disabled) return;
    void challengePublicPlayer(challengeButton.dataset.matchId);
});
document.getElementById('wagerInput').addEventListener('input', function () {
    renderPublicLobbyPlayers(publicLobbyPlayers);
});
document.getElementById('confirmOnlineChoice').addEventListener('click', confirmPublicMove);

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
    setYourTurnCue(false);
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
