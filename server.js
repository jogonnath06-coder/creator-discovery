// CreatorDiscovery Pro - High-Fidelity UI Edition (server.js)
const http = require('http');
const url = require('url');
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);

    if (parsedUrl.pathname === '/api/creators') {
        const { table, search, country } = parsedUrl.query;
        try {
            let query = `SELECT * FROM "${table || 'active_youtube_leads'}" WHERE 1=1`;
            let params = [];
            if (search) { query += ` AND (name ILIKE $1 OR username_handle ILIKE $1)`; params.push(`%${search}%`); }
            if (country) { query += ` AND country ILIKE $${params.length + 1}`; params.push(`%${country}%`); }
            query += ` LIMIT 20`;
            const result = await pool.query(query, params);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(result.rows));
        } catch (err) { res.writeHead(500); res.end(JSON.stringify({ error: err.message })); }
        return;
    }

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`<!DOCTYPE html>
<html lang="en">
<head>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body class="bg-slate-50 min-h-screen p-6">
    <div class="flex gap-6 max-w-7xl mx-auto">
        <!-- Sidebar -->
        <div class="w-80 bg-white p-6 rounded-2xl border shadow-sm">
            <h1 class="text-xl font-bold mb-6 flex items-center gap-2"><i class="fa-solid fa-bolt text-blue-600"></i> CreatorDiscovery</h1>
            <label class="text-xs font-bold text-slate-400 uppercase">Select Lead Source</label>
            <select id="t" class="w-full p-3 border rounded-xl mb-6 mt-1 font-bold">
                <option value="active_youtube_leads">active_youtube_leads</option>
            </select>
            <label class="text-xs font-bold text-slate-400 uppercase">Search</label>
            <input type="text" id="q" placeholder="Name, handle..." class="w-full p-3 border rounded-xl mb-4 mt-1">
            <label class="text-xs font-bold text-slate-400 uppercase">Country</label>
            <input type="text" id="country" placeholder="e.g. US, IN" class="w-full p-3 border rounded-xl mb-6 mt-1">
            <button onclick="search()" class="w-full bg-blue-600 text-white p-3 rounded-xl font-bold hover:bg-blue-700">Apply Filter</button>
        </div>
        <!-- Main Content -->
        <div class="flex-1 bg-white p-8 rounded-2xl border shadow-sm">
            <div class="flex justify-between items-center mb-6">
                <h2 class="text-xl font-bold" id="resCount">200 Results found</h2>
                <button class="border px-4 py-2 rounded-lg text-sm font-bold"><i class="fa-solid fa-download mr-2"></i>Export</button>
            </div>
            <table class="w-full text-left">
                <thead class="text-xs text-slate-400 uppercase">
                    <tr><th class="p-4">Creator / Channel</th><th class="p-4">Location</th><th class="p-4">Metrics (Subs)</th><th class="p-4 text-right">Details</th></tr>
                </thead>
                <tbody id="results" class="divide-y font-bold"></tbody>
            </table>
        </div>
    </div>
    <script>
        async function search() {
            const tbody = document.getElementById('results');
            const api = '/api/creators?table=' + document.getElementById('t').value + '&search=' + document.getElementById('q').value + '&country=' + document.getElementById('country').value;
            const res = await fetch(api);
            const data = await res.json();
            document.getElementById('resCount').innerText = data.length + ' Results found';
            tbody.innerHTML = data.map(r => \`
                <tr>
                    <td class="p-4 flex items-center gap-3">
                        <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700">\${(r.channel_name || 'U').charAt(0)}</div>
                        <div><div>\${r.channel_name || 'Unknown'}</div><div class="text-xs text-slate-400">\${r.username_handle || ''}</div></div>
                    </td>
                    <td class="p-4"><span class="bg-slate-100 px-3 py-1 rounded-md text-xs">\${r.country || 'N/A'}</span></td>
                    <td class="p-4">\${r.subscribers ? r.subscribers.toLocaleString() : 'N/A'}</td>
                    <td class="p-4 text-right"><button class="bg-slate-900 text-white px-4 py-1.5 rounded-lg text-xs">VIEW</button></td>
                </tr>
            \`).join('');
        }
        search();
    </script>
</body>
</html>`);
});

server.listen(3000, () => console.log('Server running on http://localhost:3000'));
