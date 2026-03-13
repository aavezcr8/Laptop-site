const paymentRadios = document.querySelectorAll("input[name='payment']");
const paymentDetails = document.getElementById("paymentDetails");

paymentRadios.forEach(radio => {
    radio.addEventListener("change", function () {

        if (this.value === "CARD") {
            paymentDetails.innerHTML = `
                <input type="text" id="cardNumber" placeholder="Card Number">
                <input type="text" id="cardName" placeholder="Card Holder Name">
                <div style="display:flex; gap:10px;">
                    <input type="text" id="cardExpiry" placeholder="MM/YY">
                    <input type="password" id="cardCvv" placeholder="CVV">
                </div>
            `;
        }

        else if (this.value === "UPI") {
            paymentDetails.innerHTML = `
                <input type="text" id="upiId" placeholder="Enter UPI ID (example@upi)">
            `;
        }

        else if (this.value === "COD") {
            paymentDetails.innerHTML = `
                <p>💵 Pay when product is delivered.</p>
            `;
        }

    });
});
// Get total from localStorage
const total = localStorage.getItem("finalAmount");

if (!total) {
    alert("Invalid Access");
    window.location.href = "cart.html";
}

// Update UI
document.getElementById("paymentTotal").innerText =
    "Total Amount: ₹" + Number(total).toFixed(2);

document.querySelector(".checkout-btn").innerText =
    "Pay ₹" + Number(total).toFixed(2);


// Payment Method Toggle
const cardRadio = document.querySelector('input[value="card"]');
const upiRadio = document.querySelector('input[value="upi"]');

const cardForm = document.querySelector(".card-form");
const upiForm = document.querySelector(".upi-form");

cardRadio.addEventListener("change", () => {
    cardForm.style.display = "block";
    upiForm.style.display = "none";
});

upiRadio.addEventListener("change", () => {
    cardForm.style.display = "none";
    upiForm.style.display = "block";
});
function processPayment() {

    const selected = document.querySelector("input[name='payment']:checked");

    if (!selected) {
        alert("Please select a payment method");
        return;
    }

    const method = selected.value;

    let transactionId = null;

    // ===== CARD VALIDATION =====
    if (method === "CARD") {

        const number = document.getElementById("cardNumber").value;
        const name = document.getElementById("cardName").value;
        const expiry = document.getElementById("cardExpiry").value;
        const cvv = document.getElementById("cardCvv").value;

        if (!number || !name || !expiry || !cvv) {
            alert("Please fill all card details");
            return;
        }

        transactionId = "TXN" + Date.now();
    }

    // ===== UPI VALIDATION =====
    if (method === "UPI") {

        const upi = document.getElementById("upiId").value;

        if (!upi) {
            alert("Please enter UPI ID");
            return;
        }

        transactionId = "TXN" + Date.now();
    }

    // ===== COD =====
    if (method === "COD") {
        transactionId = null;
    }

    // ===== SEND TO SERVER =====

fetch("http://localhost:5000/process-payment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
        user_name: localStorage.getItem("currentUser"),
        total_amount: localStorage.getItem("finalAmount"),
        payment_method: method,
        transaction_id: transactionId,
        payment_status: method === "COD" ? "PENDING" : "APPROVED"
    })
})
    .then(res => res.json())
    .then(data => {

        if (data.success) {

            localStorage.removeItem("cart");

            window.location.href =
                `order-success.html?txn=${transactionId || "COD"}`;
        }

    });

}
