const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Always load backend/.env (works even if cwd is project root)
dotenv.config({ path: path.join(__dirname, '.env') });

// Now require after dotenv is configured
const { initializeSupabase, isSupabaseConnected } = require('./services/supabaseClient');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/ai', require('./routes/ai'));
app.use('/api/user', require('./routes/user'));
app.use('/api/gigs', require('./routes/gigs'));

// Root route — API status page
app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>SkillBridge AI — Backend API</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Segoe UI',sans-serif;background:#0a0a12;color:#f0f0ff;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px}
    .card{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:40px;max-width:600px;width:100%}
    .logo{font-size:2rem;font-weight:900;margin-bottom:4px}
    .logo span{background:linear-gradient(135deg,#8b85ff,#00d4aa);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
    .tag{display:inline-block;padding:4px 12px;background:rgba(34,197,94,0.15);color:#4ade80;border:1px solid rgba(34,197,94,0.3);border-radius:999px;font-size:0.75rem;font-weight:700;margin-bottom:24px}
    h2{font-size:1rem;color:#a0a0c0;margin-bottom:20px;font-weight:500}
    .endpoints{display:flex;flex-direction:column;gap:8px;margin-bottom:28px}
    .ep{display:flex;align-items:center;gap:12px;padding:10px 14px;background:rgba(255,255,255,0.03);border-radius:10px;border:1px solid rgba(255,255,255,0.06);font-size:0.85rem}
    .method{padding:2px 8px;border-radius:5px;font-weight:700;font-size:0.72rem;flex-shrink:0}
    .get{background:rgba(34,197,94,0.15);color:#4ade80}
    .post{background:rgba(108,99,255,0.15);color:#8b85ff}
    .path{color:#a0a0c0;font-family:monospace}
    .desc{color:#606080;margin-left:auto;text-align:right;font-size:0.78rem}
    .footer{padding-top:20px;border-top:1px solid rgba(255,255,255,0.06);display:flex;justify-content:space-between;align-items:center;font-size:0.82rem;color:#606080}
    .status-dot{width:8px;height:8px;background:#22c55e;border-radius:50%;display:inline-block;margin-right:6px}
    a{color:#8b85ff;text-decoration:none}
    a:hover{text-decoration:underline}
  </style>
</head>
<body>
<div class="card">
  <div class="logo">⚡ Skill<span>Bridge AI</span></div>
  <p style="color:#a0a0c0;margin-bottom:12px;font-size:0.9rem">Learn Today. Earn Tomorrow.</p>
  <span class="tag">🤖 Mode: ${process.env.MOCK_MODE === 'true' ? 'MOCK — No API Key Needed' : 'LIVE — OpenAI GPT-4o'}</span>
  <h2>Available API Endpoints</h2>
  <div class="endpoints">
    <div class="ep"><span class="method post">POST</span><span class="path">/api/ai/career-predict</span><span class="desc">Career path prediction</span></div>
    <div class="ep"><span class="method post">POST</span><span class="path">/api/ai/roadmap</span><span class="desc">Learning roadmap</span></div>
    <div class="ep"><span class="method post">POST</span><span class="path">/api/ai/explain</span><span class="desc">Explain / Summary / Quiz</span></div>
    <div class="ep"><span class="method post">POST</span><span class="path">/api/ai/resume-review</span><span class="desc">Resume scoring</span></div>
    <div class="ep"><span class="method post">POST</span><span class="path">/api/ai/mock-interview</span><span class="desc">Interview feedback</span></div>
    <div class="ep"><span class="method get">GET</span><span class="path">/api/gigs</span><span class="desc">All freelance tasks</span></div>
    <div class="ep"><span class="method get">GET</span><span class="path">/api/gigs/recommended</span><span class="desc">Skill-matched gigs</span></div>
    <div class="ep"><span class="method get">GET</span><span class="path">/api/user/progress</span><span class="desc">User XP & progress</span></div>
    <div class="ep"><span class="method post">POST</span><span class="path">/api/user/update-xp</span><span class="desc">Award XP</span></div>
    <div class="ep"><span class="method get">GET</span><span class="path">/api/health</span><span class="desc">Health check</span></div>
  </div>
  <div class="footer">
    <span><span class="status-dot"></span>Server running on port ${PORT}</span>
    <span>🌐 Frontend → <a href="http://localhost:5173" target="_blank">localhost:5173</a></span>
  </div>
</div>
</body></html>`);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    mode: process.env.MOCK_MODE === 'true' ? 'mock' : 'live', 
    database: isSupabaseConnected() ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString() 
  });
});

// Database status check
app.get('/api/db-status', (req, res) => {
  res.json({ 
    connected: isSupabaseConnected(),
    url: process.env.SUPABASE_URL ? 'configured' : 'missing',
    timestamp: new Date().toISOString()
  });
});

// Initialize Supabase and start server
(async () => {
  console.log('📊 Initializing Supabase connection...');
  await initializeSupabase();
  
  app.listen(PORT, () => {
    console.log(`\n🚀 SkillBridge AI Backend running on http://localhost:${PORT}`);
    console.log(`🤖 Mode: ${process.env.MOCK_MODE === 'true' ? 'MOCK (no API key needed)' : 'LIVE (OpenAI)'}`);
    console.log(`💾 Database: ${isSupabaseConnected() ? '✅ CONNECTED' : '❌ DISCONNECTED'}\n`);
  });
})();
