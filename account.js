import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.120.0';

const accountDialog = document.getElementById('accountDialog');
const accountMessage = document.getElementById('accountMessage');
const accountSignedOut = document.getElementById('accountSignedOut');
const accountSignedIn = document.getElementById('accountSignedIn');
const accountEmail = document.getElementById('accountEmail');
const profileName = document.getElementById('profileName');
const signInTab = document.getElementById('signInTab');
const signUpTab = document.getElementById('signUpTab');
const signInForm = document.getElementById('signInForm');
const signUpForm = document.getElementById('signUpForm');
const profileForm = document.getElementById('profileForm');
let supabaseClient;
let currentUser = null;
let currentDisplayName = '';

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
        window.dispatchEvent(new CustomEvent('account:profile', {
            detail: { authenticated: false, displayName: '' }
        }));
    }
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
            .select('display_name')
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
        profileName.value = currentDisplayName;
        accountEmail.textContent = user.email || 'Email unavailable';
        setMessage('You are signed in.', 'success');
        window.dispatchEvent(new CustomEvent('account:profile', {
            detail: { authenticated: true, displayName: currentDisplayName }
        }));
    } catch (error) {
        if (currentUser?.id === user.id) {
            showAuthError('Unable to load the signed-in player profile.', error);
        }
    }
}

function showAuthError(message, error) {
    console.error(message, error);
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
        detail: { authenticated: true, displayName: currentDisplayName }
    }));
};

const config = window.NEON_ARENA_SUPABASE;
if (!config?.url || !config.publishableKey) {
    setMessage('Account sign-in is not connected yet. Follow SUPABASE_SETUP.md to configure it.', 'error');
} else {
    try {
        supabaseClient = createClient(config.url, config.publishableKey);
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
