var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { loadFavorites } from "../src/api/favorites.js";
import { loadSearchHistory } from "../src/api/history.js";
export function initProfilePage() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log("[PROFILE] initProfilePage: STARTING");
        const usernameDisplay = document.getElementById('username-display');
        const movieList = document.getElementById('movieList');
        const historyList = document.getElementById('historyList');
        console.log("[PROFILE] Elements found:", {
            usernameDisplay: !!usernameDisplay,
            movieList: !!movieList,
            historyList: !!historyList
        });
        try {
            console.log("[PROFILE] Fetching /api/me...");
            const res = yield fetch('/api/me', {
                credentials: 'include',
                cache: 'no-store'
            });
            const data = yield res.json();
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
            if (movieList)
                promises.push(loadFavorites(movieList));
            if (historyList)
                promises.push(loadSearchHistory(historyList, movieList || undefined));
            yield Promise.all(promises);
            console.log("[PROFILE] Initialization complete.");
        }
        catch (err) {
            console.error("[PROFILE] Critical error:", err);
        }
    });
}
