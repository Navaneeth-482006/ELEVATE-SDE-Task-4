const { randomBytes } = require("node:crypto");
function makeId(prefix) {
 return `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}
module.exports = { makeId };
