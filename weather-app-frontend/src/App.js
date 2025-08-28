// FILE: src/App.js
import React, { useState } from 'react';
import './App.css';

// A presentational component to display the weather information
const WeatherCard = ({ data }) => {
  // Construct the URL for the weather icon from OpenWeatherMap
  const iconUrl = `http://openweathermap.org/img/wn/${data.icon}@2x.png`;

  return (
    <div className="weather-card">
      <h2>{data.city}, {data.country}</h2>
      <div className="weather-main">
        <img src={iconUrl} alt={data.description} className="weather-icon" />
        <p className="temperature">{Math.round(data.temperature)}°C</p>
      </div>
      <p className="description">{data.description}</p>
      <div className="weather-details">
        <div className="detail-item">
          <p>Humidity</p>
          <p>{data.humidity}%</p>
        </div>
        <div className="detail-item">
          <p>Wind Speed</p>
          <p>{data.wind_speed} m/s</p>
        </div>
      </div>
    </div>
  );
};


function App() {
  // State to hold the user's city input
  const [city, setCity] = useState('');
  // State to store the weather data fetched from the backend
  const [weatherData, setWeatherData] = useState(null);
  // State to handle loading status
  const [loading, setLoading] = useState(false);
  // State to store any error messages
  const [error, setError] = useState(null);

  // Async function to fetch weather data from our Flask backend
  const fetchWeather = async (e) => {
    // Prevent the default form submission behavior
    e.preventDefault();

    // Don't search if the city is empty
    if (!city.trim()) {
      setError("Please enter a city name.");
      setWeatherData(null);
      return;
    }

    // Set loading to true and clear previous data/errors
    setLoading(true);
    setWeatherData(null);
    setError(null);

    try {
      // The URL of our Flask backend endpoint
      const backendUrl = `http://127.0.0.1:5000/weather?city=${encodeURIComponent(city)}`;
      
      const response = await fetch(backendUrl);

      // Check if the response is not OK (e.g., 404, 500)
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      // Parse the JSON data from the response
      const data = await response.json();
      // Update the weatherData state with the fetched data
      setWeatherData(data);

    } catch (err) {
      // If an error occurs, update the error state
      setError(err.message);
    } finally {
      // Set loading back to false once the request is complete
      setLoading(false);
    }
  };

  return (
      <div className="App">
        <header className="App-header">
          <h1>Weather Report</h1>
          {/* Search form */}
          <form onSubmit={fetchWeather} className="search-form">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter city name..."
              className="city-input"
            />
            <button type="submit" className="search-button" disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {/* Display loading message */}
          {loading && <p className="status-message">Loading...</p>}
          
          {/* Display error message */}
          {error && <p className="status-message error-message">Error: {error}</p>}
          
          {/* Display weather data if available */}
          {weatherData && <WeatherCard data={weatherData} />}
        </header>
      </div>
  );
}

export default App;
