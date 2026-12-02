// Creator Discovery Pro - Modash Style Edition (server.js)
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
        const { table, search, minSubs, maxSubs, country, niche, minViews } = parsedUrl.query;
        try {
            let query = `SELECT * FROM "${table || 'youtube_master_leads'}" WHERE 1=1`;
            let params = [];
            
            if (search) {
                query += ` AND (channel_name ILIKE $${params.length + 1} OR description ILIKE $${params.length + 1} OR username_handle ILIKE $${params.length + 1})`;
                params.push(`%${search}%`);
            }
            if (minSubs) {
                query += ` AND subscribers >= $${params.length + 1}`;
                params.push(parseInt(minSubs));
            }
            if (maxSubs) {
                query += ` AND subscribers <= $${params.length + 1}`;
                params.push(parseInt(maxSubs));
            }
            if (country) {
                query += ` AND country ILIKE $${params.length + 1}`;
                params.push(`%${country}%`);
            }
            if (niche) {
                query += ` AND niche ILIKE $${params.length + 1}`;
                params.push(`%${niche}%`);
            }
            if (minViews) {
                query += ` AND total_views >= $${params.length + 1}`;
                params.push(parseInt(minViews));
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
<head>
    <meta charset="UTF-8">
    <title>CreatorDiscovery - Modash Style</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #f8fafc; }
    </style>
</head>
<body class="p-6 md:p-12 text-slate-900">
    <div class="max-w-6xl mx-auto">
        <!-- Header -->
        <div class="flex items-center justify-between mb-8">
            <h1 class="text-2xl font-extrabold flex items-center gap-3 text-slate-900">
                <div class="bg-blue-600 text-white p-2 rounded-xl"><i class="fa-solid fa-bolt"></i></div> CreatorDiscovery <span class="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-bold">Modash Edition</span>
            </h1>
        </div>

        <!-- Modash Style Filter Panel -->
        <div class="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-100 border border-slate-100 mb-10">
            <div class="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <h2 class="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                    <i class="fa-solid fa-sliders text-blue-600"></i> Advanced Filters
                </h2>
                <span class="text-xs font-bold text-slate-400">Database Live Query</span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
                <!-- Platform / Table -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Platform</label>
                    <select id="t" class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="youtube_master_leads">YouTube Master Leads</option>
                        <option value="beauty_leads">Beauty Leads</option>
                        <option value="influencer_leads">Influencer Leads</option>
                        <option value="serper_insta_leads">Instagram Leads</option>
                    </select>
                </div>

                <!-- Keyword / Search -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Keyword / Name</label>
                    <input type="text" id="q" placeholder="e.g. makeup, tech, vlogs" class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500">
                </div>

                <!-- Niche -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Niche / Category</label>
                    <input type="text" id="niche" placeholder="e.g. beauty, fitness" class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500">
                </div>

                <!-- Followers Range -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Min Subscribers</label>
                    <input type="number" id="minSubs" placeholder="e.g. 10000" class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500">
                </div>
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Max Subscribers</label>
                    <input type="number" id="maxSubs" placeholder="e.g. 1000000" class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500">
                </div>

                <!-- Country -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Country Code</label>
                    <input type="text" id="country" placeholder="e.g. US, IN, BD" class="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500">
                </div>
            </div>

            <button onclick="search()" class="w-full bg-blue-600 text-white p-4 rounded-2xl font-black text-base hover:bg-blue-700 transition shadow-lg shadow-blue-200 flex items-center justify-center gap-2">
                <i class="fa-solid fa-magnifying-glass"></i> Search Influencers
            </button>
        </div>

        <!-- Results Header -->
        <div id="resultCount" class="mb-4 px-2 font-bold text-slate-500 text-sm"></div>

        <!-- Results List -->
        <div id="results" class="space-y-4"></div>
    </div>

    <!-- Profile Drawer -->
    <div id="drawer" class="fixed inset-y-0 right-0 w-full md:w-[480px] bg-white shadow-2xl p-8 transform translate-x-full transition-transform duration-300 z-50 overflow-y-auto border-l">
        <button onclick="closeDrawer()" class="font-bold text-slate-400 hover:text-black mb-6 text-base"><i class="fa-solid fa-xmark mr-2"></i> Close Profile</button>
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

            const resDiv = document.getElementById('results');
            resDiv.innerHTML = '<div class="text-center py-20 text-blue-600 font-bold"><i class="fa-solid fa-circle-notch fa-spin fa-2x"></i><p class="mt-2">Searching database...</p></div>';

            const api = \`/api/creators?table=\${t}&search=\${encodeURIComponent(q)}&niche=\${encodeURIComponent(niche)}&minSubs=\${minSubs}&maxSubs=\${maxSubs}&country=\${encodeURIComponent(country)}\`;
            
            const res = await fetch(api);
            allData = await res.json();

            document.getElementById('resultCount').innerText = \`Showing \${allData.length} creators found\`;

            if(allData.length === 0) {
                resDiv.innerHTML = '<div class="text-center py-20 text-slate-400 font-bold bg-white rounded-3xl border">No influencers found matching your filters.</div>';
                return;
            }

            resDiv.innerHTML = allData.map((r, i) => \`
                <div onclick="openDrawer(\${i})" class="bg-white p-6 rounded-3xl border border-slate-100 flex items-center justify-between cursor-pointer hover:shadow-xl hover:border-blue-200 transition group">
                    <div class="flex items-center gap-5">
                        <div class="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-black text-xl group-hover:bg-blue-600 group-hover:text-white transition shadow-sm">
                            \${(r.channel_name || r.name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div class="font-extrabold text-lg text-slate-900 group-hover:text-blue-600 transition">\${r.channel_name || r.name || 'Unknown Influencer'}</div>
                            <div class="text-xs font-bold text-slate-400 mt-1.5 flex gap-4">
                                <span><i class="fa-solid fa-at mr-1 text-slate-300"></i>\${r.username_handle || '@handle'}</span>
                                <span><i class="fa-solid fa-earth-americas mr-1 text-rose-400"></i>\${r.country || 'Global'}</span>
                                <span><i class="fa-solid fa-tag mr-1 text-blue-400"></i>\${r.niche || 'General'}</span>
                            </div>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="font-black text-slate-900 text-lg">\${r.subscribers ? r.subscribers.toLocaleString() : 'N/A'}</div>
                        <div class="text-xs font-bold text-slate-400 uppercase tracking-wider">Subscribers</div>
                    </div>
                </div>
            \`).join('');
        }

        function openDrawer(i) {
            const r = allData[i];
            document.getElementById('drawerContent').innerHTML = \`
                <div class="space-y-6">
                    <div class="text-center pb-6 border-b">
                        <div class="w-24 h-24 bg-blue-600 text-white rounded-3xl mx-auto flex items-center justify-center text-4xl font-black mb-4 shadow-xl shadow-blue-200">\${(r.channel_name || 'U').charAt(0).toUpperCase()}</div>
                        <h2 class="text-2xl font-black text-slate-900">\${r.channel_name || r.name || 'Unknown'}</h2>
                        <p class="text-blue-600 font-bold text-sm mt-1">\${r.username_handle || ''}</p>
                    </div>
                    <div class="bg-slate-50 p-6 rounded-2xl space-y-3 text-sm">
                        <div class="flex justify-between font-bold"><span class="text-slate-400">Subscribers:</span> <span>\${r.subscribers ? r.subscribers.toLocaleString() : 'N/A'}</span></div>
                        <div class="flex justify-between font-bold"><span class="text-slate-400">Total Views:</span> <span>\${r.total_views ? Number(r.total_views).toLocaleString() : 'N/A'}</span></div>
                        <div class="flex justify-between font-bold"><span class="text-slate-400">Avg Views:</span> <span>\${r.avg_views ? Number(r.avg_views).toLocaleString() : 'N/A'}</span></div>
                        <div class="flex justify-between font-bold"><span class="text-slate-400">Total Videos:</span> <span>\${r.total_videos || 'N/A'}</span></div>
                        <div class="flex justify-between font-bold"><span class="text-slate-400">Country:</span> <span>\${r.country || 'N/A'}</span></div>
                        <div class="flex justify-between font-bold"><span class="text-slate-400">Niche:</span> <span>\${r.niche || 'N/A'}</span></div>
                    </div>
                    <div>
                        <h4 class="font-black text-xs uppercase text-slate-400 mb-2 tracking-wider">Description</h4>
                        <p class="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl">\${r.description || 'No description available.'}</p>
                    </div>
                    \${r.channel_link ? \`<a href="\${r.channel_link}" target="_blank" class="block text-center bg-slate-900 text-white p-4 rounded-2xl font-bold text-sm hover:bg-blue-600 transition shadow-lg">Visit Channel Profile</a>\` : ''}
                </div>
            \`;
            document.getElementById('drawer').classList.remove('translate-x-full');
        }

        function closeDrawer() { 
            document.getElementById('drawer').classList.add('translate-x-full'); 
        }

        // Auto load on start
        search();
    </script>
</body>
</html>`);
});

server.listen(3000, () => console.log('🚀 Modash-style Server running on http://localhost:3000'));
