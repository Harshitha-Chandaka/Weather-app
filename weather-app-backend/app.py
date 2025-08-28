import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Initialize the Flask application
app = Flask(__name__)
# Enable CORS to allow requests from our frontend
# This is crucial for development when frontend and backend are on different ports
CORS(app)

# Retrieve the API key from environment variables
API_KEY = os.getenv('OPENWEATHERMAP_API_KEY')
# Base URL for the OpenWeatherMap API
BASE_URL = "http://api.openweathermap.org/data/2.5/weather"

# Define the main weather route
@app.route('/weather', methods=['GET'])
def get_weather():
    """
    Endpoint to get weather data for a specific city.
    Expects a 'city' query parameter.
    e.g., /weather?city=London
    """
    # Get the city from the query parameters of the request
    city = request.args.get('city')

    # Check if the city parameter is provided
    if not city:
        # Return a 400 Bad Request error if the city is missing
        return jsonify({"error": "City parameter is required"}), 400

    # Check if the API key is configured
    if not API_KEY:
        # Return a 500 Internal Server Error if the API key is not set up
        return jsonify({"error": "API key not configured on the server"}), 500

    # Prepare the parameters for the API request
    params = {
        'q': city,
        'appid': API_KEY,
        'units': 'metric'  # Use metric units (Celsius)
    }

    try:
        # Make the GET request to the OpenWeatherMap API
        response = requests.get(BASE_URL, params=params)
        # Raise an exception for bad status codes (4xx or 5xx)
        response.raise_for_status()
        
        # Parse the JSON response from the API
        data = response.json()

        # Extract the relevant weather information
        # We process the data here to send a clean object to the frontend
        weather_info = {
            "city": data["name"],
            "country": data["sys"]["country"],
            "temperature": data["main"]["temp"],
            "description": data["weather"][0]["description"],
            "icon": data["weather"][0]["icon"],
            "humidity": data["main"]["humidity"],
            "wind_speed": data["wind"]["speed"],
        }
        
        # Return the processed weather information as a JSON response
        return jsonify(weather_info)

    except requests.exceptions.HTTPError as http_err:
        # Handle HTTP errors (e.g., 404 City Not Found, 401 Invalid API Key)
        if response.status_code == 404:
            return jsonify({"error": f"City not found: {city}"}), 404
        else:
            return jsonify({"error": f"An HTTP error occurred: {http_err}"}), response.status_code
    except requests.exceptions.RequestException as req_err:
        # Handle other request-related errors (e.g., network issues)
        return jsonify({"error": f"A request error occurred: {req_err}"}), 500
    except Exception as e:
        # Handle any other unexpected errors
        return jsonify({"error": f"An unexpected error occurred: {e}"}), 500

# This allows the script to be run directly
if __name__ == '__main__':
    # Run the Flask app in debug mode on port 5000
    app.run(debug=True, port=5000)
