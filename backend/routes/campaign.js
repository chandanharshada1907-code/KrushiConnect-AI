const express = require("express");

const router = express.Router();


// GENERATE 7-DAY CAMPAIGN

router.post("/generate", (req, res) => {

    try {

        const {
            productName,
            farmerName,
            location,
            price,
            quantity,
            language,
            platform,
            description,
            startDate
        } = req.body;


        // VALIDATION

        if (!productName || !startDate) {

            return res.status(400).json({
                success: false,
                message: "Product and start date are required"
            });

        }

        const date = new Date(startDate + "T00:00:00Z");

        if (isNaN(date.getTime())) {

            return res.status(400).json({
                success: false,
                message: "Invalid campaign date"
            });

        }


        // CAMPAIGN STRATEGIES

        const strategies = [

            "Product Introduction",
            "Farmer Story",
            "Product Highlights",
            "Behind the Scenes",
            "Price and Availability",
            "Customer Engagement",
            "Purchase Reminder"

        ];


        // MARATHI CONTENT

        const marathiPosts = [

            `🌾 ${productName} आता उपलब्ध!
📍 ठिकाण: ${location}
स्थानिक शेतकऱ्यांना साथ द्या.`,

            `👨‍🌾 भेटा आमचे शेतकरी ${farmerName}.
${location} येथील शेतकऱ्यांच्या उत्पादनांना प्राधान्य द्या.`,

            `🌱 आजचे खास उत्पादन: ${productName}
${description || ""}
अधिक माहितीसाठी संपर्क साधा.`,

            `🚜 शेतातील कामाबद्दल जाणून घ्या.
${productName} च्या शेतीविषयी अधिक माहितीसाठी संपर्क साधा.`,

            `💰 ${productName}
किंमत: ₹${price}/किलो
उपलब्ध प्रमाण: ${quantity} किलो
आजच ऑर्डर करा!`,

            `💬 तुम्हाला ${productName} आवडते का?
तुमचा अभिप्राय आम्हाला नक्की कळवा.`,

            `🛒 ${productName} खरेदी करायचे आहे?
उपलब्धतेसाठी आजच संपर्क साधा.
स्थानिक शेतकऱ्यांना साथ द्या!`

        ];


        // HINDI CONTENT

        const hindiPosts = [

            `🌾 ${productName} अब उपलब्ध है!
📍 स्थान: ${location}
स्थानीय किसानों का समर्थन करें।`,

            `👨‍🌾 मिलिए हमारे किसान ${farmerName} से।
स्थानीय किसानों के उत्पादों को प्राथमिकता दें।`,

            `🌱 आज का खास उत्पाद: ${productName}
${description || ""}
अधिक जानकारी के लिए संपर्क करें।`,

            `🚜 खेती के बारे में जानिए।
${productName} की खेती की जानकारी के लिए संपर्क करें।`,

            `💰 ${productName}
कीमत: ₹${price}/किलो
उपलब्ध मात्रा: ${quantity} किलो
आज ही ऑर्डर करें!`,

            `💬 क्या आपको ${productName} पसंद है?
अपनी प्रतिक्रिया हमें बताएं।`,

            `🛒 ${productName} खरीदना चाहते हैं?
उपलब्धता के लिए आज ही संपर्क करें।`

        ];


        // ENGLISH CONTENT

        const englishPosts = [

            `🌾 ${productName} is now available!
📍 Location: ${location}
Support local farmers today.`,

            `👨‍🌾 Meet our farmer, ${farmerName}.
Support agricultural businesses in ${location}.`,

            `🌱 Today's featured product: ${productName}
${description || ""}
Contact us for more information.`,

            `🚜 Discover the world of farming.
Contact us to learn more about growing ${productName}.`,

            `💰 ${productName}
Price: ₹${price}/kg
Available quantity: ${quantity} kg
Place your order today!`,

            `💬 Do you enjoy ${productName}?
Share your feedback with us!`,

            `🛒 Interested in buying ${productName}?
Contact us today to check availability.
Support local farmers!`

        ];


        // SELECT LANGUAGE

        let posts;

        const selectedLanguage =
            String(language || "English").toLowerCase();

        if (selectedLanguage === "marathi") {

            posts = marathiPosts;

        } else if (selectedLanguage === "hindi") {

            posts = hindiPosts;

        } else {

            posts = englishPosts;

        }


        // CREATE CAMPAIGN

        const campaign = [];

        for (let i = 0; i < 7; i++) {

            const campaignDate = new Date(date);

            campaignDate.setUTCDate(
                campaignDate.getUTCDate() + i
            );

            campaign.push({

                day: i + 1,

                date: campaignDate
                    .toISOString()
                    .split("T")[0],

                strategy: strategies[i],

                platform: platform || "Instagram",

                content: posts[i] +
                    "\n\n#KrushiConnectAI #SupportFarmers",

                status: "Planned"

            });

        }


        // SEND RESPONSE

        return res.json({

            success: true,

            product: productName,

            duration: 7,

            language: language || "English",

            generatedBy: "Template Generator",

            mode: "Fallback",

            campaign: campaign

        });


    } catch (error) {

        console.error("Campaign Error:", error.message);

        return res.status(500).json({

            success: false,

            message: "Unable to generate campaign"

        });

    }

});


module.exports = router;