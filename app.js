let currentWeatherData = null;


/*weather data*/

async function loadWeather(city) {const message = document.getElementById("search-message");

    const searchButton = document.querySelector("#search-form button"
    );

    message.textContent = "Loading weather information...";

    searchButton.disabled = true;

    try {
        const result = await getCityWeather(city);
        currentWeatherData = result;

        renderCurrentWeather(result.location,
            result.weather
        );

        renderWeeklyForecast(result.weather);
        renderHourlyForecast(result.weather);

        message.textContent = ""; } catch (error) {message.textContent = error.message;} finally {

        searchButton.disabled = false;

    }

}


/*search*/

const searchForm = document.getElementById("search-form"
);

searchForm.addEventListener("submit", async function(event) {event.preventDefault();

    const city = document.getElementById("city-input").value.trim();

    if (!city) {return;}

    await loadWeather(city);

});


const navigationButtons = document.querySelectorAll("[data-page]");

const screens = document.querySelectorAll(
    ".screen"
);


navigationButtons.forEach(button => {

    button.addEventListener("click", function(event) {event.preventDefault();
        const page = this.dataset.page;

        screens.forEach(screen => {screen.classList.remove("active"); 

        }
    )
    ;

        document.getElementById(page).classList.add("active");
        document.querySelectorAll(".nav-link").forEach(link => {link.classList.remove("active");});

        document.querySelector(`.nav-link[data-page="${page}"]`).classList.add("active");

    });

});


document.getElementById("current-date").textContent =new Intl.DateTimeFormat("en-ZA", {
        day: "numeric",
        month: "short",
        year: "numeric"}).format(new Date());



/* Cards effects */

document.addEventListener("click", function(event) {

    const card = event.target.closest(
        ".hour-card, .day-card"
    );

    if (!card) {
        return;
    }

    const background = card.dataset.weatherBackground;

    if (background) {

        setWeatherBackground(background, card);

    }

});


/* Keywords accessibility */

document.addEventListener("keydown", function(event) {

    if (event.key !== "Enter" && event.key !== " ") {
        return;
    }

    const card = event.target.closest(
        ".hour-card, .day-card"
    );

    if (!card) {
        return;
    }

    event.preventDefault();

    setWeatherBackground(
        card.dataset.weatherBackground,
        card
    );

});





/*Default weather*/
loadWeather("Johannesburg");