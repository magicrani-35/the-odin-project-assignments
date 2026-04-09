var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { searchMovies } from "../src/api/movies.js";
import { renderResults } from "../ui/renderMovies.js";
import { loadSearchHistory } from "../src/api/history.js";
import { saveSearchHistory } from "../src/api/history.js";
export function initHomePage() {
    return __awaiter(this, void 0, void 0, function* () {
        const historyList = document.getElementById('historyList');
        if (historyList) {
            console.log("[HOME] Initializing history list");
            historyList.innerHTML = "";
            // Home page doesn't have a favorites container to refresh
            yield loadSearchHistory(historyList);
        }
        console.log("[HOME] Home page initialization complete");
        const searchBar = document.getElementById('searchBar');
        const searchButton = document.getElementById('searchButton');
        if (!searchBar || !searchButton)
            return;
        searchButton.addEventListener('click', () => __awaiter(this, void 0, void 0, function* () {
            const query = searchBar.value.trim();
            if (!query)
                return;
            yield saveSearchHistory(query);
            const movies = yield searchMovies(query);
            renderResults(movies);
        }));
        searchBar.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchButton.click();
            }
        });
    });
}
