require("dotenv").config();
const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");

const app = express();

// ================== MIDDLEWARE ==================
app.use(express.json());

// ✅ CORS (safe for now, can restrict later)
app.use(cors({
    origin: "*"
}));

// ================== MONGODB CONNECTION ==================
const fs = require("fs");
const path = require("path");

// Local fallback database class
class LocalUsersCollection {
    constructor() {
        this.filePath = path.join(__dirname, "local_users.json");
        if (!fs.existsSync(this.filePath)) {
            fs.writeFileSync(this.filePath, JSON.stringify([]));
        }
    }

    _read() {
        try {
            return JSON.parse(fs.readFileSync(this.filePath, "utf8"));
        } catch (e) {
            return [];
        }
    }

    _write(data) {
        fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    }

    async findOne(query) {
        const users = this._read();
        if (query.username) {
            return users.find(u => u.username === query.username) || null;
        }
        return null;
    }

    async insertOne(user) {
        const users = this._read();
        users.push(user);
        this._write(users);
        return { acknowledged: true };
    }

    async updateOne(query, update) {
        const users = this._read();
        const user = users.find(u => u.username === query.username);
        if (!user) return { matchedCount: 0, modifiedCount: 0 };

        if (update.$set) {
            Object.assign(user, update.$set);
        }
        if (update.$push) {
            for (const key in update.$push) {
                if (!user[key]) user[key] = [];
                user[key].push(update.$push[key]);
            }
        }
        this._write(users);
        return { matchedCount: 1, modifiedCount: 1 };
    }
}

let usersCollection;

async function connectDB() {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
        console.log("⚠️ MONGO_URI not defined in environment. Using local JSON database (local_users.json).");
        usersCollection = new LocalUsersCollection();
        return;
    }

    try {
        const client = new MongoClient(mongoUri);
        await client.connect();
        const db = client.db("EscapeRealmDB");
        usersCollection = db.collection("users");
        console.log("✅ Connected to MongoDB Atlas");
    } catch (err) {
        console.error("❌ MongoDB connection error. Falling back to local JSON database:", err);
        usersCollection = new LocalUsersCollection();
    }
}

connectDB();

// ================== HELPER ==================
function checkDB(res) {
    if (!usersCollection) {
        res.status(503).json({ message: "Database not ready" });
        return false;
    }
    return true;
}

// ================== SIGNUP ==================
app.post("/signup", async (req, res) => {
    if (!checkDB(res)) return;

    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Missing fields" });
    }

    const existingUser = await usersCollection.findOne({ username });
    if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
    }

    await usersCollection.insertOne({
        username,
        password,           // ⚠️ plain text (ok for now)
        status: "offline",
        lastLogin: null,
        loginHistory: [],
        coins: 0
    });

    res.status(201).json({
        message: "User created successfully",
        username,
        coins: 0
    });
});

// ================== LOGIN ==================
app.post("/login", async (req, res) => {
    if (!checkDB(res)) return;

    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Missing fields" });
    }

    const user = await usersCollection.findOne({ username });

    if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    const now = new Date();

    await usersCollection.updateOne(
        { username },
        {
            $set: { status: "online", lastLogin: now },
            $push: { loginHistory: { date: now, status: "online" } }
        }
    );

    res.json({
        message: "Login successful",
        username: user.username,
        coins: user.coins ?? 0
    });
});

// ================== LOGOUT ==================
app.post("/logout", async (req, res) => {
    if (!checkDB(res)) return;

    const { username } = req.body;
    if (!username) {
        return res.status(400).json({ message: "Missing username" });
    }

    const now = new Date();

    await usersCollection.updateOne(
        { username },
        {
            $set: { status: "offline" },
            $push: { loginHistory: { date: now, status: "offline" } }
        }
    );

    res.json({ message: "User logged out" });
});

// ================== UPDATE COINS ==================
app.post("/update-coins", async (req, res) => {
    if (!checkDB(res)) return;

    const { username, coins } = req.body;

    if (!username || coins === undefined) {
        return res.status(400).json({ message: "Missing username or coins" });
    }

    const numericCoins = Number(coins);

    const result = await usersCollection.updateOne(
        { username },
        { $set: { coins: numericCoins } }
    );

    if (result.matchedCount === 0) {
        return res.status(404).json({ message: "User not found" });
    }

    res.json({
        message: "Coins updated successfully",
        username,
        coins: numericCoins
    });
});

// ================== GET COINS ==================
app.get("/coins/:username", async (req, res) => {
    if (!checkDB(res)) return;

    const { username } = req.params;

    const user = await usersCollection.findOne({ username });
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    res.json({
        username,
        coins: user.coins ?? 0
    });
});

// ================== HEALTH CHECK (OPTIONAL) ==================
app.get("/", (req, res) => {
    res.send("🚀 EscapeRealm API is running");
});

// ================== START SERVER ==================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
