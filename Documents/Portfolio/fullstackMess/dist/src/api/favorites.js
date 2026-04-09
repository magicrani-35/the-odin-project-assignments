var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { renderFavorite } from "../../ui/favoritesUI.js";
import { loadSearchHistory } from "./history.js";
export function addToMovieList(movie, movieList) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log(`addToMovieList: Adding movie ${movie.title} (ID: ${movie.id})`);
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
            if (res.status === 401) {
                alert("You must be logged in to add movies to your favorites list.");
                if (window.showLoginModal)
                    window.showLoginModal();
                return;
            }
            if (!res.ok) {
                const errorText = yield res.text();
                console.error("Failed to save movie to favorites:", res.status, errorText);
                alert(`Error saving movie to your list: ${res.status}`);
                return;
            }
            console.log("addToMovieList: Successfully saved to database.");
            alert(`"${movie.title}" has been added to your favorites!`);
            // Update UI only if the container is provided (e.g., on Profile page)
            const container = document.getElementById('movieList');
            if (container) {
                yield loadFavorites(container);
            }
            // Always try to refresh history list if it exists
            const historyList = document.getElementById('historyList');
            if (historyList) {
                console.log("addToMovieList: Refreshing history list UI");
                yield loadSearchHistory(historyList, container || undefined);
            }
        }
        catch (err) {
            console.error("Error in addToMovieList:", err);
            alert("Error saving movie to your list.");
        }
    });
}
export function loadFavorites(movieList) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log("loadFavorites: STARTING for container ID:", movieList.id);
        try {
            const res = yield fetch('/api/favorites', {
                method: 'GET',
                credentials: 'include',
                cache: 'no-store'
            });
            console.log("loadFavorites: Fetch finished, status:", res.status);
            if (!res.ok) {
                console.error("loadFavorites: Fetch failed", res.status);
                return;
            }
            const favorites = yield res.json();
            console.log("loadFavorites: Received array of length:", favorites.length);
            movieList.innerHTML = "";
            if (favorites.length === 0) {
                console.log("loadFavorites: No favorites found in database.");
                movieList.innerHTML = "<p style='color: white; text-align: center; width: 100%;'>No favorites yet. Add some!</p>";
                return;
            }
            favorites.forEach((fav, index) => {
                console.log(`loadFavorites: Rendering item ${index + 1}: ${fav.title}`);
                renderFavorite(fav, movieList);
            });
            console.log("loadFavorites: Finished rendering all items.");
        }
        catch (err) {
            console.error("loadFavorites: CRITICAL ERROR:", err);
        }
    });
}
