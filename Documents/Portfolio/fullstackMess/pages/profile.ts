import { loadFavorites } from "../src/api/favorites.js";
import { loadSearchHistory } from "../src/api/history.js";

export async function initProfilePage() {
    console.log("[PROFILE] initProfilePage: STARTING");
    const usernameDisplay = document.getElementById('username-display') as HTMLElement;
    const movieList = document.getElementById('movieList') as HTMLElement;
    const historyList = document.getElementById('historyList') as HTMLElement;

    console.log("[PROFILE] Elements found:", {
        usernameDisplay: !!usernameDisplay,
        movieList: !!movieList,
        historyList: !!historyList
    });

    try {
        console.log("[PROFILE] Fetching /api/me...");
        const res = await fetch('/api/me', {
            credentials: 'include',
            cache: 'no-store'
        });

        const data = await res.json();
        console.log("[PROFILE] Auth status:", data);

        if (!data.loggedIn) {
            console.warn("[PROFILE] Not logged in, redirecting to home.");
            window.location.href = './index.html';
            return;
        }

        if (usernameDisplay) {
            usernameDisplay.textContent = data.username;
        }

        // Load Favorites & History simultaneously
        console.log("[PROFILE] Triggering data loads...");
        const promises = [];
        if (movieList) promises.push(loadFavorites(movieList));
        if (historyList) promises.push(loadSearchHistory(historyList, movieList || undefined));
        
        await Promise.all(promises);
        console.log("[PROFILE] Initialization complete.");

    } catch (err) {
        console.error("[PROFILE] Critical error:", err);
    }
}
