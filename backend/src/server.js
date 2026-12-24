require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const db = require("./config/database");
const applicationRoutes = require("./routes/applications");
const certificateRoutes = require("./routes/certificates");
const adminRoutes = require("./routes/admin");

if (!process.env.JWT_SECRET) {
 console.error("Missing JWT_SECRET. Copy .env.example to .env and configure it.");
 process.exit(1);
}
const app = express();
app.use(cors({origin:process.env.FRONTEND_ORIGIN || "http://localhost:5173"}));
app.use(express.json({limit:"1mb"}));
app.get("/",(req,res)=>res.json({success:true,message:"CredVault API is running."}));
app.use("/api/applications",applicationRoutes);
app.use("/api/certificates",certificateRoutes);
app.use("/api/admin",adminRoutes);
app.use((req,res)=>res.status(404).json({success:false,message:"API route not found."}));
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({success:false,message:"Internal server error."});});

const username = process.env.ADMIN_USERNAME || "admin";
const password = process.env.ADMIN_PASSWORD || "ChangeThisAdminPassword";
if (!db.prepare("SELECT id FROM admins WHERE username=?").get(username)) {
 db.prepare("INSERT INTO admins (username,password) VALUES (?,?)").run(username,bcrypt.hashSync(password,12));
 console.log(`Created initial admin: ${username}`);
}
const port = Number(process.env.PORT) || 5000;
app.listen(port,()=>console.log(`CredVault API running at http://localhost:${port}`));
