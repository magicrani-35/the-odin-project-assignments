// auth.ts
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
export function initAuth() {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        // ===== DOM ELEMENTS =====
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        const userInfo = document.getElementById('user-info');
        const currentUserSpan = document.getElementById('current-user');
        const authLinks = document.getElementById('auth-links');
        const loginUsernameInput = document.getElementById('login-username');
        const loginPasswordInput = document.getElementById('login-password');
        const loginBtn = document.getElementById('login-btn');
        const regUsernameInput = document.getElementById('create-username');
        const regEmailInput = document.getElementById('create-email');
        const regPasswordInput = document.getElementById('create-password');
        const registerBtn = document.getElementById('register-btn');
        const logoutBtn = document.getElementById('logout-btn');
        const openLogin = document.getElementById('open-login');
        const openRegister = document.getElementById('open-register');
        const loginModal = document.getElementById('login-modal');
        const registerModal = document.getElementById('register-modal');
        const toRegister = document.getElementById('to-register');
        const toLogin = document.getElementById('to-login');
        const profileLinks = document.querySelectorAll('a[href$="myProfile.html"]');
        let isUserLoggedIn = false;
        // Expose login state to window for other modules
        window.isUserLoggedIn = () => isUserLoggedIn;
        window.showLoginModal = () => showLogin();
        window.setIsUserLoggedIn = (val) => { isUserLoggedIn = val; };
        // ===== UI HELPERS =====
        function showUser(username) {
            if (loginForm)
                loginForm.style.display = 'none';
            if (registerForm)
                registerForm.style.display = 'none';
            if (userInfo)
                userInfo.style.display = 'flex';
            if (authLinks)
                authLinks.style.display = 'none';
            if (currentUserSpan)
                currentUserSpan.textContent = username;
            loginModal === null || loginModal === void 0 ? void 0 : loginModal.classList.add('hidden');
            registerModal === null || registerModal === void 0 ? void 0 : registerModal.classList.add('hidden');
            if (!isUserLoggedIn) {
                isUserLoggedIn = true;
                // 🔥 tell app to load favorites
                document.dispatchEvent(new Event("user-logged-in"));
            }
        }
        function showLogin() {
            loginModal === null || loginModal === void 0 ? void 0 : loginModal.classList.remove('hidden');
            registerModal === null || registerModal === void 0 ? void 0 : registerModal.classList.add('hidden');
            if (loginForm)
                loginForm.style.display = 'block';
            if (registerForm)
                registerForm.style.display = 'none';
        }
        function showRegister() {
            registerModal === null || registerModal === void 0 ? void 0 : registerModal.classList.remove('hidden');
            loginModal === null || loginModal === void 0 ? void 0 : loginModal.classList.add('hidden');
            if (loginForm)
                loginForm.style.display = 'none';
            if (registerForm)
                registerForm.style.display = 'block';
        }
        // ===== OPEN MODALS =====
        openLogin === null || openLogin === void 0 ? void 0 : openLogin.addEventListener('click', (e) => {
            e.preventDefault();
            showLogin();
        });
        openRegister === null || openRegister === void 0 ? void 0 : openRegister.addEventListener('click', (e) => {
            e.preventDefault();
            showRegister();
        });
        toRegister === null || toRegister === void 0 ? void 0 : toRegister.addEventListener('click', (e) => {
            e.preventDefault();
            showRegister();
        });
        toLogin === null || toLogin === void 0 ? void 0 : toLogin.addEventListener('click', (e) => {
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
        registerForm === null || registerForm === void 0 ? void 0 : registerForm.addEventListener('submit', (e) => __awaiter(this, void 0, void 0, function* () {
            e.preventDefault();
            const username = regUsernameInput === null || regUsernameInput === void 0 ? void 0 : regUsernameInput.value.trim();
            const email = regEmailInput === null || regEmailInput === void 0 ? void 0 : regEmailInput.value.trim();
            const password = regPasswordInput === null || regPasswordInput === void 0 ? void 0 : regPasswordInput.value.trim();
            if (registerBtn)
                registerBtn.disabled = true;
            if (!username || !email || !password) {
                alert("Please fill in all fields");
                return;
            }
            const res = yield fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ username, email, password })
            });
            if (res.ok) {
                alert("Registered! Please login.");
                showLogin();
            }
            else {
                const data = yield res.json();
                alert(data.error || "Registration failed");
            }
        }));
        loginForm === null || loginForm === void 0 ? void 0 : loginForm.addEventListener('submit', (e) => __awaiter(this, void 0, void 0, function* () {
            e.preventDefault();
            e.stopImmediatePropagation();
            const username = loginUsernameInput === null || loginUsernameInput === void 0 ? void 0 : loginUsernameInput.value.trim();
            const password = loginPasswordInput === null || loginPasswordInput === void 0 ? void 0 : loginPasswordInput.value.trim();
            if (loginBtn)
                loginBtn.disabled = true;
            console.log("Attempting login for:", username);
            const res = yield fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ username, password })
            });
            if (res.ok) {
                const data = yield res.json();
                console.log("Login successful:", data);
                isUserLoggedIn = true;
                showUser(data.username);
                alert(`Welcome, ${data.username}!`);
                // Wait a tiny bit for session to be fully recognized by the browser
                setTimeout(() => {
                    window.location.href = "./myProfile.html";
                }, 100);
            }
            else {
                if (loginBtn)
                    loginBtn.disabled = false;
                alert("Invalid username or password");
            }
        }));
        // ===== LOGOUT =====
        logoutBtn === null || logoutBtn === void 0 ? void 0 : logoutBtn.addEventListener('click', () => __awaiter(this, void 0, void 0, function* () {
            yield fetch('/api/logout', {
                method: 'POST',
                credentials: 'include'
            });
            isUserLoggedIn = false;
            document.dispatchEvent(new Event("user-logged-out"));
            window.location.href = "./index.html"; // redirect to home after logout
        }));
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
            const res = yield fetch('/api/me', {
                credentials: 'include',
                cache: 'no-store'
            });
            const data = yield res.json();
            if (data.loggedIn) {
                console.log("[AUTH] User is logged in:", data.username);
                isUserLoggedIn = true;
                (_b = (_a = window).setIsUserLoggedIn) === null || _b === void 0 ? void 0 : _b.call(_a, true);
                showUser(data.username);
            }
            else {
                console.log("[AUTH] User is NOT logged in");
                isUserLoggedIn = false;
                if (userInfo)
                    userInfo.style.display = 'none';
                if (authLinks)
                    authLinks.style.display = 'block';
            }
        }
        catch (err) {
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
    });
}
