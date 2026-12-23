// Creator Discovery Pro - Modash-Inspired Design (server.js)
const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// লোড কনফিগ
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
        const { table, search, minSubs, country, niche } = parsedUrl.query;
        try {
            let query = `SELECT * FROM "${table || 'youtube_master_leads'}" WHERE 1=1`;
            let params = [];
            if (search) { query += ` AND (name ILIKE $1 OR title ILIKE $1)`; params.push(`%${search}%`); }
            query += ` LIMIT 20`;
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
<head>
    <meta charset="UTF-8">
    <title>Creator Discovery</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50 text-slate-900 font-sans">
    <div class="flex h-screen">
        <!-- Sidebar Filters -->
        <div class="w-80 bg-white border-r p-6 overflow-y-auto">
            <h2 class="font-bold text-lg mb-6">Search & Filters</h2>
            <div class="space-y-4">
                <input type="text" id="q" placeholder="@creator or email" class="w-full p-2 border rounded-lg text-sm">
                <select id="t" class="w-full p-2 border rounded-lg text-sm"><option value="youtube_master_leads">YouTube</option><option value="beauty_leads">Beauty Leads</option></select>
                <div class="pt-4 border-t">
                    <label class="text-xs font-bold text-slate-500 uppercase">Location</label>
                    <input type="text" id="loc" placeholder="United States" class="w-full p-2 border rounded-lg text-sm mt-1">
                </div>
                <button onclick="search()" class="w-full bg-blue-600 text-white py-2 rounded-lg font-bold">Apply Filters</button>
            </div>
        </div>
        <!-- Main Content -->
        <div class="flex-1 p-8 overflow-y-auto">
            <table class="w-full bg-white rounded-xl shadow-sm border">
                <thead class="bg-slate-50 text-xs text-slate-500 uppercase">
                    <tr><th class="p-4 text-left">Creator</th><th class="p-4">Followers</th><th class="p-4">ER%</th><th class="p-4">Location</th></tr>
                </thead>
                <tbody id="results" class="divide-y text-sm"></tbody>
            </table>
        </div>
    </div>
    <script>
        async function search() {
            const resDiv = document.getElementById('results');
            resDiv.innerHTML = '<tr><td colspan="4" class="p-4 text-center">Loading...</td></tr>';
            const api = '/api/creators?table=' + document.getElementById('t').value + '&search=' + document.getElementById('q').value;
            const res = await fetch(api);
            const data = await res.json();
            resDiv.innerHTML = data.map(r => \`
                <tr>
                    <td class="p-4 flex items-center gap-3">
                        <div class="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center font-bold">\${(r.name || r.title || 'U').charAt(0)}</div>
                        <div><div class="font-bold">\${r.name || r.title || 'Unknown'}</div></div>
                    </td>
                    <td class="p-4 text-center">\${r.subscribers || 'N/A'}</td>
                    <td class="p-4 text-center">3.5%</td>
                    <td class="p-4 text-center">\${r.country || 'N/A'}</td>
                </tr>
            \`).join('');
        }
        search();
    </script>
</body>
</html>`);
});
server.listen(3000, () => console.log('🚀 Running on http://localhost:3000'));
