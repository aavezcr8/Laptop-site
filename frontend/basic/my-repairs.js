const username = localStorage.getItem("currentUser");

fetch(`http://localhost:5000/user/repair-requests/${username}`)
.then(res => res.json())
.then(data => {

    const table = document.getElementById("repairTable");

    table.innerHTML = "";

    data.forEach(r => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${r.laptop_model}</td>

            <td>${r.issue}</td>

            <td>
                ${
                    r.photo 
                    ? `<img src="http://localhost:5000/uploads/${r.photo}" class="repair-img">`
                    : "No Photo"
                }
            </td>

            <td>
                <span class="status ${r.status.toLowerCase()}">
                    ${r.status}
                </span>
            </td>

            <td>
                ${new Date(r.created_at).toLocaleString()}
            </td>
        `;

        table.appendChild(row);

    });

});