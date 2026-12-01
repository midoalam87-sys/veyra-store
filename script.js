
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

function updateSearchPlaceholder() {
    const lang = document.documentElement.lang;
    searchInput.placeholder = lang === "ar"
        ? "ابحث عن المنتجات..."
        : "Search products...";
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
        }

        updateCart();
    });
});

function updateCart() {
    localStorage.setItem("veyra-cart", JSON.stringify(cart));

    cartCount.textContent = cart.length;
    cartItems.innerHTML = "";

    let total = 0;

    cart.forEach((item, index) => {
        const price = Number(item.price) || 0;
        const quantity = Number(item.quantity) || 1;

        total += price * quantity;

        const product = document.createElement("div");

        product.innerHTML = `
            <p>${item.name} - $${price.toFixed(2)} × ${quantity}</p>
            <button onclick="changeQuantity(${index}, 1)">+</button>
            <button onclick="changeQuantity(${index}, -1)">-</button>
            <button onclick="removeFromCart(${index})">Remove</button>
        `;

        cartItems.appendChild(product);
    });

    if (cart.length === 0) {
        cartItems.textContent = "Your cart is empty";
    }

    cartTotal.textContent = total.toFixed(2);
}

function changeQuantity(index, amount) {
    cart[index].quantity = (Number(cart[index].quantity) || 1) + amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    updateCart();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
}


// VEYRA WhatsApp Checkout

document.getElementById("checkoutBtn").addEventListener("click", function () {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    let message = "Hello VEYRA! I want to place an order:\n\n";
    let total = 0;

    cart.forEach(item => {
        const name = item.name || "Product";
        const price = Number(item.price) || 0;
        const quantity = Number(item.quantity) || 1;
        const subtotal = price * quantity;

        total += subtotal;

        message += `${name} - Quantity: ${quantity} - $${subtotal.toFixed(2)}\n`;
    });

    message += `\nTotal: $${total.toFixed(2)}`;

    const whatsappURL =
        "https://wa.me/201029649224?text=" + encodeURIComponent(message);

    window.open(whatsappURL, "_blank");
});

updateCart();

console.log("VEYRA is ready!");
// VEYRA Side Menu

const menuBtn = document.getElementById("menuBtn");
const closeMenu = document.getElementById("closeMenu");
const sideMenu = document.getElementById("sideMenu");
const menuOverlay = document.getElementById("menuOverlay");
menuBtn.addEventListener("click", function () {
    sideMenu.classList.add("active");
    menuOverlay.classList.add("active");
});    sideMenu.classList.add("active");
});

closeMenu.addEventListener("click", function () {
    sideMenu.classList.remove("active");
    menuOverlay.classList.remove("active");
});

sideMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", function () {
        sideMenu.classList.remove("active");
        menuOverlay.classList.remove("active");
    });
});

menuOverlay.addEventListener("click", function () {
    sideMenu.classList.remove("active");
    menuOverlay.classList.remove("active");
});
