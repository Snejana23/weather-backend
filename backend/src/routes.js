const { geocodeAsync, forecastResult } = require('./utils')
const express = require('express');

const router = express.Router();

router.get('/weather', async (req, res) => {
    try {
        const { location } = req.query;
        if (!location) return res.status(400).send("Please provide a location!");

        const result = await geocodeAsync(location);
        console.log("Geocode result:", result);

        if (!result || !result.length) {
            return res.status(400).send("Invalid location");
        }

        const loc = result[0].geometry.location;
        console.log("Fetching weather for coords:", loc);

        const forecast = await forecastResult(loc.lat, loc.lng);
        console.log("Forecast result:", forecast);

        if (!forecast) return res.status(400).send("Unable to get weather data");

        res.send(forecast);

    } catch (err) {
        console.error("Weather route failed:", err.response ? err.response.data : err);
        res.status(500).send("Internal server error");
    }
});


router.get('/', async (req, res) => {
    res.send("Home Page, Any ILLEGAL access to this server will lead to prosecution.")
})

router.get('*', (req, res) => {
    res.send('404 page')
})


module.exports = router;