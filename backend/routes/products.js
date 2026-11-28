const express = require("express");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const router = express.Router();

const filePath = path.join(
    __dirname,
    "../data/products.json"
);

// AUTOMATIC DATA FOLDER AND FILE CREATION

const dataDir = path.dirname(filePath);

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]", "utf8");
    console.log("Product data file created successfully");
}

// READ PRODUCTS FROM FILE

function readProducts() {

    return JSON.parse(
        fs.readFileSync(filePath, "utf8")
    );

}


// SAVE PRODUCTS TO FILE

function saveProducts(products) {

    fs.writeFileSync(
        filePath,
        JSON.stringify(products, null, 2)
    );

}


// VALIDATE PRODUCT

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


// GET ALL PRODUCTS

router.get("/", (req, res) => {

    const products = readProducts();

    res.json({
        success: true,
        products: products
    });

});


// ADD NEW PRODUCT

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


// UPDATE PRODUCT

router.put("/:id", (req, res) => {

    const products = readProducts();

    const index = products.findIndex(
        p => p.id === req.params.id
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

    products[index] = updatedProduct;

    saveProducts(products);

    res.json({
        success: true,
        message: "Product updated successfully",
        product: products[index]
    });

});


// DELETE PRODUCT

router.delete("/:id", (req, res) => {

    const products = readProducts();

    const index = products.findIndex(
        p => p.id === req.params.id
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

module.exports = router;