
// ==========================================
// VEYRA STORE - COMPLETE STORE SYSTEM
// Firebase + Products + Search + Cart + Arabic/English
// ==========================================

import { db } from "./firebase.js";

import {
    collection,
    getDocs,
    query,
    where
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ==========================================
// SETTINGS
// ==========================================

const WHATSAPP_NUMBER = "201029649224";

const PRODUCTS_COLLECTION = "products";

let products = [];
let currentLanguage = localStorage.getItem("veyra-language") || "en";
let cart = JSON.parse(localStorage.getItem("veyra-cart") || "[]");

// ==========================================
// ELEMENTS
// ==========================================

const productsGrid = document.getElementById("productsGrid");
const searchInput = document.getElementById("searchInput");

const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");

const checkoutBtn = document.getElementById("checkoutBtn");
const languageBtn = document.getElementById("languageBtn");

const menuBtn = document.getElementById("menuBtn");
const closeMenu = document.getElementById("closeMenu");
const sideMenu = document.getElementById("sideMenu");
const menuOverlay = document.getElementById("menuOverlay");

// ==========================================
// HELPERS
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function formatPrice(price) {
    return "$" + Number(price || 0).toFixed(2);
}

function saveCart() {
    localStorage.setItem("veyra-cart", JSON.stringify(cart));
}

function getProductName(product) {
    return currentLanguage === "ar"
        ? product.nameAr || product.nameEn
        : product.nameEn || product.nameAr;
}

// ==========================================
// LANGUAGE SYSTEM
// ==========================================

function applyLanguage() {
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir =
        currentLanguage === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-en][data-ar]").forEach(element => {
        element.textContent =
            currentLanguage === "ar"
                ? element.dataset.ar
                : element.dataset.en;
    });

    document.querySelectorAll("[data-en-placeholder]").forEach(element => {
        element.placeholder =
            currentLanguage === "ar"
                ? element.dataset.arPlaceholder
                : element.dataset.enPlaceholder;
    });

    if (languageBtn) {
        languageBtn.textContent =
            currentLanguage === "ar" ? "EN" : "AR";
    }

    renderProducts();
    renderCart();
}

function changeLanguage() {
    currentLanguage = currentLanguage === "en" ? "ar" : "en";

    localStorage.setItem("veyra-language", currentLanguage);

    applyLanguage();
}

if (languageBtn) {
    languageBtn.addEventListener("click", changeLanguage);
}

// ==========================================
// LOAD PRODUCTS FROM FIREBASE
// ==========================================

async function loadProducts() {
    if (!productsGrid) return;

    productsGrid.innerHTML =
        currentLanguage === "ar"
            ? "<p>جاري تحميل المنتجات...</p>"
            : "<p>Loading products...</p>";

    try {
        const productsQuery = query(
            collection(db, PRODUCTS_COLLECTION),
            where("active", "==", true)
        );

        const snapshot = await getDocs(productsQuery);

        products = snapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
        }));

        console.log("VEYRA Firebase connected successfully!");
        console.log("Products loaded:", products.length);

        renderProducts();
        renderCart();

    } catch (error) {
        console.error("Firebase products error:", error);

        productsGrid.innerHTML =
            currentLanguage === "ar"
                ? "<p>تعذر تحميل المنتجات. حاول مرة أخرى لاحقًا.</p>"
                : "<p>Could not load products. Please try again later.</p>";
    }
}

// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function renderProducts() {
    if (!productsGrid) return;

    const searchTerm = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const filteredProducts = products.filter(product => {
        const nameEn = (product.nameEn || "").toLowerCase();
        const nameAr = (product.nameAr || "").toLowerCase();

        return nameEn.includes(searchTerm) ||
               nameAr.includes(searchTerm);
    });

    if (filteredProducts.length === 0) {
        productsGrid.innerHTML =
            currentLanguage === "ar"
                ? "<p>لا توجد منتجات مطابقة.</p>"
                : "<p>No products found.</p>";

        return;
    }

    productsGrid.innerHTML = filteredProducts.map(product => {
        const name = getProductName(product);

        const category = product.category || "";

        const description = currentLanguage === "ar"
            ? product.descriptionAr || ""
            : product.descriptionEn || "";

        const buttonText =
            currentLanguage === "ar" ? "أضف للحقيبة" : "Add to Bag";

        return `
            <div class="product-card">

                <div class="product-image-wrap">
                    <img
                        src="${escapeHTML(product.image)}"
                        alt="${escapeHTML(name)}"
                        loading="lazy"
                        onerror="this.style.display='none'"
                    >
                </div>

                <div class="product-info">

                    <p class="product-category">
                        ${escapeHTML(category)}
                    </p>

                    <h3>${escapeHTML(name)}</h3>

                    <p class="product-description">
                        ${escapeHTML(description)}
                    </p>

                    <div class="product-bottom">

                        <span class="price">
                            ${formatPrice(product.price)}
                        </span>

                        <button
                            class="add-to-cart"
                            data-product-id="${escapeHTML(product.id)}"
                        >
                            ${buttonText}
                        </button>

                    </div>
                </div>
            </div>
        `;
    }).join("");
}

// ==========================================
// SEARCH
// ==========================================

if (searchInput) {
    searchInput.addEventListener("input", renderProducts);
}

// ==========================================
// ADD TO CART
// ==========================================

function addToCart(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item.productId === productId);

    if (existingItem) {
        existingItem.quantity = Number(existingItem.quantity || 1) + 1;
    } else {
        cart.push({
            productId: product.id,
            name: product.nameEn || product.nameAr,
            nameEn: product.nameEn || "",
            nameAr: product.nameAr || "",
            price: Number(product.price),
            quantity: 1
        });
    }

    saveCart();
    renderCart();
}

// Event delegation for dynamically generated product buttons
if (productsGrid) {
    productsGrid.addEventListener("click", event => {
        const button = event.target.closest(".add-to-cart");

        if (!button) return;

        addToCart(button.dataset.productId);

        const originalText = button.textContent;

        button.textContent =
            currentLanguage === "ar" ? "تمت الإضافة ✓" : "Added ✓";

        setTimeout(() => {
            button.textContent = originalText;
        }, 1000);
    });
}

// ==========================================
// CART DISPLAY
// ==========================================

function renderCart() {
    if (!cartItems) return;

    cart = cart.filter(item =>
        item &&
        Number.isFinite(Number(item.price)) &&
        Number(item.price) >= 0
    );

    let total = 0;
    let totalQuantity = 0;

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML =
            currentLanguage === "ar"
                ? "<p>حقيبتك فارغة حاليًا.</p>"
                : "<p>Your bag is currently empty.</p>";
    }

    cart.forEach((item, index) => {
        const quantity = Math.max(1, Number(item.quantity) || 1);
        const price = Number(item.price) || 0;

        total += price * quantity;
        totalQuantity += quantity;

        const name = currentLanguage === "ar"
            ? item.nameAr || item.nameEn || item.name
            : item.nameEn || item.name;

        const row = document.createElement("div");
        row.className = "cart-item";

        row.innerHTML = `
            <p>${escapeHTML(name)} - ${formatPrice(price)}</p>

            <div class="cart-controls">
                <button data-cart-action="increase" data-index="${index}">+</button>
                <span>${quantity}</span>
                <button data-cart-action="decrease" data-index="${index}">-</button>
                <button data-cart-action="remove" data-index="${index}">
                    ${currentLanguage === "ar" ? "حذف" : "Remove"}
                </button>
            </div>
        `;

        cartItems.appendChild(row);
    });

    if (cartTotal) {
        cartTotal.textContent = formatPrice(total);
    }

    if (cartCount) {
        cartCount.textContent = totalQuantity;
    }

    saveCart();
}

// ==========================================
// CART CONTROLS
// ==========================================

if (cartItems) {
    cartItems.addEventListener("click", event => {
        const button = event.target.closest("[data-cart-action]");

        if (!button) return;

        const index = Number(button.dataset.index);
        const action = button.dataset.cartAction;

        if (!cart[index]) return;

        if (action === "increase") {
            cart[index].quantity =
                (Number(cart[index].quantity) || 1) + 1;
        }

        if (action === "decrease") {
            cart[index].quantity =
                (Number(cart[index].quantity) || 1) - 1;

            if (cart[index].quantity <= 0) {
                cart.splice(index, 1);
            }
        }

        if (action === "remove") {
            cart.splice(index, 1);
        }

        saveCart();
        renderCart();
    });
}

// ==========================================
// WHATSAPP CHECKOUT
// ==========================================

if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
        if (cart.length === 0) {
            alert(
                currentLanguage === "ar"
                    ? "حقيبتك فارغة!"
                    : "Your bag is empty!"
            );

            return;
        }

        let total = 0;

        let message = currentLanguage === "ar"
            ? "مرحبًا، أريد طلب المنتجات التالية من VEYRA:\n\n"
            : "Hello, I would like to order from VEYRA:\n\n";

        cart.forEach((item, index) => {
            const quantity = Math.max(1, Number(item.quantity) || 1);
            const price = Number(item.price) || 0;

            const name = currentLanguage === "ar"
                ? item.nameAr || item.nameEn || item.name
                : item.nameEn || item.name;

            total += price * quantity;

            message += `${index + 1}. ${name}\n`;
            message += `Quantity: ${quantity}\n`;
            message += `Price: ${formatPrice(price)}\n\n`;
        });

        message +=
            (currentLanguage === "ar" ? "الإجمالي: " : "Total: ") +
            formatPrice(total);

        message += currentLanguage === "ar"
            ? "\n\nبرجاء تأكيد الطلب والتواصل معي."
            : "\n\nPlease confirm my order and contact me.";

        const whatsappURL =
            `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

        window.open(whatsappURL, "_blank", "noopener,noreferrer");
    });
}

// ==========================================
// SIDE MENU
// ==========================================

function openMenu() {
    if (sideMenu) sideMenu.classList.add("active");
    if (menuOverlay) menuOverlay.classList.add("active");
}

function closeSideMenu() {
    if (sideMenu) sideMenu.classList.remove("active");
    if (menuOverlay) menuOverlay.classList.remove("active");
}

if (menuBtn) {
    menuBtn.addEventListener("click", openMenu);
}

if (closeMenu) {
    closeMenu.addEventListener("click", closeSideMenu);
}

if (menuOverlay) {
    menuOverlay.addEventListener("click", closeSideMenu);
}

if (sideMenu) {
    sideMenu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeSideMenu);
    });
}

// ==========================================
// INITIALIZE STORE
// ==========================================

applyLanguage();
renderCart();
loadProducts();

console.log("VEYRA Store System Loaded Successfully!");
