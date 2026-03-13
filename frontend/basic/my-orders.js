const username = localStorage.getItem("currentUser");

if (!username) {
    alert("Please login first");
    window.location.href = "user-login.html";
}

// Fetch user orders
fetch(`http://localhost:5000/user/orders/${username}`)
.then(res => res.json())
.then(data => {

    const tbody = document.getElementById("ordersBody");

    if (data.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center; padding:20px;">
                    No orders found 📦
                </td>
            </tr>
        `;

        return;
    }

    let html = "";

    data.forEach(order => {

        html += `
        <tr>

            <td>#${order.id}</td>

            <td>
                ₹${Number(order.total_amount).toLocaleString()}
            </td>

            <td class="txn">
                ${order.transaction_id || "COD"}
            </td>

            <td>
                <span class="status ${order.payment_status}">
                    ${order.payment_status}
                </span>
            </td>

            <td>
                ${new Date(order.created_at).toLocaleString()}
            </td>

        </tr>
        `;
    });

    tbody.innerHTML = html;

})
.catch(err => {

    console.log(err);

    document.getElementById("ordersBody").innerHTML = `
        <tr>
            <td colspan="5" style="text-align:center;">
                Error loading orders ❌
            </td>
        </tr>
    `;
});