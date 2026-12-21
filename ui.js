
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


/* Recommendation based on weather */

function getUVLevel(uv) {

    if (uv < 3) return "Low";
    if (uv < 6) return "Moderate";
    if (uv < 8) return "High";
    if (uv < 11) return "Very high";
    return "Extreme";

}


function buildWeatherAdvice(weather) {const current = weather.current;
    
const uv = weather.daily.uv_index_max[0] || 0;
const currentTime = new Date(weather.current.time).getTime();

const hourlyIndex = weather.hourly.time.reduce((closestIndex, time, index) => {
    const closestDifference = Math.abs( new Date(weather.hourly.time[closestIndex]).getTime() - currentTime
    );

 const currentDifference = Math.abs( new Date(time).getTime() - currentTime
    );

    return currentDifference < closestDifference ? index : closestIndex;

}, 0);

const rainChance = weather.hourly.precipitation_probability[hourlyIndex] || 0;



    const temperature = current.apparent_temperature;
    const wind = current.wind_speed_10m;
    const code = current.weather_code;


    let umbrella = "No umbrella needed";

    if (rainChance >= 60 || current.precipitation > 0) { umbrella = "Take an umbrella";} else if (rainChance >= 30) {

        umbrella = "Consider carrying an umbrella";

    }


let clothing = "Comfortable everyday clothing";

    if (temperature >= 30) { clothing = "Light, breathable clothing";

    } else if (temperature >= 23) { clothing = "Light clothing";

    } else if (temperature >= 16) { clothing = "A light jacket";

    } else {clothing = "Warm clothing and layers";
}


    let heatAdvice = "Stay hydrated";

    if (temperature >= 35) {heatAdvice = "Very hot. Avoid strenuous outdoor activities.";

    } else if (temperature >= 30) { heatAdvice = "Hot. Drink water and seek shade.";

    }


    let windAdvice = "Wind conditions are comfortable";

    if (wind >= 40) { windAdvice = "Strong winds. Take extra care outdoors.";

    } else if (wind >= 25) { windAdvice = "Breezy conditions.";

    }


const stormCodes = [95, 96, 99];

    const rainCodes = [51, 53, 55, 56, 57,61, 63, 65, 66, 67,80, 81, 82];


let outdoorSafety = "Suitable for normal outdoor activities";

if (stormCodes.includes(code)) { outdoorSafety = "Avoid exposed outdoor areas during thunderstorms.";

    } else if (rainCodes.includes(code)) { outdoorSafety = "Wet surfaces may be slippery.";

    }


return [
        {icon: "☂️",
        title: "Umbrella",
        value: umbrella,
        detail: `${rainChance}% rain probability`},

        {
            icon: "☀️",
            title: "UV Index",
            value: `${getUVLevel(uv)} (${Math.round(uv)})`,
            detail: "Today's maximum UV forecast"
        },

        {
            icon: "👕",
            title: "Clothing",
            value: clothing,
            detail: `Feels like ${Math.round(temperature)}°C`
        },

        {
            icon: "🌡️",
            title: "Heat safety",
            value: heatAdvice,
            detail: "Based on apparent temperature"
        },

        {
            icon: "💨",
            title: "Wind conditions",
            value: windAdvice,
            detail: `${Math.round(wind)} km/h`
        },

        {
            icon: "⚠️",
            title: "Outdoor safety",
            value: outdoorSafety,
            detail: "Check local conditions before going out"
        }

    ];

}


function renderWeatherAdvice(weather) { const container = document.getElementById("weather-advice");

    container.replaceChildren();
    const advice = buildWeatherAdvice(weather);
    advice.forEach(item => {

        const card = document.createElement("article");
        card.className = "advice-card";
        const icon = document.createElement("span");

icon.className = "advice-icon";

    icon.textContent = item.icon;

        const content = document.createElement("div");
        content.className = "advice-content";

        const title = document.createElement("h3");


title.textContent = item.title;

    const value = document.createElement("strong");

        value.textContent = item.value;

        const detail = document.createElement("p");

        detail.textContent = item.detail;

        content.append(title, value, detail);

        card.append(icon, content);

        container.appendChild(card);

    });

}



function getActivitySuitability(category, weather) {

    const current = weather.current;
    const temperature = current.apparent_temperature;
    const wind = current.wind_speed_10m;
    const code = current.weather_code;

    const currentTime = new Date(weather.current.time).getTime();

const hourlyIndex = weather.hourly.time.reduce((closestIndex, time, index) => {

    const closestDifference = Math.abs(new Date(weather.hourly.time[closestIndex]).getTime() - currentTime
    );

    const currentDifference = Math.abs( new Date(time).getTime() - currentTime
    );

    return currentDifference < closestDifference ? index : closestIndex;

}, 0);

const rainChance = weather.hourly.precipitation_probability[hourlyIndex] || 0;




    const isStorm = [95, 96, 99].includes(code);

    const isRain = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82]
        .includes(code);


if (category === "outdoors") {

    if (isStorm) { return {
                label: "Not recommended",
                reason: "Thunderstorms are forecast.",
                status: "bad"
            };

        }

if (wind >= 40) { return {
                label: "Use caution",
                reason: "Strong winds may affect outdoor activities.",
                status: "warning"
            };

        }

    if (isRain || rainChance >= 60) {

            return { label: "Weather dependent",
                reason: "Rain is possible. Take suitable protection.",
                status: "warning"
            };

        }

if (temperature >= 35) {

    return { label: "Choose shaded options",
                reason: "High apparent temperature.",
                status: "warning"
            };

        }

return { label: "Good for outdoors",
            reason: "Current conditions look suitable.",
            status: "good"
        };

    }


    if (category === "food") { return {label: "Good option",
            reason: "Restaurants and cafés offer a flexible option.",
            status: "good"
        };

    }


    return {
        label: "All-weather option",
        reason: "A sheltered or indoor activity.",
        status: "good"
    };

}


function getPlaceType(place) {

    const categories = place.categories || [];

    if (
        categories.some(category =>
            category.includes("park") || category.includes("natural") || category.includes("garden")
        )
    ) {

        return "outdoors";

    }

    if (
        categories.some(category =>
            category.includes("museum") || category.includes("culture")
        )
    ) {

        return "culture";

    }

if (categories.some(category => category.includes("restaurant") ||category.includes("cafe") || category.includes("food")
        )
    ) { return "food";

    }

    return "indoor";

}


function getPlaceTypeName(type) {

    const names = {outdoors: "Nature and outdoor activities",
        culture: "Museums and cultural activities",
        food: "Markets, cafés and food",
        indoor: "Shopping and indoor activities"

    };

    return names[type] || "Nearby activities";

}

/* places*/

async function createPlaceCard(place, weather) { const card = document.createElement("article");

    card.className = "place-card";
    const name = place.name || "Nearby place";
    const type = getPlaceType(place);
    const suitability = getActivitySuitability(type, weather);




const imageBox = document.createElement("div");

imageBox.className = "place-image";
imageBox.textContent = "📍";


const imageData = await getPlaceImage(name);

if (imageData?.url) { const image = document.createElement("img");

        image.src = imageData.url;
        image.alt = `Image search result for ${name}`;
        image.loading = "lazy";

        imageBox.replaceChildren(image);

if (imageData.page) {

            const imageCredit = document.createElement("a");
            imageCredit.href = imageData.page;
            imageCredit.target = "_blank";
            imageCredit.rel = "noopener noreferrer";
            imageCredit.textContent = "Image source";
            imageCredit.className = "image-credit";
            imageBox.appendChild(imageCredit);

        }

    }




    const details = document.createElement("div");
    details.className = "place-details";
    const category = document.createElement("p");
    category.className = "place-category";

category.textContent = getPlaceTypeName(type);
const title = document.createElement("h3");
title.textContent = name;


const address = document.createElement("p");

    address.className = "place-address";

    address.textContent = place.formatted || "Address unavailable";


    const distance = document.createElement("p");

    distance.className = "place-distance";

    const distanceKm = place.distance ? (place.distance / 1000).toFixed(1) : null;

    distance.textContent = distanceKm ? `${distanceKm} km away` : "Distance unavailable";


    const status = document.createElement("span");
    status.className = `activity-status ${suitability.status}`;
    status.textContent = suitability.label;


    const reason = document.createElement("p");
    reason.textContent = suitability.reason;


    const directions = document.createElement("a");

directions.href = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}`;

    directions.target = "_blank";

    directions.rel = "noopener noreferrer";
    directions.textContent = "Get directions ↗";
    directions.className = "directions-link";


details.append(
        category,
        title,
        address,
        distance,
        status,
        reason,
        directions
    );


    card.append(imageBox, details);
    return card;

}


async function renderNearbyPlaces(places, weather) { const container = document.getElementById("nearby-places");

    container.replaceChildren();


    if (!places.length) { container.textContent =
            "No nearby places were found. Try increasing your search radius.";
return;

    }




const selectedPlaces = places.slice(0, 12);


for (const place of selectedPlaces) { const card = await createPlaceCard(place, weather);

        container.appendChild(card);

    }

}

async function renderRecommendedActivities(places, weather) {

    const container = document.getElementById( "recommended-activities" );

container.replaceChildren();


    const categories = [ "outdoors",
        "culture",
        "food",
        "indoor"
    ];


for (const category of categories) { const matchingPlaces = places.filter(place => getPlaceType(place) === category
        );


 if (!matchingPlaces.length) continue;


const suitability = getActivitySuitability(category, weather);


        const section = document.createElement("div");
        section.className = "recommended-group";
        const heading = document.createElement("div");
        heading.className = "recommended-group-heading";
        const title = document.createElement("h3");
        title.textContent = getPlaceTypeName(category);


const status = document.createElement("span");

status.className = `activity-status ${suitability.status}`;

        status.textContent = suitability.label;


        heading.append(title, status);


const explanation = document.createElement("p");
 explanation.textContent = suitability.reason;


        const cards = document.createElement("div");

        cards.className = "recommended-place-grid";


        const selected = matchingPlaces.slice(0, 3);


for (const place of selected) { const card = await createPlaceCard(place, weather); cards.appendChild(card);

}


        section.append(heading, explanation, cards);

        container.appendChild(section);

    }

if (!container.children.length) {

    container.textContent = "No recommendations were found in this area. Try a larger radius.";

    }

}





function renderNearbyEvents(events) {

    const container = document.getElementById("nearby-events");
    container.replaceChildren();


 if (!events.length) { container.textContent = "No upcoming events were found in this area. Event availability depends on the provider."; return;

    }


events.forEach(event => { const card = document.createElement("article");

        card.className = "event-card";
        const title = document.createElement("h3");
        title.textContent = event.name;


        const date = document.createElement("p");
        const eventDate = event.dates?.start?.localDate || "Date to be announced";

        const eventTime = event.dates?.start?.localTime || "";
        date.textContent = `${eventDate} ${eventTime}`;


 const venue = document.createElement("p");

    venue.textContent = event._embedded?.venues?.[0]?.name || "Venue not specified";


        const link = document.createElement("a");

        link.href = event.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "View event ↗";


        card.append(title, date, venue, link);
        container.appendChild(card);

    });

}
