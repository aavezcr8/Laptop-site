const params = new URLSearchParams(window.location.search);
const id = params.get("id");

let currentImage = "";

// LOAD PRODUCT
fetch(`http://localhost:5000/product/${id}`)
.then(res=>res.json())
.then(p=>{

document.getElementById("name").value = p.name;
document.getElementById("price").value = p.price;
document.getElementById("offer").value = p.offer_price;
document.getElementById("category").value = p.category;
document.getElementById("desc").value = p.description;

currentImage = p.image;

document.getElementById("preview").src =
`http://localhost:5000/uploads/${p.image}`;

});


// IMAGE PREVIEW
function previewImage()
{
const file = document.getElementById("image").files[0];

if(file)
{
document.getElementById("preview").src =
URL.createObjectURL(file);
}
}


// UPDATE PRODUCT
function updateProduct()
{
const formData = new FormData();

formData.append("name",
document.getElementById("name").value);

formData.append("price",
document.getElementById("price").value);

formData.append("offer",
document.getElementById("offer").value);

formData.append("category",
document.getElementById("category").value);

formData.append("description",
document.getElementById("desc").value);


const file =
document.getElementById("image").files[0];

if(file)
formData.append("image", file);


fetch(`http://localhost:5000/admin/update-product/${id}`,{

method:"PUT",
body:formData

})
.then(res=>res.text())
.then(msg=>{

alert("Product Updated Successfully");

window.location.href="product-list.html";

});
}