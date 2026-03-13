const express = require("express");
const cors = require("cors");
const db = require("./db");
const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));
const multer = require("multer");
const path = require("path");

// MULTER STORAGE CONFIG
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
app.use(express.static(path.join(__dirname, "../frontend/basic")));
// MULTER INSTANCE  ← YE HI upload HAI
const upload = multer({ storage });

// ADMIN LOGIN (hardcoded)
app.post("/admin/login", (req, res) => {
    const { username, password } = req.body;
    if (username === "admin" && password === "admin123") {
        res.send("admin-success");
    } else {
        res.send("admin-fail");
    }
});

// USER LOGIN (hardcoded)
app.post("/user/login", (req, res) => {

    console.log("LOGIN REQUEST RECEIVED");
    console.log(req.body);

    const { username, password } = req.body;

    const sql =
        "SELECT * FROM users WHERE username = ? AND password = ?";

    db.query(sql, [username, password], (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).send("server error");
        }

        if (result.length > 0) {

            console.log("LOGIN SUCCESS");

            res.send("user-success");

        } else {

            console.log("LOGIN FAILED");

            res.send("Invalid credentials");

        }

    });

});
// ADMIN – add laptop
app.post("/admin/add-laptop", upload.single("image"), (req, res) => {

    console.log(req.body);   // DEBUG
    console.log(req.file);   // DEBUG

    const { name, price, description, category, offer } = req.body;
    const image = req.file ? req.file.filename : null;

    db.query(
        "INSERT INTO laptops (name, price, image, description, category, offer_price) VALUES (?,?,?,?,?,?)",
        [name, price, image, description, category, offer],
        (err) => {
            if (err) {
                console.log(err);
                return res.send("DB Error");
            }
            res.send("Product added successfully");
        }
    );
});
app.get("/product/:id", (req, res) => {
  const id = req.params.id;

  db.query("SELECT * FROM laptops WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).send(err);

    if (result.length === 0) {
      return res.status(404).send("Product not found");
    }

    const product = result[0];

   if (product.specifications && typeof product.specifications === "string") {
    product.specifications = JSON.parse(product.specifications);
}


    res.json(product);
  });
});
// CONTACT FORM SUBMIT
app.post("/contact", (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).send("All fields required");
    }

    db.query(
        "INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)",
        [name, email, message],
        (err) => {
            if (err) {
                console.log(err);
                return res.status(500).send("Database error");
            }
            res.send("Message sent successfully ✅");
        }
    );
});
// GET ALL PRODUCTS (ADMIN)
app.get("/admin/products", (req, res) => {
    db.query("SELECT * FROM products", (err, result) => {
        res.json(result);
    });
});

// DELETE PRODUCT
app.delete("/admin/delete-product/:id", (req, res) => {

    const id = req.params.id;

    db.query("DELETE FROM laptops WHERE id = ?", [id], (err, result) => {

        if (err) {
            console.log("DB Error:", err);
            return res.status(500).send("Delete Failed");
        }

        if (result.affectedRows === 0) {
            return res.status(404).send("Product Not Found");
        }

        res.send("Deleted Successfully");
    });
});

// USER – view laptops
app.get("/user/laptops", (req, res) => {
    db.query("SELECT * FROM laptops", (err, result) => {
        res.json(result);
    });
});

// USER – buy laptop
app.post("/user/buy", (req, res) => {
    const { name, price } = req.body;
    db.query(
        "INSERT INTO orders (laptop_name, price) VALUES (?, ?)",
        [name, price],
        () => res.send("Order placed 🛒")
    );
});
// USER REGISTER
app.post("/user/register", (req, res) => {

    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
        return res.send("All fields required");
    }

    db.query(
        "INSERT INTO users (name, username, email, password) VALUES (?, ?, ?, ?)",
        [name, username, email, password],
        (err) => {
            if (err) {
                console.log(err);
                return res.send("Username or Email already exists");
            }

            res.send("success");
        }
    );
});
app.post("/process-payment", (req, res) => {

    const {
        user_name,
        total_amount,
        payment_method,
        transaction_id,
        payment_status
    } = req.body;

    if (!user_name || !total_amount || !payment_method) {
        return res.status(400).json({
            success: false,
            message: "Missing data"
        });
    }

    const txnId = transaction_id || ("TXN" + Date.now());

    // STEP 1: Insert Order
    const orderSql = `
        INSERT INTO orders (user_name, total_amount, transaction_id, payment_status)
        VALUES (?, ?, ?, ?)
    `;

    db.query(orderSql,
        [user_name, total_amount, txnId, payment_status],
        (err, orderResult) => {

            if (err) {
                console.log(err);
                return res.status(500).json({ success: false });
            }

            const orderId = orderResult.insertId;

            // STEP 2: Insert Payment
            const paymentSql = `
                INSERT INTO payments
                (order_id, transaction_id, payment_method, payment_status, amount)
                VALUES (?, ?, ?, ?, ?)
            `;

            db.query(paymentSql,
                [orderId, txnId, payment_method, payment_status, total_amount],
                (err2) => {

                    if (err2) {
                        console.log(err2);
                        return res.status(500).json({ success: false });
                    }

                    res.json({
                        success: true,
                        transactionId: txnId
                    });

                });
        });
});
/* ================= REPAIR REQUEST WITH PHOTO ================= */

// USER repair request submit
app.post("/user/repair-request", upload.single("photo"), (req,res)=>{

const { user_name, laptop_model, issue } = req.body;

const photo = req.file ? req.file.filename : null;

const sql = `
INSERT INTO repair_requests
(user_name, laptop_model, issue, photo, status)
VALUES (?, ?, ?, ?, 'PENDING')
`;

db.query(sql,[user_name, laptop_model, issue, photo],(err)=>{

if(err){
console.log(err);
return res.json({success:false});
}

res.json({success:true});

});

});



// GET USER REPAIR REQUESTS

app.get("/user/repair-requests/:username",(req,res)=>{

const sql=`
SELECT * FROM repair_requests
WHERE user_name=?
ORDER BY created_at DESC
`;

db.query(sql,[req.params.username],(err,result)=>{

if(err){
console.log(err);
return res.json([]);
}

res.json(result);

});

});
app.get("/admin/orders", (req, res) => {

    const sql = `
        SELECT * FROM orders
        ORDER BY created_at DESC
    `;

    db.query(sql, (err, result) => {

        if (err) {
            res.status(500).json(err);
            return;
        }

        res.json(result);

    });

});
app.get("/user/orders/:username", (req, res) => {

    const username = req.params.username;

    const sql = `
        SELECT * FROM orders
        WHERE user_name = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [username], (err, result) => {

        if (err) {
            res.status(500).json(err);
            return;
        }

        res.json(result);

    });

});
// GET ALL REPAIR REQUESTS (ADMIN)
app.get("/admin/repair-requests", (req, res) => {

    const sql = `
        SELECT * FROM repair_requests
        ORDER BY created_at DESC
    `;

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json([]);
        }

        res.json(result);

    });

});


// APPROVE REPAIR REQUEST
app.put("/admin/approve-repair/:id", (req, res) => {

    const id = req.params.id;

    const sql = `
        UPDATE repair_requests
        SET status = 'APPROVED'
        WHERE id = ?
    `;

    db.query(sql, [id], (err) => {

        if (err) {
            console.log(err);
            return res.json({success:false});
        }

        res.json({success:true});

    });

});


// REJECT REPAIR REQUEST
app.put("/admin/reject-repair/:id", (req, res) => {

    const id = req.params.id;

    const sql = `
        UPDATE repair_requests
        SET status = 'REJECTED'
        WHERE id = ?
    `;

    db.query(sql, [id], (err) => {

        if (err) {
            console.log(err);
            return res.json({success:false});
        }

        res.json({success:true});

    });

});
app.put("/admin/update-product/:id", upload.single("image"), (req,res)=>{

const id = req.params.id;

const { name, price, offer, category, description } = req.body;

let sql;
let values;

if(req.file)
{
sql = `
UPDATE laptops
SET name=?, price=?, offer_price=?, category=?, description=?, image=?
WHERE id=?
`;

values = [
name,
price,
offer,
category,
description,
req.file.filename,
id
];
}
else
{
sql = `
UPDATE laptops
SET name=?, price=?, offer_price=?, category=?, description=?
WHERE id=?
`;

values = [
name,
price,
offer,
category,
description,
id
];
}

db.query(sql, values, ()=>{

res.send("Updated");

});

});
// SUBSCRIBE API
app.post("/subscribe", (req, res) => {

    const { email } = req.body;

    if (!email) {
        return res.status(400).send("Email required");
    }

    const sql = "INSERT INTO subscribers (email) VALUES (?)";

    db.query(sql, [email], (err) => {

        if (err) {

            if (err.code === "ER_DUP_ENTRY") {
                return res.send("already");
            }

            return res.status(500).send("error");
        }

        res.send("subscribed");

    });

});
app.listen(5000, () => {
    console.log("Server running on 5000 🚀");
});
