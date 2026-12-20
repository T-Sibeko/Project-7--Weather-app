
function getWeatherCondition(code, isDay = true) {

    if (code === 0) {
        return {description: "Clear sky",
            icon: isDay ? "☀️" : "🌙",
            background: isDay ? "clear-day" : "clear-night"
        }
        ;
    }

    if ([1, 2].includes(code)) {
        return {
            description: "Partly cloudy",
            icon: isDay ? "🌤️" : "☁️",
            background: isDay ? "clear-day" : "cloudy"
        }
        ;
    }

    if (code === 3) {
        return {
            description: "Overcast",
            icon: "☁️",
            background: "cloudy"
        };
    }

    if ([45, 48].includes(code)) {
        return {
            description: "Foggy",
            icon: "🌫️",
            background: "cloudy"
        };
    }

    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return {
            description: "Rain",
            icon: "🌧️",
            background: "rainy"
        }
        ;
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return {
            description: "Snow",
            icon: "❄️",
            background: "snowy"
        }
        ;
    }

    if ([95, 96, 99].includes(code)) {
        return {
            description: "Thunderstorm",
            icon: "⛈️",
            background: "stormy"
        }
        ;
    }

    return {
        description: "Variable conditions",
        icon: "🌤️",
        background: "cloudy"
    }
    ;

}


function setWeatherBackground(background, selectedCard = null) {document.body.classList.remove(
        "clear-day",
        "clear-night",
        "cloudy",
        "rainy",
        "stormy",
        "snowy"
    );

    document.body.classList.add(background);

    
    document.querySelectorAll(".hour-card, .day-card")
        .forEach(card => {card.classList.remove("selected");
        }
    );

    /* Highlight the card when clicked*/
    if (selectedCard) {selectedCard.classList.add("selected");
    }
}






/*weather display*/

function renderCurrentWeather(location, weather) {const current = weather.current;

    const condition = getWeatherCondition(

        current.weather_code,

        Boolean(current.is_day)
    );

    document.getElementById("temperature").textContent = Math.round(current.temperature_2m);
    document.getElementById("city-name").textContent = location.name;
    document.getElementById("country-name").textContent = location.country;
    document.getElementById("weather-description").textContent = condition.description;
    document.getElementById("feels-like").textContent = `Feels like ${Math.round(current.apparent_temperature)}°C`;
    document.getElementById("weather-icon").textContent = condition.icon;
    document.getElementById("humidity").textContent = `${current.relative_humidity_2m}%`;
    document.getElementById("wind-speed").textContent = `${current.wind_speed_10m} km/h`;
    document.getElementById("precipitation").textContent = `${current.precipitation} mm`;
    document.getElementById("cloud-cover").textContent = `${current.cloud_cover}%`;




    /*Background*/

    document.body.classList.remove(

        "clear-day",
        "clear-night",
        "cloudy",
        "rainy",
        "stormy",
        "snowy"

    )
    ;

    document.body.classList.add(condition.background);


    /*Date*/

    document.getElementById("weather-date").textContent =
        new Intl.DateTimeFormat("en-ZA", {
            weekday: "long",
            day: "numeric",
            month: "long"
        }).format(new Date(current.time));

}


/*Hourly display*/

function renderHourlyForecast(weather) {
    const hourly = weather.hourly;
    const container = document.getElementById(
        "hourly-forecast"
    );

    const now = new Date(currentWeatherData.weather.current.time);

    const upcomingHours = hourly.time
        .map((time, index) => ({time,index
        }
    )
)
        .filter(item => new Date(item.time) >= now)
        .slice(0, 6);

    container.replaceChildren();

    upcomingHours.forEach(item => {const index = item.index;

        const temperature = Math.round(hourly.temperature_2m[index]);
        const rainChance = hourly.precipitation_probability[index];
        const condition = getWeatherCondition(hourly.weather_code[index],Boolean(hourly.is_day[index]));
        const time = new Date(item.time);
        const hourLabel = new Intl.DateTimeFormat("en-ZA",{hour: "2-digit", minute: "2-digit"}).format(time);

        const card = document.createElement("article");
        card.className = "hour-card";
        card.dataset.weatherBackground = condition.background;
        card.tabIndex = 0;
        const timeText = document.createElement("p");
        timeText.textContent = hourLabel;
        const icon = document.createElement("span");
        icon.className = "hour-icon";
        icon.textContent = condition.icon;
        const temp = document.createElement("h3");
        temp.textContent = `${temperature}°`;
        const rain = document.createElement("p");
        rain.textContent = `${rainChance}% rain`;
        container.appendChild(card);
        card.append(timeText, icon, temp, rain);
    });

}


/*weekly data*/

function renderWeeklyForecast(weather) {const daily = weather.daily;

     const container = document.getElementById("weekly-forecast");

    container.replaceChildren();

    daily.time.forEach((date, index) => {const condition = getWeatherCondition(daily.weather_code[index]);

        const day = new Date(`${date}T12:00:00`);

        const dayName = index === 0 ? "Today" : new Intl.DateTimeFormat("en-ZA", { weekday: "long"}).format(day);

    const max = Math.round( daily.temperature_2m_max[index] );

        const min = Math.round(daily.temperature_2m_min[index] );

        const rain = daily.precipitation_probability_max[index];

        const card = document.createElement("article");

        card.className = "day-card";

        card.dataset.weatherBackground = condition.background;
        card.tabIndex = 0;

        const name = document.createElement("h3");

        name.textContent = dayName;

        const icon = document.createElement("span");
        icon.className = "day-icon";
        icon.textContent = condition.icon;

        const temperature = document.createElement("p");
        temperature.textContent = `${max}° / ${min}°`;

        const chance = document.createElement("p");
        chance.className = "rain-chance";
        chance.textContent = `${rain}% rain`;

        card.append(name, icon, temperature, chance);

        container.appendChild(card);

    }
);

}