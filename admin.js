let products = JSON.parse(localStorage.getItem('mp_products')) || [];
let orders = JSON.parse(localStorage.getItem('mp_orders')) || [
    { id: "ORD-101", customer: "Javohir Karimov", phone: "+998 90 111 22 33", total: 13800000, status: "Yangi" },
    { id: "ORD-102", customer: "Madina Aliyeva", phone: "+998 93 444 55 66", total: 680000, status: "Yetkazildi" }
];

document.addEventListener('DOMContentLoaded', () => {
    if (sessionStorage.getItem('mp_admin_auth') === 'true') {
        showAdminPanel();
    }
});

function handleLogin(e) {
    e.preventDefault();
    if (document.getElementById('adminLogin').value === 'admin' && document.getElementById('adminPass').value === '12345') {
        sessionStorage.setItem('mp_admin_auth', 'true');
        showAdminPanel();
    } else {
        showToast("Login yoki parol noto'g'ri!");
    }
}

function logout() {
    sessionStorage.removeItem('mp_admin_auth');
    location.reload();
}

function showAdminPanel() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminApp').style.display = 'flex';
    refreshAllData();
}

function refreshAllData() {
    products = JSON.parse(localStorage.getItem('mp_products')) || [];
    renderDashboard();
    renderAdminProducts();
    renderAnalytics();
    renderOrders();
}

function switchTab(tab, btn) {
    document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    document.getElementById('tab-' + tab).classList.add('active');
    btn.classList.add('active');
}

function formatPrice(p) {
    return p.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
}

function renderDashboard() {
    const rev = orders.reduce((s, o) => s + o.total, 0);
    document.getElementById('statRevenue').textContent = formatPrice(rev);
    document.getElementById('statProducts').textContent = products.length + " ta";
    document.getElementById('statOrders').textContent = orders.length + " ta";

    const cats = ["Elektronika", "Kiyim-kechak", "Avto", "Uy-ro'zg'or", "Sport"];
    document.getElementById('categoryChart').innerHTML = cats.map(c => {
        const cnt = products.filter(p => p.category === c).length;
        const pct = Math.round((cnt / Math.max(products.length, 1)) * 100);
        return `<div class="bar-row"><div class="bar-label">${c}</div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div><b>${cnt} ta</b></div>`;
    }).join('');
}

function renderAdminProducts() {
    const q = document.getElementById('adminSearch').value.toLowerCase();
    document.getElementById('adminProductsTable').innerHTML = products.filter(p => p.title.toLowerCase().includes(q)).map(p => `
        <tr>
            <td><img src="${p.image}" class="table-img"></td>
            <td><b>${p.title}</b></td><td>${p.category}</td><td>${p.condition}</td>
            <td><b>${formatPrice(p.price)}</b></td><td>${p.city}</td>
            <td>
                <button onclick="openProductModal(${p.id})" style="background:#0284c7; color:#fff; border:none; padding:5px 8px; border-radius:4px; cursor:pointer;"><i class="fa-solid fa-pen"></i></button>
                <button onclick="deleteProduct(${p.id})" style="background:#e53935; color:#fff; border:none; padding:5px 8px; border-radius:4px; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function renderAnalytics() {
    document.getElementById('adminAnalyticsTable').innerHTML = products.map(p => {
        const sold = (p.id % 12) + 1;
        const views = sold * 20;
        return `<tr><td><b>${p.title}</b></td><td>${p.seller || 'Admin'}</td><td>${formatPrice(p.price)}</td><td>${views} ta</td><td>${sold} ta</td><td><b>${formatPrice(sold * p.price)}</b></td></tr>`;
    }).join('');
}

function renderOrders() {
    document.getElementById('adminOrdersTable').innerHTML = orders.map((o, idx) => `
        <tr>
            <td><b>${o.id}</b></td><td>${o.customer}</td><td>${o.phone}</td><td><b>${formatPrice(o.total)}</b></td>
            <td><select onchange="orders[${idx}].status=this.value; localStorage.setItem('mp_orders', JSON.stringify(orders)); showToast('Status yangilandi')">
                <option ${o.status==='Yangi'?'selected':''}>Yangi</option>
                <option ${o.status==='Yetkazilmoqda'?'selected':''}>Yetkazilmoqda</option>
                <option ${o.status==='Yetkazildi'?'selected':''}>Yetkazildi</option>
            </select></td>
        </tr>
    `).join('');
}

function openProductModal(id = null) {
    document.getElementById('editProdId').value = id || '';
    if (id) {
        const p = products.find(x => x.id === id);
        document.getElementById('admTitle').value = p.title;
        document.getElementById('admCategory').value = p.category;
        document.getElementById('admCondition').value = p.condition;
        document.getElementById('admPrice').value = p.price;
        document.getElementById('admCity').value = p.city;
        document.getElementById('admSeller').value = p.seller || 'Admin';
        document.getElementById('admPhone').value = p.phone || '+998 90 000 00 00';
        document.getElementById('admImage').value = p.image;
    } else {
        document.getElementById('adminProductForm').reset();
    }
    document.getElementById('adminProductModal').classList.add('open');
}

function closeModal() {
    document.getElementById('adminProductModal').classList.remove('open');
}

function saveAdminProduct(e) {
    e.preventDefault();
    const id = document.getElementById('editProdId').value;
    const obj = {
        id: id ? Number(id) : Date.now(),
        title: document.getElementById('admTitle').value,
        category: document.getElementById('admCategory').value,
        condition: document.getElementById('admCondition').value,
        price: Number(document.getElementById('admPrice').value),
        city: document.getElementById('admCity').value,
        seller: document.getElementById('admSeller').value,
        phone: document.getElementById('admPhone').value,
        image: document.getElementById('admImage').value || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80",
        rating: 5.0,
        reviews: 1
    };

    if (id) {
        const idx = products.findIndex(x => x.id === Number(id));
        products[idx] = obj;
    } else {
        products.unshift(obj);
    }

    localStorage.setItem('mp_products', JSON.stringify(products));
    closeModal();
    refreshAllData();
    showToast("Muvaffaqiyatli saqlandi!");
}

function deleteProduct(id) {
    if (confirm("Haqiqatan ham o'chirmoqchimisiz?")) {
        products = products.filter(x => x.id !== id);
        localStorage.setItem('mp_products', JSON.stringify(products));
        refreshAllData();
        showToast("O'chirildi!");
    }
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
}