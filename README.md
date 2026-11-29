# FoodWise Analytics

FoodWise Analytics is an interactive food-waste dashboard that visualizes food-waste data across countries on a 3D globe. Users can select countries, compare household, retail, food-service, and total waste, and view chart-based statistics and AI-generated insights.

The dataset is based on the UNEP Food Waste Index and includes country-level waste measurements, coordinates, and flag information.

## Demo

http://food-waste-web-bucket.s3-website-ap-southeast-2.amazonaws.com/

## Tools Used

- HTML, CSS, and JavaScript
- Three.js for the interactive 3D globe
- Chart.js for data visualization
- Vite for development and production builds
- Amazon S3 for frontend hosting and data storage
- Amazon API Gateway HTTP API for application endpoints
- AWS Lambda for serverless data retrieval and analysis functions
- Amazon Bedrock for AI-generated food-waste analysis and recommendations
- Amazon CloudWatch for Lambda logs and monitoring

## Project Layout

- `src/app/` owns application state, startup, and browser events.
- `src/features/` contains country data, globe rendering, country selection, analysis, and source-panel features.
- `src/services/` centralizes API configuration and AWS service integrations.
- `src/styles/` contains application styles.
The Vite entry point is `src/main.js`. Chart.js and Three.js are imported through npm and bundled by Vite.

## Local Development

Start the frontend:

```sh
npm install
npm run dev
```

Local analysis is disabled by default. To explicitly test analysis against AWS,
copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to the API Gateway
base URL. This can invoke Lambda and Bedrock and incur AWS usage charges. Production
builds use the configured API Gateway endpoint automatically. Bedrock calls and AWS
credentials belong in Lambda, never in the frontend or a `VITE_*` variable.

Local development loads the CSV and coordinates from `public/data/`. Production
builds load them from the AWS `get_data` and `get_country_coordinates` endpoints.

Vite variables are public in browser builds and must contain URLs only, never secrets.
