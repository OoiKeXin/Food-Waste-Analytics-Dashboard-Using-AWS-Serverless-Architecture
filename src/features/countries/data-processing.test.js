import assert from 'node:assert/strict';
import test from 'node:test';
import {
    buildAmbigiousPopulation,
    normalizeCsvRows,
    parseOptionalNumber,
    summarizeByCountryYear
} from './data-processing.js';

test('parseOptionalNumber preserves zero and treats blank or invalid values as missing', () => {
    assert.equal(parseOptionalNumber('0'), 0);
    assert.equal(parseOptionalNumber(' 12.5 '), 12.5);
    assert.equal(parseOptionalNumber(''), null);
    assert.equal(parseOptionalNumber('not a number'), null);
    assert.equal(parseOptionalNumber(Number.POSITIVE_INFINITY), null);
});

test('normalizeCsvRows maps CSV fields and keeps invalid numeric values missing', () => {
    const rawRows = [{
        country: ' Brazil ',
        year: '2024',
        'food category': 'Household',
        'total waste (tons)': '10.5',
        'economic loss (million $)': '',
        'avg waste per capita (kg)': 'invalid',
        'population (million)': '214.3',
        'household waste (%)': '0'
    }];
    const coordinates = {
        Brazil: { lat: '-10', lon: -50, code: 'br' }
    };

    const [row] = normalizeCsvRows(rawRows, coordinates);

    assert.equal(row.country, 'Brazil');
    assert.equal(row.year, 2024);
    assert.equal(row.total_waste, 10.5);
    assert.equal(row.economic_loss, null);
    assert.equal(row.avg_waste_per_capita, null);
    assert.equal(row.population, 214.3);
    assert.equal(row.household_waste, 0);
    assert.equal(row.lat, -10);
    assert.equal(row.lon, -50);
    assert.equal(row.flagUrl, 'https://flagcdn.com/w80/br.png');
    assert.equal(rawRows[0].country, ' Brazil ');
});

test('summarizeByCountryYear groups records by country and year', () => {
    const rows = [
        { country: 'Brazil', year: 2024, total_waste: 10, population: 210 },
        { country: 'Brazil', year: 2024, total_waste: 20, population: 214 },
        { country: 'Brazil', year: 2024, total_waste: null, population: 220 },
        { country: 'Argentina', year: 2024, total_waste: 8, population: null },
        { country: 'Brazil', year: 2023, total_waste: 5, population: 200 },
        { country: 'Ignored', year: null, total_waste: 100, population: 100 }
    ];

    const summaries = summarizeByCountryYear(rows, 'total_waste');

    assert.deepEqual(
        summaries.map(({ country, year }) => ({ country, year })),
        [
            { country: 'Brazil', year: 2023 },
            { country: 'Argentina', year: 2024 },
            { country: 'Brazil', year: 2024 }
        ]
    );

    const brazil2024 = summaries.find(
        summary => summary.country === 'Brazil' && summary.year === 2024
    );
    assert.equal(brazil2024.metricValue, 15);
    assert.equal(brazil2024.medianPopulation, 214);
    assert.equal(brazil2024.recordCount, 2);

    const argentina2024 = summaries.find(
        summary => summary.country === 'Argentina' && summary.year === 2024
    );
    assert.equal(argentina2024.medianPopulation, null);
});

test('flags a population more than 10% from its country-year mean', () => {
    const populationByYearAndCountry = new Map([
        [2024, new Map([
            ['Brazil', [100, 100, 130]]
        ])]
    ]);

    const meanRows = [
        { country: 'Brazil', meanPopulation: 110, year: 2024 }
    ];

    const result = buildAmbigiousPopulation(
        populationByYearAndCountry,
        meanRows
    );

    assert.deepEqual(result, [
        { country: 'Brazil', population: 130, meanPopulation: 110 }
    ]);
});