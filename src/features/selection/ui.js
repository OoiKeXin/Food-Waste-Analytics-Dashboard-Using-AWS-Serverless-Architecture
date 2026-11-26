import { appState } from '../../app/state.js';
import { highlightSelectedMarkers } from '../globe/markers.js';
import { updateConnectionCurves } from '../globe/connection-curves.js';

function refreshSelection() {
    updateSelectionUI();
    highlightSelectedMarkers(appState.selectedCountries);
    updateConnectionCurves(
        appState.globe?.scene,
        appState.selectedCountries,
        appState.countries
    );

    const analyzeButton = document.getElementById('analyzeNowBtn');
    if (analyzeButton) {
        analyzeButton.disabled = appState.selectedCountries.length < 2;
    }
}

export function handleCountrySelection(countryName) {
    console.log('[UI] Selecting country:', countryName);

    const index = appState.selectedCountries.indexOf(countryName);
    if (index !== -1) {
        appState.selectedCountries.splice(index, 1);
        console.log('[UI] Removed', countryName, '- now', appState.selectedCountries.length, 'selected');
    } else {
        if (appState.selectedCountries.length >= 5) appState.selectedCountries.shift();
        appState.selectedCountries.push(countryName);
        console.log('[UI] Added', countryName, '- now', appState.selectedCountries.length, 'selected');
    }

    refreshSelection();
}

const metricUnits = {
    total_waste: 'Tons',
    economic_loss: 'Million $',
    avg_waste_per_capita: 'Kg',
    household_waste: '%'
};

export function updateSelectionUI() {
    const container = document.getElementById('selectedCountriesList');
    if (!container) return;

    container.replaceChildren();

    if (appState.selectedCountries.length === 0) {
        const hint = document.createElement('span');
        hint.style.opacity = '0.7';
        hint.textContent = 'Rotate the Earth, click on flags to select countries (max 5)';
        container.appendChild(hint);
        return;
    }

    for (const countryName of appState.selectedCountries) {
        const summary = appState.countries.find(item => item.country === countryName);
        const countryInfo = appState.allRows.find(item => item.country === countryName);

        const unit = metricUnits[appState.selectedMetric] || '';
        const valueText = Number.isFinite(summary?.metricValue)
            ? `${summary.metricValue.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${unit}`.trim()
            : 'No data';

        const chip = document.createElement('div');
        chip.className = 'country-chip';

        if (countryInfo?.flagUrl) {
            const image = document.createElement('img');
            image.src = countryInfo.flagUrl;
            image.alt = `${countryName} flag`;
            image.style.cssText = 'width:24px;height:18px;border-radius:3px;';
            chip.appendChild(image);
        }

        const label = document.createElement('span');
        const name = document.createElement('strong');
        name.textContent = countryName;
        label.append(name, document.createTextNode(` · ${valueText}`));

        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.className = 'remove-btn';
        removeButton.dataset.country = countryName;

        const icon = document.createElement('i');
        icon.className = 'fas fa-times';
        removeButton.appendChild(icon);
        removeButton.setAttribute('aria-label', `Remove ${countryName}`);

        chip.append(label, removeButton);
        container.appendChild(chip);
    }
}

export function removeSelectedCountry(countryName) {
    const index = appState.selectedCountries.indexOf(countryName);
    if (index !== -1) {
        appState.selectedCountries.splice(index, 1);
        refreshSelection();
    }
}

export function clearSelection() {
    appState.selectedCountries.length = 0;
    refreshSelection();
}