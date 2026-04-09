import requests
from bs4 import BeautifulSoup

url = "https://www.fandango.com/19801_movietimes"

response = requests.get(url)

soup = BeautifulSoup(response.text, "html.parser")

titles = soup.find_all("h2")
for title in titles:
    print(title.text)

links = soup.find_all("a")
for link in links:
    href = link.get("href")

    if href and "movie-overview" in href:
        print(href)

movies = soup.find_all("a")
for movie in movies:
    href = movie.get("href")

    if href and "movie-overview" in href:
        title = movie.text.strip()

        if title:
            print(title)


with open("movies.txt", "w") as file:
    for movie in movies:
        href = movie.get("href")

        if href and "movie-overview" in href:
            title = movie.text.strip()

            if title:
                file.write(title + "\n")
