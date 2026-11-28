require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

async function testGemini() {

    try {

        if (!process.env.GEMINI_API_KEY) {
            throw new Error("API Key Missing");
        }

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
            httpOptions: {
                timeout: 20000
            }
        });

        console.log("Testing Gemini AI...");

        const response = await ai.models.generateContent({

            model: process.env.GEMINI_MODEL || "gemini-3.8-flash",

            contents: "Write a short marketing caption for fresh grapes from Nashik."

        });

        console.log("\nAI Response:");

        console.log(response.text);

        console.log("\nGemini AI Working Successfully!");

    } catch (error) {

        console.log("\nGemini AI Test Failed");

        console.log(error.message);

    }

}

testGemini();