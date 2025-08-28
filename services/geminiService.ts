import { GoogleGenAI } from "@google/genai";
import { Expense } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getFinancialTip(expenses: Expense[]): Promise<string> {
  if (!process.env.API_KEY) {
    return "API key is missing. Please configure your environment variables.";
  }
  
  if (expenses.length < 3) {
    return "Start by adding a few more expenses, and I'll be able to give you a personalized financial tip!";
  }

  const recentExpenses = expenses.slice(0, 20); // Limit to recent 20 for prompt size
  const expensesSummary = recentExpenses.map(e => `- ${e.name}: ₹${e.amount} on ${e.category}`).join('\n');

  const prompt = `
    Based on the following recent expenses, provide a single, short, and actionable financial tip (max 30 words). The user is in India (currency is INR).
    Do not greet the user or use any preamble. Just provide the tip directly.
    
    Recent Expenses:
    ${expensesSummary}

    Example Tip: "Consider creating a budget for 'Dining Out' to manage your spending in that category."
    
    Your Tip:
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    const text = response.text;
    if (!text) {
        return "Couldn't generate a tip right now. Please try again later.";
    }
    return text.trim();
  } catch (error) {
    console.error("Error fetching financial tip from Gemini:", error);
    return "Sorry, I'm having trouble connecting to the AI service. Please check your connection and API key.";
  }
}
