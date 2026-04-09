var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
export function searchMovies(query) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log(`Searching for: ${query}`);
        try {
            const res = yield fetch(`/api/search?q=${encodeURIComponent(query)}`);
            if (!res.ok) {
                console.error("Error from backend:", res.status, yield res.text());
                return [];
            }
            const data = yield res.json();
            console.log("Search results received:", data);
            // Handle different possible response structures
            if (Array.isArray(data))
                return data;
            if (data && Array.isArray(data.results))
                return data.results;
            return [];
        }
        catch (err) {
            console.error("Fetch error during search:", err);
            return [];
        }
    });
}
