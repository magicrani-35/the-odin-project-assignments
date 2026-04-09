/*
Welcome to lighting-fast AJAX in 20 Minutes
By: Dr. Zeeshan
YT @ LearnWithW3Schools
 */
import { $ajax } from "./movieGlu.ts";
/* 1** AJAX Intro **
- AJAX stands for Asynchronous JavaScript and XML
- It allows web pages to be updated asynchronously by exchanging small amounts of data with the server behind the scenes.
This means that it is possible to update parts of a web page, without reloading the whole page.
 */

/* What is AJAX? **
- AJAX is not limited to XML data. It can work with other formats, like JSON, HTML, and text files.
- AJAX is based on a technology called XMLHttpRequest (XHR).
- AJAX is not a programming language, but rather a set of existing technologies.
- AJAX is a technique for creating fast and dynamic web pages. (HTML DOM)
- AJAX allows web pages to be updated asynchronously by exchanging small amounts of data with the server behind the scenes.
This means that it is possible to update parts of a web page, without reloading the whole page.
 */

/* 2** AJAX XMLHttp **
- The XMLHttpRequest object is used to exchange data with a server behind the scenes.
- It is a built-in object in all modern browsers.
- It is used to request data from a web server.
- It is used to send data to a web server.
- It is used to update parts of a web page without reloading the whole page.
 */

    // Create a new XMLHttpRequest object.
     let xhttp = new XMLHttpRequest();

    // Define a callback function
    xhttp.onload = function() {
        // Here we use the data returned from the server
    }

    /* 3** AJAX Request **
    - You can send a request to the server using the open() and send() methods.
    - The open() method specifies the request type (GET or POST), the request URL, and whether or not to send the request asynchronously.
    - The send() method sends the request to the server.
    Asynchronous - True or False (By sending asynchronously, the JavaScript code continues to run while the request is being processed.)
     */

    xhttp.open("GET", "https://api-gate2.movieglu.com/filmsNowShowing/?n=10", true);
    xhttp.send();

    /* 4** AJAX Response **
    - When the server response is ready, the onreadystatechange event is triggered
    - You can use the responseText property to get the response data as a string.
    4: The request has been completed, and the response is ready.
    200: OK, meaning the request was successful, and the server returned the desired data.
     */
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4 && this.status == 200) {
            document.getElementById("movies").innerHTML = this.responseText;
        }
    };

    /* ** Example **
    Html file:

    <html>
    <body>
        <h2>Movie Results</h2>
        <button type="button" onclick="loadDoc()" id="searchButton" class="searchButton" name="search">Search</button>
        <div id="results"></div>
    </body>
    </html>

    JavaScript file:

   export function loadDoc() {
        let xhttp = new XMLHttpRequest(settings);
        xhttp.onload = function() {
            document.getElementById("results").innerHTML = this.responseText;
        }
        xhttp.open("GET", "movie.html", true);
        xhttp.send();
    }
/*
    /* 5** AJAX XML File **
    - AJAX can also be used to load data from an XML file.
     */
    xhttp.open("GET", "movies.xml", true);
    xhttp.send();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4 && this.status == 200) {
            let xmlDoc = this.responseXML;
            let txt = "";
            let x = xmlDoc.getElementsByTagName("movie");
            for (let i =0; i < x.length; i++) {
                txt += x[i].getElementsByTagName("title")[0].childNodes[0].nodeValue;
            }
            document.getElementById("movies").innerHTML = txt;
        }

        // Example XML (movie.xml)
        <employees>
            <employee>
                <name>Barbara</name>
            </employee>
            <employee>
                <name>John</name>
            </employee>
        </employees>

        // Output
        /*
        Barbara
        John
         */

        /* 6** PHP AJAX **
        - AJAx can be used to send data to a PHP file and receieve a resppnse..
         */
        /*
        resources and instruction video:
        https://www.youtube.com/watch?v=mW9aVjOAUE0&t=740s
         */
    }