// ============================================
// KRUSHICONNECT AI - BACKEND SERVER
// ============================================


// 1. IMPORT PACKAGES

const express = require("express");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");

require("dotenv").config();


// 2. DEMO MODE CONFIGURATION

const DEMO_MODE =
    process.env.DEMO_MODE === "true" ||
    process.env.NODE_ENV === "production";


// 3. GEMINI API PROTECTION

if (DEMO_MODE) {
    delete process.env.GEMINI_API_KEY;
}


// 4. IMPORT ROUTES

const productRoutes = require("./routes/products");
const aiRoutes = require("./routes/ai");
const campaignRoutes = require("./routes/campaign");
const advisorRoutes = require("./routes/advisor");


// 5. SERVER CONFIGURATION

const app = express();

const PORT = process.env.PORT || 5000;


// 6. PROXY CONFIGURATION

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}


// 7. MIDDLEWARE

app.use(cors());

app.use(express.json({
    limit: "100kb"
}));


// 8. API RATE LIMITING

const apiLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 100,

    standardHeaders: true,

    legacyHeaders: false,

    message: {
        success: false,
        message: "Request limit reached. Please try again later."
    }

});

app.use("/api", apiLimiter);


// 9. AI API RATE LIMITING

const aiLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 10,

    standardHeaders: true,

    legacyHeaders: false,

    message: {
        success: false,
        message: "Request limit reached. Please try again later."
    }

});

app.use("/api/ai", aiLimiter);

app.use("/api/advisor", aiLimiter);


// 10. HOME ROUTE

app.get("/", (req, res) => {

    res.json({

        success: true,

        message: "Welcome to KrushiConnect AI Backend"

    });

});


// 11. HEALTH CHECK API

app.get("/api/health", (req, res) => {

    res.json({

        success: true,

        project: "KrushiConnect AI",

        status: "Running",

        version: "1.0.0",

        mode: DEMO_MODE ? "Public Demo" : "Development"

    });

});


// 12. DEMO MODE PRODUCT PROTECTION

app.use("/api/products", (req, res, next) => {

    if (
        DEMO_MODE &&
        !["GET", "HEAD", "OPTIONS"].includes(req.method)
    ) {

        return res.status(403).json({

            success: false,

            message: "Product changes are disabled in public demo mode."

        });

    }

    next();

});


// 13. PRODUCT API

app.use("/api/products", productRoutes);


// 14. MARKETING AI API

app.use("/api/ai", aiRoutes);


// 15. CAMPAIGN PLANNER API

app.use("/api/campaign", campaignRoutes);


// 16. MARKETING ADVISOR API

app.use("/api/advisor", advisorRoutes);


// 17. GLOBAL ERROR HANDLING

app.use((err, req, res, next) => {

    console.error(err);

    res.status(500).json({

        success: false,

        message: "Internal server error"

    });

});


// 18. START SERVER

const server = app.listen(

    PORT,

    DEMO_MODE ? "0.0.0.0" : "127.0.0.1",

    () => {

        console.log(
            `KrushiConnect AI running on port ${PORT} (${DEMO_MODE ? "Public Demo" : "Development"})`
        );

    }

);


// 19. SERVER STARTUP ERROR HANDLING

server.on("error", (err) => {

    console.error(
        "Server startup failed:",
        err.message
    );

    process.exitCode = 1;

});