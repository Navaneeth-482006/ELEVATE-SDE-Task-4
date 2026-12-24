const jwt = require("jsonwebtoken");
function requireAdmin(req, res, next) {
 const [scheme, token] = (req.headers.authorization || "").split(" ");
 if (scheme !== "Bearer" || !token) return res.status(401).json({success:false,message:"Admin authentication required."});
 try { req.admin = jwt.verify(token, process.env.JWT_SECRET); next(); }
 catch { return res.status(401).json({success:false,message:"Invalid or expired admin token."}); }
}
module.exports = requireAdmin;
