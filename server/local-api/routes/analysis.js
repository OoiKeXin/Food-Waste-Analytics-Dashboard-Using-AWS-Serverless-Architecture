import { Router } from 'express';
import {
    generateComprehensiveInsight,
    generateCountryAnalysis
} from '../services/analysis-service.js';

const router = Router();

router.post('/analyse-country', async (req, res) => {
    try {
        const result = await generateCountryAnalysis(req.body);
        res.json(result);
    } catch (error) {
        console.error('[OpenAI] Request failed:', error);
        res.status(500).json({
            reason: 'AI analysis is unavailable.',
            solution: 'Try again later.',
            error: process.env.NODE_ENV === 'production' ? undefined : error.message
        });
    }
});

router.post('/comprehensive-insight', async (req, res) => {
    try {
        const result = await generateComprehensiveInsight(req.body);
        res.json(result);
    } catch (error) {
        console.error('[OpenAI] Comprehensive insight failed:', error);
        res.status(500).json({
            error: error.message
        });
    }
});

export default router;
