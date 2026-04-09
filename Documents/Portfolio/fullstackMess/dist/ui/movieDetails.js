var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { addToMovieList } from "../src/api/favorites.js";
import { saveToHistory, refreshHistory } from "../src/api/history.js";
// Movie Details Modal Elements
export function showMovieDetails(movie, movieList) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log(`[v4] showMovieDetails: Opening ${movie.title}`);
        const movieDetailsModal = document.getElementById('movie-details-modal');
        const movieDetailsBody = document.getElementById('movie-details-body');
        const closeDetailsBtn = document.getElementById('close-details');
        const addToFavoritesBtn = document.getElementById('add-to-favorites-btn');
        if (!movieDetailsModal || !movieDetailsBody || !addToFavoritesBtn) {
            console.error("[v4] Modal elements not found!", {
                modal: !!movieDetailsModal,
                body: !!movieDetailsBody,
                button: !!addToFavoritesBtn
            });
            return;
        }
        // Show modal
        movieDetailsModal.classList.remove('hidden');
        yield saveToHistory(movie);
        // Refresh history if historyList exists
        const historyList = document.getElementById('historyList');
        if (historyList) {
            yield refreshHistory(historyList, movieList);
        }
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
        // Clean up old listeners by replacing the button
        console.log("[v4] Found addToFavoritesBtn:", addToFavoritesBtn);
        console.log("[DEBUG] addToFavoritesBtn:", addToFavoritesBtn);
        addToFavoritesBtn.onclick = () => __awaiter(this, void 0, void 0, function* () {
            console.log(`[v4] Add to Favorites CLICKED for: ${movie.title}; `);
            // Always trust the backend session instead of a missing window
            const me = yield fetch('/api/me', { credentials: 'include' }).then(res => res.json());
            if (!me.loggedIn) {
                alert("Please log in too add movie to your favorites.");
                return;
            }
            console.log("[v4] Triggering addToMovieList...");
            yield addToMovieList(movie, movieList);
            console.log("[v4] Closing modal after save.");
            // alert(`"${movie.title}" has been added to your favorites!`); // Handled by success alert in favorites.ts if we add it there
            movieDetailsModal.classList.add('hidden');
        });
        const closeModal = () => {
            console.log("[v4] Closing modal.");
            movieDetailsModal.classList.add('hidden');
            window.removeEventListener('click', outsideClick);
        };
        const outsideClick = (event) => {
            if (event.target === movieDetailsModal) {
                closeModal();
            }
        };
        closeDetailsBtn.onclick = closeModal;
        window.addEventListener('click', outsideClick);
    });
}
