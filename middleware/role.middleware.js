const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthenticated",
            });
        }
        const ok = (req.user.roles || []).some(r => roles.includes(r));
        return ok ? next() : res.status(403).json({message: "Forbidden"});
    };
}

module.exports = {requireRole};