const express = require("express");
const db = require("../config/database");
const router = express.Router();
router.get("/verify/:certificateId",(req,res) => {
 const item = db.prepare(`SELECT c.certificateId,a.name,a.phone,c.issuedOn,c.status
 FROM certificates c JOIN applications a ON a.applicationId=c.applicationId
 WHERE c.certificateId=?`).get(req.params.certificateId);
 if (!item) return res.status(404).json({success:false,message:"Certificate not found."});
 res.json(item);
});
module.exports = router;
