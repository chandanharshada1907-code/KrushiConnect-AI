const express = require("express");
const cors = require("cors");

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

app.listen(PORT, "127.0.0.1", () => {

    console.log("==================================");
    console.log("KrushiConnect AI Backend Running");
    console.log(`http://127.0.0.1:${PORT}`);
    console.log("Product API: Ready");
    console.log("Marketing AI API: Ready");
    console.log("Campaign API: Ready");
    console.log("Marketing Advisor API: Ready");
    console.log("==================================");

});