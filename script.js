
// VEYRA Language System

const languageBtn = document.getElementById("languageBtn");
const searchInput = document.getElementById("searchInput");

function changeLanguage(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-en]").forEach(element => {
        element.textContent = lang === "ar"
            ? element.dataset.ar
            : element.dataset.en;
    });

    languageBtn.textContent = lang === "ar" ? "EN" : "AR";
    localStorage.setItem("veyra-language", lang);

    updateSearchPlaceholder();
}

languageBtn.addEventListener("click", function () {
    const currentLang = document.documentElement.lang;
    changeLanguage(currentLang === "en" ? "ar" : "en");
});

const savedLanguage = localStorage.getItem("veyra-language") || "en";
changeLanguage(savedLanguage);
// VEYRA Product Search

const productCards = document.querySelectorAll(".product-card");

searchInput.addEventListener("input", function () {
    const searchText = this.value.toLowerCase().trim();

    productCards.forEach(card => {
        const productName = card.textContent.toLowerCase();
        card.style.display = productName.includes(searchText) ? "" : "none";
    });
});

function updateSearchPlaceholder() {
    const lang = document.documentElement.lang;

    searchInput.placeholder = lang === "ar"
        ? "ابحث عن المنتجات..."
        : "Search products...";
}

// VEYRA Shopping Cart

let cart = JSON.parse(localStorage.getItem("veyra-cart")) || [];
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

document.querySelectorAll(".add-to-cart").forEach(button => {
    button.addEventListener("click", function () {
        const name = this.dataset.name;
        const price = Number(this.dataset.price);

const existingProduct = cart.find(item => item.name === name);

if (existingProduct) {
    existingProduct.quantity++;
} else {
    cart.push({ name, price, quantity: 1 });
}        updateCart();
    });
});

function updateCart() {localStorage.setItem("veyra-cart", JSON.stringify(cart));
    cartCount.textContent = cart.length;
    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.textContent = "Your cart is empty";
    }

    let total = 0;

    cart.forEach((item, index) => {
total += item.price * (item.quantity || 1);
        const product = document.createElement("div");
       product.innerHTML = `
    <p>${item.name} - $${item.price.toFixed(2)} × ${item.quantity || 1}</p>
    <button onclick="changeQuantity(${index}, 1)">+</button>
    <button onclick="changeQuantity(${index}, -1)">-</button>
    <button onclick="removeFromCart(${index})">Remove</button>
`;

        cartItems.appendChild(product);
    });

    cartTotal.textContent = total.toFixed(2);
}

// Remove Product From Cart
function changeQuantity(index, amount) {
    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    updateCart();
}
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
}
updateCart();
document.getElementById("checkoutBtn").addEventListener("click", function () {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    let message = "Hello VEYRA! I want to place an order:\n\n";

    cart.forEach(item => {
        message += `${item.name} - Quantity: ${item.quantity} - $${(item.price * item.quantity).toFixed(2)}\n`;
    });

    message += `\nTotal: $${cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}`;

    const whatsappURL = "https://wa.me/201029649224?text=" + encodeURIComponent(message);

    window.open(whatsappURL, "_blank");
});    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    alert("Your order is ready!");
});
console.log("VEYRA is ready!");
