import 'dotenv/config';
import app from './app.js';

const port = 3001;

app.listen(port, () => {
    console.log(`Backend running at http://localhost:${port}`);
});
