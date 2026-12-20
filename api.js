const GEOCODING_URL =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_URL =
    "https://api.open-meteo.com/v1/forecast";


/*location search*/

async function searchCity(city) {

    const params = new URLSearchParams({
        name: city,
        count: 1,
        language: "en",
        format: "json"
    }
)
;

    const response = await fetch(
        `${GEOCODING_URL}?${params}`
    );

    if (!response.ok) {
        throw new Error("Unable to search for this city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    return data.results[0];
}


/*weather feedback*/

async function getWeather(latitude, longitude) {

    const params = new URLSearchParams({

        latitude: latitude,
        longitude: longitude,

        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "precipitation",
            "weather_code",
            "cloud_cover",
            "wind_speed_10m",
            "is_day"
        ].join(","),

        hourly: [
            "temperature_2m",
            "precipitation_probability",
            "weather_code",
            "is_day"
        ].join(","),

        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "precipitation_probability_max"
        ].join(","),

        forecast_days: 7,
        timezone: "auto",
        temperature_unit: "celsius",
        wind_speed_unit: "kmh"

    }
)
;

    const response = await fetch(
        `${WEATHER_URL}?${params}`
    );

    if (!response.ok) {
        throw new Error("Unable to retrieve weather information.");
    }

    return await response.json();

}


/*specific city weather*/

async function getCityWeather(city) {

    const location = await searchCity(city);

    const weather = await getWeather(location.latitude,
        location.longitude
    );

    return {
        location,
        weather
    };

}