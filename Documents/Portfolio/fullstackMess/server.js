import connectSqlite3 from 'connect-sqlite3';
import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import Database from "better-sqlite3";
import bcrypt from "bcrypt";
import session from "express-session";

dotenv.config();
const app = express();

app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

const PORT = process.env.PORT || 5050;
const READ_ACCESS_TOKEN = process.env.READ_ACCESS_TOKEN;

if (!READ_ACCESS_TOKEN) {
    throw new Error("READ_ACCESS_TOKEN environment variable is required");
}

const db = new Database("identifier.sqlite");

// Database initialization
db.exec(`
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    entity_type TEXT,
    entity_id INTEGER,
    title TEXT,
    poster_path TEXT,
    release_date TEXT,
    overview TEXT,
    vote_average REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, entity_type, entity_id)
);
CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    entity_type TEXT,
    entity_id INTEGER,
    title TEXT,
    poster_path TEXT,
    viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`);

app.use(express.json());

const SQLiteStore = connectSqlite3(session);

app.use(session({
    store: new SQLiteStore({
        db: 'sessions.sqlite',
        dir: './'
    }),
    secret: 'theater-tracker-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false, // Set to true if using HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));
app.use(express.static("."));
app.use("/dist", express.static("dist"));

// HTML Routes
app.get("/", (req, res) => {
    res.sendFile("index.html", { root: "." });
});
app.get("/myProfile.html", (req, res) => {
    res.sendFile("myProfile.html", { root: "." });
});

// Auth Routes
app.post("/api/register", async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const hash = await bcrypt.hash(password, 10);
        const stmt = db.prepare("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)");
        stmt.run(username, email, hash);
        res.status(201).json({ success: true });
    } catch (err) {
        console.error("Register error:", err);
        res.status(400).json({ error: "Username or Email already exists" });
    }
});
app.post("/api/login", async (req, res) => {
    const { username, password } = req.body;

    const user = db
        .prepare("SELECT * FROM users WHERE username = ?")
        .get(username);


    if (user && await bcrypt.compare(password, user.password_hash)) {
        req.session.userId = Number(user.id);
        req.session.username = String(user.username);
        req.session.save((err) => {
            if (err) {
                console.error("Session save error:", err);
                return res.status(500).json({ error: "Session error" });
            }

            res.json({ success: true, username: user.username });
        });
    } else {
        res.status(401).json({ error: "Invalid credentials" });
        }
});

app.post("/api/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Logout error:", err);
            return res.status(500).json({ error: "Logout failed" });
        }
        res.clearCookie('connect.sid'); // Clear the session cookie
        res.json({ success: true });
    });
});

app.get("/api/me", (req, res) => {
    console.log(`Auth check request. Session: ${req.session ? 'exists' : 'none'}, userId: ${req.session?.userId}`);
    if (req.session && req.session.userId) {
        res.json({ loggedIn: true, username: req.session.username });
    } else {
        res.json({ loggedIn: false });
    }
});

app.get("/api/search", async (req, res) => {
    console.log(`Received search request for: ${req.query.q}`);
    const query = req.query.q;
    if (!query) {
        return res.status(400).json({ error: "Missing q parameter" });
    }

    try {
        const url = `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}`;
        const options = {
            method: 'GET',
            headers: {
                accept: 'application/json',
                Authorization: `Bearer ${READ_ACCESS_TOKEN}`
            }
        };

        console.log("Fetching from TMDB...");
        const tmdbRes = await fetch(url, options);
        const data = await tmdbRes.json();
        console.log("Received data from TMDB");

        res.status(tmdbRes.status).json(data);
    } catch (err) {
        console.error("TMDB error:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

app.get('/api/search/person', (req, res) => {
    res.json({ message: 'Person search wired up'})
});

// Database Routes
app.get("/api/favorites", (req, res) => {
    if (!req.session?.userId) {
        console.warn("/api/favorites: Unauthorized access attempt (no session userId)");
        return res.status(401).json({ error: "Not logged in" });
    }
    try {
        console.log(`/api/favorites: Fetching favorites for userId: ${req.session.userId}`);
        const rows = db.prepare(`
            SELECT *
            FROM favorites
            WHERE user_id = ?
            ORDER BY id DESC
        `).all(req.session.userId);

        console.log(`/api/favorites: Returning ${rows.length} rows to client.`);
        res.json(rows);
    } catch (err) {
        console.error("/api/favorites DB error:", err);
        res.status(500).json({ error: "Could not fetch favorites" });
    }
});

app.post('/api/favorites', async (req, res) => {
    const userId = req.session.userId;

    if (!userId) {
        return res.status(401).json({ error: "Not logged in" });
    }

    const {
        entity_type,
        entity_id,
        title,
        release_date,
        poster_path,
        overview,
        vote_average
    } = req.body;

    console.log(`POST /api/favorites: user ${userId} adding ${entity_type} ${entity_id} (${title})`);

    if (!entity_type || !entity_id) {
        return res.status(400).json({ error: "Missing entity_type or entity_id" });
    }

    try {
        db.prepare(`
            INSERT INTO favorites
            (user_id, entity_type, entity_id, title, release_date, poster_path, overview, vote_average)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(user_id, entity_type, entity_id) DO UPDATE SET
                title=excluded.title,
                release_date=excluded.release_date,
                poster_path=excluded.poster_path,
                overview=excluded.overview,
                vote_average=excluded.vote_average
        `).run(
            userId,
            entity_type,
            entity_id,
            title || null,
            release_date || null,
            poster_path || null,
            overview || null,
            vote_average || null
        );
        res.json({ success: true });

    } catch (err) {
        console.error("Error saving favorite:", err);
        res.status(500).json({ error: "Database error" });
    }
    console.log("POST /api/favorites BODY:", req.body);
    console.log("Session userId:", req.session.userId);
});

app.delete("/api/favorites/:entityType/:entityId", async (req, res) => {
    const userId = req.session.userId;

    if (!userId) {
        return res.status(401).json({ error: "Not logged in" });
    }

    const { entityType, entityId } = req.params;

    try {
         db.prepare(
            `DELETE FROM favorites
            WHERE user_id = ? AND entity_type = ? AND entity_id = ?`,
        ).run(userId, entityType, entityId);

        res.json({ success: true });
    } catch (err) {
        console.error("Error deleting favorite:", err);
        res.status(500).json({ error: "Database error" });
    }
});

// History Routes
app.get("/api/history", (req, res) => {
    if (!req.session?.userId) {
        return res.json([]); // Return empty array if not logged in instead of error
    }

    try {
        const userId = req.session.userId;
        const rows = db.prepare(`
            SELECT * FROM history
            WHERE user_id = ?
            ORDER BY viewed_at DESC
            LIMIT 20
        `).all(userId);

        res.json(rows);
    } catch (err) {
        console.error("History fetch error:", err);
        res.status(500).json({ error: "Could not fetch history" });
    }
});

app.post("/api/history", (req, res) => {
    const userId = req.session.userId;
    if (!userId) {
        // Return 200 for guests so history just doesn't save without error
        return res.status(200).json({ success: true, message: "Guest history not saved" });
    }

    const { entity_type, entity_id, title, poster_path } = req.body;

    try {
        // Use INSERT OR REPLACE to avoid duplicate history items if clicked twice in a row
        // though history usually allows duplicates, we can keep it clean
        const stmt = db.prepare(`
            INSERT INTO history (user_id, entity_type, entity_id, title, poster_path)
            VALUES (?, ?, ?, ?, ?)
        `);
        stmt.run(userId, entity_type, entity_id, title || null, poster_path || null);

        // Limit history to 20 entries per user
        db.prepare(`
            DELETE FROM history
            WHERE id NOT IN (
                SELECT id FROM history
                WHERE user_id = ?
                ORDER BY viewed_at DESC
                LIMIT 20
            ) AND user_id = ?
        `).run(userId, userId);

        res.status(201).json({ success: true });
    } catch (err) {
        console.error("History error:", err);
        res.status(500).json({ error: "Could not save history" });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});


process.on('exit', (code) => {
    console.log('Process exiting with code:', code);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
});