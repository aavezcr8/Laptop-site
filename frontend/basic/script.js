const authBtn = document.getElementById("authBtn");

if (authBtn) {

    const user = localStorage.getItem("currentUser");

    if (user) {

        authBtn.innerText = "Logout";

        authBtn.onclick = function () {

            localStorage.removeItem("currentUser");
            localStorage.removeItem("userLoggedIn");

            alert("Logged out successfully");

            window.location.href = "index.html";
        };

    } else {

        authBtn.innerText = "User Login";

        authBtn.onclick = function () {

            window.location.href = "user-login.html";
        };
    }

}
// LOAD PRODUCT LIST (ADMIN)
const tableBody = document.getElementById("productTableBody");

if (tableBody) {
    fetch("http://localhost:5000/admin/products")
        .then(res => res.json())
        .then(data => {
            let html = "";

            data.forEach(p => {
                html += `
                <tr>
                    <td>
                        <img src="http://localhost:5000/uploads/${p.image}">
                    </td>
                    <td>${p.name}</td>
                    <td>${p.category}</td>
                    <td>₹${p.price}</td>
                    <td>₹${p.offer_price || "-"}</td>
                    <td>
                        <button class="action-btn edit-btn">Edit</button>
                        <button class="action-btn delete-btn" onclick="deleteProduct(${p.id})">Delete</button>
                    </td>
                </tr>
                `;
            });

            tableBody.innerHTML = html;
        });
}
function editProduct(id) {
    window.location.href = `edit-product.html?id=${id}`;
}
// DELETE PRODUCT
function deleteProduct(id) {

    if (!confirm("Are you sure you want to delete this product?")) return;

    fetch(`http://localhost:5000/admin/delete-product/${id}`, {
        method: "DELETE"
    })
    .then(res => res.text())
    .then(msg => {
        console.log("Server says:", msg);
        alert(msg);
        location.reload();
    })
    .catch(err => {
        console.error("Delete error:", err);
        alert("Delete failed ❌");
    });
}
/**************** ADMIN – ADD LAPTOP ****************/
function openProduct(id) {
    window.location.href = `product.html?id=${id}`;
}
function addLaptop() {

    const fileInput = document.getElementById("image");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please select an image");
        return;
    }

    const formData = new FormData();
    formData.append("image", file);
    formData.append("name", document.getElementById("name").value);
    formData.append("price", document.getElementById("price").value);
    formData.append("description", document.getElementById("desc").value);
    formData.append("category", document.getElementById("category").value);
    formData.append("offer", document.getElementById("offer").value);

    fetch("http://localhost:5000/admin/add-laptop", {
        method: "POST",
        body: formData
    })
    .then(res => res.text())
    .then(data => {
        alert(data);
        console.log("SUCCESS:", data);
    })
    .catch(err => {
        console.error("ERROR:", err);
        alert("Error adding product");
    });
}
/**************** LOAD PRODUCTS (HOME) ****************/
if (document.getElementById("list")) {

    const isUserLoggedIn = localStorage.getItem("userLoggedIn");

    fetch("http://localhost:5000/user/laptops")
        .then(res => res.json())
        .then(data => {

            let html = "";

            data.forEach(p => {
                html += `
                <div class="product-card">

                    <div class="wishlist">♡</div>

                    <div class="product-image">
                        <img src="http://localhost:5000/uploads/${p.image}" alt="${p.name}">
                    </div>

                    <div class="product-info">
                        <h3>${p.name}</h3>
                        <p class="desc">${p.description || "High performance laptop"}</p>

                        <div class="rating">
                            ★★★★☆ <span>4.5</span>
                        </div>

                        <div class="price-row">
                            <span class="price">₹${p.offer_price || p.price}</span>
                            ${
                                isUserLoggedIn
                                ? `<button class="buy-btn" onclick="openProduct(${p.id})">Buy now</button>`
                                : `<button class="buy-btn" onclick="goUser()">Buy now</button>`
                            }
                        </div>
                    </div>

                </div>
                `;
            });

            document.getElementById("list").innerHTML = html;
        });
}
/**************** USER – BUY LAPTOP ****************/
function buy(name, price) {
    fetch("http://localhost:5000/user/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, price })
    })
    .then(res => res.text())
    .then(alert);
}
/**************** ADMIN LOGIN ****************/
function adminLogin() {
    fetch("http://localhost:5000/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username: document.getElementById("auser").value,
            password: document.getElementById("apass").value
        })
    })
    .then(res => res.text())
    .then(result => {
        if (result === "admin-success") {
            window.location.href = "admin.html";
        } else {
            alert("Invalid Admin Credentials ❌");
        }
    });
}
function registerUser() {

    const name = document.getElementById("name").value;
    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirm = document.getElementById("confirm").value;
    const terms = document.getElementById("terms").checked;

    const error = document.getElementById("error");
    const success = document.getElementById("success");

    error.innerText = "";
    success.innerText = "";

    if (!name || !username || !email || !password || !confirm) {
        error.innerText = "All fields are required";
        return;
    }

    if (password !== confirm) {
        error.innerText = "Passwords do not match";
        return;
    }

    if (!terms) {
        error.innerText = "Please accept Terms & Conditions";
        return;
    }

    fetch("http://localhost:5000/user/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, email, password })
    })
    .then(res => res.text())
    .then(result => {
        if (result === "success") {
            success.innerText = "Registration successful ✅ Redirecting...";
            setTimeout(() => {
                window.location.href = "user-login.html";
            }, 1500);
        } else {
            error.innerText = result;
        }
    });
}
function userLogin() {
    const user = document.getElementById("uuser").value;
    const pass = document.getElementById("upass").value;
    const remember = document.getElementById("remember").checked;
    const error = document.getElementById("error");

    if (!user || !pass) {
        error.innerText = "Please enter username and password";
        return;
    }

    fetch("http://localhost:5000/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, password: pass })
    })
    .then(res => res.text())
    .then(result => {
    if (result === "user-success") {

        localStorage.setItem("userLoggedIn", "true");

        // 👇 STORE USERNAME
        localStorage.setItem("currentUser", user);

        window.location.href = "index.html";
    } else {
        error.innerText = "Invalid credentials ❌";
    }
});
}

/**************** LOGOUT ****************/
function logoutAdmin() {
    window.location.href = "admin-login.html";
}
function logoutUser() {
    localStorage.removeItem("userLoggedIn");
    window.location.href = "user-login.html";
}
/**************** HOME REDIRECT ****************/
function goAdmin() {
    window.location.href = "admin-login.html";
}
function goUser() {
    window.location.href = "user-register.html";
}
let currentSlide = 0;
const slides = document.querySelectorAll(".hero-slide");
const dots = document.querySelectorAll(".dot");

if (slides.length > 0 && dots.length > 0) {

    function showSlide(index) {

        slides.forEach(s => s.classList.remove("active"));
        dots.forEach(d => d.classList.remove("active"));

        if (slides[index] && dots[index]) {
            slides[index].classList.add("active");
            dots[index].classList.add("active");
        }

        currentSlide = index;
    }

    setInterval(() => {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    }, 4000);
}
// LOAD PRODUCTS IN PRODUCT LIST
if (document.getElementById("productTable")) {
    fetch("http://localhost:5000/user/laptops")
        .then(res => res.json())
        .then(data => {

            let rows = "";

            data.forEach(p => {
                rows += `
                <tr>
                    <td>
                        <div class="product-cell">
                            <img src="http://localhost:5000/uploads/${p.image}">
                            <span>${p.name}</span>
                        </div>
                    </td>
                    <td>${p.category}</td>
                    <td>₹${p.price}</td>
                    <td><button class="edit-btn" onclick="editProduct(${p.id})">Edit</button>
                    <button class="delete-btn" onclick="deleteProduct(${p.id})">Remove</button>
                    </td>
                </tr>
                `;
            });

            document.getElementById("productTable").innerHTML = rows;
        });
}
function payNow() {

    const total = localStorage.getItem("finalAmount");
    const username = localStorage.getItem("currentUser");

    if (!username) {
        alert("Please login first");
        window.location.href = "user-login.html";
        return;
    }

    fetch("http://localhost:5000/process-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            user_name: username,
            total: total
        })
    })
    .then(res => res.json())
    .then(data => {

        if (data.success) {

            localStorage.removeItem("cart");
            localStorage.removeItem("finalAmount");

            window.location.href =
                `order-success.html?txn=${data.transaction_id}`;
        }
        else {
            alert("Payment Failed ❌");
        }
    });
}
app.post("/process-payment", (req, res) => {

    const { username, amount, method } = req.body;

    const transactionId = "TXN" + Date.now();

    // 1️⃣ Insert into orders table
    const orderSql = `
        INSERT INTO orders (user_name, total_amount, transaction_id, payment_status)
        VALUES (?, ?, ?, ?)
    `;

    db.query(orderSql, [username, amount, transactionId, "APPROVED"], (err, orderResult) => {

        if (err) {
            console.log(err);
            return res.status(500).json({ error: "Order insert failed" });
        }

        const orderId = orderResult.insertId;

        // 2️⃣ Insert into payments table
        const paymentSql = `
            INSERT INTO payments (order_id, transaction_id, payment_method, payment_status, amount)
            VALUES (?, ?, ?, ?, ?)
        `;

        db.query(paymentSql, 
            [orderId, transactionId, method, "APPROVED", amount],
            (err2) => {

                if (err2) {
                    console.log(err2);
                    return res.status(500).json({ error: "Payment insert failed" });
                }

                res.json({
                    success: true,
                    txn: transactionId
                });
            }
        );
    });
});
function subscribeUser() {

    const email = document.getElementById("subscribeEmail").value;
    const msg = document.getElementById("subscribeMsg");

    if (!email) {
        msg.innerText = "Enter email first";
        msg.style.color = "red";
        return;
    }

    fetch("http://localhost:5000/subscribe", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({ email })

    })
    .then(res => res.text())
    .then(result => {

        if (result === "subscribed") {

            msg.innerText = "Subscribed successfully ✅";
            msg.style.color = "green";

        }
        else if (result === "already") {

            msg.innerText = "Email already subscribed ⚠";
            msg.style.color = "orange";

        }
        else {

            msg.innerText = "Something went wrong";
            msg.style.color = "red";

        }

    });

}
function goToPayment(id) {
    window.location.href = `payment.html?id=${id}`;
}
setInterval(() => {
    currentSlide = (currentSlide + 1) % slides.length;
    showSlide(currentSlide);
}, 4000);

