export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL
    || 'https://lr5o45t26g.execute-api.ap-southeast-2.amazonaws.com').replace(/\/$/, '');

export const API_ENDPOINTS = {
    data: `${API_BASE_URL}/get_data`,
    countryCoordinates: import.meta.env.VITE_COUNTRY_COORDINATES_URL
        || 'https://2lvlnbjp46.execute-api.ap-southeast-2.amazonaws.com/get_country_coordinates',
    analyzeCountry: `${API_BASE_URL}/analyse-country`
};
