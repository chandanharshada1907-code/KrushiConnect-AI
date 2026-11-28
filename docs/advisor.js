const API_URL = "https://krushiconnect-ai.onrender.com";

let products = [];
let chatHistory = [];
let isLoading = false;
let recognition = null;

const $ = id => document.getElementById(id);

/* ==========================================
   MULTILINGUAL QUICK QUESTIONS
========================================== */

const quickQuestions = {

    English: {

        sales: "How can I increase my sales?",
        customers: "How can I find new customers?",
        whatsapp: "Suggest a WhatsApp marketing strategy.",
        instagram: "Give me Instagram marketing ideas.",
        festival: "Suggest festival marketing ideas.",
        budget: "How can I market without spending money?",
        bulk: "How can I get bulk orders?",
        branding: "How can I build my brand?"

    },

    Marathi: {

        sales: "मी माझ्या उत्पादनाची विक्री कशी वाढवू?",
        customers: "मला नवीन ग्राहक कसे मिळतील?",
        whatsapp: "WhatsApp वर मार्केटिंग कसे करावे?",
        instagram: "Instagram वर जाहिरात कशी करावी?",
        festival: "सणांसाठी मार्केटिंग कसे करावे?",
        budget: "पैसे खर्च न करता मार्केटिंग कसे करावे?",
        bulk: "मला घाऊक ऑर्डर कशा मिळतील?",
        branding: "मी माझा ब्रँड कसा तयार करू?"

    },

    Hindi: {

        sales: "मैं अपनी बिक्री कैसे बढ़ाऊं?",
        customers: "मुझे नए ग्राहक कैसे मिलेंगे?",
        whatsapp: "WhatsApp पर मार्केटिंग कैसे करें?",
        instagram: "Instagram पर प्रचार कैसे करें?",
        festival: "त्योहारों के लिए मार्केटिंग कैसे करें?",
        budget: "बिना पैसे खर्च किए मार्केटिंग कैसे करें?",
        bulk: "मुझे थोक ऑर्डर कैसे मिलेंगे?",
        branding: "मैं अपना ब्रांड कैसे बनाऊं?"

    }

};

/* ==========================================
   WELCOME MESSAGES
========================================== */

const welcomeMessages = {

    English:
        "Namaste! 🙏 Welcome to Krushi Smart Advisor.\n\n" +
        "I can help you promote your products, find customers " +
        "and create better marketing strategies.\n\n" +
        "Ask your first question!",

    Marathi:
        "नमस्कार! 🙏 कृषी स्मार्ट सल्लागारामध्ये तुमचे स्वागत आहे.\n\n" +
        "मी तुम्हाला उत्पादनाची जाहिरात, नवीन ग्राहक आणि " +
        "विक्री वाढवण्यासाठी मार्गदर्शन करू शकतो.\n\n" +
        "तुमचा पहिला प्रश्न विचारा!",

    Hindi:
        "नमस्ते! 🙏 कृषि स्मार्ट सलाहकार में आपका स्वागत है।\n\n" +
        "मैं उत्पाद प्रचार, नए ग्राहक और बिक्री बढ़ाने " +
        "में आपकी सहायता कर सकता हूं।\n\n" +
        "अपना पहला सवाल पूछें!"

};

/* ==========================================
   LOAD PRODUCTS FROM BACKEND
========================================== */

async function loadProducts() {

    const select = $("advisorProduct");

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

        select.innerHTML = "";

        const generalOption =
            document.createElement("option");

        generalOption.value = "";

        generalOption.textContent =
            "General Marketing Advice";

        select.appendChild(generalOption);

        products.forEach((product, index) => {

            const option =
                document.createElement("option");

            option.value = index;

            option.textContent =
                product.productName ||
                product.product_name ||
                product.name ||
                "Unnamed Product";

            select.appendChild(option);

        });

        $("advisorStatus").textContent =
            "Ready to assist";

    } catch (error) {

        console.error("Product Error:", error);

        $("advisorStatus").textContent =
            "Products unavailable — general advice only";

    }

}

/* ==========================================
   GET SELECTED PRODUCT
========================================== */

function getSelectedProduct() {

    const selected = $("advisorProduct").value;

    if (selected === "") {
        return {};
    }

    return products[Number(selected)] || {};

}

/* ==========================================
   ADD CHAT MESSAGE
========================================== */

function addMessage(role, message, source = "") {

    const container = $("chatMessages");

    const wrapper = document.createElement("div");

    wrapper.className =
        `message ${role}-message`;

    const avatar = document.createElement("div");

    avatar.className = "message-avatar";

    avatar.textContent =
        role === "user" ? "👤" : "🤖";

    const content = document.createElement("div");

    content.className = "message-content";

    const title = document.createElement("h4");

    title.textContent =
        role === "user"
            ? "You"
            : "Krushi Smart Advisor";

    const text = document.createElement("p");

    text.textContent = message;

    content.appendChild(title);

    content.appendChild(text);

    if (source) {

        const badge = document.createElement("span");

        badge.className = "response-source";

        badge.textContent = source;

        if (source !== "Gemini AI") {

            badge.classList.add("fallback");

        }

        content.appendChild(badge);

    }

    wrapper.appendChild(avatar);

    wrapper.appendChild(content);

    container.appendChild(wrapper);

    container.scrollTop = container.scrollHeight;

}

/* ==========================================
   CHAT HISTORY
========================================== */

function saveHistory() {

    try {

        localStorage.setItem(
            "krushiAdvisorHistory",
            JSON.stringify(chatHistory.slice(-50))
        );

    } catch (error) {

        console.error("History Save Error:", error);

    }

}

function loadHistory() {

    try {

        const saved = localStorage.getItem(
            "krushiAdvisorHistory"
        );

        const parsed = saved ? JSON.parse(saved) : [];

        chatHistory = Array.isArray(parsed)
            ? parsed
            : [];

    } catch (error) {

        chatHistory = [];

    }

    $("chatMessages").innerHTML = "";

    if (chatHistory.length === 0) {

        showWelcomeMessage();

        return;

    }

    chatHistory.forEach(item => {

        if (
            item &&
            typeof item.message === "string" &&
            ["user", "assistant"].includes(item.role)
        ) {

            addMessage(
                item.role,
                item.message,
                item.source || ""
            );

        }

    });

}

function showWelcomeMessage() {

    const language = $("advisorLanguage").value;

    addMessage(
        "assistant",
        welcomeMessages[language] ||
        welcomeMessages.English
    );

}

/* ==========================================
   LOADING STATE
========================================== */

function setLoading(loading) {

    isLoading = loading;

    $("typingIndicator").hidden = !loading;

    $("sendQuestionBtn").disabled = loading;

    $("sendQuestionBtn").textContent =
        loading ? "Thinking..." : "Send ➤";

    $("advisorStatus").textContent =
        loading
            ? "Preparing marketing advice..."
            : "Ready to assist";

}

/* ==========================================
   SEND QUESTION TO BACKEND
========================================== */

async function sendQuestion() {

    if (isLoading) return;

    const question = $("advisorQuestion")
        .value.trim();

    if (!question) {

        $("advisorQuestion").focus();

        return;

    }

    if (question.length > 2000) {

        alert("Question must be below 2000 characters.");

        return;

    }

    const product = getSelectedProduct();

    const requestData = {

        question: question,

        productName:
            product.productName ||
            product.product_name ||
            product.name ||
            "",

        farmerName:
            product.farmerName ||
            product.farmer_name ||
            "",

        location: product.location || "",

        price: product.price ?? "",

        quantity: product.quantity ?? "",

        description: product.description || "",

        language: $("advisorLanguage").value,

        goal: $("advisorGoal").value,

        budget: $("advisorBudget").value,

        platform: $("advisorPlatform").value

    };

    addMessage("user", question);

    chatHistory.push({

        role: "user",
        message: question

    });

    saveHistory();

    $("advisorQuestion").value = "";

    setLoading(true);

    const controller = new AbortController();

    const timeout = setTimeout(
        () => controller.abort(),
        45000
    );

    try {

        const response = await fetch(

            `${API_URL}/api/advisor/ask`,

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify(requestData),

                signal: controller.signal

            }

        );

        if (!response.ok) {

            throw new Error(
                `Backend error: ${response.status}`
            );

        }

        const data = await response.json();

        if (!data.success || !data.response) {

            throw new Error(
                data.message || "No response received"
            );

        }

        const source =
            data.generatedBy || "Marketing Advisor";

        addMessage(
            "assistant",
            data.response,
            source
        );

        chatHistory.push({

            role: "assistant",

            message: data.response,

            source: source

        });

        saveHistory();

    } catch (error) {

        console.error("Advisor Error:", error);

        const errors = {

            English:
                "Unable to connect to the Marketing Advisor. " +
                "Please check the backend server and try again.",

            Marathi:
                "मार्केटिंग सल्लागाराशी संपर्क होत नाही. " +
                "कृपया backend server तपासा आणि पुन्हा प्रयत्न करा.",

            Hindi:
                "मार्केटिंग सलाहकार से संपर्क नहीं हो पाया। " +
                "कृपया backend server जांचें और फिर प्रयास करें।"

        };

        addMessage(

            "assistant",

            errors[requestData.language] ||
            errors.English

        );

        // Restore question so the user can retry.

        if (!$("advisorQuestion").value.trim()) {

            $("advisorQuestion").value = question;

        }

    } finally {

        clearTimeout(timeout);

        setLoading(false);

        $("advisorQuestion").focus();

    }

}

/* ==========================================
   QUICK QUESTIONS
========================================== */

function askQuickQuestion(category) {

    if (isLoading) return;

    const language = $("advisorLanguage").value;

    const questions =
        quickQuestions[language] ||
        quickQuestions.English;

    const question = questions[category];

    if (!question) return;

    $("advisorQuestion").value = question;

    sendQuestion();

}

/* ==========================================
   CLEAR CHAT
========================================== */

function clearChat() {

    if (isLoading) {

        alert("Please wait for the current response.");

        return;

    }

    if (!confirm("Do you want to clear chat history?")) {

        return;

    }

    chatHistory = [];

    try {

        localStorage.removeItem(
            "krushiAdvisorHistory"
        );

    } catch (error) {

        console.error(error);

    }

    $("chatMessages").innerHTML = "";

    showWelcomeMessage();

}

/* ==========================================
   VOICE QUESTION INPUT
========================================== */

function startAdvisorVoice() {

    if (recognition) {

        recognition.stop();

        return;

    }

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

        $("voiceAdvisorStatus").textContent =
            "Voice input is not supported in this browser. " +
            "Please try Chrome or Edge.";

        return;

    }

    recognition = new SpeechRecognition();

    const language = $("advisorLanguage").value;

    const languageCodes = {

        English: "en-IN",

        Marathi: "mr-IN",

        Hindi: "hi-IN"

    };

    recognition.lang =
        languageCodes[language] || "en-IN";

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.onstart = function () {

        $("voiceQuestionBtn").textContent =
            "⏹ Stop";

        $("voiceQuestionBtn")
            .classList.add("listening");

        $("voiceAdvisorStatus").textContent =
            "🎙️ Listening... Speak your question.";

    };

    recognition.onresult = function (event) {

        const transcript =
            event.results[0][0].transcript;

        $("advisorQuestion").value =
            transcript.slice(0, 2000);

        $("voiceAdvisorStatus").textContent =
            "Voice captured successfully. Press Send.";

    };

    recognition.onerror = function (event) {

        $("voiceAdvisorStatus").textContent =
            "Voice input error: " + event.error;

    };

    recognition.onend = function () {

        $("voiceQuestionBtn").textContent =
            "🎙️ Speak";

        $("voiceQuestionBtn")
            .classList.remove("listening");

        recognition = null;

    };

    try {

        recognition.start();

    } catch (error) {

        recognition = null;

        $("voiceAdvisorStatus").textContent =
            "Unable to start microphone.";

    }

}

/* ==========================================
   INITIALIZE ADVISOR
========================================== */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadProducts();

        loadHistory();

        $("advisorForm").addEventListener(
            "submit",
            function (event) {

                event.preventDefault();

                sendQuestion();

            }
        );

        $("advisorQuestion").addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.isComposing
                ) {

                    event.preventDefault();

                    sendQuestion();

                }

            }
        );

        $("advisorLanguage").addEventListener(
            "change",
            function () {

                if (chatHistory.length === 0) {

                    $("chatMessages").innerHTML = "";

                    showWelcomeMessage();

                }

            }
        );

        console.log(
            "KrushiConnect Marketing Advisor Ready!"
        );

    }
);