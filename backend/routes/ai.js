const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const router = express.Router();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
        timeout: 20000
    }
});

let aiRetryAfter = 0;


// TEMPLATE FALLBACK GENERATOR

function generateFallback(product) {

    const {
        productName,
        location,
        price,
        description,
        language
    } = product;

    const place = location || "";
    const details = description || "";
    const cost = price ? `₹${price}` : "";

    const lang = (language || "Marathi").toLowerCase();

    if (lang === "marathi" || lang === "मराठी") {

        return `
🌾 ${productName} आता उपलब्ध!

📍 ठिकाण: ${place}
💰 किंमत: ${cost}

${details}

शेतकऱ्यांच्या उत्पादनांना प्राधान्य द्या.
अधिक माहितीसाठी आजच संपर्क साधा!

📱 WhatsApp Message:

नमस्कार! आमच्याकडे ${productName} उपलब्ध आहे.
किंमत: ${cost}
ठिकाण: ${place}
ऑर्डरसाठी संपर्क साधा.

#KrushiConnect #शेतकरी #कृषी #महाराष्ट्र
#LocalFarmers #SupportFarmers
`;
    }

    if (lang === "hindi" || lang === "हिंदी") {

        return `
🌾 ${productName} अब उपलब्ध है!

📍 स्थान: ${place}
💰 कीमत: ${cost}

${details}

स्थानीय किसानों का समर्थन करें।
ऑर्डर के लिए आज ही संपर्क करें!

📱 WhatsApp Message:

नमस्कार! हमारे पास ${productName} उपलब्ध है।
कीमत: ${cost}
स्थान: ${place}

#KrushiConnect #किसान #खेती
#SupportFarmers #LocalProducts
`;
    }

    return `
🌾 ${productName} Now Available!

📍 Location: ${place}
💰 Price: ${cost}

${details}

Support local farmers.
Contact us today to place your order!

📱 WhatsApp Message:

Hello! ${productName} is now available.
Price: ${cost}
Location: ${place}

Contact us for orders and more information.

#KrushiConnect #Farmers #Agriculture
#SupportFarmers #LocalProducts
`;
}


// AI MARKETING GENERATOR

router.post("/generate", async (req, res) => {

    const {
        productName,
        location,
        price,
        description,
        language,
        tone
    } = req.body;

    if (!productName) {

        return res.status(400).json({
            success: false,
            message: "Product name is required"
        });

    }

    const product = {
        productName,
        location,
        price,
        description,
        language,
        tone
    };

    try {

        // Skip AI requests during quota cooldown

        if (Date.now() < aiRetryAfter) {
            throw new Error("AI quota cooldown active");
        }

        const prompt = `
You are an agricultural marketing expert
working for KrushiConnect AI.

Product: ${productName}
Location: ${location}
Price: ${price}
Description: ${description}
Language: ${language || "Marathi"}
Tone: ${tone || "Promotional"}

Generate:

1. Attractive marketing headline
2. Social media caption
3. WhatsApp promotional message
4. Ten relevant hashtags
5. Call to action

Use simple and farmer-friendly language.
Write in the selected language.
Do not invent product claims.
`;

        const response = await ai.models.generateContent({

            model: process.env.GEMINI_MODEL
                || "gemini-3.8-flash",

            contents: prompt

        });

        if (!response.text) {
            throw new Error("Empty AI response");
        }

        return res.json({

            success: true,
            content: response.text,
            generatedBy: "Gemini AI",
            mode: "AI"

        });

    } catch (error) {

        console.log("AI unavailable. Using fallback.");

        // Temporarily avoid repeated quota errors

        if (
            error.status === 429 ||
            /429|quota|RESOURCE_EXHAUSTED/i.test(error.message)
        ) {
            aiRetryAfter = Date.now() + 60 * 60 * 1000;
        }

        const fallbackContent = generateFallback(product);

        return res.json({

            success: true,
            content: fallbackContent,
            generatedBy: "Template Generator",
            mode: "Fallback",
            message: "AI temporarily unavailable"

        });

    }

});

module.exports = router;