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
const marketplaceGrid = document.getElementById('marketplaceGrid');
const marketplaceMessage = document.getElementById('marketplaceMessage');
const themesTab = document.getElementById('themesTab');
const bannersTab = document.getElementById('bannersTab');
const featuredTab = document.getElementById('featuredTab');
const shopCountdown = document.getElementById('shopCountdown');
const marketplaceBalance = document.getElementById('marketplaceBalance');
const marketplaceSearch = document.getElementById('marketplaceSearch');
const featuredBanner = document.getElementById('featuredBanner');
const profileMatches = document.getElementById('profileMatches');
const profileWins = document.getElementById('profileWins');
const profileLosses = document.getElementById('profileLosses');
const profileTies = document.getElementById('profileTies');
const equippedItems = document.getElementById('equippedItems');
const profileInventory = document.getElementById('profileInventory');
const profileMatchHistory = document.getElementById('profileMatchHistory');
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

function setMessage(message, type = '') {
    accountMessage.textContent = message;
    accountMessage.className = `account-message${type ? ` is-${type}` : ''}`;
}

function setAccountState(user) {
    currentUser = user;
    accountSignedOut.hidden = Boolean(user);
    accountSignedIn.hidden = !user;

    if (!user) {
        currentDisplayName = '';
        currentBalance = 1000;
        ownedItemIds = new Set();
        equippedTheme = null;
        equippedBanner = null;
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
        document.body.dataset.equippedTheme = theme.id;
    } else {
        document.documentElement.style.removeProperty('--page-bg');
        document.documentElement.style.removeProperty('--main-color');
        delete document.body.dataset.equippedTheme;
    }

    const banner = marketplaceItems.find((item) => item.id === equippedBanner);
    document.body.dataset.equippedBanner = banner ? banner.id : '';
    if (banner) {
        document.documentElement.style.setProperty('--banner-color', banner.preview_accent);
    } else {
        document.documentElement.style.removeProperty('--banner-color');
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
            .select('id, name, item_type, rarity, price, preview_color, preview_accent')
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

    marketplaceItems = items || [];
    ownedItemIds = new Set((inventoryResult.data || []).map((entry) => entry.item_id));
    renderMarketplace();
}

function renderMarketplace() {
    let visibleItems = marketplaceCategory === 'featured'
        ? rotatingItems
        : marketplaceItems.filter((item) => item.item_type === marketplaceCategory);
    if (marketplaceRarity !== 'all') {
        visibleItems = visibleItems.filter((item) => item.rarity === marketplaceRarity);
    }
    if (marketplaceSearchTerm) {
        visibleItems = visibleItems.filter((item) =>
            item.name.toLowerCase().includes(marketplaceSearchTerm)
        );
    }
    featuredBanner.hidden = marketplaceCategory !== 'featured';
    marketplaceGrid.replaceChildren();
    if (!visibleItems.length) {
        const empty = document.createElement('p');
        empty.className = 'marketplace-empty';
        empty.textContent = 'No items in this category.';
        marketplaceGrid.appendChild(empty);
        return;
    }

    visibleItems.forEach((item) => {
        const owned = ownedItemIds.has(item.id);
        const equipped = item.item_type === 'theme'
            ? equippedTheme === item.id
            : equippedBanner === item.id;
        const card = document.createElement('article');
        card.className = `marketplace-card rarity-${item.rarity}`;
        card.innerHTML =
            `<div class="cosmetic-preview" style="--preview-color:${escapeHtml(item.preview_color)};--preview-accent:${escapeHtml(item.preview_accent)}">` +
            `<div class="cosmetic-preview-top"><span>${escapeHtml(item.item_type === 'theme' ? 'THEME' : 'BANNER')}</span>` +
            `<span class="rarity-badge">${escapeHtml(item.rarity)}</span></div>` +
            `<div class="cosmetic-preview-name"><strong>${escapeHtml(item.name)}</strong>` +
            `<span>${equipped ? 'CURRENTLY EQUIPPED' : owned ? 'IN YOUR INVENTORY' : 'AVAILABLE NOW'}</span></div></div>` +
            `<div class="cosmetic-meta"><strong>${owned ? 'OWNED' : `${formatCarmichaels(item.price)} C`}</strong>` +
            `<span>${owned ? 'COSMETIC' : 'CARMICHAELS'}</span></div>` +
            `<button type="button" class="cosmetic-action" data-item-id="${escapeHtml(item.id)}">` +
            `${equipped ? 'Unequip' : owned ? 'Equip' : 'Purchase'}</button>`;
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
    window.dispatchEvent(new CustomEvent('account:profile', {
        detail: {
            authenticated: true,
            displayName: currentDisplayName,
            carmichaels: currentBalance
        }
    }));
    return currentBalance;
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
    return currentBalance;
};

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

themesTab.addEventListener('click', function () {
    marketplaceCategory = 'theme';
    featuredTab.setAttribute('aria-selected', 'false');
    themesTab.setAttribute('aria-selected', 'true');
    bannersTab.setAttribute('aria-selected', 'false');
    renderMarketplace();
});

bannersTab.addEventListener('click', function () {
    marketplaceCategory = 'banner';
    featuredTab.setAttribute('aria-selected', 'false');
    themesTab.setAttribute('aria-selected', 'false');
    bannersTab.setAttribute('aria-selected', 'true');
    renderMarketplace();
});

featuredTab.addEventListener('click', function () {
    marketplaceCategory = 'featured';
    featuredTab.setAttribute('aria-selected', 'true');
    themesTab.setAttribute('aria-selected', 'false');
    bannersTab.setAttribute('aria-selected', 'false');
    renderMarketplace();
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
            ownedItemIds.add(itemId);
            setMarketplaceMessage(
                data === 'owned' ? `${item.name} is already owned.` : `${item.name} purchased.`,
                'success'
            );
            await window.refreshCarmichaels();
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
        supabaseClient.auth.onAuthStateChange((_event, session) => {
            const user = session?.user ?? null;
            setAccountState(user);
            if (user) {
                window.setTimeout(() => loadProfile(user), 0);
            }
        });
    } catch (error) {
        showAuthError('Supabase configuration could not be initialized.', error);
    }
}
