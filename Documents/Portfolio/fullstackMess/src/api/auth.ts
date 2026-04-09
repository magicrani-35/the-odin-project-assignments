// auth.ts

export async function initAuth() {
    // ===== DOM ELEMENTS =====
    const loginForm = document.getElementById('login-form') as HTMLElement;
    const registerForm = document.getElementById('register-form') as HTMLElement;
    const userInfo = document.getElementById('user-info') as HTMLElement;
    const currentUserSpan = document.getElementById('current-user') as HTMLElement;
    const authLinks = document.getElementById('auth-links') as HTMLElement;

    const loginUsernameInput = document.getElementById('login-username') as HTMLInputElement;
    const loginPasswordInput = document.getElementById('login-password') as HTMLInputElement;
    const loginBtn = document.getElementById('login-btn') as HTMLButtonElement;

    const regUsernameInput = document.getElementById('create-username') as HTMLInputElement;
    const regEmailInput = document.getElementById('create-email') as HTMLInputElement;
    const regPasswordInput = document.getElementById('create-password') as HTMLInputElement;
    const registerBtn = document.getElementById('register-btn') as HTMLButtonElement;

    const logoutBtn = document.getElementById('logout-btn') as HTMLButtonElement;
    const openLogin = document.getElementById('open-login') as HTMLElement;
    const openRegister = document.getElementById('open-register') as HTMLElement;

    const loginModal = document.getElementById('login-modal') as HTMLElement;
    const registerModal = document.getElementById('register-modal') as HTMLElement;

    const toRegister = document.getElementById('to-register') as HTMLElement;
    const toLogin = document.getElementById('to-login') as HTMLElement;

    const profileLinks = document.querySelectorAll('a[href$="myProfile.html"]');

    let isUserLoggedIn = false;

    // Expose login state to window for other modules
    (window as any).isUserLoggedIn = () => isUserLoggedIn;
    (window as any).showLoginModal = () => showLogin();
    (window as any).setIsUserLoggedIn = (val: boolean) => { isUserLoggedIn = val; };

    // ===== UI HELPERS =====
    function showUser(username: string) {
        if (loginForm) loginForm.style.display = 'none';
        if (registerForm) registerForm.style.display = 'none';
        if (userInfo) userInfo.style.display = 'flex';
        if (authLinks) authLinks.style.display = 'none';
        if (currentUserSpan) currentUserSpan.textContent = username;

        loginModal?.classList.add('hidden');
        registerModal?.classList.add('hidden');

        if (!isUserLoggedIn) {
            isUserLoggedIn = true;
            // 🔥 tell app to load favorites
            document.dispatchEvent(new Event("user-logged-in"));
        }
    }

    function showLogin() {
        loginModal?.classList.remove('hidden');
        registerModal?.classList.add('hidden');

        if (loginForm) loginForm.style.display = 'block';
        if (registerForm) registerForm.style.display = 'none';
    }

    function showRegister() {
        registerModal?.classList.remove('hidden');
        loginModal?.classList.add('hidden');

        if (loginForm) loginForm.style.display = 'none';
        if (registerForm) registerForm.style.display = 'block';
    }

    // ===== OPEN MODALS =====
    openLogin?.addEventListener('click', (e) => {
        e.preventDefault();
        showLogin();
    });

    openRegister?.addEventListener('click', (e) => {
        e.preventDefault();
        showRegister();
    });

    toRegister?.addEventListener('click', (e) => {
        e.preventDefault();
        showRegister();
    });

    toLogin?.addEventListener('click', (e) => {
        e.preventDefault();
        showLogin();
    });

    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            loginModal.classList.add('hidden');
        }
        if (e.target === registerModal) {
            registerModal.classList.add('hidden');
        }
    });


    registerForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = regUsernameInput?.value.trim();
        const email = regEmailInput?.value.trim();
        const password = regPasswordInput?.value.trim();

        if (registerBtn) registerBtn.disabled = true;

        if (!username || !email || !password) {
            alert("Please fill in all fields");
            return;
        }

        const res = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ username, email, password })
        });

        if (res.ok) {
            alert("Registered! Please login.");
            showLogin();
        } else {
            const data = await res.json();
            alert(data.error || "Registration failed");
        }
    });

    loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();

        const username = loginUsernameInput?.value.trim();
        const password = loginPasswordInput?.value.trim();

        if (loginBtn) loginBtn.disabled = true;

        console.log("Attempting login for:", username);

        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ username, password })
        });

        if (res.ok) {
            const data = await res.json();
            console.log("Login successful:", data);

            isUserLoggedIn = true;
            showUser(data.username);

            alert(`Welcome, ${data.username}!`);
            
            // Wait a tiny bit for session to be fully recognized by the browser
            setTimeout(() => {
                window.location.href = "./myProfile.html";
            }, 100);
        } else {
            if (loginBtn) loginBtn.disabled = false;
            alert("Invalid username or password");
        }
    });

    // ===== LOGOUT =====
    logoutBtn?.addEventListener('click', async () => {
        await fetch('/api/logout', {
            method: 'POST',
            credentials: 'include'
        });

        isUserLoggedIn = false;
        document.dispatchEvent(new Event("user-logged-out"));
        window.location.href = "./index.html"; // redirect to home after logout
    });

    // ===== CHECK AUTH ON LOAD =====
    // Remove individual checkAuth function and call directly to avoid scope issues
    
    profileLinks.forEach(link => {
        console.log("Adding click listener to profile link:", link.getAttribute('href'));
        link.addEventListener('click', (e) => {
            console.log("Profile link clicked, isUserLoggedIn:", isUserLoggedIn);
            if (!isUserLoggedIn) {
                e.preventDefault();
                e.stopPropagation(); // Stop other listeners
                alert("Please log in to view your profile.");
                showLogin();
            }
        });
    });

    try {
        console.log(`[AUTH] Fetching /api/me (Attempt 1)`);
        const res = await fetch('/api/me', {
            credentials: 'include',
            cache: 'no-store'
        });

        const data = await res.json();

        if (data.loggedIn) {
            console.log("[AUTH] User is logged in:", data.username);
            isUserLoggedIn = true;
            (window as any).setIsUserLoggedIn?.(true);
            showUser(data.username);
        } else {
            console.log("[AUTH] User is NOT logged in");
            isUserLoggedIn = false;
            if (userInfo) userInfo.style.display = 'none';
            if (authLinks) authLinks.style.display = 'block';
        }
    } catch (err) {
        console.error("[AUTH] Auth check failed:", err);
    }

    if (localStorage.getItem("showLogin") === "true") {
        const prompt = localStorage.getItem("loginPrompt");
        localStorage.removeItem("showLogin");
        localStorage.removeItem("loginPrompt");
        showLogin();
        if (prompt) {
            alert(prompt);
        }
    }
}

