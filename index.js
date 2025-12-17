require("dotenv").config();

const express = require("express");
const checkLimit = require('./rateLimiter');
console.log('checkLimit type:', typeof checkLimit);

//const middleware = require('./middleware');
//console.log('middleware type:', typeof middleware);
const app = express();

app.get("/data", async (req, res, next) => {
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
    res.json({ message: "success" });
});

app.listen(4000, () => {
    console.log(`server running on the 4000`)
});