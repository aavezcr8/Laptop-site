fetch("http://localhost:5000/admin/orders")
.then(res => res.json())
.then(data => {

    const tbody = document.getElementById("adminOrders");

    let html = "";

    data.forEach(o => {

        html += `
        <tr>
            <td>#${o.id}</td>

            <td>
                <span class="user-badge">
                    ${o.user_name}
                </span>
            </td>

            <td class="amount">
                ₹${Number(o.total_amount).toLocaleString()}
            </td>

            <td class="txn">
                ${o.transaction_id || "COD"}
            </td>

            <td>
                <span class="status approved">
                    ${o.payment_status}
                </span>
            </td>

            <td>
                ${new Date(o.created_at).toLocaleString()}
            </td>

        </tr>
        `;

    });

    tbody.innerHTML = html;

});