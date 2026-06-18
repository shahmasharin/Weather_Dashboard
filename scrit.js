const API_KEY = "92255d3b396a40228170240fc19c1bec";

const searchInput = document.querySelector(".search-box input");
const searchBtn = document.querySelector(".search-box button");

const cityName = document.querySelector(".weather-info h2");
const condition = document.querySelector(".condition");
const temperature = document.querySelector(".temp");
const details = document.querySelector(".details");
const weatherIcon = document.querySelector(".weather-icon");
const favBtn = document.querySelector(".fav-btn");

const forecastContainer = document.querySelector(".forecast");
const favoritesContainer = document.querySelector(".favorites");

let currentCity = "";

// Weather Icons
function getWeatherEmoji(weather) {
    switch (weather.toLowerCase()) {
        case "clear":
            return "☀️";
        case "clouds":
            return "☁️";
        case "rain":
            return "🌧️";
        case "drizzle":
            return "🌦️";
        case "thunderstorm":
            return "⛈️";
        case "snow":
            return "❄️";
        default:
            return "🌤️";
    }
}

// Current Weather
async function getWeather(city) {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );
          if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message);
}
        const data = await response.json();

        currentCity = data.name;

        cityName.textContent = data.name;
        condition.textContent = data.weather[0].description;
        temperature.textContent = `${Math.round(data.main.temp)}°C`;

        details.innerHTML = `
            <span>💧 ${data.main.humidity}%</span>
            <span>🌬 ${Math.round(data.wind.speed)} km/h</span>
        `;

        weatherIcon.textContent =
            getWeatherEmoji(data.weather[0].main);

        getForecast(city);

    } catch (error) {
        alert(error.message);
    }
}

// 5-Day Forecast
async function getForecast(city) {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();

        forecastContainer.innerHTML = "";

        const forecastDays = data.list.filter(item =>
            item.dt_txt.includes("12:00:00")
        );

        forecastDays.slice(0, 5).forEach(day => {

            const card = document.createElement("div");
            card.classList.add("forecast-card");

            card.innerHTML = `
                <h3>
                    ${new Date(day.dt_txt)
                        .toLocaleDateString("en-US", {
                            weekday: "short"
                        })}
                </h3>

                <div>
                    ${getWeatherEmoji(day.weather[0].main)}
                </div>

                <p>${Math.round(day.main.temp)}°C</p>
            `;

            forecastContainer.appendChild(card);
        });

    } catch (error) {
        console.log(error);
    }
}

// Add Favorite
function addFavorite(city) {

    let favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    if (!favorites.includes(city)) {

        favorites.push(city);

        localStorage.setItem(
            "favorites",
            JSON.stringify(favorites)
        );

        loadFavorites();
    }
}

// Remove Favorite
function removeFavorite(city) {

    let favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    favorites = favorites.filter(
        fav => fav !== city
    );

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

    loadFavorites();
}


// Load Favorites
async function loadFavorites() {
    const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    favoritesContainer.innerHTML = "";

    for (const city of favorites) {
        try {
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
            );
            const data = await response.json();

            const div = document.createElement("div");
            div.classList.add("favorite-item");

            div.innerHTML = `
                <div class="fav-top">
                    <span class="fav-city">❤️ ${data.name}</span>
                    <span class="fav-remove">✖</span>
                </div>
                <div class="fav-icon">${getWeatherEmoji(data.weather[0].main)}</div>
                <div class="fav-temp">${Math.round(data.main.temp)}°C</div>
                <div class="fav-cond">${data.weather[0].description}</div>
            `;

            div.addEventListener("click", () => getWeather(city));

            div.querySelector(".fav-remove").addEventListener("click", (e) => {
                e.stopPropagation();
                removeFavorite(city);
            });

            favoritesContainer.appendChild(div);

        } catch (err) {
            console.log(`Could not load weather for ${city}`);
        }
    }
}



// Debounce
function debounce(func, delay) {

    let timer;

    return (...args) => {

        clearTimeout(timer);

        timer = setTimeout(() => {
            func(...args);
        }, delay);
    };
}

const debouncedSearch = debounce(() => {

    const city = searchInput.value.trim();

    if (city.length > 2) {
        getWeather(city);
    }

}, 500);

// Events
searchBtn.addEventListener("click", () => {

    const city = searchInput.value.trim();

    if (city) {
        getWeather(city);
    }
});

searchInput.addEventListener(
    "input",
    debouncedSearch
);

favBtn.addEventListener("click", () => {

    if (currentCity) {
        addFavorite(currentCity);
    }
});

// Initial Load
loadFavorites();
getWeather("Calicut");