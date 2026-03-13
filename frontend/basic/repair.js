function submitRepair(){

const user = localStorage.getItem("currentUser");

if(!user){
alert("Please login first");
return;
}

const model = document.getElementById("model").value;
const issue = document.getElementById("issue").value;
const photo = document.getElementById("photo").files[0];

if(!model || !issue){
alert("Fill all fields");
return;
}

const formData = new FormData();

formData.append("user_name", user);
formData.append("laptop_model", model);
formData.append("issue", issue);

if(photo){
formData.append("photo", photo);
}

fetch("http://localhost:5000/user/repair-request",{

method:"POST",
body:formData

})
.then(res=>res.json())
.then(data=>{

if(data.success){

alert("Repair request submitted ✅");
location.reload();

}

});

}


// IMAGE PREVIEW

document.getElementById("photo").addEventListener("change",(e)=>{

const preview = document.getElementById("preview");

preview.src = URL.createObjectURL(e.target.files[0]);

preview.style.display="block";

});