const productionApiUrl = 'https://lr5o45t26g.execute-api.ap-southeast-2.amazonaws.com';
const productionCoordinatesApiUrl =
    'https://2lvlnbjp46.execute-api.ap-southeast-2.amazonaws.com/get_country_coordinates';
const localDataPath = `${import.meta.env.BASE_URL}data/global_food_wastage_dataset.csv`;
const localCoordinatesPath = `${import.meta.env.BASE_URL}data/country-coordinates.json`;

export const API_BASE_URL = (
    import.meta.env.PROD
        ? productionApiUrl
        : (import.meta.env.VITE_API_BASE_URL || '')
).replace(/\/$/, '');

export const API_ENDPOINTS = {
    data: import.meta.env.PROD ? `${productionApiUrl}/get_data` : localDataPath,
    countryCoordinates: import.meta.env.PROD
        ? productionCoordinatesApiUrl
        : localCoordinatesPath,
    analyzeCountry: API_BASE_URL ? `${API_BASE_URL}/analyse-country` : null
};
