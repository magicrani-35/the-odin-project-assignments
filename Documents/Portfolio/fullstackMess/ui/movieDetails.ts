import { addToMovieList } from "../src/api/favorites.js";
import { Movie } from "../src/types.js";
import { saveToHistory, refreshHistory } from "../src/api/history.js";

// Movie Details Modal Elements

export async function showMovieDetails(movie: Movie, movieList?: HTMLElement) {
    console.log(`[v4] showMovieDetails: Opening ${movie.title}`);
    const movieDetailsModal = document.getElementById('movie-details-modal') as HTMLElement;
    const movieDetailsBody = document.getElementById('movie-details-body') as HTMLElement;
    const closeDetailsBtn = document.getElementById('close-details') as HTMLButtonElement;
    const addToFavoritesBtn = document.getElementById('add-to-favorites-btn') as HTMLButtonElement;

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

    await saveToHistory(movie);

    // Refresh history if historyList exists
    const historyList = document.getElementById('historyList');
    if (historyList) {
        await refreshHistory(historyList, movieList);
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
    addToFavoritesBtn.onclick = async () => {
        console.log(`[v4] Add to Favorites CLICKED for: ${movie.title}; `);

        // Always trust the backend session instead of a missing window
        const me = await fetch('/api/me', { credentials: 'include' }).then(res => res.json());
        if (!me.loggedIn) {
            alert("Please log in too add movie to your favorites.");
            return;
        }
        console.log("[v4] Triggering addToMovieList...");
        await addToMovieList(movie, movieList);

        console.log("[v4] Closing modal after save.");
        // alert(`"${movie.title}" has been added to your favorites!`); // Handled by success alert in favorites.ts if we add it there
        movieDetailsModal.classList.add('hidden');
    };

    const closeModal = () => {
        console.log("[v4] Closing modal.");
        movieDetailsModal.classList.add('hidden');
        window.removeEventListener('click', outsideClick);
    };

    const outsideClick = (event: MouseEvent) => {
        if (event.target === movieDetailsModal) {
            closeModal();
        }
    };

    closeDetailsBtn.onclick = closeModal;
    window.addEventListener('click', outsideClick);
}