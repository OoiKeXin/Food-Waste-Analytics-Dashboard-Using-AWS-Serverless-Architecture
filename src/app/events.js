import { appState } from './state.js';
import { renderDynamicAnalysis } from '../features/analysis/analysis.js';
import {
    clearSelection,
    removeSelectedCountry
} from '../features/selection/ui.js';

export function bindAppEvents(charts) {
    const analyzeButton = document.getElementById('analyzeNowBtn');
    const selectedCountriesList = document.getElementById('selectedCountriesList');

    analyzeButton.addEventListener('click', async () => {
        if (appState.selectedCountries.length < 2) {
            alert('Please select at least 2 countries');
            return;
        }

        const apiData = {
            countries: appState.countries.filter(country =>
                appState.selectedCountries.includes(country.country)
            ),
            selectedYear: appState.selectedYear,
            selectedMetric: appState.selectedMetric,
            selectedCategory: appState.selectedCategory,
            globalAverage: appState.globalAverage
        };

        try {
            await renderDynamicAnalysis(apiData, charts);
            document.getElementById('analysisModal').classList.add('active');
        } catch (error) {
            console.error('[Analysis] Failed to render report:', error);
            alert('Analysis could not be completed. Please try again.');
        }
    });

    document.getElementById('resetSelectionBtn').addEventListener('click', clearSelection);

    selectedCountriesList.addEventListener('click', (event) => {
        const removeButton = event.target.closest('.remove-btn');
        if (removeButton) {
            removeSelectedCountry(removeButton.dataset.country);
        }
    });

    document.getElementById('closeModalBtn').addEventListener('click', () => {
        document.getElementById('analysisModal').classList.remove('active');
    });
}