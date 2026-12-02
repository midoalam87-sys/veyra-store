
// ==========================================
// VEYRA STORE - FIREBASE CONNECTION
// ==========================================

import { db } from "./firebase.js";

import {
    collection,
    getDocs,
    query,
    where
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

async function testFirebaseConnection() {
    try {
        const productsQuery = query(
            collection(db, "products"),
            where("active", "==", true)
        );

        const snapshot = await getDocs(productsQuery);

        console.log("VEYRA Firebase connected successfully!");
        console.log("Active products in database:", snapshot.size);

    } catch (error) {
        console.error("Firebase connection error:", error);
    }
}


// ==========================================
// LANGUAGE SYSTEM
// ==========================================

const languageBtn = document.getElementById("languageBtn");
const searchInput = document.getElementById("searchInput");

function getCurrentLanguage() {
    return document.documentElement.lang || "en";
}

function changeLanguage(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-en][data-ar]").forEach(element => {
        element.textContent = lang === "ar"
            ? element.dataset.ar
            : element.dataset.en;
    });

    languageBtn.textContent = lang === "ar" ? "EN" : "AR";

    searchInput.placeholder = lang === "ar"
        ? searchInput.dataset.arPlaceholder
        : searchInput.dataset.enPlaceholder;

    localStorage.setItem("veyra-language", lang);

    updateCart();
}

languageBtn.addEventListener("click", function () {
    changeLanguage(getCurrentLanguage() === "en" ? "ar" : "en");
});


// ==========================================
// PRODUCT TRANSLATIONS
// ==========================================

const productTranslations = {
    "Elegant Dress": "فستان أنيق",
    "Classic T-Shirt": "تيشيرت كلاسيك",
    "Premium Hoodie": "هودي فاخر",
    "Sport Sneakers": "حذاء رياضي",
    "Luxury Bag": "حقيبة فاخرة",
    "Classic Watch": "ساعة كلاسيكية"
};


// ==========================================
// PRODUCT SEARCH
// ==========================================

const productCards = document.querySelectorAll(".product-card");

searchInput.addEventListener("input", function () {
    const searchText = this.value.toLowerCase().trim();

    productCards.forEach(card => {
        const productName = card.textContent.toLowerCase();

        const translatedName = Object.values(productTranslations)
            .join(" ")
            .toLowerCase();

        const matches = productName.includes(searchText) ||
            translatedName.includes(searchText);

        card.style.display = matches ? "" : "none";
    });
});


// ==========================================
// SHOPPING CART
// ==========================================

let cart = [];

try {
    cart = JSON.parse(localStorage.getItem("veyra-cart")) || [];

    if (!Array.isArray(cart)) {
        cart = [];
    }
} catch (error) {
    cart = [];
}

const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");


// ==========================================
// ADD TO CART
// ==========================================

document.querySelectorAll(".add-to-cart").forEach(button => {
    button.addEventListener("click", function () {

        const name = this.dataset.name;
        const price = Number(this.dataset.price);

        if (!name || !Number.isFinite(price) || price < 0) {
            alert("Product information is invalid.");
            return;
        }

        const existingProduct = cart.find(item => item.name === name);

        if (existingProduct) {
            existingProduct.quantity =
                (Number(existingProduct.quantity) || 1) + 1;
        } else {
            cart.push({
                name: name,
                price: price,
                quantity: 1
            });
        }

        updateCart();
    });
});


// ==========================================
// UPDATE CART
// ==========================================

function updateCart() {

    localStorage.setItem("veyra-cart", JSON.stringify(cart));

    const lang = getCurrentLanguage();

    const totalQuantity = cart.reduce((sum, item) => {
        return sum + (Number(item.quantity) || 1);
    }, 0);

    cartCount.textContent = totalQuantity;

    cartItems.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-cart";

        emptyMessage.textContent = lang === "ar"
            ? "سلة التسوق فارغة"
            : "Your shopping bag is empty";

        cartItems.appendChild(emptyMessage);
    }

    cart.forEach((item, index) => {

        const price = Number(item.price) || 0;
        const quantity = Number(item.quantity) || 1;
        const subtotal = price * quantity;

        total += subtotal;

        const displayName = lang === "ar"
            ? (productTranslations[item.name] || item.name)
            : item.name;

        const product = document.createElement("div");
        product.className = "cart-item";

        const details = document.createElement("div");

        const nameElement = document.createElement("p");
        nameElement.className = "cart-item-name";
        nameElement.textContent = displayName;

        const priceElement = document.createElement("p");
        priceElement.className = "cart-item-price";
        priceElement.textContent =
            `$${price.toFixed(2)} × ${quantity}`;

        details.appendChild(nameElement);
        details.appendChild(priceElement);

        const actions = document.createElement("div");
        actions.className = "cart-actions";

        const minusBtn = document.createElement("button");
        minusBtn.textContent = "−";
        minusBtn.type = "button";
        minusBtn.addEventListener("click", () => {
            changeQuantity(index, -1);
        });

        const quantityElement = document.createElement("span");
        quantityElement.textContent = quantity;

        const plusBtn = document.createElement("button");
        plusBtn.textContent = "+";
        plusBtn.type = "button";
        plusBtn.addEventListener("click", () => {
            changeQuantity(index, 1);
        });

        const removeBtn = document.createElement("button");
        removeBtn.className = "remove-btn";
        removeBtn.type = "button";

        removeBtn.textContent = lang === "ar" ? "حذف" : "Remove";

        removeBtn.addEventListener("click", () => {
            removeFromCart(index);
        });

        actions.appendChild(minusBtn);
        actions.appendChild(quantityElement);
        actions.appendChild(plusBtn);
        actions.appendChild(removeBtn);

        product.appendChild(details);
        product.appendChild(actions);

        cartItems.appendChild(product);
    });

    cartTotal.textContent = total.toFixed(2);
}


// ==========================================
// CHANGE QUANTITY
// ==========================================

function changeQuantity(index, amount) {

    if (!cart[index]) return;

    cart[index].quantity =
        (Number(cart[index].quantity) || 1) + amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    updateCart();
}


// ==========================================
// REMOVE PRODUCT
// ==========================================

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
}


// ==========================================
// CART BUTTON
// ==========================================

document.getElementById("cartBtn").addEventListener("click", function () {
    document.getElementById("cart").scrollIntoView({
        behavior: "smooth"
    });
});


// ==========================================
// WHATSAPP CHECKOUT
// ==========================================

document.getElementById("checkoutBtn").addEventListener("click", function () {

    const lang = getCurrentLanguage();

    if (cart.length === 0) {
        alert(lang === "ar"
            ? "سلة التسوق فارغة!"
            : "Your shopping bag is empty!");

        return;
    }

    let message = lang === "ar"
        ? "مرحباً VEYRA! أريد تأكيد الطلب:\n\n"
        : "Hello VEYRA! I want to place an order:\n\n";

    let total = 0;

    cart.forEach(item => {

        const name = lang === "ar"
            ? (productTranslations[item.name] || item.name)
            : item.name;

        const price = Number(item.price) || 0;
        const quantity = Number(item.quantity) || 1;
        const subtotal = price * quantity;

        total += subtotal;

        message += `${name} - ${
            lang === "ar" ? "الكمية" : "Quantity"
        }: ${quantity} - $${subtotal.toFixed(2)}\n`;
    });

    message += `\n${
        lang === "ar" ? "الإجمالي" : "Total"
    }: $${total.toFixed(2)}`;

    const whatsappURL =
        "https://wa.me/201029649224?text=" +
        encodeURIComponent(message);

    window.open(whatsappURL, "_blank", "noopener,noreferrer");
});


// ==========================================
// SIDE MENU
// ==========================================

const menuBtn = document.getElementById("menuBtn");
const closeMenu = document.getElementById("closeMenu");
const sideMenu = document.getElementById("sideMenu");
const menuOverlay = document.getElementById("menuOverlay");

function closeSideMenu() {
    sideMenu.classList.remove("active");
    menuOverlay.classList.remove("active");
}

menuBtn.addEventListener("click", function () {
    sideMenu.classList.add("active");
    menuOverlay.classList.add("active");
});

closeMenu.addEventListener("click", closeSideMenu);

menuOverlay.addEventListener("click", closeSideMenu);

sideMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeSideMenu);
});


// ==========================================
// INITIALIZE
// ==========================================

const savedLanguage =
    localStorage.getItem("veyra-language") || "en";

changeLanguage(savedLanguage);

updateCart();

testFirebaseConnection();

console.log("VEYRA Store is ready!");
