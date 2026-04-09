"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
const searchBar = document.getElementById('searchBar');
const searchButton = document.getElementById('searchButton');
const searchResults = document.getElementById('searchResults');
const movieList = document.getElementById('movieList');

function searchMovies(query) {
    return __awaiter(this, void 0, void 0, function* () {
        const res = yield fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (!res.ok) {
            console.error("Error from backend:", res.status, yield res.text());
            return [];
        }
        const data = yield res.json();
        return data.results || [];
    });
}
function renderResults(movies) {
    const list = document.getElementById("searchResults");
    if (!list)
        return;
    list.innerHTML = "";
    movies.forEach((movie) => {
        const li = document.createElement("li");
        li.textContent = `${movie.title} (${movie.release_date || "N/A"})`;
        list.appendChild(li);
    });
}
searchButton.addEventListener("click", () => __awaiter(void 0, void 0, void 0, function* () {
    const query = searchBar.value.trim();
    if (!query)
        return;
    const movies = yield searchMovies(query);
    renderResults(movies);
}));
searchBar.addEventListener("keyup", (e) => {
    if (e.key === "Enter") {
        searchButton.click();
    }
});

async function addInput(movieList, movie) {
    // Checks if the text is not empty
    if (movieList.trim() === "") {
        return;
    }
    const newInput ={
        title: movie.title,
        release_date: movie.release_date,
        poster_path: movie.poster_path,
        overview: movie.overview,
        isChecked: false
    };

    try {
        const response = await fetch('/api/movies', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newInput)
        });

        if (!response.ok) {
            throw new Error(`Error (${response.status}): ${response.statusText}`);
        }

        setInput("");
    } catch (error) {
        console.error('Error adding movie:', error);
    }
    listInput(movieList, newInput);
}




/*
/// database
- user accounts & login
- user preferences & favorites

possible rss feed
 */ 
