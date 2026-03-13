/* ================= CART LOGIC ================= */

const cart = JSON.parse(localStorage.getItem("cart")) || [];
let html = "";
let subtotal = 0;

cart.forEach(p => {

    const qty = p.qty || 1;
    const price = Number(p.price);

    subtotal += price * qty;

   html += `
<div class="cart-row">
    <div class="product-col">
        <img src="http://localhost:5000/uploads/${p.image}">
        <div>
            <h4>${p.name}</h4>
            <button onclick="removeFromCart(${p.id})" class="remove-btn">Remove</button>
        </div>
    </div>

    <div class="price-col">₹${price}</div>

    <div class="qty-col">
        <button onclick="updateQty(${p.id}, -1)">−</button>
        <span>${qty}</span>
        <button onclick="updateQty(${p.id}, 1)">+</button>
    </div>

    <div class="subtotal-col">₹${(price * qty).toFixed(2)}</div>
</div>
`;
});

document.getElementById("cartContainer").innerHTML = html;

/* ================= PRICING ================= */

let gst = subtotal * 0.18;
let delivery = subtotal > 499 ? 0 : 40;
let total = subtotal + gst + delivery;

document.getElementById("subtotal").innerText = "₹" + subtotal.toFixed(2);
document.getElementById("gstAmount").innerText = "₹" + gst.toFixed(2);
document.getElementById("deliveryCharge").innerText =
    delivery === 0 ? "FREE" : "₹" + delivery;
document.getElementById("totalPrice").innerText =
    "₹" + total.toFixed(2);

/* ================= REMOVE ================= */

function removeFromCart(id) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart = cart.filter(p => p.id != id);
    localStorage.setItem("cart", JSON.stringify(cart));
    location.reload();
}

/* ================= PAYMENT ================= */
function goToPayment() {

    const address = localStorage.getItem("selectedAddress");

    if (!address) {
        alert("Please select delivery address");
        return;
    }

    // total already calculated hai
    localStorage.setItem("finalAmount", total);

    window.location.href = "payment.html";
}
/* ================= ADDRESS DROPDOWN ================= */
function loadAddresses() {

    const addresses = JSON.parse(localStorage.getItem("addresses")) || [];
    const selected = JSON.parse(localStorage.getItem("selectedAddress"));

    const list = document.getElementById("addressList");
    const selectedText = document.getElementById("selectedAddressText");

    list.innerHTML = "";

    if (addresses.length === 0) {
        selectedText.innerText = "No address selected";
    }

    addresses.forEach(addr => {

        const div = document.createElement("div");
        div.className = "address-option";

        div.innerText =
            `${addr.name}, ${addr.street}, ${addr.city}, ${addr.state} - ${addr.pin}`;

        div.onclick = function () {
            localStorage.setItem("selectedAddress", JSON.stringify(addr));
            selectedText.innerText = div.innerText;
            list.style.display = "none";
        };

        list.appendChild(div);
    });

    const addNew = document.createElement("div");
    addNew.className = "address-option add-new";
    addNew.innerText = "+ Add New Address";
    addNew.onclick = function () {
        window.location.href = "add-address.html";
    };

    list.appendChild(addNew);

    if (selected) {
        selectedText.innerText =
            `${selected.name}, ${selected.street}, ${selected.city}, ${selected.state} - ${selected.pin}`;
    }
}

function toggleAddressList() {
    const list = document.getElementById("addressList");
    list.style.display =
        list.style.display === "block" ? "none" : "block";
}
loadAddresses();
function updateQty(id, change) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    cart = cart.map(item => {
        if (item.id == id) {
            item.qty = (item.qty || 1) + change;
            if (item.qty < 1) item.qty = 1;
        }
        return item;
    });

    localStorage.setItem("cart", JSON.stringify(cart));
    location.reload();
}
