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

async function getNearbyPlaces(latitude, longitude, radiusKm) {const apiKey = window.APP_CONFIG?.GEOAPIFY_API_KEY;

    if (!apiKey || apiKey.includes("PASTE_YOUR")) { throw new Error("Please add your Geoapify API key."

        );
    }

const categories = [
        "leisure.park",
        "natural",
        "tourism.attraction",
        "tourism.museum",
        "catering.restaurant",
        "catering.cafe",
        "commercial.shopping_mall",
        "entertainment"
    ].join(",");

    const params = new URLSearchParams({

        categories: categories,
        filter: `circle:${longitude},${latitude},${radiusKm * 1000}`,
        bias: `proximity:${longitude},${latitude}`,
        limit: "50",
        lang: "en",

apiKey: apiKey

});

const response = await fetch(`https://api.geoapify.com/v2/places?${params}`
);

if (!response.ok) {throw new Error("Unable to retrieve nearby places."); }

const data = await response.json();

return data.features.map(feature => feature.properties);

}


/* TICKETMASTER - events */

async function getNearbyEvents(latitude, longitude) {

const apiKey = window.APP_CONFIG?.TICKETMASTER_API_KEY;

    if (!apiKey) { return [];
    }

    const params = new URLSearchParams({

        apikey: apiKey,
        countryCode: "ZA",
        latlong: `${latitude},${longitude}`,
        radius: "50",
        unit: "km",
        sort: "date,asc",
        size: "20"

    });

    const response = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?${params}`);

    if (!response.ok) { throw new Error("Unable to retrieve events.");
    }

    const data = await response.json();
    return data._embedded?.events || [];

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

/*quicket API*/
async function getQuicketEvents() {
    const apiKey = "d37f3d9fefb18e2fa33e79a814438529";

    const url = new URL("https://api.quicket.co.za/api/events");

    url.searchParams.set("pageSize", "50");
    url.searchParams.set("page", "1");
    url.searchParams.set("api_key", apiKey);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Quicket API error: ${response.status}`);
    }

    return await response.json();
}

async function testQuicketConnection() {
    try {
        const data = await getQuicketEvents();

        console.log("Quicket response:", data);
    } catch (error) {
        console.error("Quicket connection failed:", error);
    }
}

testQuicketConnection();

