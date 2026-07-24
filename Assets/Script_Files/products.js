
const PRODUCTS_URL = "./Assets/Data/products.json";
const CART_KEY = "justHerPatisserieCart";

function getCart() {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(productId) {
    fetch(PRODUCTS_URL)
        .then(response => response.json())
        .then(products => {
            const product = products.find(item => item.id === productId);
            if (!product) return;

            const cart = getCart();
            const existing = cart.find(item => item.id === productId);

            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({ ...product, quantity: 1 });
            }

            saveCart(cart);
            updateCartCount();
            alert(`${product.name} added to cart!`);
        });
}

function updateCartCount() {
    const countElement = document.getElementById("cart-count");
    if (!countElement) return;

    const total = getCart().reduce((sum, item) => sum + item.quantity, 0);
    countElement.textContent = total;
}

function loadProducts(category, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    fetch(PRODUCTS_URL)
        .then(response => response.json())
        .then(products => {
            const filteredProducts = category === "all"
                ? products
                : products.filter(product => product.category === category);

            container.innerHTML = filteredProducts.map(product => `
                <div class="col">
                    <div class="card h-100">
                        <img src="./Assets/Images/${product.image}"
                             class="card-img-top"
                             alt="${product.name}">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title">${product.emoji} ${product.name}</h5>
                            <p class="card-text flex-grow-1">${product.description}</p>
                            <p class="fw-bold">₹${product.price}</p>
                            <button class="btn btn-primary mt-auto"
                                    onclick="addToCart(${product.id})">
                                Add To Cart
                            </button>
                        </div>
                    </div>
                </div>
            `).join("");
        });
}

function displayCart() {
    const container = document.getElementById("cart-container");
    const totalElement = document.getElementById("cart-total");
    if (!container) return;

    const cart = getCart();

    if (cart.length === 0) {
        container.innerHTML = "<p class='text-center'>Your cart is empty.</p>";
        if (totalElement) totalElement.textContent = "₹0";
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="card mb-3 p-3">
            <div class="row align-items-center">
                <div class="col-md-2">
                    <img src="./Assets/Images/${item.image}"
                         class="img-fluid rounded"
                         alt="${item.name}">
                </div>
                <div class="col-md-4">
                    <h5>${item.name}</h5>
                    <p>₹${item.price}</p>
                </div>
                <div class="col-md-3">
                    <button class="btn btn-sm btn-secondary"
                            onclick="changeQuantity(${item.id}, -1)">−</button>
                    <span class="mx-3">${item.quantity}</span>
                    <button class="btn btn-sm btn-secondary"
                            onclick="changeQuantity(${item.id}, 1)">+</button>
                </div>
                <div class="col-md-2">
                    <strong>₹${item.price * item.quantity}</strong>
                </div>
                <div class="col-md-1">
                    <button class="btn btn-danger btn-sm"
                            onclick="removeFromCart(${item.id})">×</button>
                </div>
            </div>
        </div>
    `).join("");

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (totalElement) totalElement.textContent = `₹${total}`;
}

function changeQuantity(productId, change) {
    const cart = getCart();
    const item = cart.find(product => product.id === productId);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        const updatedCart = cart.filter(product => product.id !== productId);
        saveCart(updatedCart);
    } else {
        saveCart(cart);
    }

    displayCart();
    updateCartCount();
}

function removeFromCart(productId) {
    const updatedCart = getCart().filter(product => product.id !== productId);
    saveCart(updatedCart);
    displayCart();
    updateCartCount();
}

document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    displayCart();
});
