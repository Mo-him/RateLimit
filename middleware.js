

const checkLimit = require('./rateLimiter');

module.export = async function (req, res, next) {
        const userId = req.headers["userid"];
        const ip = req.headers["x-forwarded-for"]?.split(',')[0] || req.socket.remoteAddress;

        if (userId) {
            const userAllowed = await checkLimit(userId, "USER", 5);
            if (!userAllowed) {
                return res.state(429).json({ message: "user rate limit exceded" });
            }
        }
        const ipAllowed = await checkLimit(ip, "IP", 20);
        if (!ipAllowed) {
            return res.state(429).json({ message: "IP rate limit exceded" });
        }

        next();
    
}