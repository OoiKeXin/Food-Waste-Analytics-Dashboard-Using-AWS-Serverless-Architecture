import { API_ENDPOINTS } from '../../services/config.js';

/**
 * Load CSV file and parse into data array
 * @returns {Promise<Array>} Parsed food waste data
 */
let countryCoordinates = {};
const newDataPath =
    `${import.meta.env.BASE_URL}data/global_food_wastage_dataset.csv`;

const countryCoordinatesPath =
    `${import.meta.env.BASE_URL}data/country-coordinates.json`;

export async function loadCSVData() {
    try {
        const response = await fetch(newDataPath);
        if (!response.ok) {
            throw new Error(`Failed to load CSV: HTTP ${response.status}`);
        }

        const coordinatesResponse = await fetch(countryCoordinatesPath);
        if (!coordinatesResponse.ok) {
            throw new Error(`Failed to load country coordinates: HTTP ${coordinatesResponse.status}`);
        }
        countryCoordinates = await coordinatesResponse.json();

        const csvText = await response.text();

        // creates an array of non-empty CSV lines
        const csvRows = csvText
            .split(/\r?\n/)
            .filter(row => row.trim());

        if (csvRows.length < 2) {
            throw new Error('CSV is empty or contains no data rows');
        }

        // handle first line
        // turns one CSV line into an array of fields
        const headers = parseCSVRow(csvRows.shift()).map(header =>
            header.replace(/^\uFEFF/, '').trim().toLowerCase()
        );

        const rawData = csvRows.map(row => {
            const values = parseCSVRow(row);
            return Object.fromEntries(
                headers.map((header, index) => [header, values[index]])
            );
        }).filter(item => item.country);

        const data = rawData.map(item => {
            const country = item.country;
            const coords = getCountryCoordinates(country);
            const code = coords.code;

            return {
                country,
                year: Number(item['year']),
                food_category: item['food category'],
                total_waste: Number(item['total waste (tons)'] || 0),
                economic_loss: Number(item['economic loss (million $)'] || 0),
                avg_waste_per_capita: Number(item['avg waste per capita (kg)'] || 0),
                population: Number(item['population (million)'] || 0),
                household_waste: Number(item['household waste (%)'] || 0),

                lat: coords.lat,
                lon: coords.lon,
                code: code,
                flagUrl: `https://flagcdn.com/w80/${code}.png`,
                region: item.region || getRegion(country)
            };
        });

        if (!data.length) {
            throw new Error('CSV rows could not be mapped to dashboard data');
        }

        console.log("[OK] Data loaded:", data.length);

        return data;

    } catch (err) {
        console.error('[CSV] Failed to load data:', err);
        throw err;
    }
}

function parseCSVRow(row) {
    const result = [];
    let inQuote = false;
    let currentValue = '';

    for (let i = 0; i < row.length; i++) {
        const char = row[i];
        if (char === '"') {
            inQuote = !inQuote;
        } else if (char === ',' && !inQuote) {
            result.push(currentValue);
            currentValue = '';
        } else {
            currentValue += char;
        }
    }
    result.push(currentValue);
    return result;
}

function getCountryCoordinates(countryName) {
    const coordinates = countryCoordinates[countryName.trim()];

    if (coordinates) {
        return {
            lat: coordinates.lat,
            lon: coordinates.lon,
            code: coordinates.code
        };
    }

    console.warn(`[Coordinates] Missing coordinates for ${countryName}`);
    return { lat: 0, lon: 0 };
}

function getRegion(countryName) {
    const regionMap = {
        'Brazil': 'Latin America', 'Argentina': 'Latin America', 'Mexico': 'Latin America',
        'Canada': 'North America', 'United States': 'North America',
        'China': 'Asia', 'India': 'Asia', 'Japan': 'Asia', 'Malaysia': 'Asia',
        'Thailand': 'Asia', 'Vietnam': 'Asia', 'South Korea': 'Asia', 'Indonesia': 'Asia',
        'France': 'Europe', 'Germany': 'Europe', 'Italy': 'Europe', 'Spain': 'Europe',
        'United Kingdom': 'Europe', 'Sweden': 'Europe', 'Poland': 'Europe', 'Netherlands': 'Europe',
        'Turkey': 'Eurasia', 'Russia': 'Eurasia',
        'Egypt': 'Africa', 'Nigeria': 'Africa', 'South Africa': 'Africa',
        'Australia': 'Oceania', 'Saudi Arabia': 'Middle East'
    };
    return regionMap[countryName] || 'Other';
}

function mean(values) {
    return values.length
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : null;
}