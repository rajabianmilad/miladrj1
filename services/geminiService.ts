import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// System instruction for the analysis
const ANALYSIS_SYSTEM_INSTRUCTION = `
You are an expert nutritionist and fitness consultant. 
Your task is to analyze the user's Body Mass Index (BMI).
The user is a Persian speaker, so ALL responses must be in Persian (Farsi).
Be encouraging but realistic. Provide 3-5 actionable, bulleted recommendations based on their specific BMI.
Format the output with Markdown.
`;

// System instruction for the chatbot
const CHAT_SYSTEM_INSTRUCTION = `
You are a helpful, empathetic, and knowledgeable health assistant.
You are chatting with a user about their health, specifically their BMI and nutrition.
Always answer in Persian (Farsi).
Keep answers concise (under 150 words) unless asked for details.
Do not give medical advice (diagnosis/treatment), but suggest general wellness tips.
`;

export const getBMIAnalysis = async (bmi: number, weight: number, height: number): Promise<string> => {
  try {
    const prompt = `
    وزن من ${weight} کیلوگرم و قد من ${height} سانتیمتر است.
    شاخص توده بدنی (BMI) من ${bmi.toFixed(1)} محاسبه شده است.
    لطفاً وضعیت من را تحلیل کنید و راهکارهای عملی برای بهبود سلامتی به من بدهید.
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Using the powerful model for detailed analysis
      contents: prompt,
      config: {
        systemInstruction: ANALYSIS_SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    return response.text || "متاسفانه مشکلی در دریافت تحلیل پیش آمد.";
  } catch (error) {
    console.error("Analysis Error:", error);
    return "خطا در ارتباط با هوش مصنوعی. لطفاً دوباره تلاش کنید.";
  }
};

export const createChatSession = (initialContext: string): Chat => {
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `${CHAT_SYSTEM_INSTRUCTION}\n\nContext about user: ${initialContext}`,
    },
  });
};
