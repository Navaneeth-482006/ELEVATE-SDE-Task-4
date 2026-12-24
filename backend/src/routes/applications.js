const express = require("express");
const db = require("../config/database");
const { makeId } = require("../utils/ids");
const router = express.Router();
const genders = new Set(["Male","Female","Other"]);

router.post("/", (req,res) => {
 const {name,phone,gender,city,state} = req.body || {};
 if ([name,phone,gender,city,state].some(v => typeof v !== "string" || !v.trim()))
  return res.status(400).json({success:false,message:"All fields (name, phone, gender, city, state) are required."});
 if (!/^[0-9+()\\-\\s]{7,20}$/.test(phone.trim()))
  return res.status(400).json({success:false,message:"Please provide a valid phone number."});
 if (!genders.has(gender.trim()))
  return res.status(400).json({success:false,message:"Gender must be Male, Female, or Other."});
 const applicationId = makeId("APP");
 const submittedAt = new Date().toISOString();
 db.prepare("INSERT INTO applications VALUES (?,?,?,?,?,?,?,?)")
  .run(applicationId,name.trim(),phone.trim(),gender.trim(),city.trim(),state.trim(),"Pending",submittedAt);
 res.status(201).json({success:true,message:"Certificate request submitted successfully.",applicationId,status:"Pending"});
});
router.get("/track/:applicationId",(req,res) => {
 const item = db.prepare("SELECT applicationId,name,status,submittedAt FROM applications WHERE applicationId=?").get(req.params.applicationId);
 if (!item) return res.status(404).json({success:false,message:"Application not found."});
 res.json(item);
});
module.exports = router;
