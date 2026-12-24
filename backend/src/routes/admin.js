const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/database");
const requireAdmin = require("../middleware/auth");
const {makeId} = require("../utils/ids");
const router = express.Router();

router.post("/login",(req,res) => {
 const {username,password} = req.body || {};
 if (typeof username !== "string" || typeof password !== "string" || !username || !password)
  return res.status(400).json({success:false,message:"Username and password are required."});
 const admin = db.prepare("SELECT * FROM admins WHERE username=?").get(username);
 if (!admin || !bcrypt.compareSync(password,admin.password))
  return res.status(401).json({success:false,message:"Invalid username or password."});
 const token = jwt.sign({adminId:admin.id,username:admin.username},process.env.JWT_SECRET,{expiresIn:"8h"});
 res.json({success:true,message:"Login successful.",token,admin:{username:admin.username}});
});
router.use(requireAdmin);

router.get("/applications",(req,res) => {
 res.json({success:true,applications:db.prepare("SELECT * FROM applications ORDER BY submittedAt DESC").all()});
});

router.patch("/applications/:applicationId/approve",(req,res) => {
 const app = db.prepare("SELECT * FROM applications WHERE applicationId=?").get(req.params.applicationId);
 if (!app) return res.status(404).json({success:false,message:"Application not found."});
 if (app.status !== "Pending") return res.status(409).json({success:false,message:`Cannot approve application with status ${app.status}.`});
 const certificateId = makeId("CERT"), issuedOn = new Date().toISOString();
 db.transaction(() => {
  db.prepare("UPDATE applications SET status='Approved' WHERE applicationId=?").run(app.applicationId);
  db.prepare("INSERT INTO certificates VALUES (?,?,?,'Valid')").run(certificateId,app.applicationId,issuedOn);
 })();
 res.json({success:true,message:"Application approved and certificate issued.",applicationId:app.applicationId,status:"Approved",certificateId});
});

router.patch("/applications/:applicationId/reject",(req,res) => {
 const app = db.prepare("SELECT * FROM applications WHERE applicationId=?").get(req.params.applicationId);
 if (!app) return res.status(404).json({success:false,message:"Application not found."});
 if (app.status !== "Pending") return res.status(409).json({success:false,message:`Cannot reject application with status ${app.status}.`});
 db.prepare("UPDATE applications SET status='Rejected' WHERE applicationId=?").run(app.applicationId);
 res.json({success:true,message:"Application rejected.",applicationId:app.applicationId,status:"Rejected",reason:typeof req.body?.reason==="string"?req.body.reason:null});
});

router.get("/certificates",(req,res) => {
 const certificates = db.prepare(`SELECT c.certificateId,c.applicationId,a.name,a.phone,a.city,a.state,c.issuedOn,c.status
 FROM certificates c JOIN applications a ON a.applicationId=c.applicationId ORDER BY c.issuedOn DESC`).all();
 res.json({success:true,certificates});
});

function revoke(req,res) {
 const cert = db.prepare("SELECT * FROM certificates WHERE certificateId=?").get(req.params.certificateId);
 if (!cert) return res.status(404).json({success:false,message:"Certificate not found."});
 if (cert.status === "Revoked") return res.status(409).json({success:false,message:"Certificate is already revoked."});
 // Only certificate status is updated. The application row is deliberately untouched.
 db.prepare("UPDATE certificates SET status='Revoked' WHERE certificateId=?").run(cert.certificateId);
 res.json({success:true,message:"Certificate revoked.",certificateId:cert.certificateId,status:"Revoked"});
}
// GET matches the task sheet; PATCH is also supplied as the conventional mutation method.
router.get("/certificates/:certificateId/revoke",revoke);
router.patch("/certificates/:certificateId/revoke",revoke);
module.exports = router;
