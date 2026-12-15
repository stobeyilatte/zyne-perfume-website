
/* =====================================
   ZYNE WEBSITE - JAVASCRIPT
===================================== */


/* =====================================
   PRODUCT INFORMATION
===================================== */

const products = {
    why: {
        name: "WHY",
        price: 15.00,
        description: "Apple, Ginger and Tonka Bean"
    },

    citrus: {
        name: "CITRUS VOYAGE",
        price: 15.00,
        description: "Bergamot, Mandarin Orange and Ginger"
    },

    cocoe: {
        name: "COCOÉ",
        price: 15.00,
        description: "Orange, Jasmine and Patchouli"
    },

    delilah: {
        name: "DELILAH",
        price: 15.00,
        description: "Litchi, Turkish Rose and Vanilla"
    }
};


/* =====================================
   WHATSAPP SETTINGS
===================================== */

// Add the official Malaysian WhatsApp number later.
// Format: 60123456789 (without + or spaces).

const WHATSAPP_NUMBER = "60139340092";


/* =====================================
   SHOPPING CART
===================================== */

let cart = {};

// Load saved cart

try {
    const savedCart = localStorage.getItem("zyneCart");

    if (savedCart) {
        const parsedCart = JSON.parse(savedCart);

        if (
            parsedCart &&
            typeof parsedCart === "object" &&
            !Array.isArray(parsedCart)
        ) {
            for (const [id, quantity] of Object.entries(parsedCart)) {
                if (
                    products[id] &&
                    Number.isInteger(quantity) &&
                    quantity > 0 &&
                    quantity <= 99
                ) {
                    cart[id] = quantity;
                }
            }
        }
    }
} catch (error) {
    console.error("Unable to load shopping cart:", error);
}


// Save cart

function saveCart() {
    try {
        localStorage.setItem("zyneCart", JSON.stringify(cart));
    } catch (error) {
        console.error("Unable to save shopping cart:", error);
    }
}


// Format Malaysian Ringgit

function formatPrice(amount) {
    return "RM" + amount.toFixed(2);
}


// Calculate cart quantity

function getCartCount() {
    return Object.values(cart).reduce(
        (total, quantity) => total + quantity,
        0
    );
}


// Calculate subtotal

function getSubtotal() {
    return Object.entries(cart).reduce(
        (total, [id, quantity]) => {
            return total + products[id].price * quantity;
        },
        0
    );
}


/* =====================================
   ADD PRODUCTS TO CART
===================================== */

document.querySelectorAll(".add-to-cart").forEach(button => {

    button.addEventListener("click", function () {

        const productId = this.dataset.product;

        if (!products[productId]) {
            return;
        }

        if (!cart[productId]) {
            cart[productId] = 0;
        }

        if (cart[productId] >= 99) {
            alert("Maximum quantity reached.");
            return;
        }

        cart[productId]++;

        saveCart();
        updateCart();

        // Button feedback

        this.textContent = "Added ✓";

        setTimeout(() => {
            this.textContent = "Add to Cart +";
        }, 1000);

    });

});


/* =====================================
   DISPLAY SHOPPING CART
===================================== */

function updateCart() {

    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const subtotalElement = document.getElementById("cart-subtotal");
    const totalElement = document.getElementById("cart-total");
    const checkoutTotal = document.getElementById("checkout-total");

    // Update cart quantity

    cartCount.textContent = getCartCount();

    // Calculate totals

    const subtotal = getSubtotal();

    subtotalElement.textContent = formatPrice(subtotal);
    totalElement.textContent = formatPrice(subtotal);
    checkoutTotal.textContent = formatPrice(subtotal);

    // Display empty cart

    if (getCartCount() === 0) {

        cartItems.innerHTML = `
            <p class="empty-cart">
                Your shopping cart is currently empty.
            </p>
        `;

        return;
    }

    // Display cart products

    cartItems.innerHTML = Object.entries(cart).map(([id, quantity]) => {

        const product = products[id];
        const itemTotal = product.price * quantity;

        return `
            <div class="cart-item">

                <div class="cart-item-info">
                    <h3>${product.name}</h3>
                    <p>${formatPrice(product.price)} each</p>
                </div>

                <div class="cart-item-controls">

                    <button
                        type="button"
                        data-action="decrease"
                        data-id="${id}"
                        aria-label="Decrease ${product.name} quantity"
                    >−</button>

                    <span>${quantity}</span>

                    <button
                        type="button"
                        data-action="increase"
                        data-id="${id}"
                        aria-label="Increase ${product.name} quantity"
                    >+</button>

                </div>

                <strong>${formatPrice(itemTotal)}</strong>

                <button
                    type="button"
                    class="remove-item"
                    data-action="remove"
                    data-id="${id}"
                >
                    Remove
                </button>

            </div>
        `;

    }).join("");

}


/* =====================================
   CART QUANTITY AND REMOVE BUTTONS
===================================== */

document.getElementById("cart-items").addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const productId = button.dataset.id;
    const action = button.dataset.action;

    if (!products[productId] || !cart[productId]) {
        return;
    }

    if (action === "increase") {

        if (cart[productId] < 99) {
            cart[productId]++;
        } else {
            alert("Maximum quantity reached.");
        }

    } else if (action === "decrease") {

        cart[productId]--;

        if (cart[productId] <= 0) {
            delete cart[productId];
        }

    } else if (action === "remove") {

        delete cart[productId];

    }

    saveCart();
    updateCart();

});


/* =====================================
   CHECKOUT
===================================== */

document.getElementById("checkout-form").addEventListener("submit", function(event) {

    event.preventDefault();

    // Check if cart is empty

    if (getCartCount() === 0) {

        alert("Your shopping cart is empty. Please add a product first.");

        document.getElementById("collection").scrollIntoView({
            behavior: "smooth"
        });

        return;
    }

    // Get customer information

    const customerName = document.getElementById("customer-name").value.trim();
    const customerPhone = document.getElementById("customer-phone").value.trim();
    const customerEmail = document.getElementById("customer-email").value.trim();
    const customerAddress = document.getElementById("customer-address").value.trim();
    const customerNotes = document.getElementById("customer-notes").value.trim();

    // Prepare order items

    const orderItems = Object.entries(cart).map(([id, quantity]) => {

        const product = products[id];

        return `${product.name} x ${quantity} = ${formatPrice(product.price * quantity)}`;

    }).join("\n");

    // Prepare WhatsApp message

    const orderMessage = `
Hello ZYNE! I would like to place an order.

CUSTOMER DETAILS

Name: ${customerName}
Phone: ${customerPhone}
Email: ${customerEmail}
Address: ${customerAddress}

ORDER DETAILS

${orderItems}

Subtotal: ${formatPrice(getSubtotal())}

Delivery: To be confirmed

Order Notes: ${customerNotes || "None"}

Thank you!
    `.trim();

    // Check WhatsApp number

    if (!WHATSAPP_NUMBER) {

        alert(
            "Your order details are ready!\n\n" +
            "However, ZYNE's WhatsApp Business number has not been configured yet.\n\n" +
            "Please add the official number in script.js before accepting real orders.\n\n" +
            "No order has been submitted."
        );

        console.log("Prepared ZYNE order:", orderMessage);

        return;
    }

    // Open WhatsApp with order details

    const whatsappURL =
        "https://wa.me/" +
        WHATSAPP_NUMBER +
        "?text=" +
        encodeURIComponent(orderMessage);

    window.open(whatsappURL, "_blank", "noopener,noreferrer");

});


/* =====================================
   WHATSAPP CUSTOMER SERVICE ICON
===================================== */

document.getElementById("whatsapp-link").addEventListener("click", function(event) {

    event.preventDefault();

    if (!WHATSAPP_NUMBER) {

        alert(
            "ZYNE's WhatsApp number has not been added yet. Please check back later."
        );

        return;
    }

    const message = "Hello ZYNE! I would like to ask about your perfumes.";

    const whatsappURL =
        "https://wa.me/" +
        WHATSAPP_NUMBER +
        "?text=" +
        encodeURIComponent(message);

    window.open(whatsappURL, "_blank", "noopener,noreferrer");

});


/* =====================================
   FIND YOUR SCENT QUIZ
===================================== */

const quizContainer = document.getElementById("quiz-container");

let quizAnswers = {
    mood: "",
    fragrance: ""
};


// Start quiz

function startQuiz() {

    quizAnswers = {
        mood: "",
        fragrance: ""
    };

    showMoodQuestion();

}


// Question 1

function showMoodQuestion() {

    quizContainer.innerHTML = `

        <h3>How would you describe your personality?</h3>

        <p>Choose the option that represents you best.</p>

        <div class="quiz-options">

            <button type="button" data-mood="confident">
                Confident & Bold
            </button>

            <button type="button" data-mood="fresh">
                Fresh & Energetic
            </button>

            <button type="button" data-mood="elegant">
                Elegant & Classy
            </button>

            <button type="button" data-mood="sweet">
                Sweet & Romantic
            </button>

        </div>

    `;

}


// Question 2

function showFragranceQuestion() {

    quizContainer.innerHTML = `

        <h3>Which fragrance style do you prefer?</h3>

        <p>Choose the scent you would enjoy wearing.</p>

        <div class="quiz-options">

            <button type="button" data-fragrance="warm">
                Warm & Spicy
            </button>

            <button type="button" data-fragrance="citrus">
                Fresh & Citrusy
            </button>

            <button type="button" data-fragrance="floral">
                Floral & Sophisticated
            </button>

            <button type="button" data-fragrance="sweet">
                Sweet & Soft
            </button>

        </div>

        <button type="button" data-back="mood">
            ← Back
        </button>

    `;

}


// Show result

function showQuizResult() {

    let result = "why";

    if (
        quizAnswers.fragrance === "citrus" ||
        quizAnswers.mood === "fresh"
    ) {
        result = "citrus";

    } else if (
        quizAnswers.fragrance === "floral" ||
        quizAnswers.mood === "elegant"
    ) {
        result = "cocoé";

    } else if (
        quizAnswers.fragrance === "sweet" ||
        quizAnswers.mood === "sweet"
    ) {
        result = "delilah";
    }

    const product = products[result];

    quizContainer.innerHTML = `

        <p class="eyebrow">YOUR ZYNE MATCH</p>

        <h3>${product.name}</h3>

        <p>${product.description}</p>

        <h4>${formatPrice(product.price)} · 10ML</h4>

        <div class="quiz-result-buttons">

            <button type="button" data-add-result="${result}">
                Add to Cart +
            </button>

            <button type="button" data-restart>
                Try Again
            </button>

        </div>

    `;

}


// Quiz button interactions

quizContainer.addEventListener("click", function(event) {

    const moodButton = event.target.closest("[data-mood]");
    const fragranceButton = event.target.closest("[data-fragrance]");
    const backButton = event.target.closest("[data-back]");
    const addButton = event.target.closest("[data-add-result]");
    const restartButton = event.target.closest("[data-restart]");

    if (moodButton) {

        quizAnswers.mood = moodButton.dataset.mood;
        showFragranceQuestion();

    } else if (fragranceButton) {

        quizAnswers.fragrance = fragranceButton.dataset.fragrance;
        showQuizResult();

    } else if (backButton) {

        showMoodQuestion();

    } else if (addButton) {

        const productId = addButton.dataset.addResult;

        if (products[productId]) {

            if (!cart[productId]) {
                cart[productId] = 0;
            }

            if (cart[productId] < 99) {
                cart[productId]++;
                saveCart();
                updateCart();

                addButton.textContent = "Added ✓";
            } else {
                alert("Maximum quantity reached.");
            }
        }

    } else if (restartButton) {

        startQuiz();

    }

});


// Initial quiz screen

quizContainer.innerHTML = `

    <h3>Ready to discover your signature scent?</h3>

    <p>Answer two simple questions to find your ZYNE fragrance match.</p>

    <button type="button" id="start-quiz">
        Start Quiz
    </button>

`;

quizContainer.addEventListener("click", function(event) {

    if (event.target.id === "start-quiz") {
        startQuiz();
    }

});


/* =====================================
   INITIALIZE WEBSITE
===================================== */

updateCart();
