const {verifyAccessToken} = require("../utils/tokens");


const requireAuth = (req, res, next) => {
    console.log('---requireAuth function----');
    console.log(req.headers.authorization);
    console.log('---------------------------');

    const h = req.headers.authorization || "";
    const token = h.startsWith("Bearer ") ? h.slice(7) : null;
    if (!token) return res.status(401).json({
        success: false,
        message: "Authorization token missing"
    });

    try {
        req.user = verifyAccessToken(token); // { sub, email, roles, ... }
        next();
    } catch {
        res.status(401).json({message: "Invalid/expired token"});
    }
}

module.exports = {requireAuth};