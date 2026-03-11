const apiKey = "0e5f59749eaa1b847f15cd3167a9b75a";
let timezoneOffset = 0; // Default to UTC

// 1. Unified Clock Function (Handles Analog + Digital + Timezone)
function updateClocks() {
    // Calculate local time based on the searched city's timezone offset
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const localTime = new Date(utc + (1000 * timezoneOffset));

    // Digital Display
    document.getElementById("digital-time").innerText = localTime.toLocaleTimeString([], { hour12: false });
    document.getElementById("date").innerText = localTime.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

    // Analog Hands
    const s = localTime.getSeconds();
    const m = localTime.getMinutes();
    const h = localTime.getHours();

    document.getElementById("sec-hand").style.transform = `translateX(-50%) rotate(${(s / 60) * 360}deg)`;
    document.getElementById("min-hand").style.transform = `translateX(-50%) rotate(${(m / 60) * 360}deg)`;
    document.getElementById("hour-hand").style.transform = `translateX(-50%) rotate(${(h / 12) * 360 + (m / 60) * 30}deg)`;
}
setInterval(updateClocks, 1000);

// 2. Dynamic Background Changer
function setBackground(condition, isDay) {
    const bg = document.getElementById("weather-bg");
    let url = "";

    if (!isDay) {
        url = "https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&w=1920&q=80"; // Night
    } else {
        switch (condition.toLowerCase()) {
            case 'clear':
                url = "https://images.unsplash.com/photo-1506452305024-9d3f02d1c9b3?auto=format&fit=crop&w=1920&q=80"; // Sunny
                break;
            case 'clouds':
                url = "https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=1920&q=80"; // Cloudy
                break;
            case 'rain':
            case 'drizzle':
            case 'thunderstorm':
                url = "https://images.unsplash.com/photo-1534274988757-a28bf1a53c17?auto=format&fit=crop&w=1920&q=80"; // Rainy
                break;
            default:
                url = "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1920&q=80";
        }
    }
    bg.style.backgroundImage = `url('${url}')`;
}

// 3. Main Data Processor
function displayWeather(data) {
    const { name, sys, main, weather, timezone } = data;
    
    // Update Global Timezone
    timezoneOffset = timezone;

    // Check if it's Day or Night in THAT location
    const utcTime = Math.floor(Date.now() / 1000) + (new Date().getTimezoneOffset() * 60);
    const cityTime = utcTime + timezone;
    const isDay = cityTime > sys.sunrise && cityTime < sys.sunset;

    // Update UI
    document.getElementById("place").innerText = `${name}, ${sys.country}`;
    document.getElementById("temp").innerText = `${Math.round(main.temp)}°C`;
    document.getElementById("condition").innerText = weather[0].description;
    document.getElementById("icon").src = `https://openweathermap.org/img/wn/${weather[0].icon}@4x.png`;

    setBackground(weather[0].main, isDay);
    updateClocks(); // Run once immediately to prevent flicker
}

// 4. API Search Functions
function searchCity() {
    const city = document.getElementById("cityInput").value || "Hyderabad";
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`)
        .then(res => res.json())
        .then(data => data.cod === 200 ? displayWeather(data) : alert("City not found!"));
}

// Start with Location detection
navigator.geolocation.getCurrentPosition(pos => {
    const { latitude, longitude } = pos.coords;
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`)
        .then(res => res.json()).then(data => displayWeather(data));
}, () => searchCity()); // Default fallback if location denied