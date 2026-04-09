import { Movie } from "../types.js";

export async function searchMovies(query: string): Promise<Movie[]> {
    console.log(`Searching for: ${query}`);
    try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (!res.ok) {
            console.error("Error from backend:", res.status, await res.text());
            return [];
        }
        const data = await res.json();
        console.log("Search results received:", data);

        // Handle different possible response structures
        if (Array.isArray(data)) return data;
        if (data && Array.isArray(data.results)) return data.results;

        return [];
    } catch (err) {
        console.error("Fetch error during search:", err);
        return [];
    }
}

