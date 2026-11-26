import cors from 'cors';
import express from 'express';
import analysisRouter from './routes/analysis.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api', analysisRouter);

export default app;
