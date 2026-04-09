var settings = {
"url": "https://api-gate2.movieglu.com/filmsNowShowing/?n=10",
"method": "GET",
"timeout": 0,
"headers": {
"api-version": "v201",
"Authorization": "Basic TUFHSV9YWDpjcjgxUTNxZ21zTkk=",
"client": "MAGI",
"x-api-key": "2qzFwTUBDvqPQORElQUQ90p0mdqaOJS8lJzf4rPd",
"device-datetime": "2020-06-18T12:07:57.296Z",
"territory": "XX",
},
};

$.ajax(settings).done(function (response) {
console.log(response);
});