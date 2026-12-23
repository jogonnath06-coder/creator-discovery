// Creator Discovery Pro - Ultimate Modash-Style Edition (server.js)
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

const pool = new Pool({ connectionString: envVars.DATABASE_URL || process.env.DATABASE_URL });
const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    
    // API Route
    if (parsedUrl.pathname === '/api/creators') {
        const { table, search, minSubs, maxSubs, country, niche, minViews } = parsedUrl.query;
        try {
            let query = `SELECT * FROM "${table || 'youtube_master_leads'}" WHERE 1=1`;
            let params = [];
            
            if (search) {
                query += ` AND (channel_name ILIKE $${params.length + 1} OR description ILIKE $${params.length + 1} OR name ILIKE $${params.length + 1} OR username_handle ILIKE $${params.length + 1})`;
                params.push(`%${search}%`);
            }
            if (minSubs) { query += ` AND subscribers >= $${params.length + 1}`; params.push(parseInt(minSubs)); }
            if (maxSubs) { query += ` AND subscribers <= $${params.length + 1}`; params.push(parseInt(maxSubs)); }
            if (country) { query += ` AND country ILIKE $${params.length + 1}`; params.push(`%${country}%`); }
            if (niche) { query += ` AND niche ILIKE $${params.length + 1}`; params.push(`%${niche}%`); }
            if (minViews) { query += ` AND total_views >= $${params.length + 1}`; params.push(parseInt(minViews)); }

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

    // Professional Frontend UI (Modash Inspired)
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>CreatorDiscovery Pro - Professional Tool</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #f8fafc; }
    </style>
</head>
<body class="text-slate-900 antialiased">

    <!-- Navbar -->
    <nav class="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40 shadow-xs">
        <div class="flex items-center gap-3">
            <div class="bg-blue-600 text-white p-2.5 rounded-xl shadow-md shadow-blue-200"><i class="fa-solid fa-bolt"></i></div>
            <span class="text-xl font-extrabold tracking-tight">CreatorDiscovery <span class="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md font-bold">PRO</span></span>
        </div>
        <div class="flex items-center gap-4">
            <button onclick="alert('Exporting data to CSV...')" class="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl font-bold text-xs transition flex items-center gap-2">
                <i class="fa-solid fa-download"></i> Export Leads
            </button>
            <div class="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm shadow-sm">JD</div>
        </div>
    </nav>

    <!-- Main Workspace -->
    <div class="flex h-[calc(100vh-73px)] overflow-hidden">
        
        <!-- Sidebar Filters -->
        <div class="w-96 bg-white border-r border-slate-200 p-6 overflow-y-auto flex flex-col justify-between">
            <div class="space-y-6">
                <div>
                    <h2 class="font-extrabold text-base text-slate-800 flex items-center gap-2 mb-4">
                        <i class="fa-solid fa-filter text-blue-600"></i> Search Filters
                    </h2>
                </div>

                <!-- Platform -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Platform Source</label>
                    <select id="t" onchange="search()" class="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer">
                        <option value="youtube_master_leads">YouTube Master Leads</option>
                        <option value="beauty_leads">Beauty Leads</option>
                        <option value="influencer_leads">Influencer Leads</option>
                        <option value="serper_insta_leads">Instagram Leads</option>
                    </select>
                </div>

                <!-- Keyword -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Keyword / Name</label>
                    <input type="text" id="q" placeholder="e.g. makeup, tech, gaming" class="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500">
                </div>

                <!-- Niche -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Niche / Category</label>
                    <input type="text" id="niche" placeholder="e.g. beauty, fitness" class="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500">
                </div>

                <!-- Subscribers -->
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Min Subs</label>
                        <input type="number" id="minSubs" placeholder="1000" class="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Max Subs</label>
                        <input type="number" id="maxSubs" placeholder="1M" class="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                    </div>
                </div>

                <!-- Views -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Min Total Views</label>
                    <input type="number" id="minViews" placeholder="50000" class="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                </div>

                <!-- Country -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Country Code</label>
                    <input type="text" id="country" placeholder="US, IN, BD" class="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                </div>
            </div>

            <!-- Action Button -->
            <div class="pt-6 mt-6 border-t border-slate-100">
                <button onclick="search()" class="w-full bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-2xl font-extrabold text-sm transition shadow-lg shadow-blue-200 flex items-center justify-center gap-2">
                    <i class="fa-solid fa-magnifying-glass"></i> Apply Filters & Search
                </button>
            </div>
        </div>

        <!-- Content Area / Table View -->
        <div class="flex-1 p-8 overflow-y-auto">
            <div class="flex justify-between items-center mb-6">
                <div id="resultCount" class="font-extrabold text-slate-600 text-sm">Loading profiles...</div>
                <div class="text-xs font-bold text-slate-400">Showing top 50 records</div>
            </div>

            <!-- Table Container -->
            <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <table class="w-full text-left border-collapse">
                    <thead class="bg-slate-50 text-slate-400 text-xs uppercase font-extrabold tracking-wider border-b border-slate-200">
                        <tr>
                            <th class="p-5">Creator Profile</th>
                            <th class="p-5">Niche</th>
                            <th class="p-5">Country</th>
                            <th class="p-5">Subscribers</th>
                            <th class="p-5 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody id="resultsTable" class="divide-y divide-slate-100 text-sm">
                        <tr><td colspan="5" class="p-12 text-center text-slate-400 italic">Configure filters on the left and click search...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <!-- Profile Drawer Modal -->
    <div id="drawer" class="fixed inset-y-0 right-0 w-full md:w-[500px] bg-white shadow-2xl p-8 transform translate-x-full transition-transform duration-300 z-50 overflow-y-auto border-l border-slate-200">
        <div class="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
            <h3 class="font-extrabold text-lg text-slate-800">Creator Details</h3>
            <button onclick="closeDrawer()" class="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold transition">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>
        <div id="drawerContent"></div>
    </div>

    <script>
        let allData = [];

        async function search() {
            const t = document.getElementById('t').value;
            const q = document.getElementById('q').value;
            const niche = document.getElementById('niche').value;
            const minSubs = document.getElementById('minSubs').value;
            const maxSubs = document.getElementById('maxSubs').value;
            const country = document.getElementById('country').value;
            const minViews = document.getElementById('minViews').value;

            const tbody = document.getElementById('resultsTable');
            tbody.innerHTML = '<tr><td colspan="5" class="p-12 text-center text-blue-600 font-bold"><i class="fa-solid fa-circle-notch fa-spin fa-2x"></i><p class="mt-2 text-sm">Querying database...</p></td></tr>';

            const api = \`/api/creators?table=\${t}&search=\${encodeURIComponent(q)}&niche=\${encodeURIComponent(niche)}&minSubs=\${minSubs}&maxSubs=\${maxSubs}&country=\${encodeURIComponent(country)}&minViews=\${minViews}\`;
            
            try {
                const res = await fetch(api);
                allData = await res.json();

                document.getElementById('resultCount').innerText = \`Found \${allData.length} profiles matching criteria\`;

                if(allData.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5" class="p-12 text-center text-slate-400 font-bold">No creators found matching your filters.</td></tr>';
                    return;
                }

                tbody.innerHTML = allData.map((r, i) => {
                    const name = r.channel_name || r.name || r.title || 'Unknown Creator';
                    const handle = r.username_handle || '@handle';
                    const subs = r.subscribers ? Number(r.subscribers).toLocaleString() : 'N/A';
                    const country = r.country || 'Global';
                    const niche = r.niche || 'General';
                    const avatar = r.avatar_url || null;

                    return \`
                        <tr onclick="openDrawer(\${i})" class="hover:bg-blue-50/50 transition cursor-pointer group">
                            <td class="p-5 flex items-center gap-4">
                                <div class="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center font-extrabold text-base group-hover:bg-blue-600 group-hover:text-white transition shadow-sm overflow-hidden shrink-0">
                                    \${avatar ? \`<img src="\${avatar}" class="w-full h-full object-cover">\` : name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div class="font-extrabold text-slate-900 group-hover:text-blue-600 transition">\${name}</div>
                                    <div class="text-xs font-bold text-slate-400">\${handle}</div>
                                </div>
                            </td>
                            <td class="p-5 font-bold text-slate-600"><span class="bg-slate-100 px-3 py-1 rounded-lg text-xs">\${niche}</span></td>
                            <td class="p-5 font-bold text-slate-600">\${country}</td>
                            <td class="p-5 font-extrabold text-slate-900">\${subs}</td>
                            <td class="p-5 text-right">
                                <button class="bg-slate-100 group-hover:bg-blue-600 group-hover:text-white text-slate-700 px-4 py-2 rounded-xl font-extrabold text-xs transition shadow-xs">
                                    View Profile
                                </button>
                            </td>
                        </tr>
                    \`;
                }).join('');
            } catch (err) {
                tbody.innerHTML = \`<tr><td colspan="5" class="p-12 text-center text-rose-500 font-bold">Error loading data: \${err.message}</td></tr>\`;
            }
        }

        function openDrawer(i) {
            const r = allData[i];
            const name = r.channel_name || r.name || r.title || 'Unknown';
            const email = r.email || r.contact_email || 'Private / Not Available';

            document.getElementById('drawerContent').innerHTML = \`
                <div class="space-y-6">
                    <div class="text-center pb-6 border-b border-slate-100">
                        <div class="w-24 h-24 bg-blue-600 text-white rounded-3xl mx-auto flex items-center justify-center text-4xl font-extrabold mb-4 shadow-xl shadow-blue-200">\${name.charAt(0).toUpperCase()}</div>
                        <h2 class="text-2xl font-extrabold text-slate-900">\${name}</h2>
                        <p class="text-blue-600 font-bold text-sm mt-1">\${r.username_handle || ''}</p>
                    </div>

                    <div class="bg-slate-900 p-6 rounded-2xl text-white shadow-lg">
                        <div class="text-[10px] font-extrabold uppercase text-slate-400 mb-3 tracking-widest border-b border-slate-800 pb-2">Business Email</div>
                        <div class="text-lg font-extrabold text-blue-400 select-all">\${email}</div>
                    </div>

                    <div class="bg-slate-50 p-6 rounded-2xl space-y-3 text-sm">
                        <div class="flex justify-between font-bold"><span class="text-slate-400">Subscribers:</span> <span class="text-slate-900">\${r.subscribers ? Number(r.subscribers).toLocaleString() : 'N/A'}</span></div>
                        <div class="flex justify-between font-bold"><span class="text-slate-400">Total Views:</span> <span class="text-slate-900">\${r.total_views ? Number(r.total_views).toLocaleString() : 'N/A'}</span></div>
                        <div class="flex justify-between font-bold"><span class="text-slate-400">Avg Views:</span> <span class="text-slate-900">\${r.avg_views ? Number(r.avg_views).toLocaleString() : 'N/A'}</span></div>
                        <div class="flex justify-between font-bold"><span class="text-slate-400">Total Videos:</span> <span class="text-slate-900">\${r.total_videos || 'N/A'}</span></div>
                        <div class="flex justify-between font-bold"><span class="text-slate-400">Country:</span> <span class="text-slate-900">\${r.country || 'N/A'}</span></div>
                        <div class="flex justify-between font-bold"><span class="text-slate-400">Niche:</span> <span class="text-slate-900">\${r.niche || 'N/A'}</span></div>
                    </div>

                    <div>
                        <h4 class="font-extrabold text-xs uppercase text-slate-400 mb-2 tracking-wider">Channel Description</h4>
                        <p class="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl max-h-40 overflow-y-auto">\${r.description || 'No description available.'}</p>
                    </div>

                    \${r.channel_link ? \`<a href="\${r.channel_link}" target="_blank" class="block text-center bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-2xl font-extrabold text-sm transition shadow-lg shadow-blue-200">Visit Channel Profile <i class="fa-solid fa-arrow-up-right-from-square ml-1 text-xs"></i></a>\` : ''}
                </div>
            \`;
            document.getElementById('drawer').classList.remove('translate-x-full');
        }

        function closeDrawer() {
            document.getElementById('drawer').classList.add('translate-x-full');
        }

        // Load data initially
        search();
    </script>
</body>
</html>`);
});

server.listen(PORT, () => console.log('🚀 Ultimate Professional Server running on port ' + PORT));
