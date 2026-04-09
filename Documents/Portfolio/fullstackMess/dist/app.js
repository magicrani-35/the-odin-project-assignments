"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
function searchMovies(query) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log(`Searching for: ${query}`);
        try {
            const res = yield fetch(`/api/search?q=${encodeURIComponent(query)}`);
            if (!res.ok) {
                console.error("Error from backend:", res.status, yield res.text());
                return [];
            }
            const data = yield res.json();
            console.log("Search results received:", data);
            // Handle different possible response structures
            if (Array.isArray(data))
                return data;
            if (data && Array.isArray(data.results))
                return data.results;
            return [];
        }
        catch (err) {
            console.error("Fetch error during search:", err);
            return [];
        }
    });
}
function initApp() {
    const searchBar = document.getElementById('searchBar');
    const searchButton = document.getElementById('searchButton');
    const searchResults = document.getElementById('searchResults');
    const movieList = document.getElementById('movieList');
    // Auth Elements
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
    // Movie Details Modal Elements
    const movieDetailsModal = document.getElementById('movie-details-modal');
    const movieDetailsBody = document.getElementById('movie-details-body');
    const closeDetailsBtn = document.getElementById('close-details');
    const addToFavoritesBtn = document.getElementById('add-to-favorites-btn');
    if (openLogin && loginModal) {
        openLogin.addEventListener('click', (e) => {
            e.preventDefault();
            showLogin();
        });
    }
    if (openRegister && registerModal) {
        openRegister.addEventListener('click', (e) => {
            e.preventDefault();
            showRegister();
        });
    }
    window.addEventListener('click', (event) => {
        const target = event.target;
        // Close Movie Details Modal if clicking the overlay
        if (target === movieDetailsModal) {
            movieDetailsModal.classList.add('hidden');
        }
        // Close dropdown modals (Login/Register) if clicking outside the dropdown container
        const authDropdown = document.querySelector('.auth-dropdown');
        if (authDropdown && !authDropdown.contains(target)) {
            loginModal === null || loginModal === void 0 ? void 0 : loginModal.classList.add('hidden');
            registerModal === null || registerModal === void 0 ? void 0 : registerModal.classList.add('hidden');
        }
    });
    if (closeDetailsBtn) {
        closeDetailsBtn.addEventListener('click', () => {
            movieDetailsModal.classList.add('hidden');
        });
    }
    function renderResults(movies) {
        console.log(`Rendering ${movies.length} results to:`, searchResults);
        if (!searchResults) {
            console.error("CRITICAL: searchResults container not found! Check index.html for ID 'searchResults'");
            return;
        }
        searchResults.innerHTML = "";
        if (!movies || movies.length === 0) {
            console.log("No movies to render.");
            searchResults.innerHTML = "<li>No results found.</li>";
            return;
        }
        movies.forEach((movie) => {
            const li = document.createElement("li");
            li.className = "movie-item";
            const posterUrl = movie.poster_path
                ? `https://image.tmdb.org/t/p/w92${movie.poster_path}`
                : 'https://via.placeholder.com/92x138?text=No+Poster';
            li.innerHTML = `
                <img src="${posterUrl}" alt="${movie.title}" class="movie-poster">
                <div class="movie-info">
                    <span class="movie-title">${movie.title}</span>
                    <span class="movie-date">${movie.release_date || "N/A"}</span>
                    <p class="movie-overview">${movie.overview ? movie.overview.substring(0, 100) + '...' : 'No description available.'}</p>
                </div>
            `;
            li.addEventListener("click", () => {
                console.log(`Movie clicked: ${movie.title} (ID: ${movie.id})`);
                showMovieDetails(movie);
            });
            searchResults.appendChild(li);
        });
        console.log("Finished rendering results.");
    }
    function showMovieDetails(movie) {
        var _a;
        if (!movieDetailsModal || !movieDetailsBody)
            return;
        const posterUrl = movie.poster_path
            ? `https://image.tmdb.org/t/p/w342${movie.poster_path}`
            : 'https://via.placeholder.com/342x513?text=No+Poster';
        movieDetailsBody.innerHTML = `
            <img src="${posterUrl}" alt="${movie.title}" class="details-poster">
            <div class="details-info">
                <h2>${movie.title}</h2>
                <p><strong>Release Date:</strong> ${movie.release_date || "N/A"}</p>
                <p><strong>Rating:</strong> ${movie.vote_average || "N/A"}/10</p>
                <p>${movie.overview || "No description available."}</p>
            </div>
        `;
        // Update Add to Favorites button click listener
        const newBtn = addToFavoritesBtn.cloneNode(true);
        (_a = addToFavoritesBtn.parentNode) === null || _a === void 0 ? void 0 : _a.replaceChild(newBtn, addToFavoritesBtn);
        // Refresh reference
        const updatedBtn = document.getElementById('add-to-favorites-btn');
        updatedBtn.addEventListener('click', () => {
            addToMovieList(movie);
            movieDetailsModal.classList.add('hidden');
        });
        movieDetailsModal.classList.remove('hidden');
        // Save to history (clicked movies)
        saveToHistory(movie);
    }
    function saveToHistory(movie) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield fetch('/api/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({
                        entity_type: 'movie',
                        entity_id: movie.id,
                        title: movie.title,
                        poster_path: movie.poster_path
                    })
                });
            }
            catch (err) {
                console.error("Failed to save history:", err);
            }
        });
    }
    function addToMovieList(movie) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!movieList)
                return;
            // Save to Database
            try {
                const res = yield fetch('/api/favorites', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({
                        entity_type: 'movie',
                        entity_id: movie.id,
                        title: movie.title,
                        release_date: movie.release_date,
                        poster_path: movie.poster_path,
                        overview: movie.overview,
                        vote_average: movie.vote_average
                    })
                });
                if (!res.ok)
                    throw new Error("Failed to save favorite");
            }
            catch (err) {
                console.error(err);
                alert("Error saving movie to your list.");
                return;
            }
            renderFavorite({
                created_at: "", user_id: 0,
                entity_type: 'movie',
                entity_id: movie.id,
                title: movie.title,
                release_date: movie.release_date,
                poster_path: movie.poster_path,
                overview: movie.overview,
                vote_average: movie.vote_average
            });
        });
    }
    function renderFavorite(favorite) {
        var _a;
        if (!movieList)
            return;
        // Check if already displayed
        const existing = document.getElementById(`fav-${favorite.entity_type}-${favorite.entity_id}`);
        if (existing)
            return;
        const itemDiv = document.createElement("div");
        itemDiv.id = `fav-${favorite.entity_type}-${favorite.entity_id}`;
        itemDiv.className = "favorite-movie";
        itemDiv.innerHTML = `
    <strong>${favorite.title || `${favorite.entity_type} #${favorite.entity_id}`}</strong>
    ${favorite.release_date ? `(${favorite.release_date})` : ''}
    ${favorite.poster_path ? `<img src="https://image.tmdb.org/t/p/w92${favorite.poster_path}" alt="${favorite.title}">` : ''}
    ${favorite.overview ? `<p>${favorite.overview}</p>` : ''}
    ${favorite.vote_average ? `<p>Rating: ${favorite.vote_average}</p>` : ''}
    <button class="remove-btn">Remove</button>
    `;
        (_a = itemDiv.querySelector(".remove-btn")) === null || _a === void 0 ? void 0 : _a.addEventListener("click", () => __awaiter(this, void 0, void 0, function* () {
            try {
                const res = yield fetch(`/api/favorites/${favorite.entity_type}/${favorite.entity_id}`, { method: 'DELETE' });
                if (res.ok) {
                    itemDiv.remove();
                }
            }
            catch (err) {
                console.error(err);
            }
        }));
        movieList.appendChild(itemDiv);
    }
    // Load favorites on startup
    function loadFavorites() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const res = yield fetch('/api/favorites');
                if (res.ok) {
                    const favorites = yield res.json();
                    favorites.forEach((fav) => renderFavorite(fav));
                }
            }
            catch (err) {
                console.error("Error loading favorites:", err);
            }
        });
    }
    // Auth Logic
    function checkAuth() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const res = yield fetch('/api/me', {
                    cache: 'no-store',
                    credentials: 'include'
                });
                const data = yield res.json();
                if (data.loggedIn) {
                    showUser(data.username);
                    yield loadFavorites();
                }
                else {
                    // If not logged in, we don't automatically show the login modal anymore.
                    // Instead, ensure we are in a state where the user can choose to login.
                    if (userInfo)
                        userInfo.style.display = 'none';
                    if (authLinks)
                        authLinks.style.display = 'block';
                }
            }
            catch (err) {
                console.error(err);
            }
        });
    }
    function showUser(username) {
        console.log(`Showing user: ${username}`);
        if (loginForm)
            loginForm.style.display = 'none';
        if (registerForm)
            registerForm.style.display = 'none';
        if (userInfo)
            userInfo.style.display = 'flex'; // Changed from block to flex to match CSS
        if (authLinks)
            authLinks.style.display = 'none';
        if (currentUserSpan)
            currentUserSpan.textContent = username;
        // Hide modals
        loginModal === null || loginModal === void 0 ? void 0 : loginModal.classList.add('hidden');
        registerModal === null || registerModal === void 0 ? void 0 : registerModal.classList.add('hidden');
    }
    function showLogin() {
        if (loginModal)
            loginModal.classList.remove('hidden');
        if (registerModal)
            registerModal.classList.add('hidden');
        if (loginForm)
            loginForm.style.display = 'block';
        if (registerForm)
            registerForm.style.display = 'none';
        if (userInfo)
            userInfo.style.display = 'none';
        if (authLinks)
            authLinks.style.display = 'block';
    }
    function showRegister() {
        if (registerModal)
            registerModal.classList.remove('hidden');
        if (loginModal)
            loginModal.classList.add('hidden');
        if (loginForm)
            loginForm.style.display = 'none';
        if (registerForm)
            registerForm.style.display = 'block';
        if (userInfo)
            userInfo.style.display = 'none';
        if (authLinks)
            authLinks.style.display = 'block';
    }
    if (registerBtn) {
        registerBtn.addEventListener('click', () => __awaiter(this, void 0, void 0, function* () {
            const username = regUsernameInput === null || regUsernameInput === void 0 ? void 0 : regUsernameInput.value.trim();
            const email = regEmailInput === null || regEmailInput === void 0 ? void 0 : regEmailInput.value.trim();
            const password = regPasswordInput === null || regPasswordInput === void 0 ? void 0 : regPasswordInput.value.trim();
            if (!username || !email || !password) {
                alert("Please fill in all fields");
                return;
            }
            try {
                const res = yield fetch('/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ username, email, password })
                });
                if (res.ok) {
                    alert("Registered successfully! Please login.");
                    showLogin();
                    registerModal === null || registerModal === void 0 ? void 0 : registerModal.classList.add('hidden');
                    loginModal === null || loginModal === void 0 ? void 0 : loginModal.classList.remove('hidden');
                }
                else {
                    const data = yield res.json();
                    alert(data.error || "Registration failed");
                }
            }
            catch (err) {
                console.error(err);
            }
        }));
    }
    if (loginBtn) {
        loginBtn.addEventListener('click', () => __awaiter(this, void 0, void 0, function* () {
            const username = loginUsernameInput === null || loginUsernameInput === void 0 ? void 0 : loginUsernameInput.value.trim();
            const password = loginPasswordInput === null || loginPasswordInput === void 0 ? void 0 : loginPasswordInput.value.trim();
            try {
                const res = yield fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ username, password })
                });
                if (res.ok) {
                    const data = yield res.json();
                    console.log("Login successful:", data);
                    alert("Login successful!");
                    yield checkAuth();
                    if (movieList)
                        movieList.innerHTML = ""; // Clear the current list before loading user's
                    yield loadFavorites();
                    loginModal === null || loginModal === void 0 ? void 0 : loginModal.classList.add('hidden');
                }
                else {
                    alert("Invalid username or password");
                }
            }
            catch (err) {
                console.error(err);
            }
        }));
    }
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => __awaiter(this, void 0, void 0, function* () {
            yield fetch('/api/logout', {
                method: 'POST',
                credentials: 'include'
            });
            if (movieList)
                movieList.innerHTML = "";
            showLogin();
        }));
    }
    checkAuth();
    if (searchButton && searchBar) {
        console.log("Search button and bar found, attaching listeners");
        searchButton.addEventListener("click", () => __awaiter(this, void 0, void 0, function* () {
            const query = searchBar.value.trim();
            console.log("Search button clicked, query:", query);
            if (!query) {
                console.log("Empty query, skipping search.");
                return;
            }
            try {
                const movies = yield searchMovies(query);
                console.log(`Search result count: ${movies ? movies.length : 0}`);
                renderResults(movies);
            }
            catch (err) {
                console.error("Error during search button click handler:", err);
            }
        }));
        searchBar.addEventListener("keyup", (e) => {
            if (e.key === "Enter") {
                console.log("Enter key pressed in search bar");
                searchButton.click();
            }
        });
    }
    else {
        // This is expected on pages like myProfile.html which don't have a search bar.
        console.log("Search elements not found on this page.");
    }
}
document.addEventListener('DOMContentLoaded', initApp);
/*
/// database
- user accounts & login
- user preferences & favorites

possible rss feed
 */ 
