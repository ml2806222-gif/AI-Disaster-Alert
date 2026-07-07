const express = require("express");
console.log("MY NEW SERVER FILE RUNNING");
const cors = require("cors");
const db = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

app.post("/signup", (req, res) => {

    const { name, email, password, district } = req.body;

    const sql =
    "INSERT INTO users (name,email,password,district) VALUES (?,?,?,?)";

    db.query(sql, [name, email, password, district], (err, result) => {

        if(err){
            res.send(err);
        }
        else{
            res.send("User Registered Successfully");
        }
    });

});

app.post("/login", (req, res) => {

    const { email, password } = req.body;

    console.log("Login Request:", email, password);

    const sql = "SELECT * FROM users WHERE email=? AND password=?";

    db.query(sql, [email, password], (err, result) => {

        console.log("DB Result:", result);

        if (err) {
            console.log(err);
            res.send("Error");
        }
        else if (result.length > 0) {
            res.send("Login Successful");
        }
        else {
            res.send("Invalid Email or Password");
        }

    });

});

app.post("/report-alert", (req, res) => {

    console.log("REPORT ALERT API CALLED");

    const { disaster_type, location, severity } = req.body;

    const sql =
    "INSERT INTO alerts (disaster_type, location, risk_level) VALUES (?, ?, ?)";

    console.log(disaster_type, location, severity);

    db.query(sql,
    [disaster_type, location, severity],
    (err, result) => {

        if(err){
            console.log(err);
            res.send("Error");
        } else {
            res.send("Alert Reported Successfully");
        }

    });

});

    app.get("/", (req, res) => {
        res.send("AI Disaster Alert Backend Running");
    });
    
    app.get("/alerts", (req, res) => {

    const sql = "SELECT * FROM alerts";

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);
            return res.json([]);
        }

        res.json(result);

    });

});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});