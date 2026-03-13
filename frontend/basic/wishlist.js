const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
let html = "";

wishlist.forEach(p => {
    html += `
        <div class="product-card">

            <!-- REMOVE BUTTON -->
            <span class="remove-btn" onclick="removeFromWishlist(${p.id})">✖</span>

            <div class="product-image">
                <img src="http://localhost:5000/uploads/${p.image}">
            </div>

            <div class="product-info">
                <h3>${p.name}</h3>

                <div class="price-row">
                    <span class="price">₹${p.price}</span>
                </div>

                <div style="display:flex; gap:10px; margin-top:10px">
                    <button onclick="addToCartFromWishlist(${p.id})">
                        Add to Cart
                    </button>
                    <button onclick="buyNow(${p.id})">
                        Buy Now
                    </button>
                </div>

            </div>
        </div>
    `;
});

/* 🔥 THIS LINE WAS MISSING */
document.getElementById("wishlistContainer").innerHTML = html;


// ================= REMOVE =================
function removeFromWishlist(id) {
    let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    wishlist = wishlist.filter(p => p.id != id);
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    location.reload();
}
function addToCartFromWishlist(id) {

    let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const product = wishlist.find(p => p.id == id);
    if (!product) return;

    const existing = cart.find(p => p.id == id);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({
            ...product,
            qty: 1   // 🔥 IMPORTANT LINE
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    // optional: remove from wishlist
    wishlist = wishlist.filter(p => p.id != id);
    localStorage.setItem("wishlist", JSON.stringify(wishlist));

    window.location.href = "cart.html";
}
