document.addEventListener('DOMContentLoaded', () => {
    // Auth Tabs
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const authError = document.getElementById('auth-error');
    
    tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        authError.innerText = '';
    });

    tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        registerForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
        authError.innerText = '';
    });

    // Screens
    const screenAuth = document.getElementById('auth-screen');
    const screenMenu = document.getElementById('menu-screen');
    const screenGame = document.getElementById('game-screen');
    const screenLeaderboard = document.getElementById('leaderboard-screen');
    const screenAdmin = document.getElementById('admin-screen');

    function showScreen(screen) {
        [screenAuth, screenMenu, screenGame, screenLeaderboard, screenAdmin].forEach(s => s.classList.add('hidden'));
        screen.classList.remove('hidden');
    }

    // Check if logged in
    let currentUser = null;
    
    // Mock user for testing if no backend available initially
    // currentUser = { username: 'TestUser', role: 'admin' };
    // showScreen(screenMenu);
    // document.getElementById('current-username').innerText = currentUser.username;
    // if(currentUser.role === 'admin') document.getElementById('btn-admin').classList.remove('hidden');

    // Forms Submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        const res = await ApiService.login(email, password);
        if (res.success) {
            localStorage.setItem('token', res.data.token);
            currentUser = res.data;
            document.getElementById('current-username').innerText = currentUser.username;
            if (currentUser.role === 'admin') document.getElementById('btn-admin').classList.remove('hidden');
            showScreen(screenMenu);
        } else {
            authError.innerText = res.error || 'Login failed';
        }
    });

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('reg-username').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        
        const res = await ApiService.register(username, email, password);
        if (res.success) {
            localStorage.setItem('token', res.data.token);
            currentUser = res.data;
            document.getElementById('current-username').innerText = currentUser.username;
            if (currentUser.role === 'admin') document.getElementById('btn-admin').classList.remove('hidden');
            showScreen(screenMenu);
        } else {
            authError.innerText = res.error || 'Registration failed';
        }
    });

    document.getElementById('btn-logout').addEventListener('click', () => {
        localStorage.removeItem('token');
        currentUser = null;
        document.getElementById('btn-admin').classList.add('hidden');
        showScreen(screenAuth);
    });

    // Main Menu Buttons
    document.getElementById('btn-mode-ai').addEventListener('click', () => {
        showScreen(screenGame);
        startGameEngine('single');
    });

    document.getElementById('btn-mode-local').addEventListener('click', () => {
        showScreen(screenGame);
        startGameEngine('multiplayer');
    });

    document.getElementById('btn-mode-sandbox').addEventListener('click', () => {
        showScreen(screenGame);
        startGameEngine('sandbox');
    });

    // In-Game Buttons
    document.getElementById('btn-quit-game').addEventListener('click', () => {
        stopGameEngine();
        showScreen(screenMenu);
    });

    // Leaderboard
    document.getElementById('btn-leaderboard').addEventListener('click', async () => {
        showScreen(screenLeaderboard);
        const res = await ApiService.getLeaderboard();
        const body = document.getElementById('leaderboard-body');
        body.innerHTML = '';
        if(res.success) {
            res.data.forEach((score, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>#${index + 1}</td>
                    <td>${score.userId ? score.userId.username : 'Unknown'}</td>
                    <td>${score.score}</td>
                    <td>${score.mode}</td>
                `;
                body.appendChild(tr);
            });
        }
    });
    document.getElementById('btn-back-lb').addEventListener('click', () => showScreen(screenMenu));

    // Admin Dashboard
    document.getElementById('btn-admin').addEventListener('click', async () => {
        showScreen(screenAdmin);
        const res = await ApiService.getStats();
        if(res.success) {
            document.getElementById('stat-users').innerText = res.data.totalUsers;
            document.getElementById('stat-games').innerText = res.data.totalGamesPlayed;
            document.getElementById('stat-high').innerText = res.data.highestScore;
        }
    });
    
    document.getElementById('btn-back-admin').addEventListener('click', () => showScreen(screenMenu));
    document.getElementById('btn-reset-leaderboard').addEventListener('click', async () => {
        if(confirm("Are you sure you want to reset all scores?")) {
            await ApiService.resetLeaderboard();
            alert("Leaderboard reset!");
            document.getElementById('stat-games').innerText = '0';
            document.getElementById('stat-high').innerText = '0';
        }
    });

});

// Global function to be called by GameState
window.submitGameScore = async function(score, mode) {
    if (score >= 0) {
        await ApiService.submitScore(score, mode);
    }
}
