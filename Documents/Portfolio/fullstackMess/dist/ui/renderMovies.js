var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { showMovieDetails } from "./movieDetails.js";
export function renderResults(movies, movieList) {
    return __awaiter(this, void 0, void 0, function* () {
        const searchResults = document.getElementById('searchResults');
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
            li.addEventListener("click", () => __awaiter(this, void 0, void 0, function* () {
                console.log(`Movie clicked: ${movie.title} (ID: ${movie.id})`);
                yield showMovieDetails(movie, movieList);
            }));
            searchResults.appendChild(li);
        });
        console.log("Finished rendering results.");
    });
}
