const table = document.getElementById("adminRepair");

// fetch repair requests
fetch("http://localhost:5000/admin/repair-requests")
.then(res => res.json())
.then(data => {

    table.innerHTML = ""; // clear table

    data.forEach(r => {

        // ✅ CREATE ROW FIRST
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${r.user_name}</td>
            <td>${r.laptop_model}</td>
            <td>${r.issue}</td>
            <td>
                <span class="status ${r.status.toLowerCase()}">
                    ${r.status}
                </span>
            </td>
            <td>
                <button class="approve-btn"
                    onclick="updateStatus(${r.id}, 'APPROVED')">
                    Approve
                </button>

                <button class="reject-btn"
                    onclick="updateStatus(${r.id}, 'REJECTED')">
                    Reject
                </button>
            </td>
        `;

        // ✅ APPEND ROW
        table.appendChild(row);

    });

});


// UPDATE STATUS FUNCTION
function updateStatus(id, status)
{
    fetch("http://localhost:5000/admin/update-repair-status", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            id: id,
            status: status
        })

    })
    .then(res => res.json())
    .then(() => {

        location.reload();

    });
}
function approveRepair(id){

fetch(`http://localhost:5000/admin/approve-repair/${id}`,{
method:"PUT"
})
.then(res=>res.json())
.then(()=>{
alert("Approved");
location.reload();
});

}


function rejectRepair(id){

fetch(`http://localhost:5000/admin/reject-repair/${id}`,{
method:"PUT"
})
.then(res=>res.json())
.then(()=>{
alert("Rejected");
location.reload();
});

}
