import { initializeApp } from './app/App.js';
import './styles/styles.css';

initializeApp().catch((error) => {
    console.error('[App] Initialization failed:', error);

    const analyzeButton = document.getElementById('analyzeNowBtn');
    if (analyzeButton) {
        analyzeButton.disabled = true;
        analyzeButton.textContent = 'Data unavailable';
        analyzeButton.title = error.message;
    }
});
