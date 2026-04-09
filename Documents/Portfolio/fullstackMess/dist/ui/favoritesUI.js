var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
export function renderFavorite(favorite, movieList) {
    var _a;
    console.log(`renderFavorite: ATTEMPTING to render movie: ${favorite.title} (ID: ${favorite.entity_id}) into container:`, movieList);
    if (!movieList) {
        console.error("renderFavorite: CRITICAL ERROR - No movieList container provided!");
        return;
    }
    // Check if already displayed
    const existing = movieList.querySelector(`#fav-${favorite.entity_type}-${favorite.entity_id}`);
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
    (_a = itemDiv.querySelector(".remove-btn")) === null || _a === void 0 ? void 0 : _a.addEventListener("click", (e) => __awaiter(this, void 0, void 0, function* () {
        e.stopPropagation();
        console.log(`renderFavorite: Deleting favorite: ${favorite.title}`);
        try {
            const res = yield fetch(`/api/favorites/${favorite.entity_type}/${favorite.entity_id}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            if (res.ok) {
                console.log(`renderFavorite: Successfully deleted ${favorite.title} from DB, removing from DOM.`);
                itemDiv.remove();
            }
            else {
                console.error("renderFavorite: Delete failed on server.");
            }
        }
        catch (err) {
            console.error("renderFavorite: Delete request error:", err);
        }
    }));
    console.log(`renderFavorite: APPENDING ${favorite.title} to DOM container.`);
    movieList.appendChild(itemDiv);
    console.log("renderFavorite: Append complete. Current child count:", movieList.children.length);
}
