
import { auth, db } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


// ======================================
// VEYRA ADMIN SETTINGS
// ======================================

const ADMIN_UID = "SE4VmGCsfZWFKCdYc1USlNPaRVa2";

let editingProductId = null;

const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");

const loginMessage = document.getElementById("loginMessage");
const statusMessage = document.getElementById("statusMessage");

const productForm = document.getElementById("productForm");
const productList = document.getElementById("productList");


// ======================================
// LOGIN
// ======================================

document.getElementById("loginBtn").addEventListener("click", async () => {

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    if (!email || !password) {
        loginMessage.textContent = "Enter email and password.";
        return;
    }

    const button = document.getElementById("loginBtn");
    button.disabled = true;
    button.textContent = "Signing in...";

    try {
        await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
        loginMessage.textContent = "Login failed: " + error.message;
    } finally {
        button.disabled = false;
        button.textContent = "Sign In";
    }
});


// ======================================
// AUTHENTICATION CHECK
// ======================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        loginSection.style.display = "block";
        dashboard.style.display = "none";
        return;
    }

    if (user.uid !== ADMIN_UID) {
        alert("Access denied. You are not the store administrator.");

        await signOut(auth);
        return;
    }

    loginSection.style.display = "none";
    dashboard.style.display = "block";

    await loadProducts();
});


// ======================================
// LOGOUT
// ======================================

document.getElementById("logoutBtn").addEventListener("click", async () => {
    await signOut(auth);
});


// ======================================
// PRODUCT FORM
// ======================================

productForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const user = auth.currentUser;

    if (!user || user.uid !== ADMIN_UID) {
        statusMessage.textContent = "Unauthorized access.";
        return;
    }

    const nameEn = document.getElementById("productNameEn").value.trim();
    const nameAr = document.getElementById("productNameAr").value.trim();
    const price = Number(document.getElementById("productPrice").value);
    const category = document.getElementById("productCategory").value;
    const image = document.getElementById("productImage").value.trim();

    const descriptionEn =
        document.getElementById("productDescriptionEn").value.trim();

    const descriptionAr =
        document.getElementById("productDescriptionAr").value.trim();

    const active =
        document.getElementById("productActive").value === "true";

    if (!nameEn || !nameAr || !image ||
        !Number.isFinite(price) || price < 0) {

        statusMessage.textContent = "Please check the product information.";
        return;
    }

    let imageURL;

    try {
        imageURL = new URL(image);

        if (imageURL.protocol !== "https:") {
            throw new Error("HTTPS required");
        }
    } catch {
        statusMessage.textContent = "Please enter a valid HTTPS image URL.";
        return;
    }

    const productData = {
        nameEn,
        nameAr,
        price,
        category,
        image,
        descriptionEn,
        descriptionAr,
        active,
        updatedAt: serverTimestamp()
    };

    const saveButton = document.getElementById("saveProductBtn");

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {

        if (editingProductId) {

            await updateDoc(
                doc(db, "products", editingProductId),
                productData
            );

            statusMessage.textContent = "Product updated successfully!";

        } else {

            productData.createdAt = serverTimestamp();

            await addDoc(
                collection(db, "products"),
                productData
            );

            statusMessage.textContent = "Product added successfully!";
        }

        resetForm();
        await loadProducts();

    } catch (error) {

        console.error(error);

        statusMessage.textContent =
            "Error saving product: " + error.message;

    } finally {

        saveButton.disabled = false;
        saveButton.textContent = "Save Product";
    }
});


// ======================================
// LOAD PRODUCTS
// ======================================

async function loadProducts() {

    productList.textContent = "Loading products...";

    try {

        const snapshot = await getDocs(
            collection(db, "products")
        );

        productList.innerHTML = "";

        if (snapshot.empty) {
            productList.textContent = "No products added yet.";
            return;
        }

        snapshot.forEach((productDocument) => {

            const product = productDocument.data();
            const productId = productDocument.id;

            const row = document.createElement("div");
            row.className = "product-row";

            const info = document.createElement("div");
            info.className = "product-info";

            const image = document.createElement("img");
            image.src = product.image || "";
            image.alt = product.nameEn || "Product";
            image.loading = "lazy";

            image.onerror = () => {
                image.style.display = "none";
            };

            const details = document.createElement("div");

            const name = document.createElement("strong");
            name.textContent = product.nameEn || "Unnamed product";

            const price = document.createElement("p");
            price.textContent = "$" + Number(product.price || 0).toFixed(2);

            const status = document.createElement("p");
            status.textContent = product.active ? "Active" : "Hidden";

            details.appendChild(name);
            details.appendChild(price);
            details.appendChild(status);

            info.appendChild(image);
            info.appendChild(details);

            const actions = document.createElement("div");
            actions.className = "product-actions";

            const editButton = document.createElement("button");
            editButton.className = "secondary";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", () => {
                editProduct(productId, product);
            });

            const deleteButton = document.createElement("button");
            deleteButton.className = "danger";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteProduct(productId, product.nameEn);
            });

            actions.appendChild(editButton);
            actions.appendChild(deleteButton);

            row.appendChild(info);
            row.appendChild(actions);

            productList.appendChild(row);
        });

    } catch (error) {

        console.error(error);

        productList.textContent =
            "Could not load products: " + error.message;
    }
}


// ======================================
// EDIT PRODUCT
// ======================================

function editProduct(id, product) {

    editingProductId = id;

    document.getElementById("productNameEn").value =
        product.nameEn || "";

    document.getElementById("productNameAr").value =
        product.nameAr || "";

    document.getElementById("productPrice").value =
        product.price ?? "";

    document.getElementById("productCategory").value =
        product.category || "Women";

    document.getElementById("productImage").value =
        product.image || "";

    document.getElementById("productDescriptionEn").value =
        product.descriptionEn || "";

    document.getElementById("productDescriptionAr").value =
        product.descriptionAr || "";

    document.getElementById("productActive").value =
        String(product.active === true);

    document.getElementById("formTitle").textContent =
        "Edit Product";

    document.getElementById("saveProductBtn").textContent =
        "Update Product";

    document.getElementById("cancelEditBtn").style.display =
        "inline-block";

    statusMessage.textContent = "Editing: " + (product.nameEn || "");

    productForm.scrollIntoView({ behavior: "smooth" });
}


// ======================================
// DELETE PRODUCT
// ======================================

async function deleteProduct(id, name) {

    const confirmed = confirm(
        `Are you sure you want to delete ${name || "this product"}?`
    );

    if (!confirmed) return;

    try {

        await deleteDoc(doc(db, "products", id));

        statusMessage.textContent = "Product deleted successfully!";

        if (editingProductId === id) {
            resetForm();
        }

        await loadProducts();

    } catch (error) {

        console.error(error);

        statusMessage.textContent =
            "Error deleting product: " + error.message;
    }
}


// ======================================
// RESET FORM
// ======================================

function resetForm() {

    productForm.reset();

    editingProductId = null;

    document.getElementById("formTitle").textContent =
        "Add New Product";

    document.getElementById("saveProductBtn").textContent =
        "Save Product";

    document.getElementById("cancelEditBtn").style.display =
        "none";
}


// ======================================
// CANCEL EDIT
// ======================================

document.getElementById("cancelEditBtn").addEventListener("click", () => {

    resetForm();

    statusMessage.textContent = "";
});

console.log("VEYRA Admin System Loaded");
