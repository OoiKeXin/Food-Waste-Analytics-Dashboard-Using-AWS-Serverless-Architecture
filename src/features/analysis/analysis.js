import { getCountryAnalyses } from './analysis-service.js';
import { renderAnalysis } from './analysis-presenter.js';

export async function renderDynamicAnalysis(apiData, charts) {
    const countries = apiData.countries; // name
    const globalAverage = apiData.globalAverage;

    if (!countries || countries.length === 0) {
        console.error('[Analysis] No data available');
        return;
    }

    const countryAnalyses = await getCountryAnalyses(countries, globalAverage);

    renderAnalysis(countries, globalAverage, charts, countryAnalyses);
}
