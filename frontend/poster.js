/* ==========================================
   KRUSHICONNECT AI - PREMIUM POSTER ENGINE
========================================== */

const API_URL = "https://krushiconnect-ai.onrender.com";

const canvas = document.getElementById("posterCanvas");
const ctx = canvas.getContext("2d");

let products = [];
let uploadedImage = null;
let posterReady = false;

const $ = id => document.getElementById(id);

/* ==========================================
   SIX PREMIUM THEMES
========================================== */

const themes = {

    nature: {
        primary: "#14532d",
        secondary: "#22c55e",
        accent: "#fef08a",
        text: "#ffffff",
        symbol: "🌿"
    },

    premium: {
        primary: "#09090b",
        secondary: "#44403c",
        accent: "#facc15",
        text: "#ffffff",
        symbol: "✦"
    },

    modern: {
        primary: "#ea580c",
        secondary: "#fb7185",
        accent: "#fef08a",
        text: "#ffffff",
        symbol: "✺"
    },

    festival: {
        primary: "#7f1d1d",
        secondary: "#d97706",
        accent: "#fde68a",
        text: "#ffffff",
        symbol: "✧"
    },

    farmer: {
        primary: "#422006",
        secondary: "#4d7c0f",
        accent: "#fef3c7",
        text: "#ffffff",
        symbol: "🌾"
    },

    sale: {
        primary: "#9f1239",
        secondary: "#ef4444",
        accent: "#facc15",
        text: "#ffffff",
        symbol: "★"
    }

};

/* ==========================================
   MULTILINGUAL CONTENT
========================================== */

const translations = {

    English: {
        fresh: "FRESH FROM THE FARM",
        tagline: "Naturally fresh. Direct from farmers.",
        farmer: "Farmer",
        location: "Location",
        quantity: "Available",
        contact: "Contact",
        offer: "SPECIAL OFFER",
        off: "OFF",
        order: "ORDER NOW",
        buy: "BUY FRESH TODAY",
        book: "BOOK YOUR ORDER",
        contactAction: "CONTACT US"
    },

    Marathi: {
        fresh: "थेट शेतातून तुमच्यासाठी",
        tagline: "ताजेपणा आणि विश्वासाची हमी",
        farmer: "शेतकरी",
        location: "ठिकाण",
        quantity: "उपलब्ध",
        contact: "संपर्क",
        offer: "खास ऑफर",
        off: "सूट",
        order: "आजच ऑर्डर करा",
        buy: "आजच खरेदी करा",
        book: "आपली ऑर्डर नोंदवा",
        contactAction: "संपर्क साधा"
    },

    Hindi: {
        fresh: "सीधे खेत से आपके लिए",
        tagline: "ताजगी और गुणवत्ता का भरोसा",
        farmer: "किसान",
        location: "स्थान",
        quantity: "उपलब्ध",
        contact: "संपर्क",
        offer: "विशेष ऑफर",
        off: "छूट",
        order: "आज ही ऑर्डर करें",
        buy: "आज ही खरीदें",
        book: "अपना ऑर्डर बुक करें",
        contactAction: "संपर्क करें"
    }

};

/* ==========================================
   LOAD SAVED PRODUCTS
========================================== */

async function loadProducts() {

    try {

        const response = await fetch(
            `${API_URL}/api/products`
        );

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        const data = await response.json();

        products = Array.isArray(data)
            ? data
            : data.products || [];

        const select = $("posterProduct");

        select.innerHTML =
            '<option value="">Choose your product</option>';

        products.forEach((product, index) => {

            const option = document.createElement("option");

            option.value = index;

            option.textContent =
                product.productName ||
                product.product_name ||
                product.name ||
                "Product";

            select.appendChild(option);

        });

        showStatus(
            products.length
                ? "Products loaded successfully."
                : "Please add a product in Dashboard.",
            products.length > 0
        );

    } catch (error) {

        showStatus(
            "Backend not connected. Please start your server.",
            false
        );

        console.error(error);

    }

}

/* ==========================================
   TEMPLATE SELECTION
========================================== */

function selectTemplate(template) {

    if (!themes[template]) return;

    $("posterTemplate").value = template;

    document.querySelectorAll(".template-card")
        .forEach(card => {

            card.classList.toggle(
                "active",
                card.dataset.template === template
            );

        });

    const theme = themes[template];

    $("primaryColor").value = theme.primary;
    $("secondaryColor").value = theme.secondary;
    $("accentColor").value = theme.accent;

    invalidatePoster();

}

/* ==========================================
   PRODUCT IMAGE UPLOAD
========================================== */

$("productImage").addEventListener("change", function () {

    const file = this.files[0];

    uploadedImage = null;
    $("imagePreview").hidden = true;

    invalidatePoster();

    if (!file) return;

    if (!file.type.startsWith("image/")) {

        showStatus("Please select a valid image.", false);
        return;

    }

    if (file.size > 15 * 1024 * 1024) {

        showStatus("Please select an image below 15 MB.", false);
        return;

    }

    const reader = new FileReader();

    reader.onload = function (event) {

        const image = new Image();

        image.onload = function () {

            uploadedImage = image;

            $("imagePreview").src = event.target.result;
            $("imagePreview").hidden = false;

            showStatus("Product photo uploaded.", true);

        };

        image.onerror = function () {
            showStatus("Unable to open this image.", false);
        };

        image.src = event.target.result;

    };

    reader.readAsDataURL(file);

});

/* ==========================================
   CANVAS SIZE
========================================== */

function setCanvasSize() {

    const sizes = {

        square: [1080, 1080],
        story: [1080, 1920],
        landscape: [1200, 630]

    };

    const size = sizes[$("posterSize").value] || sizes.square;

    canvas.width = size[0];
    canvas.height = size[1];

    $("canvasSize").textContent =
        `${canvas.width} × ${canvas.height}`;

}

/* ==========================================
   DRAWING HELPERS
========================================== */

function roundedRect(x, y, width, height, radius, color) {

    ctx.beginPath();

    ctx.roundRect(
        x, y, width, height,
        Math.min(radius, width / 2, height / 2)
    );

    ctx.fillStyle = color;
    ctx.fill();

}

function drawText(text, x, y, size, color, maxWidth, weight = 700) {

    text = String(text || "");

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let fontSize = size;

    do {

        ctx.font =
            `${weight} ${fontSize}px "Nirmala UI", "Segoe UI", Arial, sans-serif`;

        if (ctx.measureText(text).width <= maxWidth) {
            break;
        }

        fontSize--;

    } while (fontSize > 14);

    ctx.fillStyle = color;

    ctx.fillText(text, x, y, maxWidth);

}

function drawCircle(x, y, radius, color) {

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

}

function contrastColor(hex) {

    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    const brightness =
        (r * 299 + g * 587 + b * 114) / 1000;

    return brightness > 150 ? "#172017" : "#ffffff";

}

/* ==========================================
   AUTOMATIC PHOTO CROPPING
========================================== */

function drawProductImage(x, y, width, height, radius = 30) {

    ctx.save();

    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.clip();

    if (uploadedImage) {

        const scale = Math.max(
            width / uploadedImage.width,
            height / uploadedImage.height
        );

        const imageWidth = uploadedImage.width * scale;
        const imageHeight = uploadedImage.height * scale;

        ctx.drawImage(
            uploadedImage,
            x + (width - imageWidth) / 2,
            y + (height - imageHeight) / 2,
            imageWidth,
            imageHeight
        );

    } else {

        ctx.fillStyle = "#ffffff22";
        ctx.fillRect(x, y, width, height);

        drawText(
            "🌾",
            x + width / 2,
            y + height / 2,
            Math.min(width, height) * 0.42,
            "#ffffff",
            width * 0.8
        );

    }

    ctx.restore();

}

/* ==========================================
   DECORATIVE BACKGROUND
========================================== */

function drawBackground(theme, template) {

    const w = canvas.width;
    const h = canvas.height;

    const gradient = ctx.createLinearGradient(0, 0, w, h);

    gradient.addColorStop(0, theme.primary);
    gradient.addColorStop(1, theme.secondary);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    drawCircle(w * 0.94, h * 0.06, w * 0.24, "#ffffff12");
    drawCircle(w * 0.04, h * 0.95, w * 0.22, "#ffffff10");

    ctx.save();

    if (template === "premium") {

        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 5;

        ctx.strokeRect(24, 24, w - 48, h - 48);
        ctx.strokeRect(38, 38, w - 76, h - 76);

    } else if (template === "festival") {

        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 3;

        for (let x = 45; x < w; x += 90) {

            ctx.beginPath();
            ctx.arc(x, 0, 45, 0, Math.PI);
            ctx.stroke();

        }

    } else if (template === "modern") {

        drawCircle(w * 0.8, h * 0.25, w * 0.16, "#ffffff15");
        drawCircle(w * 0.2, h * 0.65, w * 0.13, "#ffffff15");

    } else if (template === "farmer") {

        ctx.strokeStyle = "#ffffff18";
        ctx.lineWidth = 3;

        for (let i = 0; i < w; i += 60) {

            ctx.beginPath();
            ctx.moveTo(i, h);
            ctx.lineTo(i + w * 0.3, h * 0.65);
            ctx.stroke();

        }

    } else if (template === "sale") {

        ctx.fillStyle = "#ffffff12";

        ctx.beginPath();
        ctx.moveTo(0, h * 0.2);
        ctx.lineTo(w, h * 0.5);
        ctx.lineTo(w, h * 0.65);
        ctx.lineTo(0, h * 0.35);
        ctx.closePath();
        ctx.fill();

    } else {

        for (let i = 0; i < 8; i++) {

            ctx.save();

            ctx.translate(w * 0.05, h * 0.1 + i * h * 0.1);
            ctx.rotate(-0.5);

            ctx.fillStyle = "#ffffff15";

            ctx.beginPath();
            ctx.ellipse(0, 0, 45, 18, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();

        }

    }

    ctx.restore();

}

/* ==========================================
   GENERATE PREMIUM POSTER
========================================== */

async function generatePoster() {

    const index = $("posterProduct").value;

    if (index === "" || !products[index]) {

        showStatus("Please select a product first.", false);
        return;

    }

    invalidatePoster();

    if (document.fonts) {
        await document.fonts.ready;
    }

    const product = products[index];

    const template = $("posterTemplate").value;

    const theme = {
        ...(themes[template] || themes.nature)
    };

    if ($("customColors").checked) {

        theme.primary = $("primaryColor").value;
        theme.secondary = $("secondaryColor").value;
        theme.accent = $("accentColor").value;

    }

    const language = $("posterLanguage").value;
    const t = translations[language] || translations.English;

    const name =
        product.productName ||
        product.product_name ||
        product.name ||
        "Fresh Product";

    const farmer =
        product.farmerName ||
        product.farmer_name ||
        "Local Farmer";

    const location = product.location || "";

    const price = String(product.price ?? "");

    const quantity = product.quantity ?? "";

    const brand = $("posterBrand").value.trim() || farmer;

    const tagline =
        $("posterTagline").value.trim() || t.tagline;

    const contact = $("posterContact").value.trim();

    const offerText =
        $("offerText").value.trim() || t.offer;

    const action = $("callToAction").value;

    const cta = action === "contact"
        ? t.contactAction
        : t[action] || t.order;

    setCanvasSize();

    const w = canvas.width;
    const h = canvas.height;

    const landscape = w > h;

    const accentText = contrastColor(theme.accent);

    drawBackground(theme, template);

    /* LANDSCAPE POSTER */

    if (landscape) {

        drawProductImage(
            w * 0.05,
            h * 0.08,
            w * 0.42,
            h * 0.84,
            30
        );

        const cx = w * 0.72;
        const textWidth = w * 0.43;

        roundedRect(
            w * 0.50, h * 0.06,
            w * 0.44, h * 0.88,
            30, "#00000035"
        );

        drawText(brand, cx, h * 0.13, 28,
            theme.accent, textWidth);

        drawText(t.fresh, cx, h * 0.21, 23,
            "#ffffff", textWidth);

        drawText(name, cx, h * 0.34, 58,
            "#ffffff", textWidth);

        drawText(tagline, cx, h * 0.45, 24,
            "#ffffff", textWidth, 400);

        roundedRect(
            cx - 150, h * 0.51,
            300, 72, 36, theme.accent
        );

        drawText(
            price.startsWith("₹") ? price : `₹${price}`,
            cx, h * 0.51 + 36, 40,
            accentText, 270
        );

        drawText(location, cx, h * 0.68, 24,
            "#ffffff", textWidth);

        drawText(cta, cx, h * 0.78, 30,
            theme.accent, textWidth);

        drawText(contact || "KrushiConnect AI",
            cx, h * 0.87, 22,
            "#ffffff", textWidth);

    } else {

        /* SQUARE AND STORY POSTERS */

        const cx = w / 2;

        drawText(brand, cx, h * 0.065, 34,
            theme.accent, w * 0.85);

        drawText(t.fresh, cx, h * 0.12, 30,
            "#ffffff", w * 0.85);

        drawText(name, cx, h * 0.19, 85,
            "#ffffff", w * 0.88, 900);

        drawText(tagline, cx, h * 0.25, 32,
            "#ffffff", w * 0.85, 400);

        const photoX = w * 0.10;
        const photoY = h * 0.30;
        const photoW = w * 0.80;
        const photoH = h * 0.34;

        roundedRect(
            photoX - 8, photoY - 8,
            photoW + 16, photoH + 16,
            40, theme.accent
        );

        drawProductImage(
            photoX, photoY,
            photoW, photoH, 32
        );

        roundedRect(
            cx - w * 0.20,
            h * 0.61,
            w * 0.40,
            h * 0.085,
            40,
            theme.accent
        );

        drawText(
            price.startsWith("₹") ? price : `₹${price}`,
            cx, h * 0.6525, 54,
            accentText, w * 0.36, 900
        );

        drawText(
            `${t.farmer}: ${farmer}`,
            cx, h * 0.735, 30,
            "#ffffff", w * 0.85
        );

        drawText(
            `${t.location}: ${location}`,
            cx, h * 0.78, 28,
            "#ffffff", w * 0.85
        );

        if (quantity !== "") {

            drawText(
                `${t.quantity}: ${quantity}`,
                cx, h * 0.82, 25,
                "#ffffff", w * 0.85
            );

        }

        roundedRect(
            w * 0.15, h * 0.85,
            w * 0.70, h * 0.065,
            30, theme.accent
        );

        drawText(
            cta, cx, h * 0.8825, 32,
            accentText, w * 0.65, 900
        );

        drawText(
            contact ? `${t.contact}: ${contact}` : "",
            cx, h * 0.94, 25,
            "#ffffff", w * 0.85
        );

        drawText(
            "KrushiConnect AI • From Farm to Feed",
            cx, h * 0.975, 19,
            "#ffffff", w * 0.85, 400
        );

    }

    /* DISCOUNT BADGE */

    if ($("showDiscount").checked) {

        const discount = Math.min(
            90,
            Math.max(1, Number($("discountValue").value) || 10)
        );

        const bx = landscape ? w * 0.40 : w * 0.84;
        const by = landscape ? h * 0.20 : h * 0.36;
        const radius = landscape ? 62 : 90;

        drawCircle(bx, by, radius + 5, "#ffffff");
        drawCircle(bx, by, radius, "#b91c1c");

        drawText(
            `${discount}%`,
            bx, by - radius * 0.18,
            radius * 0.58,
            "#ffffff", radius * 1.7, 900
        );

        drawText(
            t.off, bx, by + radius * 0.36,
            radius * 0.30,
            "#fef08a", radius * 1.6
        );

        roundedRect(
            w * 0.05,
            h * 0.025,
            w * 0.25,
            h * 0.045,
            15,
            theme.accent
        );

        drawText(
            offerText,
            w * 0.175,
            h * 0.0475,
            19,
            accentText,
            w * 0.23
        );

    }

    posterReady = true;

    $("downloadBtn").disabled = false;
    $("shareBtn").disabled = false;

    showStatus("✨ Premium poster generated successfully!", true);

}

/* ==========================================
   DOWNLOAD HD PNG
========================================== */

function downloadPoster() {

    if (!posterReady) return;

    canvas.toBlob(blob => {

        if (!blob) {

            showStatus("Unable to export poster.", false);
            return;

        }

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = `KrushiConnect-Poster-${Date.now()}.png`;

        document.body.appendChild(link);

        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        showStatus("Poster downloaded successfully!", true);

    }, "image/png");

}

/* ==========================================
   SHARE POSTER
========================================== */

async function sharePoster() {

    if (!posterReady) return;

    const blob = await new Promise(resolve =>
        canvas.toBlob(resolve, "image/png")
    );

    if (!blob) return;

    const file = new File(
        [blob],
        "KrushiConnect-Poster.png",
        { type: "image/png" }
    );

    if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
    ) {

        try {

            await navigator.share({
                title: "KrushiConnect AI",
                files: [file]
            });

        } catch (error) {

            if (error.name !== "AbortError") {
                downloadPoster();
            }

        }

    } else {

        downloadPoster();

        showStatus(
            "Poster downloaded. You can share it manually.",
            true
        );

    }

}

/* ==========================================
   STATUS AND RESET
========================================== */

function showStatus(message, success) {

    $("posterStatus").textContent = message;

    $("posterStatus").style.color =
        success ? "#166534" : "#dc2626";

}

function invalidatePoster() {

    posterReady = false;

    $("downloadBtn").disabled = true;
    $("shareBtn").disabled = true;

}

function showEmptyPoster() {

    setCanvasSize();

    ctx.fillStyle = "#f0fdf4";

    ctx.fillRect(
        0, 0, canvas.width, canvas.height
    );

    drawText(
        "🌾",
        canvas.width / 2,
        canvas.height * 0.35,
        120,
        "#166534",
        canvas.width * 0.8
    );

    drawText(
        "Your Creative Poster",
        canvas.width / 2,
        canvas.height * 0.52,
        55,
        "#166534",
        canvas.width * 0.85
    );

    drawText(
        "Select a product and generate your design",
        canvas.width / 2,
        canvas.height * 0.61,
        30,
        "#64748b",
        canvas.width * 0.85
    );

}

function resetPoster() {

    $("posterProduct").value = "";
    $("posterBrand").value = "";
    $("posterTagline").value = "";
    $("posterContact").value = "";
    $("offerText").value = "";

    $("posterLanguage").value = "English";
    $("posterSize").value = "square";

    $("customColors").checked = false;
    $("showDiscount").checked = false;
    $("discountValue").value = 10;

    $("callToAction").value = "order";

    $("productImage").value = "";
    $("imagePreview").hidden = true;

    uploadedImage = null;

    selectTemplate("nature");

    showEmptyPoster();

    invalidatePoster();

    showStatus("Design reset successfully.", true);

}

/* ==========================================
   INITIALIZATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    loadProducts();

    showEmptyPoster();

    document.querySelectorAll(
        ".settings-panel input, .settings-panel select"
    ).forEach(element => {

        element.addEventListener("input", invalidatePoster);

    });

    $("posterSize").addEventListener("change", () => {

        invalidatePoster();
        showEmptyPoster();

    });

});