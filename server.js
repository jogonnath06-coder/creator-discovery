// Creator Discovery Pro - Advanced Filters & View
const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const envPath = path.join(process.cwd(), '.env.local');
const envVars = {};
try {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
        const match = line.match(/^([A-Z_]+)=["']?([^"']+)["']?$/);
        if (match) envVars[match[1]] = match[2];
    });
} catch (e) { console.error("Error reading .env.local"); }

const pool = new Pool({ connectionString: envVars.DATABASE_URL });
const PORT = 3000;

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    if (parsedUrl.pathname === '/api/creators') {
        const { table, search, minSubs, country } = parsedUrl.query;
        try {
            let query = `SELECT * FROM "${table || 'youtube_master_leads'}" WHERE 1=1`;
            let params = [];
            
            if (search) {
                query += ` AND (channel_name ILIKE $1 OR description ILIKE $1)`;
                params.push(`%${search}%`);
            }
            if (minSubs) {
                query += ` AND subscribers >= $${params.length + 1}`;
                params.push(parseInt(minSubs));
            }
            if (country) {
                query += ` AND country ILIKE $${params.length + 1}`;
                params.push(`%${country}%`);
            }
            query += ` LIMIT 50`;
            const result = await pool.query(query, params);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(result.rows));
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        }
        return;
    }

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`<!DOCTYPE html>
<html lang="en">
<head><title>CreatorDiscovery</title><script src="https://cdn.tailwindcss.com"></script></head>
<body class="bg-slate-50 p-10"><div class="max-w-4xl mx-auto">
    <h1 class="text-3xl font-black mb-8">⚡ CreatorDiscovery</h1>
    <div class="bg-white p-6 rounded-3xl border shadow-sm mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <select id="t" class="p-3 border rounded-xl"><option value="youtube_master_leads">YouTube</option><option value="beauty_leads">Beauty</option></select>
        <input type="text" id="q" placeholder="Search keyword (e.g. beauty)" class="p-3 border rounded-xl">
        <input type="number" id="min" placeholder="Min Subscribers" class="p-3 border rounded-xl">
        <input type="text" id="loc" placeholder="Country (e.g. US)" class="p-3 border rounded-xl">
        <button onclick="search()" class="col-span-2 bg-blue-600 text-white p-3 rounded-xl font-bold">Apply Filters & Search</button>
    </div>
    <div id="results" class="space-y-4"></div>
</div>
<div id="drawer" class="fixed inset-y-0 right-0 w-96 bg-white shadow-2xl p-8 transform translate-x-full transition-transform z-50 overflow-y-auto">
    <button onclick="closeDrawer()" class="font-bold mb-4">✕ Close</button>
    <div id="drawerContent"></div>
</div>
<script>
    let allData = [];
    async function search() {
        const q = document.getElementById('q').value;
        const t = document.getElementById('t').value;
        const min = document.getElementById('min').value;
        const loc = document.getElementById('loc').value;
        const res = await fetch(\`/api/creators?table=\${t}&search=\${q}&minSubs=\${min}&country=\${loc}\`);
        allData = await res.json();
        document.getElementById('results').innerHTML = allData.map((r, i) => \`
            <div onclick="openDrawer(\${i})" class="bg-white p-6 rounded-2xl border flex items-center justify-between cursor-pointer hover:shadow-md transition">
                <div><div class="font-bold">\${r.channel_name || r.name || 'Unknown'}</div><div class="text-xs text-blue-600">No email</div></div>
                <div class="font-bold text-slate-500">\${r.subscribers ? r.subscribers.toLocaleString() + ' Subs' : 'N/A'}</div>
            </div>
        \`).join('');
    }
    function openDrawer(i) {
        const r = allData[i];
        document.getElementById('drawerContent').innerHTML = '<pre class="text-xs bg-slate-100 p-4 rounded-xl">' + JSON.stringify(r, null, 2) + '</pre>';
        document.getElementById('drawer').classList.add('translate-x-0');
    }
    function closeDrawer() { document.getElementById('drawer').classList.remove('translate-x-0'); }
</script></body></html>`);
});

server.listen(3000, () => console.log('Server running on http://localhost:3000'));