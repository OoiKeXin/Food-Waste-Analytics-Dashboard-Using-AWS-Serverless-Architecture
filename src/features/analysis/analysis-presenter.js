import Chart from 'chart.js/auto';
import { appState } from '../../app/state';

export function renderAnalysis(countriesData, globalAverage, charts, countryAnalyses) {
    const metricLabels = {
        total_waste: 'Total Waste (Tons)',
        economic_loss: 'Economic Loss (Million $)',
        avg_waste_per_capita: 'Waste per Capita (Kg)',
        household_waste: 'Household Waste (%)'
    };
    const metricLabel = metricLabels[appState.selectedMetric] || appState.selectedMetric;
    const years = [...new Set(appState.allRows.map(row => row.year))]
        .filter(Number.isFinite)
        .sort((a, b) => a - b);

    if (charts.HorizontalBarChart1) charts.HorizontalBarChart1.destroy();
    charts.HorizontalBarChart1 = new Chart(charts.ctxHBar1, {
        type: 'bar',
        data: {
            labels: countriesData.map(country => country.country),
            datasets: [{
                label: metricLabel,
                data: countriesData.map(country => country.metricValue),
                backgroundColor: countriesData.map(
                    (_, index) => `hsl(${260 + index * 40}, 75%, 60%)`
                ),
                borderRadius: 8
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: `${metricLabel} by Country (${appState.selectedYear})`
                }
            }
        },
    });

    if (charts.LineChart) charts.LineChart.destroy();
    charts.LineChart = new Chart(charts.ctxLine, {
        type: 'line',
        data: {
            labels: years,
            datasets: appState.selectedCountries.map((countryName, index) => ({
                label: countryName,
                data: years.map(year =>
                    getMedianForCountryAndYear(
                        appState.allRows,
                        countryName,
                        year,
                        appState.selectedMetric,
                        appState.selectedCategory
                    )
                ),
                borderColor: `hsl(${260 + index * 40}, 75%, 60%)`,
                tension: 0.3
            }))
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: `${metricLabel} by country (${appState.selectedCategory === 'all'
                        ? 'all categories'
                        : appState.selectedCategory}) across years`
                }
            }
        },
    });

    const categoryData = getFoodCategoriesMedian(
        appState.allRows,
        appState.selectedYear,
        appState.selectedMetric,
        appState.selectedCountries
    );

    if (charts.HorizontalBarChart2) charts.HorizontalBarChart2.destroy();
    charts.HorizontalBarChart2 = new Chart(charts.ctxHBar2, {
        type: 'bar',
        data: {
            labels: categoryData.labels,
            datasets: [{
                label: appState.selectedMetric,
                data: categoryData.values,
                backgroundColor: '#c084fc'
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true
        }
    });

    // =====================
    // TABLE
    // =====================
    document.getElementById('metricTableHeading').textContent =
        `Median ${metricLabel}`;

    const tableBody = document.getElementById('tableBody');
    tableBody.replaceChildren();

    for (const country of countriesData) {
        const row = document.createElement('tr');

        const value = Number.isFinite(country.metricValue)
            ? country.metricValue.toLocaleString(undefined, { maximumFractionDigits: 2 })
            : '—';

        [
            country.country,
            appState.selectedYear,
            appState.selectedCategory === 'all'
                ? 'All categories'
                : appState.selectedCategory,
            value,
            country.recordCount
        ].forEach(item => appendCell(row, item));

        tableBody.appendChild(row);
    }

    // Root cause analysis
    const container = document.getElementById('rootCauseAnalysis');
    container.replaceChildren();

    for (const country of countriesData) {
        const analysis = countryAnalyses.get(country.country);

        const card = document.createElement('div');
        card.className = 'analysis-card';

        const heading = document.createElement('strong');
        heading.textContent = country.country;

        const summary = document.createElement('p');
        summary.textContent = analysis?.summary ?? 'Analysis unavailable.';

        card.append(heading, summary);
        container.appendChild(card);
    }

    // Solutions
    const container2 = document.getElementById('solutionAnalysis');
    container2.replaceChildren();

    for (const country of countriesData) {
        const analysis = countryAnalyses.get(country.country);

        const card = document.createElement('div');
        card.className = 'analysis-card';

        const heading = document.createElement('strong');
        heading.textContent = country.country;

        const solution = document.createElement('p');
        solution.textContent = analysis?.solution ?? 'Solution unavailable.';

        card.append(heading, solution);
        container2.appendChild(card);
    }

    function getMedianForCountryAndYear(allRows, countryName, year, selectedMetric, selectedCategory) {
        const values = allRows
            .filter(row =>
                row.country === countryName &&
                row.year === Number(year) &&
                (selectedCategory === 'all' ||
                    row.food_category === selectedCategory)
            )
            .map(row => row[selectedMetric])
            .filter(Number.isFinite);

        return median(values);
    }

    function getFoodCategoriesMedian(allRows, year, metric, selectedCountries) {
        const groups = new Map();

        for (const row of allRows) {
            if (
                row.year !== year ||
                !selectedCountries.includes(row.country) ||
                !row.food_category ||
                !Number.isFinite(row[metric])
            ) continue;

            if (!groups.has(row.food_category)) {
                groups.set(row.food_category, []);
            }
            groups.get(row.food_category).push(row[metric]);
        }

        const labels = [...groups.keys()].sort();

        return {
            labels,
            values: labels.map(category => median(groups.get(category)))
        };
    }

    function median(values) {
        const sorted = [...values].sort((a, b) => a - b);
        if (sorted.length === 0) return null;

        const middle = Math.floor(sorted.length / 2);
        return sorted.length % 2
            ? sorted[middle]
            : (sorted[middle - 1] + sorted[middle]) / 2;
    }

    function appendCell(row, value) {
        const cell = document.createElement('td');
        cell.textContent = String(value ?? '');
        row.appendChild(cell);
    }
}