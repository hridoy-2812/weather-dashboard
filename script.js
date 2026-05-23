// CONFIGURATION: Replace this with your personal free API key from OpenWeatherMap
const API_KEY = "eec033f0ac060908a2fc425003369e6b";

// ==========================================================================
// 1. DOM ELEMENT SELECTORS
// ==========================================================================
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const errorMsg = document.getElementById('error-msg');
const weatherCard = document.getElementById('weather-card');

const cityName = document.getElementById('city-name');
const weatherDesc = document.getElementById('weather-desc');
const temperature = document.getElementById('temperature');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('wind-speed');
const pressure = document.getElementById('pressure');

// ==========================================================================
// 2. EVENT LISTENERS
// ==========================================================================
searchBtn.addEventListener('click', handleSearch);

// Keyboard accessibility: Allow users to press "Enter" to search
cityInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        handleSearch();
    }
});

// ==========================================================================
// 3. MAIN SEARCH LOGIC
// ==========================================================================
function handleSearch() {
    const city = cityInput.value.trim();
    
    if (city === '') {
        showError('Please enter a city name.');
        return;
    }
    
    fetchWeatherData(city);
}

// ==========================================================================
// 4. API FETCH FUNCTION (ASYNCHRONOUS)
// ==========================================================================
async function fetchWeatherData(city) {
    const baseURL = 'https://api.openweathermap.org/data/2.5/weather';
    // Construct safe URL forcing metric units (Celsius)
    const url = `${baseURL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
    
    try {
        // UI Lockdown: Prevent rapid duplicate requests during active fetch
        searchBtn.disabled = true;
        searchBtn.textContent = 'Searching...';
        clearError();

        const response = await fetch(url);
        
        // Handle explicit HTTP errors (e.g., 404 City Not Found, 401 Invalid Key)
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('City not found. Check spelling and try again.');
            } else if (response.status === 401) {
                throw new Error('API key unauthorized. It may take up to 2 hours for new keys to activate.');
            } else {
                throw new Error('An unexpected server error occurred.');
            }
        }
        
        const data = await response.json();
        renderWeather(data);
        
    } catch (error) {
        showError(error.message);
        hideWeatherCard();
    } finally {
        // Restore UI interactive state
        searchBtn.disabled = false;
        searchBtn.textContent = 'Search';
    }
}

// ==========================================================================
// 5. UI RENDERING & THEME SWITCHING FUNCTIONS
// ==========================================================================
function renderWeather(data) {
    // 1. Map data payload cleanly to DOM text fields
    cityName.textContent = `${data.name}, ${data.sys.country}`;
    weatherDesc.textContent = data.weather[0].description;
    temperature.textContent = Math.round(data.main.temp);
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${data.wind.speed} m/s`;
    pressure.textContent = `${data.main.pressure} hPa`;
    
    // 2. Dynamic Background Theme Loophole Fix
    updateBackgroundTheme(data.weather[0].main.toLowerCase());
    
    // 3. Smoothly reveal the populated weather dashboard card
    weatherCard.classList.remove('hidden');
}

function updateBackgroundTheme(mainCondition) {
    // Clear any previous weather class mappings on body
    document.body.className = '';
    
    // Map API primary weather strings to our explicit CSS gradients
    if (mainCondition.includes('clear')) {
        document.body.classList.add('clear-sky');
    } else if (mainCondition.includes('cloud')) {
        document.body.classList.add('clouds');
    } else if (mainCondition.includes('rain') || mainCondition.includes('drizzle')) {
        document.body.classList.add('rain');
    } else if (mainCondition.includes('thunderstorm')) {
        document.body.classList.add('thunderstorm');
    } else if (mainCondition.includes('snow')) {
        document.body.classList.add('snow');
    } else {
        // Catch-all for atmospheric states: Mist, Smoke, Haze, Dust, Fog
        document.body.classList.add('atmosphere');
    }
}

// ==========================================================================
// 6. HELPER/UTILITY FUNCTIONS
// ==========================================================================
function showError(message) {
    errorMsg.textContent = message;
}

function clearError() {
    errorMsg.textContent = '';
}

function hideWeatherCard() {
    weatherCard.classList.add('hidden');
    document.body.className = ''; // Reset background gradient to default
}