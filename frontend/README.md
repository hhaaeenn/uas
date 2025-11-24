MonTrack - Aplikasi Manajemen Keuangan Pribadi
MonTrack adalah aplikasi web untuk mengelola keuangan pribadi dengan fitur pencatatan transaksi, target menabung, dan rekomendasi keuangan yang personalized.

🚀 Fitur Utama
🔐 Autentikasi
Login & Register dengan validasi

Penyimpanan token JWT di localStorage

Proteksi rute berdasarkan status autentikasi

💰 Manajemen Pemasukan
Input jenis pemasukan (uang sekolah/gaji)

Konfigurasi periode (harian, mingguan, bulanan, tahunan)

Rekomendasi pengelolaan uang berdasarkan pemasukan

💳 Manajemen Transaksi
Tambah transaksi (pemasukan/pengeluaran)

Kategori transaksi yang terorganisir

Riwayat transaksi dengan filter tanggal

Hapus transaksi

🎯 Target Menabung
Buat target menabung dengan deadline

Tambah tabungan secara berkala

Progress tracking dengan visualisasi

Edit & hapus target menabung

Notifikasi progress dan sisa waktu

💡 Rekomendasi Keuangan
Tips pengelolaan uang berdasarkan pemasukan

Aturan 50-30-20 untuk budgeting

Rekomendasi target menabung

🛠️ Teknologi
Frontend: React.js, React Router, Tailwind CSS

State Management: React Hooks (useState, useEffect)

HTTP Client: Axios

Notifications: SweetAlert2

Icons: SVG & Emoji

📁 Struktur Project
text
src/
├── components/
│   ├── Login.jsx
│   ├── IncomeInput.jsx
│   ├── TransactionForm.jsx
│   ├── TransactionList.jsx
│   ├── Savings.jsx
│   └── MoneyRecommendations.jsx
├── services/
│   └── api.js
├── App.jsx
├── main.jsx
└── index.css
🔌 API Endpoints
Autentikasi (/api/auth)
javascript
// POST - Login
POST /api/auth/login
// POST - Register  
POST /api/auth/register
Transaksi (/api/transactions)
javascript
// GET - Ambil semua transaksi
GET /api/transactions

// POST - Buat transaksi baru
POST /api/transactions

// PUT - Update transaksi
PUT /api/transactions/:id

// DELETE - Hapus transaksi
DELETE /api/transactions/:id
Tabungan (/api/savings)
javascript
// GET - Ambil semua target menabung
GET /api/savings

// POST - Buat target menabung baru
POST /api/savings

// PUT - Update target menabung
PUT /api/savings/:id

// DELETE - Hapus target menabung
DELETE /api/savings/:id
💻 Kode HTTP Methods Implementation
GET Requests
javascript
// services/api.js
export const transactionsAPI = {
  getAll: () => api.get("/transactions"), // GET semua transaksi
};

export const savingsAPI = {
  getAll: () => api.get("/savings"), // GET semua target menabung
};

// TransactionList.jsx
useEffect(() => {
  loadTransactions(); // Memanggil GET transactions
}, []);

const loadTransactions = async () => {
  const response = await transactionsAPI.getAll(); // GET request
};
POST Requests
javascript
// services/api.js
export const transactionsAPI = {
  create: (data) => api.post("/transactions", data), // POST transaksi baru
};

export const savingsAPI = {
  create: (data) => api.post("/savings", data), // POST target menabung baru
};

// TransactionForm.jsx
const handleSubmit = async (e) => {
  const response = await transactionsAPI.create({ // POST request
    ...formData,
    amount: parseFloat(formData.amount),
  });
};

// Savings.jsx  
const handleSubmit = async (e) => {
  const response = await savingsAPI.create({ // POST request
    ...formData,
    target_amount: targetAmount,
    current_amount: currentAmount,
  });
};
PUT Requests
javascript
// services/api.js
export const transactionsAPI = {
  update: (id, data) => api.put(`/transactions/${id}`, data), // PUT update transaksi
};

export const savingsAPI = {
  update: (id, data) => api.put(`/savings/${id}`, data), // PUT update target menabung
};

// Savings.jsx
const handleAddMoney = async (e) => {
  const response = await savingsAPI.update(selectedSaving.id, { // PUT request
    current_amount: safeCurrentAmount,
    last_added_date: today,
  });
};

const handleEdit = async (e) => {
  const response = await savingsAPI.update(selectedSaving.id, { // PUT request
    target_name: editFormData.target_name,
    target_amount: targetAmount,
    current_amount: safeCurrentAmount,
  });
};
DELETE Requests
javascript
// services/api.js
export const transactionsAPI = {
  delete: (id) => api.delete(`/transactions/${id}`), // DELETE transaksi
};

export const savingsAPI = {
  delete: (id) => api.delete(`/savings/${id}`), // DELETE target menabung
};

// TransactionList.jsx
const handleDelete = async (id) => {
  await transactionsAPI.delete(id); // DELETE request
  await loadTransactions();
};

// Savings.jsx
const handleDelete = async (id, targetName) => {
  await savingsAPI.delete(id); // DELETE request
  await loadSavings();
};
🚀 Instalasi & Menjalankan
Install dependencies

bash
npm install
Jalankan development server

bash
npm run dev
Pastikan backend berjalan di http://localhost:5000

⚙️ Konfigurasi
Environment Variables
Buat file .env:

env
VITE_API_URL=http://localhost:5000/api
Local Storage Keys
token: Token autentikasi JWT

user: Data user yang login

userIncome: Data pemasukan user

savings: Data target menabung

📱 Responsive Design
Aplikasi didesain responsive dengan breakpoints:

Mobile: < 768px

Tablet: 768px - 1024px

Desktop: > 1024px

🎨 Styling
Framework: Tailwind CSS

Design System: Modern gradient design

Icons: SVG icons & emojis

Animations: Custom CSS animations

🔒 Keamanan
Token-based authentication

Protected routes

Input validation

XSS protection

📄 License
MIT License - bebas digunakan untuk project personal dan komersial.
