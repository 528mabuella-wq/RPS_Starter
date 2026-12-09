import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.120.0';

const accountDialog = document.getElementById('accountDialog');
const accountMessage = document.getElementById('accountMessage');
const accountSignedOut = document.getElementById('accountSignedOut');
const accountSignedIn = document.getElementById('accountSignedIn');
const accountEmail = document.getElementById('accountEmail');
const profileName = document.getElementById('profileName');
const accountBalance = document.getElementById('accountBalance');
const transactionList = document.getElementById('transactionList');
const signInTab = document.getElementById('signInTab');
const signUpTab = document.getElementById('signUpTab');
const signInForm = document.getElementById('signInForm');
const signUpForm = document.getElementById('signUpForm');
const profileForm = document.getElementById('profileForm');
const marketplaceDialog = document.getElementById('marketplaceDialog');
const storageDialog = document.getElementById('storageDialog');
const dailyRewardsDialog = document.getElementById('dailyRewardsDialog');
const questBoardDialog = document.getElementById('questBoardDialog');
const recoveryDialog = document.getElementById('recoveryDialog');
const marketplaceGrid = document.getElementById('marketplaceGrid');
const marketplaceMessage = document.getElementById('marketplaceMessage');
const storageGrid = document.getElementById('storageGrid');
const storageMessage = document.getElementById('storageMessage');
const storageActiveBoosts = document.getElementById('storageActiveBoosts');
const activeBoostHud = document.getElementById('activeBoostHud');
const dailyRewardButton = document.getElementById('dailyRewardButton');
const dailyRewardButtonTitle = document.getElementById('dailyRewardButtonTitle');
const dailyRewardButtonStatus = document.getElementById('dailyRewardButtonStatus');
const dailyRewardReadyBadge = document.getElementById('dailyRewardReadyBadge');
const questBoardButton = document.getElementById('questBoardButton');
const questBoardButtonTitle = document.getElementById('questBoardButtonTitle');
const questBoardButtonStatus = document.getElementById('questBoardButtonStatus');
const questBoardBadge = document.getElementById('questBoardBadge');
const questBoardStatus = document.getElementById('questBoardStatus');
const questBoardMessage = document.getElementById('questBoardMessage');
const questBoardGrid = document.getElementById('questBoardGrid');
const questBoardSignIn = document.getElementById('questBoardSignIn');
const dailyRewardsCycle = document.getElementById('dailyRewardsCycle');
const dailyRewardsStatus = document.getElementById('dailyRewardsStatus');
const dailyRewardsMessage = document.getElementById('dailyRewardsMessage');
const dailyRewardsGrid = document.getElementById('dailyRewardsGrid');
const dailyRewardsClaim = document.getElementById('dailyRewardsClaim');
const dailyRewardsSignIn = document.getElementById('dailyRewardsSignIn');
const recoveryBalance = document.getElementById('recoveryBalance');
const recoveryCoin = document.getElementById('recoveryCoin');
const recoveryCoinSide = document.getElementById('recoveryCoinSide');
const recoveryFlipButton = document.getElementById('recoveryFlipButton');
const recoveryMessage = document.getElementById('recoveryMessage');
const recoveryStatus = document.getElementById('recoveryStatus');
const recoveryChoices = document.querySelector('.recovery-choices');
const recoverySignIn = document.getElementById('recoverySignIn');
const themesTab = document.getElementById('themesTab');
const bannersTab = document.getElementById('bannersTab');
const boostsTab = document.getElementById('boostsTab');
const featuredTab = document.getElementById('featuredTab');
const shopCountdown = document.getElementById('shopCountdown');
const marketplaceBalance = document.getElementById('marketplaceBalance');
const marketplaceSearch = document.getElementById('marketplaceSearch');
const featuredBanner = document.getElementById('featuredBanner');
const boostsExplainer = document.getElementById('boostsExplainer');
const profileMatches = document.getElementById('profileMatches');
const profileWins = document.getElementById('profileWins');
const profileLosses = document.getElementById('profileLosses');
const profileTies = document.getElementById('profileTies');
const equippedItems = document.getElementById('equippedItems');
const equippedPlayerBanner = document.getElementById('equippedPlayerBanner');
const equippedBannerName = document.getElementById('equippedBannerName');
const profileInventory = document.getElementById('profileInventory');
const profileMatchHistory = document.getElementById('profileMatchHistory');
const leaderboardDialog = document.getElementById('leaderboardDialog');
const leaderboardList = document.getElementById('leaderboardList');
const leaderboardMessage = document.getElementById('leaderboardMessage');
let supabaseClient;
let currentUser = null;
let currentDisplayName = '';
let currentBalance = 1000;
let marketplaceItems = [];
let rotatingItems = [];
let ownedItemIds = new Set();
let marketplaceCategory = 'theme';
let marketplaceRarity = 'all';
let marketplaceSearchTerm = '';
let equippedTheme = null;
let equippedBanner = null;
let playerBoosts = [];
let activeBoosts = [];
let storageCategory = 'cosmetics';
let boostTimer = null;
let activeBoostHudTimer = null;
let boostExpiryRefreshPending = false;
let dailyRewardTrack = [];
let dailyRewardStatus = null;
let dailyRewardTimer = null;
let dailyRewardClockOffset = 0;
let dailyRewardStatusError = false;
let dailyQuestStatus = null;
let dailyQuestTimer = null;
let dailyQuestClockOffset = 0;
let dailyQuestStatusError = false;
let claimingQuestId = null;
let recoveryCountdownTimer = null;
let publicGuestToken = null;

try {
    publicGuestToken = window.localStorage.getItem('neonArenaPublicGuestToken');
} catch (error) {
    console.warn('Guest lobby token cannot be persisted in this browser.', error);
}

function setMessage(message, type = '') {
    accountMessage.textContent = message;
    accountMessage.className = `account-message${type ? ` is-${type}` : ''}`;
}

function setAccountState(user) {
    const changedUser = currentUser?.id !== user?.id;
    if (changedUser && user) {
        playerBoosts = [];
        activeBoosts = [];
        dailyRewardStatus = null;
        dailyRewardStatusError = false;
        dailyQuestStatus = null;
        dailyQuestStatusError = false;
        claimingQuestId = null;
        setQuestBoardMessage('');
        renderActiveBoostHud();
    }
    currentUser = user;
    if (changedUser && user) {
        renderDailyRewards();
        renderQuestBoard();
    }
    accountSignedOut.hidden = Boolean(user);
    accountSignedIn.hidden = !user;

    if (!user) {
        currentDisplayName = '';
        currentBalance = 1000;
        ownedItemIds = new Set();
        equippedTheme = null;
        equippedBanner = null;
        playerBoosts = [];
        activeBoosts = [];
        dailyRewardStatus = null;
        dailyRewardClockOffset = 0;
        dailyRewardStatusError = false;
        dailyQuestStatus = null;
        dailyQuestClockOffset = 0;
        dailyQuestStatusError = false;
        claimingQuestId = null;
        setDailyRewardMessage('');
        setQuestBoardMessage('');
        renderActiveBoostHud();
        renderDailyRewards();
        renderQuestBoard();
        accountBalance.textContent = '1000';
        updateMarketplaceBalance(1000);
        transactionList.innerHTML = '<p class="transaction-empty">Sign in to view transactions.</p>';
        profileMatches.textContent = '0';
        profileWins.textContent = '0';
        profileLosses.textContent = '0';
        profileTies.textContent = '0';
        equippedItems.innerHTML = '<p class="profile-empty">No cosmetics equipped.</p>';
        profileInventory.innerHTML = '<p class="profile-empty">No cosmetics owned.</p>';
        profileMatchHistory.innerHTML = '<p class="profile-empty">No matches played yet.</p>';
        loadLeaderboard();
        renderStorage();
        if (supabaseClient) {
            window.setTimeout(() => loadMarketplace(null), 0);
        }
        applyEquippedCosmetics();
        window.dispatchEvent(new CustomEvent('account:profile', {
            detail: { authenticated: false, displayName: '', carmichaels: 1000 }
        }));
    }
}

function formatCarmichaels(value) {
    return Number(value).toLocaleString();
}

function updateMarketplaceBalance(value) {
    if (marketplaceBalance) {
        marketplaceBalance.textContent = formatCarmichaels(value);
    }
}

function setDailyRewardMessage(message, type = '') {
    dailyRewardsMessage.textContent = message;
    dailyRewardsMessage.className =
        `daily-rewards-message${type ? ` is-${type}` : ''}`;
}

function formatDailyRewardCountdown(milliseconds) {
    const seconds = Math.max(0, Math.floor(milliseconds / 1000));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

function formatDailyRewardLabel(amount, item) {
    const currency = Number(amount) > 0
        ? `${formatCarmichaels(amount)} Carmichaels`
        : '';
    return [item?.name, currency].filter(Boolean).join(' + ');
}

function updateDailyRewardCountdown() {
    if (dailyRewardTimer) {
        window.clearInterval(dailyRewardTimer);
        dailyRewardTimer = null;
    }

    const update = () => {
        if (!currentUser) {
            dailyRewardButtonTitle.textContent = 'Daily rewards';
            dailyRewardButtonStatus.textContent = 'Sign in to start a 30-day reward track.';
            dailyRewardReadyBadge.textContent = 'SIGN IN';
            dailyRewardButton.classList.remove('is-ready');
            dailyRewardsStatus.textContent = 'Sign in to claim rewards and save your progress.';
            dailyRewardsClaim.hidden = true;
            dailyRewardsSignIn.hidden = false;
            return;
        }

        dailyRewardsClaim.hidden = false;
        dailyRewardsSignIn.hidden = true;
        if (!dailyRewardStatus) {
            if (dailyRewardStatusError) {
                dailyRewardButtonTitle.textContent = 'Daily rewards';
                dailyRewardButtonStatus.textContent = 'Status unavailable. Tap to retry.';
                dailyRewardReadyBadge.textContent = 'RETRY';
                dailyRewardReadyBadge.hidden = false;
                dailyRewardButton.classList.remove('is-ready');
                dailyRewardsStatus.textContent = 'Your reward status could not be loaded.';
                dailyRewardsClaim.disabled = true;
                dailyRewardsClaim.textContent = 'Rewards unavailable';
                return;
            }
            dailyRewardButtonTitle.textContent = 'Daily rewards';
            dailyRewardButtonStatus.textContent = 'Loading your reward status…';
            dailyRewardReadyBadge.textContent = '…';
            dailyRewardReadyBadge.hidden = false;
            dailyRewardButton.classList.remove('is-ready');
            dailyRewardsStatus.textContent = 'Loading your reward track…';
            dailyRewardsClaim.disabled = true;
            dailyRewardsClaim.textContent = 'Loading rewards…';
            return;
        }

        const day = Number(dailyRewardStatus.day_to_claim);
        const reward = Number(dailyRewardStatus.reward_amount);
        const rewardItem = dailyRewardTrack.find(
            (entry) => Number(entry.day_number) === day
        )?.reward_item;
        const rewardLabel = formatDailyRewardLabel(reward, rewardItem);
        const ready = Boolean(dailyRewardStatus.is_ready);
        const cycle = Number(dailyRewardStatus.cycle_number);
        const cycleComplete = Boolean(dailyRewardStatus.cycle_complete);
        const nextClaimAt = dailyRewardStatus.next_claim_at
            ? new Date(dailyRewardStatus.next_claim_at).getTime()
            : null;
        const remaining = nextClaimAt === null
            ? 0
            : nextClaimAt - (Date.now() + dailyRewardClockOffset);
        const countdown = formatDailyRewardCountdown(remaining);

        if (ready) {
            dailyRewardButtonTitle.textContent = 'Daily reward ready';
            dailyRewardButtonStatus.textContent =
                `Day ${day} · ${rewardLabel} waiting`;
            dailyRewardReadyBadge.textContent = 'READY';
            dailyRewardButton.classList.add('is-ready');
            dailyRewardsStatus.textContent =
                `Day ${day} is ready. Claim ${rewardLabel}.`;
            dailyRewardsClaim.disabled = dailyRewardTrack.length !== 30;
            dailyRewardsClaim.textContent = `Claim Day ${day}`;
        } else if (cycleComplete) {
            dailyRewardButtonTitle.textContent = 'Track complete';
            dailyRewardButtonStatus.textContent = `Next track in ${countdown}`;
            dailyRewardReadyBadge.textContent = 'DONE';
            dailyRewardButton.classList.remove('is-ready');
            dailyRewardsStatus.textContent =
                `All 30 days claimed. Cycle ${cycle} starts in ${countdown}.`;
            dailyRewardsClaim.disabled = true;
            dailyRewardsClaim.textContent = `Next cycle in ${countdown}`;
        } else {
            dailyRewardButtonTitle.textContent = 'Daily rewards';
            dailyRewardButtonStatus.textContent = `Day ${day} unlocks in ${countdown}`;
            dailyRewardReadyBadge.textContent = 'LOCKED';
            dailyRewardButton.classList.remove('is-ready');
            dailyRewardsStatus.textContent =
                `Day ${day} unlocks in ${countdown}.`;
            dailyRewardsClaim.disabled = true;
            dailyRewardsClaim.textContent = `Next reward in ${countdown}`;
        }

        dailyRewardReadyBadge.hidden = false;
        if (!ready && nextClaimAt !== null && remaining <= 0) {
            dailyRewardsStatus.textContent = 'Checking reward availability…';
            if (dailyRewardTimer) {
                window.clearInterval(dailyRewardTimer);
                dailyRewardTimer = null;
            }
            void loadDailyRewardStatus(currentUser);
        }
    };

    update();
    if (currentUser && dailyRewardStatus && !dailyRewardStatus.is_ready) {
        dailyRewardTimer = window.setInterval(update, 1000);
    }
}

function renderDailyRewardTrack() {
    dailyRewardsGrid.replaceChildren();
    if (!dailyRewardTrack.length) {
        const empty = document.createElement('p');
        empty.className = 'daily-rewards-empty';
        empty.textContent = 'The reward track is unavailable.';
        dailyRewardsGrid.appendChild(empty);
        return;
    }

    dailyRewardTrack.forEach((reward) => {
        const day = Number(reward.day_number);
        const amount = Number(reward.reward_amount);
        const rewardItem = reward.reward_item;
        const status = dailyRewardStatus;
        const claimed = Boolean(
            currentUser &&
            status &&
            day <= Number(status.last_claimed_day)
        );
        const isCurrentDay = Boolean(
            currentUser && status && day === Number(status.day_to_claim)
        );
        const isReady = isCurrentDay && Boolean(status.is_ready);
        const stateLabel = !currentUser
            ? 'SIGN IN'
            : claimed
                ? 'CLAIMED'
                : isReady
                    ? 'READY'
                    : isCurrentDay
                        ? 'NEXT'
                        : 'LOCKED';
        const card = document.createElement('article');
        card.className = `daily-reward-day${claimed ? ' is-claimed' : ''}${isReady ? ' is-ready' : ''}`;
        card.setAttribute(
            'aria-label',
            `Day ${day}: ${formatDailyRewardLabel(amount, rewardItem)}, ${stateLabel.toLowerCase()}`
        );
        const dayLabel = document.createElement('span');
        dayLabel.textContent = `DAY ${day}`;
        const rewardLabel = document.createElement('strong');
        rewardLabel.textContent = rewardItem?.name || `${formatCarmichaels(amount)} C`;
        card.append(dayLabel, rewardLabel);
        if (rewardItem && amount > 0) {
            const currencyLabel = document.createElement('small');
            currencyLabel.textContent = `+ ${formatCarmichaels(amount)} C`;
            card.appendChild(currencyLabel);
        }
        const statusLabelElement = document.createElement('small');
        statusLabelElement.className = 'daily-reward-state';
        statusLabelElement.textContent = rewardItem
            ? `${rewardItem.rarity} ${rewardItem.item_type} · ${stateLabel}`
            : stateLabel;
        card.appendChild(statusLabelElement);
        if (isCurrentDay) {
            dailyRewardsClaim.classList.add('daily-reward-day-claim');
            card.appendChild(dailyRewardsClaim);
        }
        dailyRewardsGrid.appendChild(card);
    });
}

function renderDailyRewards() {
    if (!currentUser) {
        dailyRewardsCycle.textContent = 'Sign in to start your reward track.';
    } else if (!dailyRewardStatus) {
        dailyRewardsCycle.textContent = 'Your 30-day Carmichaels track';
    } else if (dailyRewardStatus.cycle_complete) {
        dailyRewardsCycle.textContent =
            `Cycle ${Number(dailyRewardStatus.cycle_number) - 1} complete · Cycle ${dailyRewardStatus.cycle_number} next`;
    } else {
        dailyRewardsCycle.textContent =
            `Cycle ${dailyRewardStatus.cycle_number} · Day ${dailyRewardStatus.day_to_claim} of 30`;
    }
    renderDailyRewardTrack();
    updateDailyRewardCountdown();
}

async function loadDailyRewardCatalog() {
    let data;
    let error;
    try {
        ({ data, error } = await supabaseClient
            .from('daily_reward_catalog')
            .select('day_number, reward_amount, reward_item_id')
            .order('day_number', { ascending: true }));
    } catch (requestError) {
        error = requestError;
    }
    if (error) {
        console.error('Unable to load daily reward catalog.', error);
        setDailyRewardMessage('Daily rewards could not be loaded.', 'error');
        renderDailyRewards();
        return;
    }
    const rewardRows = data || [];
    const itemIds = rewardRows
        .map((reward) => reward.reward_item_id)
        .filter(Boolean);
    let rewardItems = [];
    if (itemIds.length) {
        let items;
        let itemError;
        try {
            ({ data: items, error: itemError } = await supabaseClient
                .from('marketplace_items')
                .select('id, name, item_type, rarity')
                .in('id', itemIds));
        } catch (requestError) {
            itemError = requestError;
        }
        if (itemError) {
            console.error('Unable to load daily reward item details.', itemError);
            setDailyRewardMessage('Daily reward items could not be loaded.', 'error');
            renderDailyRewards();
            return;
        }
        rewardItems = items || [];
    }
    dailyRewardTrack = rewardRows.map((reward) => ({
        ...reward,
        reward_item: rewardItems.find((item) => item.id === reward.reward_item_id) || null
    }));
    renderDailyRewards();
}

async function loadDailyRewardStatus(user) {
    if (!user) {
        dailyRewardStatus = null;
        dailyRewardStatusError = false;
        renderDailyRewards();
        return;
    }

    if (currentUser?.id !== user.id) return;
    dailyRewardStatus = null;
    dailyRewardStatusError = false;
    renderDailyRewards();
    let data;
    let error;
    try {
        ({ data, error } = await supabaseClient.rpc('get_daily_reward_status'));
    } catch (requestError) {
        error = requestError;
    }
    if (currentUser?.id !== user.id) return;
    if (error) {
        console.error('Unable to load daily reward status.', error);
        dailyRewardStatus = null;
        dailyRewardStatusError = true;
        setDailyRewardMessage('Your daily reward status could not be loaded.', 'error');
        renderDailyRewards();
        return;
    }
    dailyRewardStatus = data;
    dailyRewardStatusError = false;
    dailyRewardClockOffset = data?.server_now
        ? new Date(data.server_now).getTime() - Date.now()
        : 0;
    renderDailyRewards();
}

function setQuestBoardMessage(message, type = '') {
    questBoardMessage.textContent = message;
    questBoardMessage.className =
        `quest-board-message${type ? ` is-${type}` : ''}`;
}

function renderQuestBoard() {
    if (dailyQuestTimer) {
        window.clearInterval(dailyQuestTimer);
        dailyQuestTimer = null;
    }
    questBoardGrid.replaceChildren();
    questBoardSignIn.hidden = Boolean(currentUser);

    if (!currentUser) {
        questBoardStatus.textContent = 'Sign in to complete quests and earn Carmichaels.';
        questBoardButtonTitle.textContent = 'Quest board';
        questBoardButtonStatus.textContent = 'Sign in to earn daily Carmichaels.';
        questBoardBadge.textContent = 'SIGN IN';
        questBoardBadge.classList.remove('is-ready');
        return;
    }

    if (!dailyQuestStatus) {
        questBoardStatus.textContent = dailyQuestStatusError
            ? 'Quest progress is unavailable. Reopen this page to retry.'
            : 'Loading today’s quests…';
        questBoardButtonTitle.textContent = 'Quest board';
        questBoardButtonStatus.textContent = dailyQuestStatusError
            ? 'Status unavailable. Tap to retry.'
            : 'Loading your daily quests…';
        questBoardBadge.textContent = dailyQuestStatusError ? 'RETRY' : '…';
        questBoardBadge.classList.remove('is-ready');
        updateQuestBoardCountdown();
        return;
    }

    const quests = Array.isArray(dailyQuestStatus.quests)
        ? dailyQuestStatus.quests
        : [];
    quests.forEach((quest) => {
        const progress = Number(quest.progress) || 0;
        const target = Number(quest.target) || 1;
        const progressPercent = Math.min(100, (progress / target) * 100);
        const card = document.createElement('article');
        card.className = `quest-card${quest.is_complete ? ' is-complete' : ''}${quest.is_claimed ? ' is-claimed' : ''}`;

        const heading = document.createElement('div');
        heading.className = 'quest-card-heading';
        const title = document.createElement('h3');
        title.textContent = quest.title;
        const reward = document.createElement('strong');
        reward.textContent = `+${formatCarmichaels(quest.reward_amount)} C`;
        heading.append(title, reward);

        const description = document.createElement('p');
        description.textContent = quest.description;

        const progressRow = document.createElement('div');
        progressRow.className = 'quest-progress-row';
        const progressLabel = document.createElement('span');
        progressLabel.textContent = `${progress}/${target}`;
        const progressTrack = document.createElement('div');
        progressTrack.className = 'quest-progress-track';
        progressTrack.setAttribute('role', 'progressbar');
        progressTrack.setAttribute('aria-valuemin', '0');
        progressTrack.setAttribute('aria-valuemax', String(target));
        progressTrack.setAttribute('aria-valuenow', String(progress));
        progressTrack.setAttribute('aria-label', `${quest.title} progress`);
        const progressFill = document.createElement('span');
        progressFill.style.width = `${progressPercent}%`;
        progressTrack.appendChild(progressFill);
        progressRow.append(progressLabel, progressTrack);

        const claim = document.createElement('button');
        claim.type = 'button';
        claim.dataset.questId = quest.quest_id;
        claim.disabled = Boolean(claimingQuestId) || !quest.can_claim;
        claim.textContent = claimingQuestId === quest.quest_id
            ? 'Claiming…'
            : quest.is_claimed
                ? 'Claimed'
                : quest.can_claim
                    ? `Claim +${formatCarmichaels(quest.reward_amount)} C`
                    : 'In progress';

        card.append(heading, description, progressRow, claim);
        questBoardGrid.appendChild(card);
    });

    updateQuestBoardCountdown();
}

function updateQuestBoardCountdown() {
    if (dailyQuestTimer) {
        window.clearInterval(dailyQuestTimer);
        dailyQuestTimer = null;
    }

    const update = () => {
        if (!currentUser || !dailyQuestStatus) return;
        const quests = Array.isArray(dailyQuestStatus.quests)
            ? dailyQuestStatus.quests
            : [];
        const readyCount = quests.filter((quest) => quest.can_claim).length;
        const resetsAt = dailyQuestStatus.resets_at
            ? new Date(dailyQuestStatus.resets_at).getTime()
            : null;
        const remaining = resetsAt === null
            ? 0
            : resetsAt - (Date.now() + dailyQuestClockOffset);
        const countdown = formatDailyRewardCountdown(remaining);

        questBoardButtonTitle.textContent = readyCount
            ? `${readyCount} quest${readyCount === 1 ? '' : 's'} ready`
            : 'Quest board';
        questBoardButtonStatus.textContent =
            `${quests.length} daily tasks · refreshes in ${countdown}`;
        questBoardBadge.textContent = readyCount
            ? `${readyCount} READY`
            : `${quests.filter((quest) => quest.is_claimed).length}/${quests.length}`;
        questBoardBadge.classList.toggle('is-ready', readyCount > 0);
        questBoardStatus.textContent =
            `Complete quests for Carmichaels. Daily tasks reset in ${countdown}.`;

        if (resetsAt !== null && remaining <= 0) {
            void loadDailyQuests(currentUser);
        }
    };

    update();
    if (currentUser && dailyQuestStatus) {
        dailyQuestTimer = window.setInterval(update, 1000);
    }
}

async function loadDailyQuests(user) {
    if (!user || currentUser?.id !== user.id) return;

    dailyQuestStatus = null;
    dailyQuestStatusError = false;
    renderQuestBoard();
    let data;
    let error;
    try {
        ({ data, error } = await supabaseClient.rpc('get_daily_quest_status'));
    } catch (requestError) {
        error = requestError;
    }
    if (currentUser?.id !== user.id) return;
    if (error) {
        console.error('Unable to load daily quest status.', error);
        dailyQuestStatusError = true;
        setQuestBoardMessage('Daily quests could not be loaded.', 'error');
        renderQuestBoard();
        return;
    }

    dailyQuestStatus = data;
    dailyQuestStatusError = false;
    dailyQuestClockOffset = data?.server_now
        ? new Date(data.server_now).getTime() - Date.now()
        : 0;
    renderQuestBoard();
}

async function claimDailyQuest(questId) {
    if (!currentUser || claimingQuestId) return;
    const claimingUser = currentUser;
    claimingQuestId = questId;
    renderQuestBoard();
    try {
        const { data, error } = await supabaseClient.rpc('claim_daily_quest', {
            p_quest_id: questId
        });
        if (error) throw error;
        if (currentUser?.id !== claimingUser.id) return;

        setQuestBoardMessage(
            `${data.title} complete! You earned ${formatCarmichaels(data.reward_amount)} Carmichaels.`,
            'success'
        );
        try {
            await window.refreshCarmichaels();
        } catch (error) {
            console.error('Quest reward was claimed, but the wallet display could not refresh.', error);
            setQuestBoardMessage(
                'Quest reward claimed, but the wallet display could not refresh. Reopen your account to retry.',
                'error'
            );
        }
        await loadDailyQuests(claimingUser);
    } catch (error) {
        console.error('Daily quest claim failed.', error);
        setQuestBoardMessage(error.message || 'The quest reward could not be claimed.', 'error');
        if (currentUser?.id === claimingUser.id) {
            await loadDailyQuests(claimingUser);
        }
    } finally {
        claimingQuestId = null;
        renderQuestBoard();
    }
}

window.addEventListener('game:quests-changed', function () {
    if (currentUser) {
        void loadDailyQuests(currentUser);
    }
});

async function loadTransactions(user) {
    const { data, error } = await supabaseClient
        .from('carmichaels_transactions')
        .select('id, amount, balance_after, transaction_type, note, created_at')
        .eq('player_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

    if (currentUser?.id !== user.id) {
        return;
    }
    if (error) {
        console.error('Unable to load Carmichaels transactions.', error);
        transactionList.innerHTML = '<p class="transaction-empty">Transaction history is unavailable.</p>';
        return;
    }
    if (!data.length) {
        transactionList.innerHTML = '<p class="transaction-empty">No transactions yet.</p>';
        return;
    }

    transactionList.replaceChildren();
    data.forEach((transaction) => {
        const row = document.createElement('article');
        row.className = 'transaction-row';
        const sign = transaction.amount > 0 ? '+' : '';
        row.innerHTML =
            `<span><strong>${escapeHtml(transaction.transaction_type.replaceAll('_', ' '))}</strong>` +
            `<small>${escapeHtml(transaction.note || '')}</small></span>` +
            `<b class="${transaction.amount < 0 ? 'is-negative' : 'is-positive'}">${sign}${formatCarmichaels(transaction.amount)}</b>`;
        transactionList.appendChild(row);
    });
}

function escapeHtml(value) {
    const element = document.createElement('span');
    element.textContent = value;
    return element.innerHTML;
}

async function loadLeaderboard() {
    if (!supabaseClient) return;
    if (!currentUser) {
        leaderboardMessage.textContent = 'Sign in to view the leaderboard.';
        leaderboardMessage.className = 'leaderboard-message';
        leaderboardList.innerHTML = '<p class="leaderboard-empty">Only signed-in players can appear here.</p>';
        return;
    }

    leaderboardMessage.textContent = 'Loading players...';
    const { data, error } = await supabaseClient.rpc('get_player_leaderboard', { p_limit: 20 });
    if (error) {
        console.error('Unable to load the leaderboard.', error);
        const missingRpc = error.code === 'PGRST202'
            || /get_player_leaderboard|could not find the function/i.test(error.message || '');
        leaderboardMessage.textContent = missingRpc
            ? 'Leaderboard setup is missing. Run the latest supabase/schema.sql migration.'
            : `Leaderboard unavailable: ${error.message || 'Unknown Supabase error'}`;
        leaderboardMessage.className = 'leaderboard-message is-error';
        leaderboardList.innerHTML = '<p class="leaderboard-empty">Try again later.</p>';
        return;
    }

    leaderboardMessage.textContent = '';
    const players = data || [];
    if (!players.length) {
        leaderboardList.innerHTML = '<p class="leaderboard-empty">No signed-in match stats yet.</p>';
        return;
    }

    leaderboardList.replaceChildren();
    players.forEach((player, index) => {
        const rank = index + 1;
        const matches = Number(player.matches) || 0;
        const wins = Number(player.wins) || 0;
        const winRate = matches ? Math.round((wins / matches) * 100) : 0;
        const row = document.createElement('article');
        row.className = `leaderboard-row${player.player_id === currentUser.id ? ' is-current-player' : ''}`;
        row.innerHTML =
            `<b class="leaderboard-rank${rank <= 3 ? ` is-top-${rank}` : ''}">${String(rank).padStart(2, '0')}</b>` +
            `<span class="leaderboard-player">${escapeHtml(player.display_name || 'Player')}${player.player_id === currentUser.id ? '<small>YOU</small>' : ''}</span>` +
            `<strong class="leaderboard-wins">${wins}</strong>` +
            `<span class="leaderboard-rate">${winRate}%<small>${matches} matches</small></span>`;
        leaderboardList.appendChild(row);
    });
}

window.refreshLeaderboard = loadLeaderboard;

async function loadPlayerProfileSections(user) {
    const [statsResult, matchesResult, inventoryResult] = await Promise.all([
        supabaseClient
            .from('player_match_stats')
            .select('matches, wins, losses, ties')
            .eq('player_id', user.id)
            .maybeSingle(),
        supabaseClient
            .from('matches')
            .select('id, mode, wager, result, settled, created_at, settled_at')
            .eq('player_id', user.id)
            .order('created_at', { ascending: false })
            .limit(8),
        supabaseClient
            .from('player_inventory')
            .select('item_id')
            .eq('player_id', user.id)
    ]);

    if (statsResult.error) {
        console.error('Unable to load player match stats.', statsResult.error);
    } else if (statsResult.data) {
        profileMatches.textContent = String(statsResult.data.matches || 0);
        profileWins.textContent = String(statsResult.data.wins || 0);
        profileLosses.textContent = String(statsResult.data.losses || 0);
        profileTies.textContent = String(statsResult.data.ties || 0);
    }

    if (!matchesResult.error && matchesResult.data.length) {
        profileMatchHistory.replaceChildren();
        matchesResult.data.forEach((match) => {
            const row = document.createElement('article');
            row.className = 'profile-match-row';
            const label = match.settled ? match.result : 'in progress';
            const date = new Date(match.created_at).toLocaleDateString();
            row.innerHTML =
                `<span><strong>${escapeHtml(match.mode === 'best-of-5' ? 'Best of 5' : 'Endless')}</strong>` +
                `<small>${escapeHtml(date)}</small></span>` +
                `<b class="match-${escapeHtml(label)}">${escapeHtml(label)}</b>` +
                `<span class="profile-match-wager">${formatCarmichaels(match.wager)} C</span>`;
            profileMatchHistory.appendChild(row);
        });
    } else if (matchesResult.error) {
        console.error('Unable to load match history.', matchesResult.error);
        profileMatchHistory.innerHTML = '<p class="profile-empty">Match history is unavailable.</p>';
    }

    if (!inventoryResult.error) {
        const inventoryIds = new Set((inventoryResult.data || []).map((entry) => entry.item_id));
        const ownedItems = marketplaceItems.filter((item) => inventoryIds.has(item.id));
        profileInventory.replaceChildren();
        if (!ownedItems.length) {
            profileInventory.innerHTML = '<p class="profile-empty">No cosmetics owned.</p>';
        } else {
            ownedItems.forEach((item) => {
                const chip = document.createElement('span');
                chip.className = `profile-cosmetic-chip rarity-${item.rarity}`;
                chip.textContent = item.name;
                profileInventory.appendChild(chip);
            });
        }

        const equipped = marketplaceItems.filter(
            (item) => item.id === equippedTheme || item.id === equippedBanner
        );
        equippedItems.replaceChildren();
        if (!equipped.length) {
            equippedItems.innerHTML = '<p class="profile-empty">No cosmetics equipped.</p>';
        } else {
            equipped.forEach((item) => {
                const chip = document.createElement('span');
                chip.className = `profile-cosmetic-chip rarity-${item.rarity}`;
                chip.textContent = `${item.item_type}: ${item.name}`;
                equippedItems.appendChild(chip);
            });
        }
    } else {
        console.error('Unable to load player inventory.', inventoryResult.error);
        profileInventory.innerHTML = '<p class="profile-empty">Inventory is unavailable.</p>';
    }
}

async function loadPlayerBoosts(user) {
    if (!user) {
        playerBoosts = [];
        activeBoosts = [];
        renderActiveBoostHud();
        renderStorage();
        return;
    }

    const [{ data, error }, activeResult] = await Promise.all([
        supabaseClient
            .from('player_boost_inventory')
            .select('id, item_id, purchased_at, activated_at, expires_at, marketplace_items(name, rarity, boost_type, boost_value, duration_seconds, price, preview_color, preview_accent)')
            .eq('player_id', user.id)
            .order('purchased_at', { ascending: false }),
        supabaseClient.rpc('get_active_player_boosts')
    ]);

    if (currentUser?.id !== user.id) return;
    if (error || activeResult.error) {
        console.error('Unable to load boost inventory.', error || activeResult.error);
        storageMessage.textContent = 'Boost storage could not be loaded.';
        return;
    }
    playerBoosts = data || [];
    activeBoosts = activeResult.data || [];
    renderActiveBoostHud();
    renderStorage();
}

function renderStorage() {
    if (boostTimer) {
        window.clearInterval(boostTimer);
        boostTimer = null;
    }
    storageGrid.replaceChildren();
    storageActiveBoosts.replaceChildren();
    if (storageCategory === 'boosts') {
        if (activeBoosts.length) {
            activeBoosts.forEach((boost) => {
                const active = document.createElement('div');
                active.className = `active-boost-card boost-${boost.boost_type}`;
                active.innerHTML =
                    `<span>${boost.boost_type === 'luck' ? 'LUCK ACTIVE' : 'MONEY ACTIVE'}</span>` +
                    `<strong>${escapeHtml(getBoostEffectLabel(boost))}</strong>` +
                    `<small data-expires-at="${escapeHtml(boost.expires_at)}">Active</small>`;
                storageActiveBoosts.appendChild(active);
            });
        }

        const unusedBoosts = playerBoosts.filter((boost) => !boost.activated_at);
        const usedBoosts = playerBoosts.filter((boost) => boost.activated_at);
        const listedBoosts = [...unusedBoosts, ...usedBoosts];
        if (!listedBoosts.length) {
            storageGrid.innerHTML = '<p class="profile-empty">No boosts in storage. Find them in the item shop.</p>';
            return;
        }
        listedBoosts.forEach((boost) => {
            const item = boost.marketplace_items;
            if (!item) return;
            const active = boost.expires_at && new Date(boost.expires_at).getTime() > Date.now();
            const typeAlreadyActive = activeBoosts.some((entry) => entry.boost_type === item.boost_type);
            const unavailable = Boolean(boost.activated_at) || typeAlreadyActive;
            const card = document.createElement('article');
            card.className = `storage-card rarity-${item.rarity}`;
            card.innerHTML =
                `<div class="storage-card-mark boost-${item.boost_type}">${item.boost_type === 'luck' ? 'LUCK' : `×${escapeHtml(item.boost_value)}`}</div>` +
                `<div class="storage-card-copy"><span>${escapeHtml(item.boost_type.toUpperCase())} BOOST · ${formatDuration(item.duration_seconds)}</span>` +
                `<strong>${escapeHtml(item.name)}</strong>` +
                `<small>${escapeHtml(getBoostEffectLabel(item))}</small>` +
                `<small>${boost.activated_at ? active ? 'In use' : 'Expired' : 'Ready to activate'}</small></div>` +
                `<button type="button" class="storage-action" data-boost-id="${escapeHtml(boost.id)}" ${unavailable ? 'disabled' : ''}>` +
                `${boost.activated_at ? active ? 'Active' : 'Used' : typeAlreadyActive ? 'Type active' : 'Activate'}</button>`;
            storageGrid.appendChild(card);
        });
        updateStorageBoostTimers();
        return;
    }

    const ownedCosmetics = marketplaceItems.filter((item) =>
        item.item_type !== 'boost' && ownedItemIds.has(item.id)
    );
    if (!ownedCosmetics.length) {
        storageGrid.innerHTML = '<p class="profile-empty">No cosmetics owned yet. Browse the item shop to get started.</p>';
        return;
    }
    ownedCosmetics.forEach((item) => {
        const equipped = item.item_type === 'theme'
            ? equippedTheme === item.id
            : equippedBanner === item.id;
        const card = document.createElement('article');
        card.className = `storage-card rarity-${item.rarity}`;
        card.innerHTML =
            `<div class="storage-cosmetic-swatch" style="--preview-color:${escapeHtml(item.preview_color)};--preview-accent:${escapeHtml(item.preview_accent)}"></div>` +
            `<div class="storage-card-copy"><span>${escapeHtml(item.item_type.toUpperCase())} · ${escapeHtml(item.rarity.toUpperCase())}</span>` +
            `<strong>${escapeHtml(item.name)}</strong><small>${equipped ? 'Equipped now' : 'Owned cosmetic'}</small></div>` +
            `<button type="button" class="storage-action" data-item-id="${escapeHtml(item.id)}" data-action="${equipped ? 'unequip' : 'equip'}">` +
            `${equipped ? 'Unequip' : 'Equip'}</button>`;
        storageGrid.appendChild(card);
    });
}

function formatDuration(seconds) {
    const hours = seconds / 3600;
    return hours >= 1 ? `${hours}h` : `${Math.round(seconds / 60)}m`;
}

function getBoostEffectLabel(boost) {
    const boostValue = Number(boost.boost_value);
    if (boost.boost_type === 'luck') {
        return `${Math.round(boostValue * 100)}% win chance in solo matches`;
    }
    return `${boostValue}× solo payout · +${boostValue - 2}× winner stake in public`;
}

function renderActiveBoostHud() {
    if (activeBoostHudTimer) {
        window.clearInterval(activeBoostHudTimer);
        activeBoostHudTimer = null;
    }

    activeBoostHud.replaceChildren();
    const active = activeBoosts.filter((boost) =>
        new Date(boost.expires_at).getTime() > Date.now()
    );
    active.forEach((boost) => {
        const isLuck = boost.boost_type === 'luck';
        const label = isLuck ? 'LUCK' : 'PAYOUT';
        const icon = isLuck ? '♣' : 'C';
        const item = document.createElement('div');
        item.className = `active-boost-hud-item boost-${boost.boost_type}`;
        item.setAttribute('role', 'group');
        item.setAttribute('aria-label', `${label} boost`);
        item.innerHTML =
            `<span class="active-boost-hud-icon" aria-hidden="true">${icon}</span>` +
            `<span class="active-boost-hud-label">${label}</span>` +
            `<time datetime="${escapeHtml(boost.expires_at)}" data-hud-expires-at="${escapeHtml(boost.expires_at)}">--:--:--</time>`;
        activeBoostHud.appendChild(item);
    });

    activeBoostHud.hidden = !active.length;
    if (!active.length) return;

    const update = () => {
        let expired = false;
        activeBoostHud.querySelectorAll('[data-hud-expires-at]').forEach((timer) => {
            const seconds = Math.max(
                0,
                Math.floor((new Date(timer.dataset.hudExpiresAt).getTime() - Date.now()) / 1000)
            );
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            const remainingSeconds = seconds % 60;
            timer.textContent =
                `${hours}h ${String(minutes).padStart(2, '0')}m ${String(remainingSeconds).padStart(2, '0')}s`;
            if (seconds === 0 && timer.dataset.expired !== 'true') {
                timer.dataset.expired = 'true';
                timer.closest('.active-boost-hud-item').hidden = true;
                expired = true;
            }
        });

        const hasActiveBoost = activeBoostHud.querySelector('.active-boost-hud-item:not([hidden])');
        activeBoostHud.hidden = !hasActiveBoost;
        if (!hasActiveBoost && activeBoostHudTimer) {
            window.clearInterval(activeBoostHudTimer);
            activeBoostHudTimer = null;
        }
        if (expired && currentUser && !boostExpiryRefreshPending) {
            boostExpiryRefreshPending = true;
            window.setTimeout(async () => {
                try {
                    await loadPlayerBoosts(currentUser);
                } finally {
                    boostExpiryRefreshPending = false;
                }
            }, 1000);
        }
    };

    update();
    if (!activeBoostHud.hidden) {
        activeBoostHudTimer = window.setInterval(update, 1000);
    }
}

function updateStorageBoostTimers() {
    if (boostTimer) window.clearInterval(boostTimer);
    const update = () => {
        let expired = false;
        storageActiveBoosts.querySelectorAll('[data-expires-at]').forEach((timer) => {
            const seconds = Math.max(0, Math.floor((new Date(timer.dataset.expiresAt).getTime() - Date.now()) / 1000));
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            const remainingSeconds = seconds % 60;
            timer.textContent = `${hours}h ${String(minutes).padStart(2, '0')}m ${String(remainingSeconds).padStart(2, '0')}s remaining`;
            expired ||= seconds === 0;
        });
        if (expired && currentUser && !boostExpiryRefreshPending) {
            boostExpiryRefreshPending = true;
            window.setTimeout(async () => {
                try {
                    await loadPlayerBoosts(currentUser);
                } finally {
                    boostExpiryRefreshPending = false;
                }
            }, 1000);
        }
    };
    update();
    boostTimer = window.setInterval(update, 1000);
}

let shopCountdownTimer = null;

function startShopCountdown(refreshesAt) {
    if (shopCountdownTimer) {
        window.clearInterval(shopCountdownTimer);
    }
    if (!refreshesAt) {
        shopCountdown.textContent = '--:--:--';
        return;
    }

    const updateCountdown = () => {
        const remaining = new Date(refreshesAt).getTime() - Date.now();
        if (remaining <= 0) {
            shopCountdown.textContent = '00:00:00';
            window.clearInterval(shopCountdownTimer);
            window.setTimeout(() => loadMarketplace(currentUser), 1000);
            return;
        }
        const totalSeconds = Math.floor(remaining / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        shopCountdown.textContent =
            `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };

    updateCountdown();
    shopCountdownTimer = window.setInterval(updateCountdown, 1000);
}

function applyEquippedCosmetics() {
    const theme = marketplaceItems.find((item) => item.id === equippedTheme);
    if (theme) {
        document.documentElement.style.setProperty('--page-bg', theme.preview_color);
        document.documentElement.style.setProperty('--main-color', theme.preview_accent);
        document.documentElement.style.setProperty('--accent-color', theme.preview_accent);
        document.body.dataset.equippedTheme = theme.id;
    } else {
        document.documentElement.style.removeProperty('--page-bg');
        document.documentElement.style.removeProperty('--main-color');
        document.documentElement.style.removeProperty('--accent-color');
        delete document.body.dataset.equippedTheme;
    }

    const banner = marketplaceItems.find((item) => item.id === equippedBanner);
    document.body.dataset.equippedBanner = banner ? banner.id : '';
    equippedPlayerBanner.hidden = !banner;
    if (banner) {
        document.documentElement.style.setProperty('--banner-color', banner.preview_accent);
        equippedPlayerBanner.dataset.bannerId = banner.id;
        equippedPlayerBanner.style.setProperty('--player-banner-color', banner.preview_color);
        equippedPlayerBanner.style.setProperty('--player-banner-accent', banner.preview_accent);
        equippedBannerName.textContent = `${banner.name} · EQUIPPED`;
    } else {
        document.documentElement.style.removeProperty('--banner-color');
        delete equippedPlayerBanner.dataset.bannerId;
        equippedPlayerBanner.style.removeProperty('--player-banner-color');
        equippedPlayerBanner.style.removeProperty('--player-banner-accent');
        equippedBannerName.textContent = '';
    }
}

function setMarketplaceMessage(message, type = '') {
    marketplaceMessage.textContent = message;
    marketplaceMessage.className = `marketplace-message${type ? ` is-${type}` : ''}`;
}

async function loadMarketplace(user) {
    const [{ data: items, error: itemError }, inventoryResult, rotationResult] = await Promise.all([
        supabaseClient
            .from('marketplace_items')
            .select('id, name, item_type, rarity, price, preview_color, preview_accent, boost_type, duration_seconds, boost_value, description, available_until, daily_reward_only')
            .order('price', { ascending: true }),
        user
            ? supabaseClient
                .from('player_inventory')
                .select('item_id')
                .eq('player_id', user.id)
            : Promise.resolve({ data: [], error: null }),
        supabaseClient.rpc('get_rotating_featured_items', { p_limit: 4 })
    ]);

    if (itemError) {
        setMarketplaceMessage('The marketplace catalog could not be loaded.', 'error');
        return;
    }
    if (inventoryResult.error) {
        setMarketplaceMessage('Your inventory could not be loaded.', 'error');
        return;
    }
    if (rotationResult.error) {
        console.error('Unable to load the rotating shop.', rotationResult.error);
        rotatingItems = [];
    } else {
        rotatingItems = rotationResult.data || [];
        startShopCountdown(rotatingItems[0]?.refreshes_at);
    }

    marketplaceItems = (items || []).filter((item) =>
        !item.available_until || new Date(item.available_until).getTime() > Date.now()
    );
    ownedItemIds = new Set((inventoryResult.data || []).map((entry) => entry.item_id));
    renderMarketplace();
}

function renderMarketplace() {
    let visibleItems = marketplaceCategory === 'featured'
        ? rotatingItems
        : marketplaceItems.filter((item) =>
            !item.daily_reward_only && item.item_type === marketplaceCategory
        );
    if (marketplaceRarity !== 'all') {
        visibleItems = visibleItems.filter((item) => item.rarity === marketplaceRarity);
    }
    if (marketplaceSearchTerm) {
        visibleItems = visibleItems.filter((item) => {
            const description = item.description ||
                marketplaceItems.find((entry) => entry.id === item.id)?.description ||
                '';
            return item.name.toLowerCase().includes(marketplaceSearchTerm) ||
                description.toLowerCase().includes(marketplaceSearchTerm);
        });
    }
    featuredBanner.hidden = marketplaceCategory !== 'featured';
    boostsExplainer.hidden = marketplaceCategory !== 'boost';
    marketplaceGrid.replaceChildren();
    if (!visibleItems.length) {
        const empty = document.createElement('p');
        empty.className = 'marketplace-empty';
        empty.textContent = 'No items in this category.';
        marketplaceGrid.appendChild(empty);
        return;
    }

    visibleItems.forEach((item) => {
        const catalogItem = marketplaceItems.find((entry) => entry.id === item.id);
        const description = item.description || catalogItem?.description || '';
        const availableUntil = item.available_until || catalogItem?.available_until;
        const owned = ownedItemIds.has(item.id);
        const equipped = item.item_type === 'theme'
            ? equippedTheme === item.id
            : item.item_type === 'banner' && equippedBanner === item.id;
        const card = document.createElement('article');
        card.className = `marketplace-card rarity-${item.rarity}`;
        card.innerHTML =
            `<div class="cosmetic-preview" style="--preview-color:${escapeHtml(item.preview_color)};--preview-accent:${escapeHtml(item.preview_accent)}">` +
            `<div class="cosmetic-preview-top"><span>${escapeHtml(item.item_type.toUpperCase())}</span>` +
            `<span class="rarity-badge">${escapeHtml(item.rarity)}</span></div>` +
            `<div class="cosmetic-preview-name"><strong>${escapeHtml(item.name)}</strong>` +
            `<span>${equipped ? 'CURRENTLY EQUIPPED' : owned ? 'IN YOUR INVENTORY' : 'AVAILABLE NOW'}</span></div></div>` +
            `<p class="cosmetic-description">${escapeHtml(description)}</p>` +
            `${availableUntil ? `<p class="cosmetic-limited">LIMITED DROP · ENDS ${escapeHtml(new Date(availableUntil).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }))}</p>` : ''}` +
            `<div class="cosmetic-meta"><strong>${owned ? 'OWNED' : `${formatCarmichaels(item.price)} C`}</strong>` +
            `<span>${item.item_type === 'boost' ? `${formatDuration(item.duration_seconds)} · ${item.boost_type === 'luck' ? `${Math.round(Number(item.boost_value) * 100)}% SOLO WIN` : `${item.boost_value}× PAYOUT`}` : owned ? 'COSMETIC' : 'CARMICHAELS'}</span></div>` +
            `<button type="button" class="cosmetic-action" data-item-id="${escapeHtml(item.id)}">` +
            `${item.item_type === 'boost' ? 'Buy boost' : equipped ? 'Unequip' : owned ? 'Equip' : 'Purchase'}</button>`;
        marketplaceGrid.appendChild(card);
    });
}

function setFormBusy(form, busy) {
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = busy;
    form.setAttribute('aria-busy', String(busy));
}

function selectMode(mode) {
    const signInSelected = mode === 'sign-in';
    signInTab.setAttribute('aria-selected', String(signInSelected));
    signUpTab.setAttribute('aria-selected', String(!signInSelected));
    signInForm.hidden = !signInSelected;
    signUpForm.hidden = signInSelected;
    if (supabaseClient) {
        setMessage('');
    }
}

async function loadProfile(user) {
    try {
        const { data, error } = await supabaseClient
            .from('profiles')
            .select('display_name, carmichaels, equipped_theme, equipped_banner')
            .eq('id', user.id)
            .single();

        if (currentUser?.id !== user.id) {
            return;
        }
        if (error) {
            console.error('Unable to load the signed-in player profile.', error);
            setMessage('Your account is signed in, but its profile could not be loaded. Check the Supabase table setup.', 'error');
            return;
        }

        currentDisplayName = data.display_name;
        currentBalance = data.carmichaels;
        equippedTheme = data.equipped_theme;
        equippedBanner = data.equipped_banner;
        profileName.value = currentDisplayName;
        accountBalance.textContent = formatCarmichaels(currentBalance);
        updateMarketplaceBalance(currentBalance);
        accountEmail.textContent = user.email || 'Email unavailable';
        setMessage('You are signed in.', 'success');
        window.dispatchEvent(new CustomEvent('account:profile', {
            detail: {
                authenticated: true,
                displayName: currentDisplayName,
                carmichaels: currentBalance
            }
        }));
        await loadTransactions(user);
        await loadMarketplace(user);
        await loadPlayerProfileSections(user);
        await loadPlayerBoosts(user);
        await loadDailyRewardStatus(user);
        await loadDailyQuests(user);
        await loadLeaderboard();
        applyEquippedCosmetics();
    } catch (error) {
        if (currentUser?.id === user.id) {
            showAuthError('Unable to load the signed-in player profile.', error);
        }
    }
}

function showAuthError(message, error) {
    console.error(message, error);
    const errorCode = error?.code || error?.error_code || '';
    if (errorCode === 'unexpected_failure' ||
        /database error|saving new user/i.test(error?.message || '') ||
        /database error|saving new user/i.test(error?.msg || '') ||
        /database error|saving new user/i.test(String(error))) {
        setMessage(
            'Account creation reached Supabase, but the server profile setup failed. An administrator may need to rerun supabase/schema.sql.',
            'error'
        );
        return;
    }
    setMessage(error instanceof Error ? error.message : message, 'error');
}

document.getElementById('accountButton').addEventListener('click', function () {
    accountDialog.showModal();
    if (currentUser) {
        profileName.focus();
    } else if (signInForm.hidden) {
        document.getElementById('signUpName').focus();
    } else {
        document.getElementById('signInEmail').focus();
    }
});

document.getElementById('accountClose').addEventListener('click', function () {
    accountDialog.close();
});

document.getElementById('leaderboardButton').addEventListener('click', async function () {
    leaderboardDialog.showModal();
    await loadLeaderboard();
});

document.getElementById('leaderboardClose').addEventListener('click', function () {
    leaderboardDialog.close();
});

signInTab.addEventListener('click', function () {
    selectMode('sign-in');
});

signUpTab.addEventListener('click', function () {
    selectMode('sign-up');
});

signInForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!supabaseClient) {
        setMessage('Connect this app to Supabase first. Follow SUPABASE_SETUP.md.', 'error');
        return;
    }

    setFormBusy(signInForm, true);
    setMessage('Signing in...');
    try {
        const formData = new FormData(signInForm);
        const { error } = await supabaseClient.auth.signInWithPassword({
            email: formData.get('email').trim(),
            password: formData.get('password')
        });
        if (error) {
            showAuthError('Sign-in failed.', error);
            return;
        }
        signInForm.reset();
    } catch (error) {
        showAuthError('Sign-in failed.', error);
    } finally {
        setFormBusy(signInForm, false);
    }
});

signUpForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!supabaseClient) {
        setMessage('Connect this app to Supabase first. Follow SUPABASE_SETUP.md.', 'error');
        return;
    }

    const formData = new FormData(signUpForm);
    const displayName = formData.get('displayName').trim();
    if (displayName.length < 1 || displayName.length > 28) {
        setMessage('Player name must be between 1 and 28 characters.', 'error');
        return;
    }

    setFormBusy(signUpForm, true);
    setMessage('Creating your account...');
    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email: formData.get('email').trim(),
            password: formData.get('password'),
            options: { data: { display_name: displayName } }
        });
        if (error) {
            showAuthError('Account creation failed.', error);
            return;
        }
        signUpForm.reset();
        if (!data.session) {
            selectMode('sign-in');
            setMessage('Account created. Check your email to confirm it, then sign in.', 'success');
        }
    } catch (error) {
        showAuthError('Account creation failed.', error);
    } finally {
        setFormBusy(signUpForm, false);
    }
});

profileForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    try {
        await window.saveAccountDisplayName(profileName.value);
    } catch (error) {
        showAuthError('Unable to save the player profile.', error);
        return;
    }
    setMessage('Player profile saved.', 'success');
});

document.getElementById('signOutButton').addEventListener('click', async function () {
    if (!supabaseClient) {
        setMessage('Supabase is not connected.', 'error');
        return;
    }

    try {
        const { error } = await supabaseClient.auth.signOut();
        if (error) {
            showAuthError('Sign-out failed.', error);
            return;
        }
        setMessage('You have signed out.', 'success');
    } catch (error) {
        showAuthError('Sign-out failed.', error);
    }
});

window.saveAccountDisplayName = async function (value) {
    if (!currentUser) {
        return;
    }
    const displayName = value.trim();
    if (displayName.length < 1 || displayName.length > 28) {
        throw new Error('Player name must be between 1 and 28 characters.');
    }

    const { data, error } = await supabaseClient
        .from('profiles')
        .update({ display_name: displayName })
        .eq('id', currentUser.id)
        .select('display_name')
        .single();

    if (error) {
        throw error;
    }
    currentDisplayName = data.display_name;
    profileName.value = currentDisplayName;
    window.dispatchEvent(new CustomEvent('account:profile', {
        detail: {
            authenticated: true,
            displayName: currentDisplayName,
            carmichaels: currentBalance
        }
    }));
    await loadLeaderboard();
};

window.refreshCarmichaels = async function () {
    if (!currentUser) {
        return 1000;
    }
    const { data, error } = await supabaseClient
        .from('profiles')
        .select('carmichaels')
        .eq('id', currentUser.id)
        .single();
    if (error) {
        throw error;
    }
    currentBalance = data.carmichaels;
    accountBalance.textContent = formatCarmichaels(currentBalance);
    updateMarketplaceBalance(currentBalance);
    await loadTransactions(currentUser);
    await loadPlayerProfileSections(currentUser);
    await loadLeaderboard();
    window.dispatchEvent(new CustomEvent('account:profile', {
        detail: {
            authenticated: true,
            displayName: currentDisplayName,
            carmichaels: currentBalance
        }
    }));
    return currentBalance;
};

function updateRecoveryCooldown(nextFlipAt) {
    if (recoveryCountdownTimer) {
        window.clearInterval(recoveryCountdownTimer);
        recoveryCountdownTimer = null;
    }

    const update = () => {
        const secondsRemaining = Math.max(
            0,
            Math.ceil((new Date(nextFlipAt).getTime() - Date.now()) / 1000)
        );
        if (secondsRemaining === 0) {
            if (recoveryCountdownTimer) {
                window.clearInterval(recoveryCountdownTimer);
                recoveryCountdownTimer = null;
            }
            recoveryStatus.textContent = 'Your wait is over. Pick a side and flip again.';
            recoveryFlipButton.textContent = 'Flip coin';
            recoveryFlipButton.disabled = false;
            return;
        }

        recoveryStatus.textContent = `You lost. Wait ${secondsRemaining} second${secondsRemaining === 1 ? '' : 's'} before flipping again.`;
        recoveryFlipButton.textContent = `Wait ${secondsRemaining}s`;
        recoveryFlipButton.disabled = true;
    };

    update();
    if (new Date(nextFlipAt).getTime() > Date.now()) {
        recoveryCountdownTimer = window.setInterval(update, 250);
    }
}

async function loadRecoveryStatus() {
    if (recoveryCountdownTimer) {
        window.clearInterval(recoveryCountdownTimer);
        recoveryCountdownTimer = null;
    }
    if (!currentUser) {
        recoveryBalance.textContent = '—';
        recoveryFlipButton.disabled = true;
        recoveryFlipButton.textContent = 'Sign in first';
        recoveryStatus.textContent = 'Sign in to use the Carmichaels recovery flip.';
        recoverySignIn.hidden = false;
        return;
    }

    const userId = currentUser.id;
    recoverySignIn.hidden = true;
    recoveryFlipButton.disabled = true;
    recoveryFlipButton.textContent = 'Checking...';
    recoveryStatus.textContent = 'Checking your balance and flip status...';
    let data;
    let error;
    try {
        ({ data, error } = await supabaseClient.rpc('get_recovery_coin_status'));
    } catch (requestError) {
        console.error('Unable to request recovery coin status.', requestError);
        recoveryFlipButton.textContent = 'Unavailable';
        recoveryStatus.textContent = 'Could not check your recovery status. Check your connection and try again.';
        return;
    }
    if (error) {
        console.error('Unable to load recovery coin status.', error);
        recoveryFlipButton.textContent = 'Unavailable';
        recoveryStatus.textContent = 'Recovery flip is unavailable. Apply the latest supabase/schema.sql migration.';
        return;
    }
    if (currentUser?.id !== userId) return;

    currentBalance = Number(data.balance);
    recoveryBalance.textContent = formatCarmichaels(currentBalance);
    accountBalance.textContent = formatCarmichaels(currentBalance);
    updateMarketplaceBalance(currentBalance);
    window.dispatchEvent(new CustomEvent('account:profile', {
        detail: {
            authenticated: true,
            displayName: currentDisplayName,
            carmichaels: currentBalance
        }
    }));

    if (currentBalance > 0) {
        recoveryFlipButton.disabled = true;
        recoveryFlipButton.textContent = 'Balance must be 0';
        recoveryStatus.textContent = 'Spend your balance down to 0 to unlock another recovery flip.';
        return;
    }

    if (data.next_flip_at && new Date(data.next_flip_at).getTime() > Date.now()) {
        updateRecoveryCooldown(data.next_flip_at);
        return;
    }

    recoveryFlipButton.textContent = 'Flip coin';
    recoveryFlipButton.disabled = false;
    recoveryStatus.textContent = 'Your balance is 0. Choose heads or tails to try for 50 Carmichaels.';
}

window.getActiveGameBoosts = async function () {
    if (!currentUser) return [];
    const { data, error } = await supabaseClient.rpc('get_active_player_boosts');
    if (error) throw error;
    activeBoosts = data || [];
    renderActiveBoostHud();
    return activeBoosts.filter((boost) => new Date(boost.expires_at).getTime() > Date.now());
};

async function getPublicLobbyIdentity(displayName) {
    if (currentUser) {
        const { data, error } = await supabaseClient
            .from('profiles')
            .select('display_name, carmichaels')
            .eq('id', currentUser.id)
            .single();
        if (error) throw error;
        return {
            player_id: currentUser.id,
            is_guest: false,
            guest_token: null,
            display_name: data.display_name,
            balance: data.carmichaels
        };
    }

    const { data, error } = await supabaseClient.rpc('ensure_public_guest_player', {
        p_guest_token: publicGuestToken,
        p_display_name: displayName || 'Player'
    });
    if (error) throw error;
    publicGuestToken = data.guest_token;
    try {
        window.localStorage.setItem('neonArenaPublicGuestToken', publicGuestToken);
    } catch (storageError) {
        console.warn('Guest lobby token cannot be persisted in this browser.', storageError);
    }
    return data;
}

async function updatePublicWallet(balance, isGuest = !currentUser) {
    const numericBalance = Number(balance);
    if (!Number.isInteger(numericBalance) || numericBalance < 0) return;
    if (currentUser && !isGuest) {
        const balanceChanged = currentBalance !== numericBalance;
        currentBalance = numericBalance;
        accountBalance.textContent = formatCarmichaels(numericBalance);
        updateMarketplaceBalance(numericBalance);
        if (balanceChanged) {
            await loadTransactions(currentUser);
        }
    }
    window.dispatchEvent(new CustomEvent('wallet:balance', {
        detail: { balance: numericBalance }
    }));
}

window.findPublicLobbyMatch = async function (wager, displayName) {
    const identity = await getPublicLobbyIdentity(displayName);
    const { data, error } = await supabaseClient.rpc('find_public_lobby_match', {
        p_wager: wager,
        p_guest_token: identity.guest_token,
        p_display_name: identity.display_name
    });
    if (error) throw error;
    await updatePublicWallet(data.balance, identity.is_guest);
    return { ...data, player_id: identity.player_id, is_guest: identity.is_guest };
};

window.getPublicLobbyStatus = async function (matchId, isGuest = !currentUser) {
    const { data, error } = await supabaseClient.rpc('get_public_lobby_status', {
        p_match_id: matchId,
        p_guest_token: isGuest ? publicGuestToken : null
    });
    if (error) throw error;
    await updatePublicWallet(data.balance, isGuest);
    return data;
};

window.getPublicLobbyPlayers = async function (displayName) {
    const identity = await getPublicLobbyIdentity(displayName);
    const { data, error } = await supabaseClient.rpc('list_public_lobby_players', {
        p_guest_token: identity.guest_token
    });
    if (error) throw error;
    return data || [];
};

window.challengePublicLobbyPlayer = async function (matchId, wager, displayName) {
    const identity = await getPublicLobbyIdentity(displayName);
    const { data, error } = await supabaseClient.rpc('challenge_public_lobby_player', {
        p_match_id: matchId,
        p_wager: wager,
        p_guest_token: identity.guest_token
    });
    if (error) throw error;
    await updatePublicWallet(data.balance, identity.is_guest);
    return { ...data, player_id: identity.player_id, is_guest: identity.is_guest };
};

window.submitPublicLobbyMove = async function (matchId, move, isGuest = !currentUser) {
    const { data, error } = await supabaseClient.rpc('submit_public_lobby_move', {
        p_match_id: matchId,
        p_move: move,
        p_guest_token: isGuest ? publicGuestToken : null
    });
    if (error) throw error;
    await updatePublicWallet(data.balance, isGuest);
    return data;
};

window.cancelPublicLobbyMatch = async function (matchId, isGuest = !currentUser) {
    const { data, error } = await supabaseClient.rpc('cancel_public_lobby_match', {
        p_match_id: matchId,
        p_guest_token: isGuest ? publicGuestToken : null
    });
    if (error) throw error;
    await updatePublicWallet(data.balance, isGuest);
    return data;
};

window.startWageredMatch = async function (matchId, mode, wager) {
    if (!currentUser) {
        throw new Error('Sign in before starting a wagered match.');
    }
    const numericWager = Number(wager);
    if (!Number.isInteger(numericWager) || numericWager < 1 || numericWager > 100000) {
        throw new Error('Wager must be a whole number from 1 to 100000.');
    }
    const { data, error } = await supabaseClient.rpc(
        'start_wagered_match',
        { p_match_id: matchId, p_mode: mode, p_wager: numericWager }
    );
    if (error) {
        throw error;
    }
    currentBalance = data;
    accountBalance.textContent = formatCarmichaels(currentBalance);
    updateMarketplaceBalance(currentBalance);
    await loadTransactions(currentUser);
    await loadPlayerProfileSections(currentUser);
    await loadLeaderboard();
    window.dispatchEvent(new CustomEvent('account:profile', {
        detail: {
            authenticated: true,
            displayName: currentDisplayName,
            carmichaels: currentBalance
        }
    }));
    return currentBalance;
};

window.settleWageredMatch = async function (matchId, result) {
    if (!currentUser) {
        throw new Error('Sign in before settling a wagered match.');
    }
    if (!['win', 'loss', 'tie'].includes(result)) {
        throw new Error('Invalid match result.');
    }
    const { data, error } = await supabaseClient.rpc(
        'settle_wagered_match',
        { p_match_id: matchId, p_result: result }
    );
    if (error) {
        throw error;
    }
    currentBalance = data;
    accountBalance.textContent = formatCarmichaels(currentBalance);
    updateMarketplaceBalance(currentBalance);
    await loadTransactions(currentUser);
    await loadPlayerProfileSections(currentUser);
    window.dispatchEvent(new CustomEvent('account:profile', {
        detail: {
            authenticated: true,
            displayName: currentDisplayName,
            carmichaels: currentBalance
        }
    }));
    window.dispatchEvent(new Event('game:quests-changed'));
    return currentBalance;
};

document.getElementById('recoveryButton').addEventListener('click', async function () {
    recoveryDialog.showModal();
    recoveryMessage.textContent = '';
    recoveryMessage.className = 'recovery-message';
    recoveryCoin.classList.remove('is-flipping', 'is-win', 'is-loss');
    recoveryCoinSide.textContent = '?';
    recoveryCoin.setAttribute('aria-label', 'Coin ready to flip');
    await loadRecoveryStatus();
});

document.getElementById('recoveryClose').addEventListener('click', function () {
    recoveryDialog.close();
});

recoveryDialog.addEventListener('close', function () {
    if (recoveryCountdownTimer) {
        window.clearInterval(recoveryCountdownTimer);
        recoveryCountdownTimer = null;
    }
});

recoverySignIn.addEventListener('click', function () {
    recoveryDialog.close();
    accountDialog.showModal();
});

recoveryFlipButton.addEventListener('click', async function () {
    if (!currentUser || recoveryFlipButton.disabled) return;
    const choice = recoveryChoices.querySelector('input[name="recoveryCoinChoice"]:checked')?.value;
    if (choice !== 'heads' && choice !== 'tails') return;

    recoveryFlipButton.disabled = true;
    recoveryFlipButton.textContent = 'Flipping...';
    recoveryChoices.disabled = true;
    recoveryMessage.textContent = '';
    recoveryMessage.className = 'recovery-message';
    recoveryCoin.classList.remove('is-win', 'is-loss');
    recoveryCoin.classList.add('is-flipping');

    try {
        const { data, error } = await supabaseClient.rpc('flip_recovery_coin', {
            p_choice: choice
        });
        if (error) throw error;
        if (!data || !['heads', 'tails'].includes(data.side) || typeof data.won !== 'boolean') {
            throw new Error('The coin flip returned an invalid result.');
        }

        await new Promise((resolve) => window.setTimeout(resolve, 1200));
        recoveryCoin.classList.remove('is-flipping');
        recoveryCoin.classList.add(data.won ? 'is-win' : 'is-loss');
        recoveryCoinSide.textContent = data.side.toUpperCase();
        recoveryCoin.setAttribute('aria-label', `Coin landed on ${data.side}`);

        if (data.won) {
            recoveryMessage.textContent = 'Correct guess! +50 Carmichaels added!';
            recoveryMessage.classList.add('is-win');
        } else {
            recoveryMessage.textContent = `It landed on ${data.side}. No reward this time.`;
            recoveryMessage.classList.add('is-loss');
        }

        try {
            await window.refreshCarmichaels();
        } catch (error) {
            console.error('Unable to refresh the wallet after the recovery flip.', error);
            recoveryStatus.textContent = 'Flip result saved, but the wallet display could not refresh. Try reopening recovery.';
        }
        await loadRecoveryStatus();
    } catch (error) {
        console.error('Recovery coin flip failed.', error);
        recoveryCoin.classList.remove('is-flipping');
        recoveryMessage.textContent = error.message || 'The coin flip could not be completed.';
        recoveryMessage.classList.add('is-loss');
        await loadRecoveryStatus();
    } finally {
        recoveryChoices.disabled = false;
    }
});

document.getElementById('marketplaceButton').addEventListener('click', function () {
    if (!currentUser) {
        setMarketplaceMessage('Sign in to purchase and equip cosmetics.');
    } else {
        setMarketplaceMessage('');
    }
    marketplaceDialog.showModal();
});

document.getElementById('marketplaceClose').addEventListener('click', function () {
    marketplaceDialog.close();
});

dailyRewardButton.addEventListener('click', async function () {
    dailyRewardsDialog.showModal();
    setDailyRewardMessage('');
    if (!dailyRewardTrack.length) {
        await loadDailyRewardCatalog();
    }
    if (currentUser) {
        await loadDailyRewardStatus(currentUser);
    } else {
        renderDailyRewards();
    }
});

document.getElementById('dailyRewardsClose').addEventListener('click', function () {
    dailyRewardsDialog.close();
});

dailyRewardsSignIn.addEventListener('click', function () {
    dailyRewardsDialog.close();
    accountDialog.showModal();
});

dailyRewardsClaim.addEventListener('click', async function () {
    if (!currentUser || !dailyRewardStatus?.is_ready) {
        setDailyRewardMessage('Your next daily reward is not ready to claim yet.', 'error');
        return;
    }

    const claimingUser = currentUser;
    dailyRewardsClaim.disabled = true;
    dailyRewardsClaim.textContent = 'Claiming…';
    try {
        const { data, error } = await supabaseClient.rpc('claim_daily_reward');
        if (error) throw error;
        if (currentUser?.id !== claimingUser.id) return;

        const rewardDescription = formatDailyRewardLabel(
            data.reward_amount,
            data.reward_item
        );
        const duplicateNote = data.reward_item?.already_owned
            ? ` You already own ${data.reward_item.name}, so you also received the Carmichaels.`
            : '';
        setDailyRewardMessage(
            `Day ${data.day_number} claimed! You earned ${rewardDescription}.${duplicateNote}`,
            'success'
        );
        try {
            await window.refreshCarmichaels();
        } catch (error) {
            console.error('Daily reward was claimed, but the wallet display could not refresh.', error);
            setDailyRewardMessage(
                'Reward claimed, but the wallet display could not refresh. Try reopening your account.',
                'error'
            );
        }
        await loadDailyRewardStatus(claimingUser);
    } catch (error) {
        console.error('Daily reward claim failed.', error);
        setDailyRewardMessage(error.message || 'The daily reward could not be claimed.', 'error');
        if (currentUser?.id === claimingUser.id) {
            await loadDailyRewardStatus(claimingUser);
        }
    } finally {
        renderDailyRewards();
    }
});

questBoardButton.addEventListener('click', async function () {
    questBoardDialog.showModal();
    setQuestBoardMessage('');
    if (currentUser) {
        await loadDailyQuests(currentUser);
    } else {
        renderQuestBoard();
    }
});

document.getElementById('questBoardClose').addEventListener('click', function () {
    questBoardDialog.close();
});

questBoardSignIn.addEventListener('click', function () {
    questBoardDialog.close();
    accountDialog.showModal();
});

questBoardGrid.addEventListener('click', function (event) {
    const claimButton = event.target.closest('button[data-quest-id]');
    if (claimButton && !claimButton.disabled) {
        void claimDailyQuest(claimButton.dataset.questId);
    }
});

themesTab.addEventListener('click', function () {
    marketplaceCategory = 'theme';
    featuredTab.setAttribute('aria-selected', 'false');
    boostsTab.setAttribute('aria-selected', 'false');
    themesTab.setAttribute('aria-selected', 'true');
    bannersTab.setAttribute('aria-selected', 'false');
    renderMarketplace();
});

bannersTab.addEventListener('click', function () {
    marketplaceCategory = 'banner';
    featuredTab.setAttribute('aria-selected', 'false');
    boostsTab.setAttribute('aria-selected', 'false');
    themesTab.setAttribute('aria-selected', 'false');
    bannersTab.setAttribute('aria-selected', 'true');
    renderMarketplace();
});

boostsTab.addEventListener('click', function () {
    marketplaceCategory = 'boost';
    featuredTab.setAttribute('aria-selected', 'false');
    themesTab.setAttribute('aria-selected', 'false');
    bannersTab.setAttribute('aria-selected', 'false');
    boostsTab.setAttribute('aria-selected', 'true');
    renderMarketplace();
});

featuredTab.addEventListener('click', function () {
    marketplaceCategory = 'featured';
    featuredTab.setAttribute('aria-selected', 'true');
    themesTab.setAttribute('aria-selected', 'false');
    bannersTab.setAttribute('aria-selected', 'false');
    boostsTab.setAttribute('aria-selected', 'false');
    renderMarketplace();
});

document.getElementById('storageButton').addEventListener('click', async function () {
    storageDialog.showModal();
    storageMessage.textContent = currentUser
        ? 'Your owned items and active boosts.'
        : 'Sign in to see items saved to your account.';
    if (currentUser) {
        await loadPlayerBoosts(currentUser);
    } else {
        renderStorage();
    }
});

document.getElementById('storageClose').addEventListener('click', function () {
    storageDialog.close();
});

document.getElementById('storageCosmeticsTab').addEventListener('click', function () {
    storageCategory = 'cosmetics';
    document.getElementById('storageCosmeticsTab').setAttribute('aria-selected', 'true');
    document.getElementById('storageBoostsTab').setAttribute('aria-selected', 'false');
    renderStorage();
});

document.getElementById('storageBoostsTab').addEventListener('click', function () {
    storageCategory = 'boosts';
    document.getElementById('storageCosmeticsTab').setAttribute('aria-selected', 'false');
    document.getElementById('storageBoostsTab').setAttribute('aria-selected', 'true');
    renderStorage();
});

storageGrid.addEventListener('click', async function (event) {
    const button = event.target.closest('.storage-action');
    if (!button || !currentUser) return;
    button.disabled = true;
    try {
        if (button.dataset.boostId) {
            const { error } = await supabaseClient.rpc('activate_player_boost', {
                p_boost_id: button.dataset.boostId
            });
            if (error) throw error;
            storageMessage.textContent = 'Boost activated! Its timer starts now.';
            activeBoosts = [];
            await loadPlayerBoosts(currentUser);
            window.dispatchEvent(new Event('game:quests-changed'));
            return;
        }

        const item = marketplaceItems.find((cosmetic) => cosmetic.id === button.dataset.itemId);
        const action = button.dataset.action;
        const { error } = action === 'equip'
            ? await supabaseClient.rpc('set_equipped_marketplace_item', { p_item_id: item.id })
            : await supabaseClient.rpc('unequip_marketplace_item', { p_item_type: item.item_type });
        if (error) throw error;
        if (item.item_type === 'theme') equippedTheme = action === 'equip' ? item.id : null;
        else equippedBanner = action === 'equip' ? item.id : null;
        applyEquippedCosmetics();
        await loadPlayerProfileSections(currentUser);
        renderStorage();
        storageMessage.textContent = `${item.name} ${action === 'equip' ? 'equipped' : 'unequipped'}.`;
    } catch (error) {
        console.error('Unable to use storage item.', error);
        storageMessage.textContent = error.message || 'That item could not be activated.';
    } finally {
        button.disabled = false;
    }
});

marketplaceSearch.addEventListener('input', function () {
    marketplaceSearchTerm = marketplaceSearch.value.trim().toLowerCase();
    renderMarketplace();
});

document.querySelectorAll('.marketplace-filters button').forEach((button) => {
    button.addEventListener('click', function () {
        marketplaceRarity = button.dataset.rarity;
        document.querySelectorAll('.marketplace-filters button').forEach((filter) =>
            filter.classList.remove('is-active')
        );
        button.classList.add('is-active');
        renderMarketplace();
    });
});

marketplaceGrid.addEventListener('click', async function (event) {
    const button = event.target.closest('.cosmetic-action');
    if (!button) {
        return;
    }
    if (!currentUser) {
        setMarketplaceMessage('Sign in to use the marketplace.', 'error');
        return;
    }

    const itemId = button.dataset.itemId;
    const item = marketplaceItems.find((entry) => entry.id === itemId);
    const owned = ownedItemIds.has(itemId);
    const equipped = item.item_type === 'theme'
        ? equippedTheme === itemId
        : equippedBanner === itemId;
    button.disabled = true;

    try {
        if (owned && equipped) {
            const { error } = await supabaseClient.rpc(
                'unequip_marketplace_item',
                { p_item_type: item.item_type }
            );
            if (error) throw error;
            if (item.item_type === 'theme') equippedTheme = null;
            else equippedBanner = null;
            setMarketplaceMessage(`${item.name} unequipped.`, 'success');
        } else if (owned) {
            const { error } = await supabaseClient.rpc(
                'set_equipped_marketplace_item',
                { p_item_id: itemId }
            );
            if (error) throw error;
            if (item.item_type === 'theme') equippedTheme = itemId;
            else equippedBanner = itemId;
            setMarketplaceMessage(`${item.name} equipped.`, 'success');
        } else {
            const { data, error } = await supabaseClient.rpc(
                'purchase_marketplace_item',
                { p_item_id: itemId }
            );
            if (error) throw error;
            if (item.item_type !== 'boost') {
                ownedItemIds.add(itemId);
            }
            let purchaseMessage = data === 'owned'
                ? `${item.name} is already owned.`
                : `${item.name} purchased.`;
            let messageType = 'success';
            if (item.item_type === 'banner') {
                const { error: equipError } = await supabaseClient.rpc(
                    'set_equipped_marketplace_item',
                    { p_item_id: itemId }
                );
                if (equipError) {
                    console.error('Banner purchased but could not be equipped.', equipError);
                    purchaseMessage += ' Equip it from Storage to display it.';
                    messageType = 'error';
                } else {
                    equippedBanner = itemId;
                    purchaseMessage = data === 'owned'
                        ? `${item.name} equipped.`
                        : `${item.name} purchased and equipped.`;
                }
            }
            setMarketplaceMessage(purchaseMessage, messageType);
            await window.refreshCarmichaels();
            await loadPlayerBoosts(currentUser);
        }
        applyEquippedCosmetics();
        renderMarketplace();
    } catch (error) {
        console.error('Marketplace action failed.', error);
        setMarketplaceMessage(error.message || 'The marketplace action failed.', 'error');
    } finally {
        button.disabled = false;
    }
});

const config = window.NEON_ARENA_SUPABASE;
if (!config?.url || !config.publishableKey) {
    setMessage('Account sign-in is not connected yet. Follow SUPABASE_SETUP.md to configure it.', 'error');
} else {
    try {
        supabaseClient = createClient(config.url, config.publishableKey);
        window.setTimeout(() => loadMarketplace(null), 0);
        window.setTimeout(() => loadDailyRewardCatalog(), 0);
        supabaseClient.auth.onAuthStateChange((_event, session) => {
            const user = session?.user ?? null;
            setAccountState(user);
            if (user) {
                window.setTimeout(() => loadProfile(user), 0);
            }
        });
        supabaseClient.auth.getSession().then(({ data, error }) => {
            if (error) {
                console.error('Unable to restore the signed-in session.', error);
                return;
            }
            const user = data.session?.user ?? null;
            setAccountState(user);
            if (user) {
                window.setTimeout(() => loadProfile(user), 0);
            }
        });
        window.setInterval(() => {
            if (leaderboardDialog.open && currentUser) {
                loadLeaderboard();
            }
        }, 15000);
    } catch (error) {
        showAuthError('Supabase configuration could not be initialized.', error);
    }
}
