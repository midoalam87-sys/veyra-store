
// VEYRA Language System

const languageBtn = document.getElementById("languageBtn");

function changeLanguage(lang) {
  document.documentElement.lang = lang;

  document.documentElement.dir =
    lang === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-en]").forEach(element => {
    element.textContent =
      lang === "ar"
        ? element.dataset.ar
        : element.dataset.en;
  });

  languageBtn.textContent =
    lang === "ar" ? "EN" : "AR";

  localStorage.setItem("veyra-language", lang);
}

languageBtn.addEventListener("click", function () {
  const currentLang = document.documentElement.lang;

  changeLanguage(currentLang === "en" ? "ar" : "en");
});

const savedLanguage =
  localStorage.getItem("veyra-language") || "en";

changeLanguage(savedLanguage);

console.log("VEYRA language system is ready!");
// VEYRA Product Search

const searchInput = document.getElementById("searchInput");
const productCards = document.querySelectorAll(".product-card");

searchInput.addEventListener("input", function () {
    const searchText = this.value.toLowerCase().trim();

    productCards.forEach(card => {
        const productName = card.textContent.toLowerCase();

        card.style.display = productName.includes(searchText)
            ? ""
            : "none";
    });
});

// Search placeholder translation
function updateSearchPlaceholder() {
    const lang = document.documentElement.lang;

    searchInput.placeholder = lang === "ar"
        ? "ابحث عن المنتجات..."
        : "Search products...";
}
// VEYRA Shopping Cart

let cart = [];

const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

document.querySelectorAll(".add-to-cart").forEach(button => {
    button.addEventListener("click", function () {
        const name = this.dataset.name;
        const price = Number(this.dataset.price);

        cart.push({ name, price });

        updateCart();
    });
});

function updateCart() {
    cartCount.textContent = cart.length;

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.textContent = "Your cart is empty";
    }

    let total = 0;

cart.forEach((item, index) => {
    total += item.price;

    const product = document.createElement("div");

    product.innerHTML = `
        <p>${item.name} - $${item.price}</p>
        <button onclick="removeFromCart(${index})">Remove</button>
    `;

    cartItems.appendChild(product);
});
    });

    cartTotal.textContent = total.toFixed(2);
}
updateSearchPlaceholder();

languageBtn.addEventListener("click", updateSearchPlaceholder);

console.log("VEYRA search is ready!");
// Remove Product From Cart

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
}
