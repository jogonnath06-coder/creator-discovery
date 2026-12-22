<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Influencer Finder Pro</title>
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-zinc-50 text-zinc-900 font-sans flex h-screen overflow-hidden">

    <!-- Sidebar -->
    <aside class="w-16 bg-white border-r border-zinc-200 flex flex-col items-center py-6 gap-6">
        <div class="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md">🎯</div>
        <div class="flex flex-col gap-4 text-zinc-400">
            <button class="p-2 hover:bg-zinc-100 rounded-lg text-indigo-600">🏠</button>
            <button class="p-2 hover:bg-zinc-100 rounded-lg">📊</button>
        </div>
    </aside>

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col overflow-hidden">

        <!-- Header -->
        <header class="h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-8">
            <div>
                <h1 class="text-xl font-bold text-zinc-800">Advanced profile search</h1>
            </div>
        </header>

        <!-- Content Body -->
        <main class="flex-1 overflow-y-auto p-8">

            <!-- Add Form Card -->
            <div class="bg-white rounded-2xl border border-zinc-200 p-6 mb-8 shadow-sm">
                <h2 class="text-md font-semibold mb-4 text-zinc-700">➕ নতুন ইনফ্লুয়েন্সার যোগ করুন</h2>
                <form id="addForm" onsubmit="addInfluencer(event)" class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input type="text" id="name" placeholder="নাম" required class="border border-zinc-300 rounded-lg px-4 py-2 text-sm focus:outline-none">
                    <input type="text" id="handle" placeholder="হ্যান্ডেল" required class="border border-zinc-300 rounded-lg px-4 py-2 text-sm focus:outline-none">
                    <select id="platform" class="border border-zinc-300 rounded-lg px-4 py-2 text-sm">
                        <option value="Instagram">Instagram</option>
                        <option value="YouTube">YouTube</option>
                        <option value="TikTok">TikTok</option>
                    </select>
                    <input type="text" id="followers" placeholder="ফলোয়ার্স" required class="border border-zinc-300 rounded-lg px-4 py-2 text-sm focus:outline-none">
                    <input type="text" id="avg_likes" placeholder="এভারেজ লাইক" class="border border-zinc-300 rounded-lg px-4 py-2 text-sm focus:outline-none">
                    <input type="text" id="engagement_rate" placeholder="এনগেজমেন্ট রেট" class="border border-zinc-300 rounded-lg px-4 py-2 text-sm focus:outline-none">
                    <input type="text" id="email" placeholder="ইমেইল" class="border border-zinc-300 rounded-lg px-4 py-2 text-sm focus:outline-none">
                    <select id="account_type" class="border border-zinc-300 rounded-lg px-4 py-2 text-sm">
                        <option value="Creator">Creator</option>
                        <option value="Business">Business</option>
                    </select>
                    <div class="md:col-span-4 flex justify-between items-center">
                        <input type="text" id="searchInput" oninput="renderTable()" placeholder="🔍 খুঁজুন..." class="border border-zinc-300 rounded-lg px-4 py-2 text-sm w-72 focus:outline-none">
                        <button type="submit" class="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-2 rounded-lg text-sm transition">সংরক্ষণ করুন</button>
                    </div>
                </form>
            </div>

            <!-- Table Section -->
            <div class="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <table class="w-full text-sm text-left border-collapse">
                    <thead class="bg-zinc-50 border-b border-zinc-200 text-zinc-500 text-xs uppercase tracking-wider">
                        <tr>
                            <th class="p-4 font-semibold">Creator</th>
                            <th class="p-4 font-semibold">Platform</th>
                            <th class="p-4 font-semibold">Followers</th>
                            <th class="p-4 font-semibold">Action</th>
                        </tr>
                    </thead>
                    <tbody id="tableBody" class="divide-y divide-zinc-100"></tbody>
                </table>
            </div>
        </main>
    </div>

    <script>
        let influencers = JSON.parse(localStorage.getItem('influencers')) || [];

        function saveAndRender() {
            localStorage.setItem('influencers', JSON.stringify(influencers));
            renderTable();
        }

        function addInfluencer(event) {
            event.preventDefault();
            const newItem = {
                id: Date.now(),
                name: document.getElementById('name').value,
                handle: document.getElementById('handle').value,
                platform: document.getElementById('platform').value,
                followers: document.getElementById('followers').value
            };
            influencers.unshift(newItem);
            saveAndRender();
            document.getElementById('addForm').reset();
        }

        function deleteInfluencer(id) {
            influencers = influencers.filter(inf => inf.id !== id);
            saveAndRender();
        }

        function renderTable() {
            const search = document.getElementById('searchInput').value.toLowerCase();
            const tbody = document.getElementById('tableBody');
            tbody.innerHTML = '';

            influencers.filter(inf => inf.name.toLowerCase().includes(search)).forEach(inf => {
                const tr = document.createElement('tr');
                tr.className = "hover:bg-zinc-50";
                tr.innerHTML = `
                    <td class="p-4 font-semibold">${inf.name}<br><span class="text-zinc-400 text-xs">${inf.handle}</span></td>
                    <td class="p-4">${inf.platform}</td>
                    <td class="p-4">${inf.followers}</td>
                    <td class="p-4 text-right"><button onclick="deleteInfluencer(${inf.id})" class="text-red-500 text-xs">ডিলিট</button></td>
                `;
                tbody.appendChild(tr);
            });
        }
        renderTable();
    </script>
</body>
</html>
