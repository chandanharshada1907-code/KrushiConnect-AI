const API_URL = "https://krushiconnect-ai.onrender.com";

let products = [];
let filteredProducts = [];

const $ = id => document.getElementById(id);

/* ==========================================
   MULTILINGUAL LABELS
========================================== */

const translations = {

    English: {
        title: "Explore Our Products",
        subtitle: "Discover available farm products.",
        farmer: "Farmer",
        location: "Location",
        quantity: "Quantity",
        available: "Available",
        unavailable: "Out of Stock",
        unknown: "Check Availability",
        details: "View Details",
        enquiry: "WhatsApp",
        showing: "Showing",
        products: "products",
        price: "Price",
        missing: "Not specified"
    },

    Marathi: {
        title: "आमची उत्पादने",
        subtitle: "शेतकऱ्यांची उपलब्ध उत्पादने पहा.",
        farmer: "शेतकरी",
        location: "ठिकाण",
        quantity: "प्रमाण",
        available: "उपलब्ध",
        unavailable: "साठा संपला",
        unknown: "उपलब्धता तपासा",
        details: "माहिती पहा",
        enquiry: "चौकशी करा",
        showing: "दाखवत आहे",
        products: "उत्पादने",
        price: "किंमत",
        missing: "माहिती उपलब्ध नाही"
    },

    Hindi: {
        title: "हमारे उत्पाद",
        subtitle: "किसानों के उपलब्ध उत्पाद देखें।",
        farmer: "किसान",
        location: "स्थान",
        quantity: "मात्रा",
        available: "उपलब्ध",
        unavailable: "स्टॉक समाप्त",
        unknown: "उपलब्धता जांचें",
        details: "विवरण देखें",
        enquiry: "पूछताछ करें",
        showing: "दिखा रहे हैं",
        products: "उत्पाद",
        price: "कीमत",
        missing: "जानकारी उपलब्ध नहीं"
    }

};

function getLabels() {

    return translations[$("catalogLanguage").value]
        || translations.English;

}

/* PRODUCT HELPERS */

function getName(product) {

    return String(
        product.productName ||
        product.product_name ||
        product.name ||
        "Unnamed Product"
    );

}

function getFarmer(product) {

    return String(
        product.farmerName ||
        product.farmer_name ||
        ""
    );

}

function getNumber(value) {

    const match = String(value ?? "")
        .replace(/,/g, "")
        .match(/-?\d+(\.\d+)?/);

    return match ? Number(match[0]) : NaN;

}

function getStockStatus(product) {

    const quantity = getNumber(product.quantity);

    if (!Number.isFinite(quantity)) {
        return "unknown";
    }

    return quantity > 0
        ? "available"
        : "unavailable";

}

function formatPrice(product) {

    const price = String(product.price ?? "").trim();

    if (!price) {
        return getLabels().missing;
    }

    return price.includes("₹")
        ? price
        : `₹${price}`;

}

/* PRODUCT ICONS */

function getProductEmoji(name) {

    const text = name.toLowerCase();

    const icons = [

        [["grape", "द्राक्ष", "अंगूर"], "🍇"],

        [["mango", "आंबा", "आम"], "🥭"],

        [["apple", "सफरचंद", "सेब"], "🍎"],

        [["banana", "केळी", "केला"], "🍌"],

        [["tomato", "टोमॅटो", "टमाटर"], "🍅"],

        [["onion", "कांदा", "प्याज"], "🧅"],

        [["potato", "बटाटा", "आलू"], "🥔"],

        [["carrot", "गाजर"], "🥕"],

        [["corn", "मका", "मक्का"], "🌽"],

        [["rice", "तांदूळ", "चावल"], "🍚"],

        [["wheat", "गहू", "गेहूं"], "🌾"],

        [["orange", "संत्र", "संतरा"], "🍊"],

        [["watermelon", "कलिंगड", "तरबूज"], "🍉"],

        [["coconut", "नारळ", "नारियल"], "🥥"],

        [["chilli", "chili", "मिरची", "मिर्च"], "🌶️"],

        [["lemon", "लिंबू", "नींबू"], "🍋"],

        [["milk", "दूध"], "🥛"],

        [["honey", "मध", "शहद"], "🍯"],

        [["cabbage", "कोबी"], "🥬"]

    ];

    for (const [keywords, emoji] of icons) {

        if (keywords.some(word => text.includes(word))) {

            return emoji;

        }

    }

    return "🌱";

}

/* ==========================================
   LOAD PRODUCTS
========================================== */

async function loadProducts() {

    $("catalogLoading").hidden = false;

    $("catalogStatus").textContent = "";

    try {

        const response = await fetch(
            `${API_URL}/api/products`
        );

        if (!response.ok) {

            throw new Error(
                `Backend error: ${response.status}`
            );

        }

        const data = await response.json();

        products = Array.isArray(data)
            ? data
            : Array.isArray(data.products)
                ? data.products
                : [];

        products = products.filter(
            item => item && typeof item === "object"
        );

        updateStatistics();

        applyFilters();

    } catch (error) {

        console.error("Catalog Error:", error);

        $("catalogStatus").textContent =
            "Unable to load products. Please check your backend server.";

    } finally {

        $("catalogLoading").hidden = true;

    }

}

/* ==========================================
   STATISTICS
========================================== */

function updateStatistics() {

    $("totalProducts").textContent =
        products.length;

    const farmers = new Set(

        products.map(
            product => getFarmer(product).trim().toLowerCase()
        ).filter(Boolean)

    );

    $("totalFarmers").textContent =
        farmers.size;

    const locations = new Set(

        products.map(

            product =>
                String(product.location || "")
                    .trim()
                    .toLowerCase()

        ).filter(Boolean)

    );

    $("totalLocations").textContent =
        locations.size;

    $("availableProducts").textContent =

        products.filter(

            product =>
                getStockStatus(product) === "available"

        ).length;

}

/* ==========================================
   SEARCH, FILTER AND SORT
========================================== */

function applyFilters() {

    const search = $("searchProduct")
        .value.toLowerCase().trim();

    const priceFilter = $("priceFilter").value;

    const sort = $("sortProducts").value;

    const availability =
        $("availabilityFilter").value;

    filteredProducts = products.filter(product => {

        const name = getName(product).toLowerCase();

        const farmer = getFarmer(product).toLowerCase();

        const location = String(
            product.location || ""
        ).toLowerCase();

        const price = getNumber(product.price);

        const stock = getStockStatus(product);

        const matchesSearch =

            name.includes(search) ||

            farmer.includes(search) ||

            location.includes(search);

        let matchesPrice = true;

        if (priceFilter === "below50") {

            matchesPrice =
                Number.isFinite(price) && price < 50;

        }

        if (priceFilter === "50to100") {

            matchesPrice = price >= 50 && price <= 100;

        }

        if (priceFilter === "above100") {

            matchesPrice = price > 100;

        }

        const matchesAvailability =

            availability === "all" ||

            availability === stock;

        return matchesSearch &&
               matchesPrice &&
               matchesAvailability;

    });

    if (sort === "low-high" || sort === "high-low") {

        filteredProducts.sort((a, b) => {

            const first = getNumber(a.price);

            const second = getNumber(b.price);

            if (!Number.isFinite(first)) {
                return Number.isFinite(second) ? 1 : 0;
            }

            if (!Number.isFinite(second)) {
                return -1;
            }

            return sort === "low-high"
                ? first - second
                : second - first;

        });

    }

    if (sort === "name") {

        filteredProducts.sort(

            (a, b) => getName(a).localeCompare(getName(b))

        );

    }

    renderProducts();

}

/* ==========================================
   SAFE HTML ELEMENT CREATION
========================================== */

function createElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {

        element.className = className;

    }

    if (text !== undefined) {

        element.textContent = text;

    }

    return element;

}

/* ==========================================
   RENDER PRODUCT CARDS
========================================== */

function renderProducts() {

    const container = $("catalogProducts");

    const labels = getLabels();

    container.innerHTML = "";

    $("productCount").textContent =

        `${labels.showing} ${filteredProducts.length} ${labels.products}`;

    $("emptyState").hidden =
        filteredProducts.length !== 0;

    filteredProducts.forEach(product => {

        const name = getName(product);

        const stock = getStockStatus(product);

        const index = products.indexOf(product);

        const card = createElement(
            "article",
            "product-card"
        );

        const image = createElement(
            "div",
            "product-image"
        );

        const emoji = createElement(
            "span",
            "product-emoji",
            getProductEmoji(name)
        );

        image.appendChild(emoji);

        // Use a saved image when available.

        const imageUrl =
            product.imageUrl || product.image_url;

        if (
            typeof imageUrl === "string" &&
            /^https?:\/\//i.test(imageUrl)
        ) {

            const img = document.createElement("img");

            img.alt = name;

            img.loading = "lazy";

            img.onload = () => {

                emoji.hidden = true;

            };

            img.onerror = () => {

                img.remove();

                emoji.hidden = false;

            };

            img.src = imageUrl;

            image.appendChild(img);

        }

        const badge = createElement(

            "span",

            `stock-badge ${stock}`,

            labels[stock]

        );

        image.appendChild(badge);

        const info = createElement(
            "div",
            "product-info"
        );

        info.appendChild(
            createElement("h3", "", name)
        );

        info.appendChild(

            createElement(

                "p",

                "product-location",

                `📍 ${product.location || labels.missing}`

            )

        );

        info.appendChild(

            createElement(

                "p",

                "product-farmer",

                `👨‍🌾 ${getFarmer(product) || labels.missing}`

            )

        );

        info.appendChild(

            createElement(

                "p",

                "product-price",

                formatPrice(product)

            )

        );

        info.appendChild(

            createElement(

                "p",

                "product-quantity",

                `📦 ${labels.quantity}: ${product.quantity ?? labels.missing}`

            )

        );

        const description = String(
            product.description || ""
        );

        info.appendChild(

            createElement(

                "p",

                "product-description",

                description.length > 130

                    ? description.slice(0, 130) + "..."

                    : description

            )

        );

        const actions = createElement(
            "div",
            "product-actions"
        );

        const detailsButton = createElement(

            "button",

            "details-btn",

            labels.details

        );

        detailsButton.onclick = () =>
            viewProduct(index);

        const whatsappButton = createElement(

            "button",

            "whatsapp-btn",

            `💬 ${labels.enquiry}`

        );

        whatsappButton.onclick = () =>
            enquireProduct(index);

        actions.appendChild(detailsButton);

        actions.appendChild(whatsappButton);

        info.appendChild(actions);

        card.appendChild(image);

        card.appendChild(info);

        container.appendChild(card);

    });

}

/* ==========================================
   PRODUCT DETAILS MODAL
========================================== */

function viewProduct(index) {

    const product = products[index];

    if (!product) return;

    const labels = getLabels();

    const container = $("modalDetails");

    container.innerHTML = "";

    container.appendChild(

        createElement(

            "div",

            "modal-product-icon",

            getProductEmoji(getName(product))

        )

    );

    container.appendChild(

        createElement("h2", "", getName(product))

    );

    const details = [

        `👨‍🌾 ${labels.farmer}: ${getFarmer(product) || labels.missing}`,

        `📍 ${labels.location}: ${product.location || labels.missing}`,

        `💰 ${labels.price}: ${formatPrice(product)}`,

        `📦 ${labels.quantity}: ${product.quantity ?? labels.missing}`,

        `🌱 ${labels[getStockStatus(product)]}`,

        String(product.description || "")

    ];

    details.forEach(detail => {

        container.appendChild(

            createElement("p", "", detail)

        );

    });

    const button = createElement(

        "button",

        "green-btn",

        `💬 ${labels.enquiry}`

    );

    button.onclick = () => enquireProduct(index);

    container.appendChild(button);

    $("productModal").hidden = false;

    $("productModal").querySelector(".close-btn").focus();

}

function closeModal() {

    $("productModal").hidden = true;

}

/* ==========================================
   WHATSAPP ENQUIRY
========================================== */

function enquireProduct(index) {

    const product = products[index];

    if (!product) return;

    let phone = String(

        product.whatsapp ||

        product.contact ||

        product.phone ||

        $("storeContact").value ||

        ""

    ).replace(/\D/g, "");

    // Add India country code for 10-digit numbers.

    if (phone.length === 10) {

        phone = "91" + phone;

    }

    if (!/^[1-9]\d{9,14}$/.test(phone)) {

        alert(
            "Please enter a valid WhatsApp contact number in Catalog Settings."
        );

        $("storeContact").focus();

        return;

    }

    const name = getName(product);

    const language = $("catalogLanguage").value;

    const messages = {

        English:

            `Hello! I am interested in ${name}. ` +

            `Listed price: ${formatPrice(product)}. ` +

            `Please confirm availability and delivery options.`,

        Marathi:

            `नमस्कार! मला ${name} हे उत्पादन खरेदी करायचे आहे. ` +

            `दिलेली किंमत: ${formatPrice(product)}. ` +

            `कृपया उपलब्धता आणि डिलिव्हरीची माहिती द्या.`,

        Hindi:

            `नमस्ते! मुझे ${name} खरीदना है। ` +

            `दर्ज कीमत: ${formatPrice(product)}। ` +

            `कृपया उपलब्धता और डिलीवरी की जानकारी दें।`

    };

    const message =
        messages[language] || messages.English;

    const url =

        `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank", "noopener,noreferrer");

}

/* ==========================================
   CATALOG SETTINGS
========================================== */

function saveCatalogSettings() {

    const settings = {

        storeName: $("storeName").value.trim(),

        contact: $("storeContact").value.trim(),

        language: $("catalogLanguage").value

    };

    try {

        localStorage.setItem(

            "krushiCatalogSettings",

            JSON.stringify(settings)

        );

        $("settingsStatus").textContent =
            "Settings saved successfully!";

    } catch (error) {

        $("settingsStatus").textContent =
            "Unable to save settings in this browser.";

    }

    updateLanguage();

}

function loadCatalogSettings() {

    try {

        const settings = JSON.parse(

            localStorage.getItem(
                "krushiCatalogSettings"
            ) || "{}"

        );

        $("storeName").value =
            settings.storeName || "";

        $("storeContact").value =
            settings.contact || "";

        $("catalogLanguage").value =

            translations[settings.language]

                ? settings.language

                : "English";

    } catch (error) {

        console.error("Settings Error:", error);

    }

    updateLanguage();

}

function updateLanguage() {

    const labels = getLabels();

    const storeName = $("storeName").value.trim();

    $("catalogTitle").textContent =
        storeName || labels.title;

    $("catalogSubtitle").textContent =
        labels.subtitle;

    renderProducts();

}

/* ==========================================
   RESET FILTERS
========================================== */

function resetFilters() {

    $("searchProduct").value = "";

    $("priceFilter").value = "all";

    $("sortProducts").value = "default";

    $("availabilityFilter").value = "all";

    applyFilters();

}

/* ==========================================
   GENERATE CATALOG TEXT
========================================== */

function generateCatalogText() {

    const labels = getLabels();

    const storeName =

        $("storeName").value.trim() ||

        "KrushiConnect AI";

    let content =

        `🌾 ${storeName}\n` +

        "DIGITAL FARM PRODUCT CATALOG\n" +

        "================================\n\n";

    filteredProducts.forEach((product, index) => {

        content +=

            `${index + 1}. ${getName(product)}\n` +

            `${labels.farmer}: ${getFarmer(product) || labels.missing}\n` +

            `${labels.location}: ${product.location || labels.missing}\n` +

            `${labels.price}: ${formatPrice(product)}\n` +

            `${labels.quantity}: ${product.quantity ?? labels.missing}\n` +

            `${labels[getStockStatus(product)]}\n` +

            `${product.description || ""}\n\n` +

            "--------------------------------\n\n";

    });

    const contact = $("storeContact").value.trim();

    if (contact) {

        content += `WhatsApp Contact: ${contact}\n\n`;

    }

    content +=

        "Created with KrushiConnect AI\n" +

        "From Farm to Feed";

    return content;

}

/* ==========================================
   DOWNLOAD CATALOG
========================================== */

function downloadCatalog() {

    if (!filteredProducts.length) {

        alert("No products available to download.");

        return;

    }

    const content = generateCatalogText();

    const blob = new Blob(

        ["\uFEFF", content],

        { type: "text/plain;charset=utf-8" }

    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "KrushiConnect-Product-Catalog.txt";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    $("catalogStatus").textContent =
        "Catalog downloaded successfully!";

}

/* ==========================================
   SHARE CATALOG
========================================== */

async function shareCatalog() {

    if (!filteredProducts.length) {

        alert("No products available to share.");

        return;

    }

    const content = generateCatalogText();

    try {

        if (navigator.share) {

            await navigator.share({

                title: "KrushiConnect Product Catalog",

                text: content

            });

            return;

        }

        if (navigator.clipboard) {

            await navigator.clipboard.writeText(content);

            $("catalogStatus").textContent =
                "Catalog copied! You can paste it into WhatsApp.";

            alert("Catalog copied successfully!");

            return;

        }

        downloadCatalog();

    } catch (error) {

        if (error.name !== "AbortError") {

            downloadCatalog();

        }

    }

}

/* ==========================================
   INITIALIZE
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    loadCatalogSettings();

    loadProducts();

    $("searchProduct").addEventListener(
        "input",
        applyFilters
    );

    $("priceFilter").addEventListener(
        "change",
        applyFilters
    );

    $("sortProducts").addEventListener(
        "change",
        applyFilters
    );

    $("availabilityFilter").addEventListener(
        "change",
        applyFilters
    );

    $("catalogLanguage").addEventListener(
        "change",
        updateLanguage
    );

    $("productModal").addEventListener(
        "click",
        event => {

            if (event.target === $("productModal")) {

                closeModal();

            }

        }
    );

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            closeModal();

        }

    });

    console.log("KrushiConnect Digital Catalog Ready!");

});