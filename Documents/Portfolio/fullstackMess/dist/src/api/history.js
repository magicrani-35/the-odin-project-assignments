var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { showMovieDetails } from "../../ui/movieDetails.js";
export function saveToHistory(movie) {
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
export function saveSearchHistory(query) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            yield fetch('/api/history', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    entity_type: 'search',
                    entity_id: 0,
                    title: query
                })
            });
        }
        catch (err) {
            console.error("Failed to save search history:", err);
        }
    });
}
export function loadSearchHistory(container, movieList) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log("[HISTORY] loadSearchHistory started");
        try {
            const res = yield fetch('/api/history', {
                credentials: 'include',
                cache: 'no-store'
            });
            if (!res.ok) {
                console.error("[HISTORY] Fetch failed:", res.status);
                return;
            }
            const history = yield res.json();
            console.log(`[HISTORY] Received ${history.length} items`);
            container.innerHTML = "";
            if (history.length === 0) {
                container.innerHTML = "<p style='color: white; font-size: 0.9rem; text-align: left;'>No history yet.</p>";
                return;
            }
            history.forEach((item) => {
                var _a;
                const div = document.createElement("div");
                div.style.padding = "10px";
                div.style.borderBottom = "1px solid rgba(255,255,255,0.1)";
                div.style.fontSize = "0.95rem";
                div.style.color = "white";
                div.style.display = "flex";
                div.style.alignItems = "center";
                div.style.gap = "10px";
                if (item.entity_type === 'movie') {
                    div.innerHTML = `<span>🎬</span> <span style="cursor: pointer; text-decoration: underline;">${item.title}</span>`;
                    (_a = div.querySelector('span:last-child')) === null || _a === void 0 ? void 0 : _a.addEventListener("click", () => {
                        const movie = {
                            id: item.entity_id,
                            title: item.title,
                            poster_path: item.poster_path
                        };
                        showMovieDetails(movie, movieList);
                    });
                }
                else if (item.entity_type === 'search') {
                    div.innerHTML = `<span>🔍</span> <span>${item.title}</span>`;
                }
                container.appendChild(div);
            });
        }
        catch (err) {
            console.error("[HISTORY] Error loading history:", err);
        }
    });
}
export function refreshHistory(container, movieList) {
    return __awaiter(this, void 0, void 0, function* () {
        if (container) {
            yield loadSearchHistory(container, movieList);
        }
    });
}
