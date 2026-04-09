import { Favorite } from "../src/types.js";

export function renderFavorite(favorite: Favorite, movieList: HTMLElement) {
    console.log(`renderFavorite: ATTEMPTING to render movie: ${favorite.title} (ID: ${favorite.entity_id}) into container:`, movieList);
    if (!movieList) {
        console.error("renderFavorite: CRITICAL ERROR - No movieList container provided!");
        return;
    }

    // Check if already displayed
    const existing = movieList.querySelector(
        `#fav-${favorite.entity_type}-${favorite.entity_id}`
    );
    if (existing) {
        console.log(`renderFavorite: Item #fav-${favorite.entity_type}-${favorite.entity_id} already exists in DOM, skipping.`);
        return;
    }

    console.log(`renderFavorite: CREATING element for ${favorite.title}`);
    const itemDiv = document.createElement("div");
    itemDiv.id = `fav-${favorite.entity_type}-${favorite.entity_id}`;
    itemDiv.className = "favorite-movie";
    
    const posterUrl = favorite.poster_path 
        ? `https://image.tmdb.org/t/p/w185${favorite.poster_path}`
        : 'https://via.placeholder.com/185x278?text=No+Poster';

    itemDiv.innerHTML = `
        ${favorite.poster_path ? `<img src="${posterUrl}" alt="${favorite.title}" style="display: block;">` : ''}
        <div class="movie-info-small">
            <span class="movie-title-small" title="${favorite.title}">${favorite.title || `${favorite.entity_type} #${favorite.entity_id}`}</span>
            <span class="movie-date-small">${favorite.release_date || "N/A"}</span>
        </div>
        <button class="remove-btn">Remove</button>
    `;

    itemDiv.querySelector(".remove-btn")?.addEventListener("click", async (e) => {
        e.stopPropagation();
        console.log(`renderFavorite: Deleting favorite: ${favorite.title}`);
        try {
            const res = await fetch(`/api/favorites/${favorite.entity_type}/${favorite.entity_id}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            if (res.ok) {
                console.log(`renderFavorite: Successfully deleted ${favorite.title} from DB, removing from DOM.`);
                itemDiv.remove();
            } else {
                console.error("renderFavorite: Delete failed on server.");
            }
        } catch (err) {
            console.error("renderFavorite: Delete request error:", err);
        }
    });

    console.log(`renderFavorite: APPENDING ${favorite.title} to DOM container.`);
    movieList.appendChild(itemDiv);
    console.log("renderFavorite: Append complete. Current child count:", movieList.children.length);
}

