import { normalizeCsvRows } from './data-processing.js';
import { API_ENDPOINTS } from '../../services/config.js';

/**
 * Load CSV file and parse into data array
 * @returns {Promise<Array>} Parsed food waste data
 */
const newDataPath = API_ENDPOINTS.data;
const countryCoordinatesPath = API_ENDPOINTS.countryCoordinates;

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
        const countryCoordinates = await coordinatesResponse.json();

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

        const data = normalizeCsvRows(rawData, countryCoordinates);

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
