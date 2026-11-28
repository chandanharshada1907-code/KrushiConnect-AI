const express = require("express");
const cors = require("cors");

const { rateLimit } = require("express-rate-limit");
require("dotenv").config();

// Import Routes

const productRoutes = require("./routes/products");
const aiRoutes = require("./routes/ai");
const campaignRoutes = require("./routes/campaign");
const advisorRoutes = require("./routes/advisor");

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware

app.use(cors());
app.use(express.json());
// API RATE LIMITING

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});


app.use("/api", apiLimiter);
// AI API RATE LIMITING

const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "AI request limit reached. Please try again later."
    }
});

app.use("/api/ai", aiLimiter);
app.use("/api/advisor", aiLimiter);
// Home Route

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to KrushiConnect AI Backend"
    });
});

// Health Check

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        project: "KrushiConnect AI",
        status: "Running",
        version: "1.0.0",
        mode: "Development"
    });
});

// API Routes

app.use("/api/products", productRoutes);

app.use("/api/ai", aiRoutes);

app.use("/api/campaign", campaignRoutes);

app.use("/api/advisor", advisorRoutes);

// Error Handling

app.use((err, req, res, next) => {

    console.error(err);

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });

});

// Start Server

app.listen(PORT, "0.0.0.0", () => {

    console.log("==================================");
    console.log("KrushiConnect AI Backend Running");
    console.log(`http://127.0.0.1:${PORT}`);
    console.log("Product API: Ready");
    console.log("Marketing AI API: Ready");
    console.log("Campaign API: Ready");
    console.log("Marketing Advisor API: Ready");
    console.log("==================================");

});