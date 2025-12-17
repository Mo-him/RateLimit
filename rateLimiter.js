//const { request } = require("../../../AppData/Local/Microsoft/TypeScript/5.2/node_modules/undici-types/api");
const db = require("./db");

const WINDOW = 60 * 1000; // per min

async function checkLimit(identifier, type, maxLimit) {
    const pool = await db;
    const now = new Date();

    const result = await pool.request()
        .input("identifier", identifier)
        .input("type", type)
        .query(`
          SELECT * FROM RateLimit
          WHERE identifier = @identifier AND type=@type
        `);

    if (result.recordset.length === 0) {
        await pool.request()
            .input("identifier", identifier)
            .input("type", type)                              
            .input("count", 1)
            .input("time", now)
            .query(`
               INSERT INTO RateLimit(identifier,type,request_count,window_start) 
               VALUES(@identifier, @type,@count,@time)
            `);
        return true;
    }

    const record = result.recordset[0];
    const diff = now - record.window_start;

    if(diff > WINDOW) {
        await pool.request()
            .input("id", record.id)
            .input("time", now)
            .query(`
                UPDATE RateLimit SET request_count=1, window_start=@time WHERE id=@id
            `);
            return true;
    }

    if (record.request_count >= maxLimit) return false;

    await pool.request()
        .input("id", record.id)
        .query(`
              UPDATE RateLimit SET request_Count=request_count+1 WHERE id=@id
        `);
    return true;
}

module.exports = checkLimit;