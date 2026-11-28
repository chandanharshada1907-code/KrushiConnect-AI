// ==========================================
// KRUSHICONNECT AI - DASHBOARD
// ==========================================

const API_URL =
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "localhost"
        ? "http://127.0.0.1:5000"
        : "https://krushiconnect-ai.onrender.com";

let editingIndex = -1;
let recognition = null;
let products = [];


// ==========================================
// LOCAL STORAGE
// ==========================================

function readStorage(key) {

    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }

}

let generatedPosts = readStorage("krushiPosts");
let savedCampaigns = readStorage("krushiCampaigns");

const form = document.getElementById("productForm");


// ==========================================
// BACKEND CONNECTION
// ==========================================

async function checkBackend() {

    const status = document.getElementById("backendStatus");

    try {

        const response = await fetch(`${API_URL}/api/health`);

        if (!response.ok) {
            throw new Error("Backend unavailable");
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error("Connection failed");
        }

        if (status) {
            status.textContent = "🟢 Backend Connected";
            status.className = "server-status server-online";
        }

        console.log("Backend connected successfully");

    } catch (error) {

        if (status) {
            status.textContent = "🔴 Backend Disconnected";
            status.className = "server-status server-offline";
        }

        console.error(error);

    }

}


// ==========================================
// GET PRODUCTS FROM BACKEND
// ==========================================

async function loadBackendProducts() {

    try {

        const response = await fetch(`${API_URL}/api/products`);

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error("Unable to load products");
        }

        products = data.products;

        displayProducts();
        loadProductOptions();
        loadCampaignProducts();
        updateAnalytics();

        console.log("Products loaded:", products);

        return true;

    } catch (error) {

        console.error(error);
        alert("Unable to load products. Check backend server.");

        return false;

    }

}


// ==========================================
// SAVE AND UPDATE PRODUCT
// ==========================================

form.addEventListener("submit", async function (e) {

    e.preventDefault();


    const product = {

        farmerName: document.getElementById("farmerName").value.trim(),

        productName: document.getElementById("productName").value.trim(),

        location: document.getElementById("location").value.trim(),

        price: Number(document.getElementById("price").value),

        quantity: Number(document.getElementById("quantity").value),

        language: document.getElementById("language").value,

        platform: document.getElementById("platform").value,

        tone: document.getElementById("tone").value,

        description: document.getElementById("description").value.trim()

    };

    if (
        !product.farmerName ||
        !product.productName ||
        !product.location ||
        !Number.isFinite(product.price) ||
        !Number.isFinite(product.quantity) ||
        product.price <= 0 ||
        product.quantity <= 0
    ) {

        alert("Please enter valid product details.");

        return;

    }

    const submitButton = form.querySelector('[type="submit"]');

    if (submitButton) {
        submitButton.disabled = true;
    }

    try {

        let url = `${API_URL}/api/products`;

        let method = "POST";

        if (editingIndex !== -1) {

            const existingProduct = products[editingIndex];

            if (!existingProduct || !existingProduct.id) {
                throw new Error("Product not found. Refresh dashboard.");
            }

            url += `/${existingProduct.id}`;

            method = "PUT";

        }

        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(product)

        });

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Unable to save product"
            );

        }

        alert(data.message);

        editingIndex = -1;

        form.reset();

        if (submitButton) {
            submitButton.textContent = "Save Product";
        }

        await loadBackendProducts();

    } catch (error) {

        console.error("Save Error:", error);

        alert("Error: " + error.message);

    } finally {

        if (submitButton) {
            submitButton.disabled = false;
        }

    }

});


// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function displayProducts() {

    const productList = document.getElementById("productList");

    if (!productList) return;

    productList.innerHTML = "";

    if (products.length === 0) {

        productList.textContent = "No products added yet.";

        return;

    }

    products.forEach((product, index) => {

        const card = document.createElement("div");

        card.className = "product-card";

        const title = document.createElement("h3");

        title.textContent = "🌾 " + product.productName;

        card.appendChild(title);

        const details = [

            ["Farmer", product.farmerName],

            ["Location", product.location],

            ["Price", `₹${product.price}/kg`],

            ["Quantity", `${product.quantity} kg`],

            ["Language", product.language],

            ["Platform", product.platform],

            ["Tone", product.tone],

            ["Description", product.description]

        ];

        details.forEach(([label, value]) => {

            const p = document.createElement("p");

            const strong = document.createElement("strong");

            strong.textContent = label + ": ";

            p.appendChild(strong);

            p.appendChild(
                document.createTextNode(value ?? "")
            );

            card.appendChild(p);

        });

        const actions = document.createElement("div");

        actions.className = "product-actions";

        const editButton = document.createElement("button");

        editButton.className = "edit-btn";

        editButton.textContent = "✏️ Edit";

        editButton.onclick = () => editProduct(index);

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "🗑️ Delete";

        deleteButton.onclick = () => deleteProduct(index);

        actions.appendChild(editButton);

        actions.appendChild(deleteButton);

        card.appendChild(actions);

        productList.appendChild(card);

    });

}


// ==========================================
// EDIT PRODUCT
// ==========================================

function editProduct(index) {

    const product = products[index];

    if (!product) return;

    editingIndex = index;

    document.getElementById("farmerName").value =
        product.farmerName;

    document.getElementById("productName").value =
        product.productName;

    document.getElementById("location").value =
        product.location;

    document.getElementById("price").value =
        product.price;

    document.getElementById("quantity").value =
        product.quantity;

    document.getElementById("language").value =
        product.language;

    document.getElementById("platform").value =
        product.platform;

    document.getElementById("tone").value =
        product.tone;

    document.getElementById("description").value =
        product.description || "";

    const submitButton = form.querySelector('[type="submit"]');

    if (submitButton) {
        submitButton.textContent = "Update Product";
    }

    form.scrollIntoView({
        behavior: "smooth"
    });

}


// ==========================================
// DELETE PRODUCT
// ==========================================

async function deleteProduct(index) {

    const product = products[index];

    if (!product) return;

    const confirmed = confirm(
        `Delete ${product.productName}?`
    );

    if (!confirmed) return;

    try {

        const response = await fetch(
            `${API_URL}/api/products/${product.id}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Unable to delete product"
            );

        }

        editingIndex = -1;

        form.reset();

        const submitButton = form.querySelector('[type="submit"]');

        if (submitButton) {
            submitButton.textContent = "Save Product";
        }

        document.getElementById("generatedPost").value = "";

        document.getElementById("campaignResult").innerHTML = "";

        await loadBackendProducts();

        alert("Product deleted successfully!");

    } catch (error) {

        console.error(error);

        alert("Delete failed: " + error.message);

    }

}


// ==========================================
// PRODUCT DROPDOWNS
// ==========================================

function fillProductDropdown(id) {

    const select = document.getElementById(id);

    if (!select) return;

    select.innerHTML = "";

    const defaultOption = document.createElement("option");

    defaultOption.value = "";

    defaultOption.textContent = "Select Product";

    select.appendChild(defaultOption);

    products.forEach((product, index) => {

        const option = document.createElement("option");

        option.value = index;

        option.textContent = product.productName;

        select.appendChild(option);

    });

}

function loadProductOptions() {

    fillProductDropdown("selectProduct");

}

function loadCampaignProducts() {

    fillProductDropdown("campaignProduct");

}


// ==========================================
// MARKETING STUDIO
// ==========================================

function localMarketingPost(p) {
    let post = "";

    if (p.language === "Marathi") {

        post = `🌱 थेट शेतातून तुमच्या घरापर्यंत!

🌾 उत्पादन: ${p.productName}
👨‍🌾 शेतकरी: ${p.farmerName}
📍 ठिकाण: ${p.location}
💰 किंमत: ₹${p.price}/किलो
📦 उपलब्ध प्रमाण: ${p.quantity} किलो

${p.description || ""}

आजच खरेदी करा आणि स्थानिक शेतकऱ्यांना साथ द्या!

#शेतकरी #शेती #KrushiConnectAI`;

    } else if (p.language === "Hindi") {

        post = `🌱 सीधे खेत से आपके घर तक!

🌾 उत्पाद: ${p.productName}
👨‍🌾 किसान: ${p.farmerName}
📍 स्थान: ${p.location}
💰 कीमत: ₹${p.price}/किलो
📦 उपलब्ध मात्रा: ${p.quantity} किलो

${p.description || ""}

आज ही खरीदें और स्थानीय किसानों का समर्थन करें!

#किसान #खेती #KrushiConnectAI`;

    } else {

        post = `🌱 From Farm to Your Home!

🌾 Product: ${p.productName}
👨‍🌾 Farmer: ${p.farmerName}
📍 Location: ${p.location}
💰 Price: ₹${p.price}/kg
📦 Available Quantity: ${p.quantity} kg

${p.description || ""}

Buy today and support local farmers!

#SupportFarmers #Agriculture #KrushiConnectAI`;

    }

    post = customizeForPlatform(post, p);

    return post;
}

let marketingGenerating = false;
async function generatePost() {
    if (marketingGenerating) return;
    const index = document.getElementById("selectProduct").value;
    if (index === "" || !products[index]) {
        alert("Please select a product.");
        return;
    }
    const p = products[index];
    const output = document.getElementById("generatedPost");
    marketingGenerating = true;
    output.value = "";
    showMarketingLoading();
    let post, source;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
        const response = await fetch(`${API_URL}/api/ai/generate`, {
            method: "POST", headers: {"Content-Type": "application/json"},
            body: JSON.stringify(p), signal: controller.signal
        });
        const data = await response.json();
        if (!response.ok || !data.success || !data.content) throw new Error("Generation failed");
        post = p.platform === "X" ? localMarketingPost(p) : customizeForPlatform(data.content, p);
        source = p.platform === "X" ? "Local Template Generator" : data.generatedBy;
    } catch (error) {
        post = localMarketingPost(p);
        source = "Local Template Generator";
    } finally {
        clearTimeout(timer);
        hideMarketingLoading();
        marketingGenerating = false;
    }
    output.value = post;
    const badge = document.getElementById("marketingSourceBadge");
    badge.textContent = "Generated by: " + source;
    badge.className = "generation-badge" + (source === "Gemini AI" ? "" : " fallback-badge");
    generatedPosts.push({product:p.productName, platform:p.platform, language:p.language, content:post, generatedBy:source, date:new Date().toLocaleString()});
    try { localStorage.setItem("krushiPosts", JSON.stringify(generatedPosts)); }
    catch (error) { console.warn("Post history could not be saved", error); }
    updateAnalytics();
}

function setupMarketingActions() {
    const output = document.getElementById("generatedPost");
    if (!output || document.getElementById("marketingExportActions")) return;
    const badge = document.createElement("p");
    badge.id = "marketingSourceBadge";
    badge.setAttribute("aria-live", "polite");
    output.before(badge);
    const actions = document.createElement("div");
    actions.id = "marketingExportActions";
    actions.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin:12px 0";
    for (const [label, handler] of [["⬇ Download Post", downloadPost], ["Share on WhatsApp", shareWhatsApp]]) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.onclick = handler;
        actions.appendChild(button);
    }
    output.after(actions);
}
function downloadPost() {
    const text = document.getElementById("generatedPost").value.trim();
    if (!text || marketingGenerating) return alert("Please generate a post first.");
    const url = URL.createObjectURL(new Blob(["\uFEFF", text], {type:"text/plain;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url; link.download = "KrushiConnect-Marketing-Post.txt";
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function shareWhatsApp() {
    const text = document.getElementById("generatedPost").value.trim();
    if (!text || marketingGenerating) return alert("Please generate a post first.");
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
}

// ==========================================
// PLATFORM CUSTOMIZATION
// ==========================================

function customizeForPlatform(post, product) {

    const tag = product.productName.replace(
        /[^\p{L}\p{N}]/gu,
        ""
    );

    if (product.platform === "Instagram") {

        return post + `

#${tag} #FarmToTable #FreshProduce #LocalFarmers`;

    }

    if (product.platform === "Facebook") {

        const shareText = {

            Marathi: "ही पोस्ट आपल्या मित्रांसोबत शेअर करा!",

            Hindi: "इस पोस्ट को अपने दोस्तों के साथ शेयर करें!",

            English: "Share this post with your friends!"

        };

        return post + "\n\n" +
            (shareText[product.language] || shareText.English);

    }

    if (product.platform === "LinkedIn") {

        const heading = {

            Marathi: "🌱 स्थानिक कृषी व्यवसायाला प्रोत्साहन",

            Hindi: "🌱 स्थानीय कृषि व्यवसाय को बढ़ावा",

            English: "🌱 Supporting Local Agricultural Businesses"

        };

        return (heading[product.language] || heading.English)
            + "\n\n" + post;

    }

    if (product.platform === "X") {

        const shortPosts = {

            Marathi: `🌱 ${product.productName} उपलब्ध!
📍 ${product.location}
₹${product.price}/किलो
${product.quantity} किलो
#KrushiConnectAI`,

            Hindi: `🌱 ${product.productName} उपलब्ध!
📍 ${product.location}
₹${product.price}/किलो
${product.quantity} किलो
#KrushiConnectAI`,

            English: `🌱 ${product.productName} available!
📍 ${product.location}
₹${product.price}/kg
${product.quantity} kg
#KrushiConnectAI`

        };

        return Array.from(
            shortPosts[product.language] || shortPosts.English
        ).slice(0, 280).join("");

    }

    return post;

}


// ==========================================
// COPY POST
// ==========================================

async function copyPost() {

    const textarea = document.getElementById("generatedPost");

    const post = textarea.value;

    if (!post.trim()) {

        alert("Please generate a post first.");

        return;

    }

    try {

        await navigator.clipboard.writeText(post);

        alert("Post copied successfully!");

    } catch (error) {

        textarea.select();

        if (document.execCommand("copy")) {

            alert("Post copied successfully!");

        } else {

            alert("Please copy the selected text manually.");

        }

    }

}


// ==========================================
// VOICE INPUT
// ==========================================

function startVoiceInput() {

    if (recognition) return;

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    const status = document.getElementById("voiceStatus");

    if (!SpeechRecognition) {

        alert("Voice input is not supported. Please use Chrome.");

        return;

    }

    recognition = new SpeechRecognition();

    const language = document.getElementById("language").value;

    const languages = {

        Marathi: "mr-IN",

        Hindi: "hi-IN",

        English: "en-IN"

    };

    recognition.lang = languages[language] || "en-IN";

    recognition.continuous = true;

    recognition.interimResults = false;

    recognition.onstart = function () {

        if (status) {
            status.textContent = "🎤 Listening...";
        }

    };

    recognition.onresult = function (event) {

        let transcript = "";

        for (
            let i = event.resultIndex;
            i < event.results.length;
            i++
        ) {

            transcript += event.results[i][0].transcript + " ";

        }

        const description = document.getElementById("description");

        description.value =
            (description.value + " " + transcript).trim();

    };

    recognition.onerror = function (event) {

        if (status) {

            status.textContent =
                "Voice error: " + event.error;

        }

        console.error(event.error);

    };

    recognition.onend = function () {

        recognition = null;

        if (status && status.textContent === "🎤 Listening...") {

            status.textContent = "Voice recording stopped.";

        }

    };

    try {

        recognition.start();

    } catch (error) {

        recognition = null;

        if (status) {
            status.textContent = "Unable to start microphone.";
        }

    }

}

function stopVoiceInput() {

    if (recognition) {

        recognition.stop();

    }

}

const voiceBtn = document.getElementById("voiceBtn");

const stopVoiceBtn = document.getElementById("stopVoiceBtn");

if (voiceBtn) {

    voiceBtn.onclick = function (e) {

        e.preventDefault();

        startVoiceInput();

    };

}

if (stopVoiceBtn) {

    stopVoiceBtn.onclick = function (e) {

        e.preventDefault();

        stopVoiceInput();

    };

}


// ==========================================
// 7-DAY CAMPAIGN PLANNER
// ==========================================

let campaignGenerating = false;
let currentCampaign = [];

async function generateCampaign() {

    if (campaignGenerating) return;

    const index = document.getElementById("campaignProduct").value;

    const startDate = document.getElementById("campaignDate").value;

    const result = document.getElementById("campaignResult");


    // VALIDATION

    if (index === "" || !products[index] || !startDate) {

        alert("Please select a product and campaign date.");

        return;

    }

    const product = products[index];

    campaignGenerating = true;

    currentCampaign = [];
      showLoading(
    "campaignResult",
    "Generating your 7-day marketing campaign..."
);
   


    try {

        // CONNECT BACKEND API

        const response = await fetch(
            `${API_URL}/api/campaign/generate`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    ...product,
                    startDate: startDate
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Campaign generation failed"
            );

        }

        currentCampaign = data.campaign;

        result.innerHTML = "";


        // GENERATION STATUS

        const status = document.createElement("p");

        status.textContent =
            "✅ Generated by: " + data.generatedBy;

        status.className = "generation-badge";

if (data.mode === "Fallback") {

    status.classList.add("fallback-badge");

}

        result.appendChild(status);


        // DISPLAY CAMPAIGN CARDS

        currentCampaign.forEach(item => {

            const card = document.createElement("div");

            card.className = "campaign-card";

            const title = document.createElement("h3");

            title.textContent =
                `Day ${item.day}: ${item.strategy}`;

            card.appendChild(title);


            const details = [

                `📅 Date: ${item.date}`,

                `🌾 Product: ${product.productName}`,

                `📱 Platform: ${item.platform}`,

                `🟢 Status: ${item.status}`

            ];

            details.forEach(text => {

                const p = document.createElement("p");

                p.textContent = text;

                card.appendChild(p);

            });


            // MARKETING CONTENT

            const heading = document.createElement("h4");

            heading.textContent = "Marketing Content";

            card.appendChild(heading);


            const content = document.createElement("p");

            content.textContent = item.content;

            content.style.whiteSpace = "pre-wrap";

            content.style.background = "#f0fdf4";

            content.style.color = "#14532d";

            content.style.padding = "15px";

            content.style.borderRadius = "10px";

            card.appendChild(content);


            // COPY BUTTON

            const copyButton = document.createElement("button");

            copyButton.type = "button";

            copyButton.textContent = "📋 Copy Content";

            copyButton.onclick = async function () {

                try {

                    await navigator.clipboard.writeText(
                        item.content
                    );

                    alert("Content copied successfully!");

                } catch (error) {

                    alert("Unable to copy. Please copy manually.");

                }

            };

            card.appendChild(copyButton);

            result.appendChild(card);

        });


        // DOWNLOAD BUTTON

        const downloadButton = document.createElement("button");

        downloadButton.type = "button";

        downloadButton.textContent = "⬇ Download Full Campaign";

        downloadButton.style.marginTop = "20px";

        downloadButton.onclick = downloadCampaign;

        result.appendChild(downloadButton);


        // SAVE CAMPAIGN HISTORY

        savedCampaigns.push({

            product: product.productName,

            platform: product.platform,

            startDate: startDate,

            duration: currentCampaign.length,

            strategies: currentCampaign.map(
                item => item.strategy
            ),

            status: "Planned",

            generatedBy: data.generatedBy,

            campaign: currentCampaign

        });


        localStorage.setItem(

            "krushiCampaigns",

            JSON.stringify(savedCampaigns)

        );


        // UPDATE ANALYTICS

        updateAnalytics();

        console.log("Campaign generated successfully");


    } catch (error) {

        console.error("Campaign Error:", error);

        result.textContent =
            "❌ Unable to generate campaign: " + error.message;

    } finally {

        campaignGenerating = false;

    }

}


// DOWNLOAD FULL CAMPAIGN

function downloadCampaign() {

    if (currentCampaign.length === 0) {

        alert("Please generate a campaign first.");

        return;

    }

    let text = "KRUSHICONNECT AI\n";

    text += "7-DAY MARKETING CAMPAIGN\n";

    text += "==============================\n\n";


    currentCampaign.forEach(item => {

        text += `DAY ${item.day}\n`;

        text += `Date: ${item.date}\n`;

        text += `Strategy: ${item.strategy}\n`;

        text += `Platform: ${item.platform}\n`;

        text += `Status: ${item.status}\n\n`;

        text += item.content + "\n\n";

        text += "==============================\n\n";

    });


    const blob = new Blob(
        ["\uFEFF", text],
        {
            type: "text/plain;charset=utf-8"
        }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "KrushiConnect-7-Day-Campaign.txt";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

}


// ==========================================
// MARKETING ANALYTICS
// ==========================================

function setText(id, value) {

    const element = document.getElementById(id);

    if (element) {

        element.textContent = value;

    }

}

function updateAnalytics() {

    setText("productCount", products.length);

    setText("postCount", generatedPosts.length);

    setText("campaignCount", savedCampaigns.length);

    setText("analyticsPosts", generatedPosts.length);

    setText("analyticsCampaigns", savedCampaigns.length);

    const totalDays = savedCampaigns.reduce(

        (total, campaign) =>
            total + (Number(campaign.duration) || 0),

        0

    );

    setText("analyticsDays", totalDays);

    displayPostHistory();

    displayCampaignHistory();

}


// ==========================================
// POST HISTORY
// ==========================================

function displayPostHistory() {

    const history = document.getElementById("postHistory");

    if (!history) return;

    history.innerHTML = "";

    if (generatedPosts.length === 0) {

        history.textContent = "No posts generated yet.";

        return;

    }

    [...generatedPosts].reverse().forEach(post => {

        const card = document.createElement("div");

        card.className = "history-card";

        const title = document.createElement("h4");

        title.textContent = `${post.product} | ${post.platform}`;

        const content = document.createElement("p");

        content.textContent = post.content;

        content.style.whiteSpace = "pre-wrap";

        const date = document.createElement("small");

        date.textContent = post.date;

        card.appendChild(title);

        card.appendChild(content);

        card.appendChild(date);

        history.appendChild(card);

    });

}


// ==========================================
// CAMPAIGN HISTORY
// ==========================================

function displayCampaignHistory() {

    const history = document.getElementById("campaignHistory");

    if (!history) return;

    history.innerHTML = "";

    if (savedCampaigns.length === 0) {

        history.textContent = "No campaigns created yet.";

        return;

    }

    [...savedCampaigns].reverse().forEach(campaign => {

        const card = document.createElement("div");

        card.className = "history-card";

        const title = document.createElement("h4");

        title.textContent = campaign.product;

        card.appendChild(title);

        const details = [

            `Platform: ${campaign.platform}`,

            `Start Date: ${campaign.startDate}`,

            `Duration: ${campaign.duration} Days`,

            `Status: ${campaign.status}`

        ];

        details.forEach(text => {

            const p = document.createElement("p");

            p.textContent = text;

            card.appendChild(p);

        });

        history.appendChild(card);

    });

}


// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

async function initializeDashboard() {

    setupMarketingActions();
    updateAnalytics();

    await checkBackend();

    await loadBackendProducts();

    console.log("KrushiConnect AI Dashboard Initialized");

}

initializeDashboard();
// ==========================================
// PROFESSIONAL LOADING ANIMATION
// ==========================================

function showLoading(elementId, message) {

    const element = document.getElementById(elementId);

    if (!element) return;

    element.innerHTML = "";

    const container = document.createElement("div");

    container.className = "loading-container";

    const spinner = document.createElement("div");

    spinner.className = "loading-spinner";

    const text = document.createElement("p");

    text.className = "loading-text";

    text.textContent = message;

    container.appendChild(spinner);

    container.appendChild(text);

    element.appendChild(container);

}

// ==========================================
// MARKETING STUDIO LOADING INDICATOR
// ==========================================

function showMarketingLoading() {

    const output = document.getElementById("generatedPost");

    if (!output) return;

    hideMarketingLoading();

    const loader = document.createElement("div");

    loader.id = "marketingLoader";

    output.before(loader);

    showLoading(
        "marketingLoader",
        "Generating your marketing content..."
    );

    output.style.display = "none";
    output.hidden = true;

}


function hideMarketingLoading() {

    const loader = document.getElementById("marketingLoader");

    if (loader) {
        loader.remove();
    }

    const output = document.getElementById("generatedPost");

    if (output) {
        output.style.removeProperty("display");
        output.hidden = false;
    }

}
