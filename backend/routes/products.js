// ============================================
// KRUSHICONNECT AI - PRODUCT MANAGEMENT API
// ============================================


// 1. IMPORT PACKAGES

const express = require("express");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const router = express.Router();


// 2. DEMO MODE CONFIGURATION

const DEMO_MODE =
    process.env.DEMO_MODE === "true" ||
    process.env.NODE_ENV === "production";


// 3. PRODUCT DATA FILE

const filePath = path.join(
    __dirname,
    DEMO_MODE
        ? "../data/demo-products.json"
        : "../data/products.json"
);

const dataDir = path.dirname(filePath);


// 4. CREATE DATA FOLDER

if (!fs.existsSync(dataDir)) {

    fs.mkdirSync(dataDir, {
        recursive: true
    });

}


// 5. SAMPLE PRODUCTS

const sampleProducts = [

    {
        id: "demo-grapes",
        farmerName: "Demo Farmer 1",
        productName: "Fresh Grapes",
        location: "Nashik",
        price: 80,
        quantity: 500,
        language: "Marathi",
        platform: "Instagram",
        tone: "Promotional",
        description: "Fresh and delicious grapes from Nashik",
        createdAt: new Date().toISOString()
    },

    {
        id: "demo-mangoes",
        farmerName: "Demo Farmer 2",
        productName: "Fresh Mangoes",
        location: "Ratnagiri",
        price: 150,
        quantity: 200,
        language: "English",
        platform: "WhatsApp",
        tone: "Friendly",
        description: "Fresh seasonal mangoes from Ratnagiri",
        createdAt: new Date().toISOString()
    },

    {
        id: "demo-tomatoes",
        farmerName: "Demo Farmer 3",
        productName: "Fresh Tomatoes",
        location: "Pune",
        price: 40,
        quantity: 300,
        language: "Hindi",
        platform: "Facebook",
        tone: "Promotional",
        description: "Fresh farm tomatoes",
        createdAt: new Date().toISOString()
    }

];


// 6. CREATE PRODUCT DATA FILE

if (!fs.existsSync(filePath)) {

    fs.writeFileSync(
        filePath,
        JSON.stringify(
            DEMO_MODE ? sampleProducts : [],
            null,
            2
        ),
        "utf8"
    );

    console.log("Product data file created successfully");

}


// 7. READ PRODUCTS

function readProducts() {

    const data = fs.readFileSync(
        filePath,
        "utf8"
    );

    return JSON.parse(data);

}


// 8. SAVE PRODUCTS

function saveProducts(products) {

    fs.writeFileSync(
        filePath,
        JSON.stringify(products, null, 2),
        "utf8"
    );

}


// 9. VALIDATE PRODUCT DETAILS

function validProduct(data) {

    return (

        data &&

        typeof data.farmerName === "string" &&
        data.farmerName.trim() &&

        typeof data.productName === "string" &&
        data.productName.trim() &&

        typeof data.location === "string" &&
        data.location.trim() &&

        Number.isFinite(Number(data.price)) &&
        Number(data.price) > 0 &&

        Number.isFinite(Number(data.quantity)) &&
        Number(data.quantity) > 0

    );

}


// 10. PUBLIC DEMO PROTECTION

router.use((req, res, next) => {

    if (
        DEMO_MODE &&
        !["GET", "HEAD", "OPTIONS"].includes(req.method)
    ) {

        return res.status(403).json({

            success: false,

            message:
                "Product changes are disabled in public demo mode."

        });

    }

    next();

});


// 11. GET ALL PRODUCTS

router.get("/", (req, res) => {

    const products = readProducts();

    res.json({

        success: true,

        products: products

    });

});


// 12. ADD NEW PRODUCT

router.post("/", (req, res) => {

    if (!validProduct(req.body)) {

        return res.status(400).json({

            success: false,

            message: "Invalid product details"

        });

    }

    const products = readProducts();

    const product = {

        ...req.body,

        price: Number(req.body.price),

        quantity: Number(req.body.quantity),

        id: randomUUID(),

        createdAt: new Date().toISOString()

    };

    products.push(product);

    saveProducts(products);

    res.status(201).json({

        success: true,

        message: "Product added successfully",

        product: product

    });

});


// 13. UPDATE PRODUCT

router.put("/:id", (req, res) => {

    const products = readProducts();

    const index = products.findIndex(

        product => product.id === req.params.id

    );

    if (index === -1) {

        return res.status(404).json({

            success: false,

            message: "Product not found"

        });

    }

    const updatedProduct = {

        ...products[index],

        ...req.body,

        id: products[index].id,

        createdAt: products[index].createdAt,

        updatedAt: new Date().toISOString()

    };

    if (!validProduct(updatedProduct)) {

        return res.status(400).json({

            success: false,

            message: "Invalid product details"

        });

    }

    updatedProduct.price = Number(updatedProduct.price);

    updatedProduct.quantity = Number(updatedProduct.quantity);

    products[index] = updatedProduct;

    saveProducts(products);

    res.json({

        success: true,

        message: "Product updated successfully",

        product: updatedProduct

    });

});


// 14. DELETE PRODUCT

router.delete("/:id", (req, res) => {

    const products = readProducts();

    const index = products.findIndex(

        product => product.id === req.params.id

    );

    if (index === -1) {

        return res.status(404).json({

            success: false,

            message: "Product not found"

        });

    }

    products.splice(index, 1);

    saveProducts(products);

    res.json({

        success: true,

        message: "Product deleted successfully"

    });

});


// 15. EXPORT ROUTER

module.exports = router;