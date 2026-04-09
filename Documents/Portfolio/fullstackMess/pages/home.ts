import { searchMovies } from "../src/api/movies.js";
import { renderResults } from "../ui/renderMovies.js";
import { loadSearchHistory } from "../src/api/history.js";
import { saveSearchHistory } from "../src/api/history.js";


export async function initHomePage() {
    const historyList = document.getElementById('historyList') as HTMLElement;

    if (historyList) {
        console.log("[HOME] Initializing history list");
        historyList.innerHTML = "";
        // Home page doesn't have a favorites container to refresh
        await loadSearchHistory(historyList);
    }
    console.log("[HOME] Home page initialization complete");
    const searchBar = document.getElementById('searchBar') as HTMLInputElement;
    const searchButton = document.getElementById('searchButton') as HTMLButtonElement;

    if (!searchBar || !searchButton) return;

    searchButton.addEventListener('click', async () => {
        const query = searchBar.value.trim();
        if (!query) return;

        await saveSearchHistory(query);

        const movies = await searchMovies(query);
        renderResults(movies);
    });
    searchBar.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchButton.click();
        }
    });
}

