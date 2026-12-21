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

        await loadActivities(result.location.latitude,result.location.longitude,result.weather);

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

let currentActivityLocation = null;


/* Load nearby activities */

async function loadActivities(latitude, longitude, weather) {

    const message = document.getElementById("activities-message");
    const locationName = document.getElementById("activity-location-name");
    const description = document.getElementById("activity-location-description");

    currentActivityLocation = { latitude, longitude, weather };

    message.textContent = "Finding activities near you...";
    locationName.textContent = "Finding nearby places";

    renderWeatherAdvice(weather);

    const current = weather.current;
    const condition = getWeatherCondition(
        current.weather_code,
        Boolean(current.is_day)
    );

    document.getElementById("activity-weather-summary").textContent =
        `${condition.description}, ${Math.round(current.temperature_2m)}°C. Recommendations are matched to these conditions.`;

    try {

        const radius = Number(
            document.getElementById("activity-radius").value
        );

        const places = await getNearbyPlaces(latitude, longitude, radius);

        locationName.textContent =
            document.getElementById("city-name").textContent;

        description.textContent = `Showing places within ${radius} km.`;

        await renderRecommendedActivities(places, weather);
        await renderNearbyPlaces(places, weather);

        

        document.getElementById("nearby-events").textContent = "Events will be available once the Quicket connection is configured.";

        message.textContent = `${places.length} nearby places found.`;

    } catch (error) {

        console.error("Activities error:", error);
        message.textContent = error.message;

        document.getElementById("nearby-places").textContent =
            "Unable to load nearby places. Please try again later.";

    }
}


/* Use current location */

document.getElementById("use-my-location").addEventListener("click", function () {

    const message = document.getElementById("activities-message");

    if (!navigator.geolocation) {
        message.textContent = "Your browser does not support location services.";
        return;
    }

    message.textContent = "Getting your location...";

    navigator.geolocation.getCurrentPosition(
        async function (position) {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            try {

                message.textContent = "Getting weather for your location...";

                const weather = await getWeather(latitude, longitude);

                const location = {
                    name: "Your current location",
                    country: ""
                };

                currentWeatherData = { location, weather };

                renderCurrentWeather(location, weather);
                renderWeeklyForecast(weather);
                renderHourlyForecast(weather);

                await loadActivities(latitude, longitude, weather);

            } catch (error) {
                message.textContent = error.message;
            }
},

        function (error) {

            if (error.code === error.PERMISSION_DENIED) {
                message.textContent = "Location permission was denied. Search for a city instead.";
            } else {
                message.textContent = "Unable to retrieve your location.";
            }

        },

{ enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000
        }
    );

}
);



/* Search by provided location*/

const activitySearchForm = document.getElementById("activity-search-form"
);

activitySearchForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const input = document.getElementById("activity-city-input");
    const button = document.getElementById("search-activity-location");
    const placeName = input.value.trim();

    const message = document.getElementById("activities-message");

    if (!placeName) {message.textContent = "Please enter a city or suburb.";
        return;
    }

    button.disabled = true;
    message.textContent = `Searching for ${placeName}...`;

    try {const result = await getCityWeather(placeName);

    
        currentWeatherData = result;

        renderCurrentWeather(result.location, result.weather);
        renderWeeklyForecast(result.weather);
        renderHourlyForecast(result.weather);

    
        await loadActivities(
            result.location.latitude,
            result.location.longitude,
            result.weather
        );

    } catch (error) {console.error("Activity location search error:", error);

        message.textContent = error.message || "Unable to find that location.";

    } finally {button.disabled = false;

    }

}
);



/* Refresh activities */

document.getElementById("refresh-activities").addEventListener("click", function () {

    if (!currentActivityLocation) {
        document.getElementById("activities-message").textContent = "Search for a city first or use your location.";
        return;
    }

    loadActivities(
        currentActivityLocation.latitude,
        currentActivityLocation.longitude,
        currentActivityLocation.weather
    );

}
);



document.getElementById("activity-radius").addEventListener("change", function () {

    if (!currentActivityLocation) return;

    loadActivities(currentActivityLocation.latitude,
        currentActivityLocation.longitude,
        currentActivityLocation.weather
    );

});


/* link service worker */

if ("serviceWorker" in navigator) {window.addEventListener("load", async () => {

        try {const registration =await navigator.serviceWorker.register("./service-worker.js"
                );

            console.log("Atmosphere service worker registered:",
                registration.scope
            );

        } catch (error) {

            console.error("Service worker registration failed:",error
            );

        }

    });

}