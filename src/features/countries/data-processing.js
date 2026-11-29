export function parseOptionalNumber(value) {
    if (
        (typeof value !== 'string' && typeof value !== 'number') ||
        (typeof value === 'string' && value.trim() === '')
    ) {
        return null;
    }

    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

export function normalizeCsvRows(rows, coordinatesByCountry) {
    return rows
        .filter(row => typeof row.country === 'string' && row.country.trim())
        .map(row => {
            const country = row.country.trim();
            const coordinates = coordinatesByCountry[country];
            const code = coordinates?.code || '';

            return {
                country,
                year: parseOptionalNumber(row.year),
                food_category: row['food category']?.trim() || '',
                total_waste: parseOptionalNumber(row['total waste (tons)']),
                economic_loss: parseOptionalNumber(row['economic loss (million $)']),
                avg_waste_per_capita: parseOptionalNumber(row['avg waste per capita (kg)']),
                population: parseOptionalNumber(row['population (million)']),
                household_waste: parseOptionalNumber(row['household waste (%)']),
                lat: parseOptionalNumber(coordinates?.lat) ?? 0,
                lon: parseOptionalNumber(coordinates?.lon) ?? 0,
                code,
                flagUrl: code ? `https://flagcdn.com/w80/${code}.png` : '',
                region: row.region?.trim() || getRegion(country)
            };
        });
}

export function summarizeByCountryYear(rows, metric) {
    const groupsByYear = new Map();

    for (const row of rows) {
        if (!row.country || !Number.isFinite(row.year)) continue;

        if (!groupsByYear.has(row.year)) {
            groupsByYear.set(row.year, new Map());
        }

        const countriesForYear = groupsByYear.get(row.year);
        if (!countriesForYear.has(row.country)) {
            countriesForYear.set(row.country, []);
        }
        countriesForYear.get(row.country).push(row);
    }

    const summaries = [];

    for (const [year, countries] of groupsByYear) {
        for (const [country, countryRows] of countries) {
            const metricValues = countryRows
                .map(row => row[metric])
                .filter(Number.isFinite);
            const populationValues = countryRows
                .map(row => row.population)
                .filter(value => Number.isFinite(value) && value > 0);

            summaries.push({
                ...countryRows[0],
                country,
                year,
                metricValue: median(metricValues),
                medianPopulation: median(populationValues),
                recordCount: metricValues.length
            });
        }
    }

    return summaries.sort((a, b) =>
        a.year - b.year || a.country.localeCompare(b.country)
    );
}

function median(values) {
    if (values.length === 0) return null;

    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);

    return sorted.length % 2
        ? sorted[middle]
        : (sorted[middle - 1] + sorted[middle]) / 2;
}

function getRegion(countryName) {
    const regionMap = {
        Brazil: 'Latin America',
        Argentina: 'Latin America',
        Mexico: 'Latin America',
        Canada: 'North America',
        'United States': 'North America',
        China: 'Asia',
        India: 'Asia',
        Japan: 'Asia',
        Malaysia: 'Asia',
        Thailand: 'Asia',
        Vietnam: 'Asia',
        'South Korea': 'Asia',
        Indonesia: 'Asia',
        France: 'Europe',
        Germany: 'Europe',
        Italy: 'Europe',
        Spain: 'Europe',
        'United Kingdom': 'Europe',
        Sweden: 'Europe',
        Poland: 'Europe',
        Netherlands: 'Europe',
        Turkey: 'Eurasia',
        Russia: 'Eurasia',
        Egypt: 'Africa',
        Nigeria: 'Africa',
        'South Africa': 'Africa',
        Australia: 'Oceania',
        'Saudi Arabia': 'Middle East'
    };

    return regionMap[countryName] || 'Other';
}

export function buildAmbigiousPopulation(populationByYearAndCountry, populationMeanByYear) {
    const ambigiousPopulation = [];

    for (const [year, countries] of populationByYearAndCountry) {
        for (const [country, populations] of countries) {
            const countryYearMean = populationMeanByYear.find(
                item => item.year === year && item.country === country
            )?.meanPopulation;
            for (const population of populations) {
                if (Number.isFinite(countryYearMean)) {
                    if ((Math.abs(countryYearMean - population) / countryYearMean) * 100 > 10) {
                        ambigiousPopulation.push({ country: country, population: population, meanPopulation: countryYearMean });
                    }
                }
            }
        }
    }

    const sortedAmbiguousPopulation = [...ambigiousPopulation].sort((a, b) =>
        a.country.localeCompare(b.country)
    );

    return sortedAmbiguousPopulation;
}