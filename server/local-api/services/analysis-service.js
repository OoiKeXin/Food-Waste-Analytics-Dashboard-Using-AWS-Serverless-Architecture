import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

export async function generateCountryAnalysis(countryData) {
    const response = await openai.responses.create({
        model: 'gpt-4o-mini',
        input: `
            Analyze this food-waste data:

            ${JSON.stringify(countryData)}

            Use the supplied comparison exactly. If comparison is "above", the country is
            above the global average. If it is "below", the country is below the global
            average. Do not recalculate or contradict this comparison.

            Return only valid JSON:
            {
            "reason": "short explanation",
            "solution": "short practical solution"
            }
            `,
        text: {
            format: { type: 'json_object' }
        }
    });

    return JSON.parse(response.output_text);
}

export async function generateComprehensiveInsight({ countries, globalAvg }) {
    const response = await openai.responses.create({
        model: 'gpt-4o-mini',
        input: `
            Analyze this food-waste dataset:

            ${JSON.stringify({ countries, globalAvg })}

            Return only valid JSON:
            {
            "insight": "A concise overall analysis",
            "priority": "Which country or issue needs the most attention",
            "benchmark": "Which country performs relatively better",
            "recommendation": "A practical recommendation"
            }
            `,
        text: {
            format: { type: 'json_object' }
        }
    });

    return JSON.parse(response.output_text);
}
