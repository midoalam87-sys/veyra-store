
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

updateSearchPlaceholder();

languageBtn.addEventListener("click", updateSearchPlaceholder);

console.log("VEYRA search is ready!");
