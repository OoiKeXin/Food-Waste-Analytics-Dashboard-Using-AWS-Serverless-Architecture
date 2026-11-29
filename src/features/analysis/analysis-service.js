import { appState } from '../../app/state.js';
import { API_ENDPOINTS } from '../../services/config.js';

const analysisCache = new Map();

export async function analyzeCountryDynamically(country, globalAverage) {
    const payload = {
        country: country.country,
        year: appState.selectedYear,
        metric: appState.selectedMetric,
        category: appState.selectedCategory,
        metricValue: country.metricValue,
        recordCount: country.recordCount,
        globalAverage
    };

    try {
        if (!API_ENDPOINTS.analyzeCountry) {
            throw new Error(
                'Analysis API is not configured. Set VITE_API_BASE_URL in .env.local to opt in to AWS analysis.'
            );
        }

        const response = await fetch(API_ENDPOINTS.analyzeCountry, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const rawResponse = await response.text();

        if (!response.ok) {
            throw new Error(`${country.country} request failed: HTTP ${response.status}`);
        }

        const cleanText = rawResponse
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/\s*```$/i, '')
            .trim();
        const responseData = JSON.parse(cleanText);

        const solution =
            typeof responseData.solution === 'string'
                ? responseData.solution
                : Array.isArray(responseData.solution) &&
                    responseData.solution.length > 0 &&
                    responseData.solution.every(item => typeof item === 'string')
                    ? responseData.solution.join('\n')
                    : null;

        if (typeof responseData.summary !== 'string' || solution === null) {
            throw new Error('Invalid analysis response');
        }

        return {
            ok: true,
            summary: responseData.summary,
            solution
        };
    } catch (error) {
        console.error(`[AI] Analysis failed for ${country.country}:`, error);
        return {
            ok: false,
            summary: 'AI analysis is unavailable.',
            solution: 'Retry or check the API connection.'
        };
    }
}

export async function getCountryAnalyses(countries, globalAverage) {
    const results = await Promise.all(countries.map(async country => {
        const cacheKey = JSON.stringify({
            country: country.country,
            year: appState.selectedYear,
            metric: appState.selectedMetric,
            category: appState.selectedCategory,
            metricValue: country.metricValue,
            recordCount: country.recordCount,
            globalAverage
        });

        if (analysisCache.has(cacheKey)) {
            return [country.country, analysisCache.get(cacheKey)];
        }

        const analysis = await analyzeCountryDynamically(country, globalAverage);

        if (analysis.ok) {
            analysisCache.set(cacheKey, analysis);
        }

        return [country.country, analysis];
    }));

    return new Map(results);
}