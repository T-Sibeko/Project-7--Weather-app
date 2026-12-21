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
            "is_day",
            "uv_index"
        ].join(","),

        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "precipitation_probability_max",
            "uv_index_max",
            "wind_speed_10m_max"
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

/*GEOAPIFY for search for places */

async function getNearbyPlaces(latitude, longitude, radiusKm) {
    const apiKey = window.APP_CONFIG?.GEOAPIFY_API_KEY;

    if (!apiKey || apiKey.includes("PASTE_YOUR")) {
        throw new Error("Geoapify API key is missing. Check config.js.");}

    if (
        !Number.isFinite(Number(latitude)) ||!Number.isFinite(Number(longitude)) ||!Number.isFinite(Number(radiusKm))) {
        throw new Error("Invalid location or search radius.");
    }

    const categories = [
        "leisure.park",
        "leisure.playground",
        "natural",
        "tourism.attraction",
        "tourism.museum",
        "tourism.gallery",
        "catering.restaurant",
        "catering.cafe",
        "commercial.shopping_mall",
        "entertainment"
    ].join(",");

    const params = new URLSearchParams({
        categories: categories,
        filter: `circle:${longitude},${latitude},${Number(radiusKm) * 1000}`,
        bias: `proximity:${longitude},${latitude}`,
        limit: "50",
        lang: "en",
        apiKey: apiKey
    });

    const url = `https://api.geoapify.com/v2/places?${params}`;

    const response = await fetch(url);

    if (!response.ok) {
        const errorDetails = await response.text();
        console.error("Geoapify response:", errorDetails);

        throw new Error(
            `Nearby places search failed. Geoapify returned ${response.status}.`
        );
    }

    const data = await response.json();

    console.log("Geoapify places returned:", data.features?.length || 0);
    console.log("Geoapify response data:", data);

    return (data.features || []).map(feature => feature.properties);
}








/*WIKIMEDIA for images of place */

async function getPlaceImage(placeName) {

    if (!placeName) return null;

    const params = new URLSearchParams({

        action: "query",
        generator: "search",
        gsrsearch: `${placeName} filetype:bitmap`,
        gsrnamespace: "6",
        gsrlimit: "1",
        prop: "imageinfo",
        iiprop: "url|extmetadata",
        iiurlwidth: "600",
        format: "json",
        origin: "*"

    });

    try { const response = await fetch( `https://commons.wikimedia.org/w/api.php?${params}`);

        if (!response.ok) return null;

        const data = await response.json();
        const pages = Object.values(data.query?.pages || {});
        const image = pages[0]?.imageinfo?.[0];

if (!image) return null;

     return {
            url: image.thumburl || image.url,
            page: image.descriptionurl,
            license: image.extmetadata?.LicenseShortName?.value || "",
            credit: image.extmetadata?.Artist?.value || ""
        };

    } catch (error) {console.error("Image search failed:", error);

        return null;

    }

}


