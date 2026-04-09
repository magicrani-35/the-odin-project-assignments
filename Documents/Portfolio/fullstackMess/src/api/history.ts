import { Movie } from "../types.js";
import {showMovieDetails} from "../../ui/movieDetails.js";


export async function saveToHistory(movie: Movie) {

    try {
        await fetch('/api/history', {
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
    } catch (err) {
        console.error("Failed to save history:", err);
    }
}

export async function saveSearchHistory(query: string) {
    try {
        await fetch('/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                entity_type: 'search',
                entity_id: 0,
                title: query
            })
        });
    } catch (err) {
        console.error("Failed to save search history:", err);
    }
}

export async function loadSearchHistory(container: HTMLElement, movieList?: HTMLElement) {
    console.log("[HISTORY] loadSearchHistory started");
    try {
        const res = await fetch('/api/history', {
            credentials: 'include',
            cache: 'no-store'
        });
        
        if (!res.ok) {
            console.error("[HISTORY] Fetch failed:", res.status);
            return;
        }

        const history = await res.json();
        console.log(`[HISTORY] Received ${history.length} items`);

        container.innerHTML = "";

        if (history.length === 0) {
            container.innerHTML = "<p style='color: white; font-size: 0.9rem; text-align: left;'>No history yet.</p>";
            return;
        }

        history.forEach((item: any) => {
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
                div.querySelector('span:last-child')?.addEventListener("click", () => {
                    const movie: Movie = {
                        id: item.entity_id,
                        title: item.title,
                        poster_path: item.poster_path
                    };
                    showMovieDetails(movie, movieList);
                });
            } else if (item.entity_type === 'search') {
                div.innerHTML = `<span>🔍</span> <span>${item.title}</span>`;
            }
            container.appendChild(div);
        });
    } catch (err) {
        console.error("[HISTORY] Error loading history:", err);
    }
}

export async function refreshHistory(container: HTMLElement, movieList?: HTMLElement) {
    if (container) {
        await loadSearchHistory(container, movieList);
    }
}