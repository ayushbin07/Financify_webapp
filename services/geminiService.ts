
import { GoogleGenAI } from "@google/genai";
import { Expense } from '../types';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const getFinancialTip = async (expenses: Expense[]): Promise<string> => {
    if (expenses.length === 0) {
        return "Start by adding some expenses to get your first financial tip!";
    }
    
    if (!process.env.API_KEY) {
        return "Gemini API key is not configured. Please set the API_KEY environment variable to use this feature.";
    }

    try {
        const prompt = `Based on the following JSON of recent expenses, provide one short, actionable financial tip for personal budgeting. The tip should be encouraging and easy to understand. Keep the response to 1-2 sentences.

Expenses:
${JSON.stringify(expenses.slice(0, 10), null, 2)}
`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error fetching financial tip from Gemini:", error);
        return "Sorry, I couldn't fetch a financial tip at the moment. Please try again later.";
    }
};
