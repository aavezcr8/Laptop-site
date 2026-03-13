const params = new URLSearchParams(window.location.search);
const id = params.get("id");

let currentProduct = null;   // ⭐ Global variable

fetch(`http://localhost:5000/product/${id}`)
    .then(res => res.json())
    .then(p => {

        currentProduct = p;   // ⭐ STORE PRODUCT HERE

        document.getElementById("productImage").src =
            `http://localhost:5000/uploads/${p.image}`;

        document.getElementById("productName").innerText = p.name;
        document.getElementById("productDesc").innerText = p.description;

        document.getElementById("offerPrice").innerText =
            p.offer_price || p.price;

        document.getElementById("realPrice").innerText =
            p.offer_price ? `₹${p.price}` : "";

        // ===== SPECIFICATIONS =====
        let specHTML = "";

        if (p.specifications) {
            for (let key in p.specifications) {
                specHTML += `
                    <div class="spec-row">
                        <span>${key}</span>
                        <span>${p.specifications[key]}</span>
                    </div>
                `;
            }
        } else {
            specHTML = "<p>No specifications available</p>";
        }

        document.getElementById("specContainer").innerHTML = specHTML;
    })
    .catch(err => console.error(err));

//========== FEATURED PRODUCTS =================

fetch("http://localhost:5000/user/laptops")
    .then(res => res.json())
    .then(data => {

        let html = "";

        // sirf 4 products dikhao
        data.slice(0, 4).forEach(p => {
            html += `
                <div class="product-card" onclick="openProduct(${p.id})">

                  <div class="wishlist" onclick="addToWishlist(event, ${p.id})">♡</div>

                    <div class="product-image">
                        <img src="http://localhost:5000/uploads/${p.image}">
                    </div>

                    <div class="product-info">
                        <h3>${p.name}</h3>

                        <div class="rating">
                            ★★★★☆ <span>4.5</span>
                        </div>

                        <div class="price-row">
                            <span class="price">
                                ₹${p.offer_price || p.price}
                            </span>
                            <button class="card-buy-btn" id="buyBtn">Buy now</button>

                        </div>
                    </div>

                </div>
            `;
        });

        document.getElementById("featuredList").innerHTML = html;
    });
function addToCart() {

    if (!currentProduct) {
        alert("Product not loaded");
        return;
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const existing = cart.find(p => p.id === currentProduct.id);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({
            id: currentProduct.id,
            name: currentProduct.name,
            price: currentProduct.offer_price || currentProduct.price,
            image: currentProduct.image,
            qty: 1
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    // ⭐ REDIRECT HERE
    window.location.href = "cart.html";
}


function addToWishlist(event, id) {
    event.stopPropagation(); // card click rokne ke liye

    let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

    // duplicate avoid
    if (wishlist.find(item => item.id == id)) {
        alert("Already in wishlist ❤️");
        return;
    }

    fetch(`http://localhost:5000/product/${id}`)
        .then(res => res.json())
        .then(p => {
            wishlist.push({
                id: p.id,
                name: p.name,
                price: p.offer_price || p.price,
                image: p.image
            });

            localStorage.setItem("wishlist", JSON.stringify(wishlist));
            alert("Added to wishlist ❤️");
            window.location.href = "wishlist.html";
        });
}
function buyNow(id) {
    window.location.href = `cart.html?id=${productId}`;

}


// redirect function
function openProduct(id) {
    window.location.href = `product.html?id=${id}`;
}