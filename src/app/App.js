import { appState } from './state.js';
import { bindAppEvents } from './events.js';
import { loadCSVData } from '../features/countries/csv-loader.js';
import { initGlobe } from '../features/globe/globe.js';
import { updateCountryMarkers } from '../features/globe/markers.js';
import { handleCountrySelection, updateSelectionUI } from '../features/selection/ui.js';
import { initSourcePanel } from '../features/source-panel/source-panel.js';

export async function initializeApp() {
    const charts = {
        HorizontalBarChart1: null,
        LineChart: null,
        HorizontalBarChart2: null,
        ctxHBar1: document.getElementById('HorChartCanvas1').getContext('2d'),
        ctxLine: document.getElementById('LineChartCanvas').getContext('2d'),
        ctxHBar2: document.getElementById('HorChartCanvas2').getContext('2d')
    };

    const analyzeButton = document.getElementById('analyzeNowBtn');
    analyzeButton.disabled = true;

    bindAppEvents(charts);
    appState.allRows = await loadCSVData();
    // get the distinct year and categories
    const years = [...new Set(appState.allRows.map(row => row.year))]
        .filter(Number.isFinite)
        .sort((a, b) => a - b);

    const categories = [...new Set(appState.allRows.map(row => row.food_category))]
        .filter(Boolean)
        .sort();

    const yearSelect = document.getElementById('yearFilter');
    const categorySelect = document.getElementById('categoryFilter');

    // fill the year and category dropdowns
    yearSelect.replaceChildren(
        ...years.map(year => new Option(String(year), String(year)))
    );

    // select the last year of the years
    yearSelect.value = String(years[years.length - 1]);

    categorySelect.replaceChildren(
        new Option('All categories', 'all'),
        ...categories.map(category => new Option(category, category))
    );

    // when clicked on the countries, apply the filter
    applyFilters();

    // zero countries selected by default
    const markerCountries = [...new Map(
        appState.allRows.map(country => [country.country, country])
    ).values()];

    appState.globe = initGlobe(
        markerCountries,
        appState.selectedCountries,
        handleCountrySelection,
        appState.selectedMetric
    );
    updateCountryMarkers(appState.countries, appState.selectedMetric);

    // when changes in selection occur, apply the filter
    yearSelect.addEventListener('change', applyFilters);
    categorySelect.addEventListener('change', applyFilters);
    document.getElementById('metricFilter').addEventListener('change', applyFilters);

    // update more source
    initSourcePanel();

    // display the selected countries (default)
    updateSelectionUI();

    function median(values) {
        const sorted = [...values].sort((a, b) => a - b);
        const middle = Math.floor(sorted.length / 2);

        return sorted.length % 2
            ? sorted[middle]
            : (sorted[middle - 1] + sorted[middle]) / 2;
    }

    function summarizeByCountry(rows, metric) {
        const groups = new Map();

        for (const row of rows) {
            if (!groups.has(row.country)) groups.set(row.country, []);
            groups.get(row.country).push(row);
        }

        return [...groups.values()].map(countryRows => {
            const populationValues = countryRows
                .map(row => row.population)
                .filter(value => Number.isFinite(value) && value > 0);

            return {
                ...countryRows[0],
                metricValue: median(
                    countryRows
                        .map(row => row[metric])
                        .filter(Number.isFinite)
                ),
                medianPopulation: populationValues.length
                    ? median(populationValues)
                    : null,
                recordCount: countryRows.length
            };
        });
    }

    function applyFilters() {
        appState.selectedYear = Number(yearSelect.value);
        appState.selectedMetric = document.getElementById('metricFilter').value;
        appState.selectedCategory = categorySelect.value;

        const filteredRows = appState.allRows.filter(row =>
            row.year === appState.selectedYear &&
            (appState.selectedCategory === 'all' ||
                row.food_category === appState.selectedCategory)
        );

        appState.countries = summarizeByCountry(
            filteredRows,
            appState.selectedMetric
        );

        // loop through the countriesMetric and sum 
        const values = appState.countries
            .map(country => country.metricValue)
            .filter(Number.isFinite)

        appState.globalAverage = values.length
            ? values.reduce((sum, value) => sum + value, 0) / values.length
            : null;

        updateCountryMarkers(appState.countries, appState.selectedMetric);
        updateSelectionUI();
    }
}