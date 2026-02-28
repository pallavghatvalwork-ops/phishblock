/**
 * PhishBlock — Express.js Backend Server
 * =======================================
 * REST API for phishing email analysis, malicious URL scanning,
 * AI threat scoring, and user dashboard.
 */
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { analyzeEmail, scanUrl } = require('./analyzer');
const {
    createUser, findUserByUsername, findUserById,
    insertScan, getUserScans, getUserStats,
} = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-production';

// ─── Middleware ──────────────────────────────────────────────────────────

app.use(cors({
    origin: '*', // Allow all origins for the frontend deployment
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// JWT auth middleware
function auth(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    try {
        const token = header.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}

// Optional auth — sets req.userId if token present, but doesn't block
function optionalAuth(req, res, next) {
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) {
        try {
            const token = header.split(' ')[1];
            const decoded = jwt.verify(token, JWT_SECRET);
            req.userId = decoded.userId;
        } catch {
            // Token invalid, proceed without auth
        }
    }
    next();
}

// ─── Auth Routes ────────────────────────────────────────────────────────

app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        const existing = findUserByUsername.get(username);
        if (existing) {
            return res.status(400).json({ error: 'Username already exists' });
        }

        const hash = await bcrypt.hash(password, 10);
        const result = createUser.run(username, email || '', hash);

        const token = jwt.sign({ userId: result.lastInsertRowid }, JWT_SECRET, { expiresIn: '24h' });
        res.status(201).json({
            token,
            user: { id: result.lastInsertRowid, username, email: email || '' },
        });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        const user = findUserByUsername.get(username);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
        res.json({
            token,
            user: { id: user.id, username: user.username, email: user.email },
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Login failed' });
    }
});

app.get('/api/auth/profile', auth, (req, res) => {
    const user = findUserById.get(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
});

// ─── Analysis Routes ────────────────────────────────────────────────────

app.post('/api/analyze/email', optionalAuth, (req, res) => {
    try {
        const { content } = req.body;
        if (!content) {
            return res.status(400).json({ error: 'Email content is required' });
        }

        const result = analyzeEmail(content);

        // Save to history if authenticated
        if (req.userId) {
            try {
                insertScan.run(
                    req.userId, 'email', content.substring(0, 2000),
                    result.threat_level, result.risk_score,
                    JSON.stringify(result.findings), JSON.stringify(result.recommendations),
                    JSON.stringify(result.details || {}),
                );
            } catch (dbErr) {
                console.error('DB save error:', dbErr);
            }
        }

        res.json(result);
    } catch (err) {
        console.error('Email analysis error:', err);
        res.status(500).json({ error: 'Analysis failed' });
    }
});

app.post('/api/analyze/url', optionalAuth, (req, res) => {
    try {
        const { url } = req.body;
        if (!url) {
            return res.status(400).json({ error: 'URL is required' });
        }

        const result = scanUrl(url);

        // Save to history if authenticated
        if (req.userId) {
            try {
                insertScan.run(
                    req.userId, 'url', url.substring(0, 2000),
                    result.threat_level, result.risk_score,
                    JSON.stringify(result.findings), JSON.stringify(result.recommendations),
                    JSON.stringify(result.url_info || {}),
                );
            } catch (dbErr) {
                console.error('DB save error:', dbErr);
            }
        }

        res.json(result);
    } catch (err) {
        console.error('URL scan error:', err);
        res.status(500).json({ error: 'Scan failed' });
    }
});

// ─── Dashboard Routes ───────────────────────────────────────────────────

app.get('/api/history', auth, (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const scans = getUserScans.all(req.userId, limit);

        // Parse JSON fields
        const parsed = scans.map(s => ({
            ...s,
            findings: JSON.parse(s.findings || '[]'),
            recommendations: JSON.parse(s.recommendations || '[]'),
            details: JSON.parse(s.details || '{}'),
        }));

        res.json(parsed);
    } catch (err) {
        console.error('History error:', err);
        res.status(500).json({ error: 'Failed to fetch history' });
    }
});

app.get('/api/dashboard/stats', auth, (req, res) => {
    try {
        const stats = getUserStats.get(req.userId);
        const recentScans = getUserScans.all(req.userId, 10).map(s => ({
            ...s,
            findings: JSON.parse(s.findings || '[]'),
            recommendations: JSON.parse(s.recommendations || '[]'),
            details: JSON.parse(s.details || '{}'),
        }));

        res.json({
            total_scans: stats.total_scans || 0,
            email_scans: stats.email_scans || 0,
            url_scans: stats.url_scans || 0,
            avg_risk_score: Math.round((stats.avg_risk_score || 0) * 10) / 10,
            threat_distribution: {
                Low: stats.low_count || 0,
                Medium: stats.medium_count || 0,
                High: stats.high_count || 0,
            },
            recent_scans: recentScans,
        });
    } catch (err) {
        console.error('Dashboard stats error:', err);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// ─── Health check ───────────────────────────────────────────────────────

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', service: 'PhishBlock API', version: '1.0.0' });
});

// ─── Start server ───────────────────────────────────────────────────────

app.listen(PORT, () => {
    console.log(`\n🛡️  PhishBlock API running on http://localhost:${PORT}`);
    console.log(`📊  Health check: http://localhost:${PORT}/api/health\n`);
});
