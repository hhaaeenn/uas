import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Login from "./components/Login";
import IncomeInput from "./components/IncomeInput";
import Savings from "./components/Savings";
import TransactionForm from "./components/TransactionForm";
import TransactionList from "./components/TransactionList";
import { authAPI } from "./services/api";
import MoneyRecommendations from "./components/MoneyRecommendations";
import "./App.css";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [appLoading, setAppLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("transactions");
  const [hasSetIncome, setHasSetIncome] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppLoading(false);
      checkAuth();
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        setIsAuthenticated(true);
        const savedUser = localStorage.getItem("user");
        const savedIncome = localStorage.getItem("userIncome");

        if (savedUser) {
          setUser(JSON.parse(savedUser));
        } else {
          setUser({
            username: "Farhan",
            name: "Farhan",
            email: "farhan@example.com",
          });
        }

        if (savedIncome) {
          setHasSetIncome(true);
        }
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("userIncome");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userIncome");
    localStorage.removeItem("savings"); // Clear savings data too
    setIsAuthenticated(false);
    setUser(null);
    setHasSetIncome(false);
  };

  const handleIncomeSet = (incomeData) => {
    setHasSetIncome(true);
    if (incomeData) {
      console.log("Income data saved:", incomeData);
    }
  };

  const handleDataUpdated = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // Loading Screen Aplikasi
  if (appLoading) {
    return <AppLoadingScreen />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg font-medium">
            Memuat Aplikasi...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  // Tampilkan IncomeInput jika user belum set income
  if (!hasSetIncome) {
    return <IncomeInput onIncomeSet={handleIncomeSet} user={user} />;
  }

  const NavigationItem = ({ href, icon, label, isActive }) => (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        setActiveTab(href.replace("/", ""));
        window.history.pushState({}, "", href);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }}
      className={`flex items-center space-x-3 px-6 py-4 rounded-2xl transition-all duration-300 ${
        isActive
          ? "bg-white text-blue-600 shadow-lg shadow-blue-100 border border-blue-100"
          : "text-gray-600 hover:bg-white hover:text-blue-500 hover:shadow-md"
      }`}
    >
      <span className="text-2xl">{icon}</span>
      <span className="font-semibold text-lg">{label}</span>
    </a>
  );

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        {/* Modern Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex justify-between items-center h-20">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-2xl shadow-lg">
                  <span className="text-2xl">💰</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    MonTrack                  </h1>
                  <p className="text-gray-500 text-sm">
                    Kelola keuangan dengan mudah
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                {/* Income Info Component */}
                <IncomeInfo />

                <div className="text-right">
                  <p className="text-sm text-gray-500">Halo,</p>
                  <p className="font-semibold text-gray-800">
                    {user?.username || user?.name || "User"}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                  {user?.username?.charAt(0)?.toUpperCase() ||
                    user?.name?.charAt(0)?.toUpperCase() ||
                    "U"}
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300 transform hover:scale-105"
                >
                  Keluar
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modern Navigation */}
        <div className="bg-white/80 backdrop-blur-sm border-b">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex space-x-2 py-4">
              <NavigationItem
                href="/transactions"
                icon="💳"
                label="Transaksi"
                isActive={activeTab === "transactions"}
              />
              <NavigationItem
                href="/savings"
                icon="🎯"
                label="Target Menabung"
                isActive={activeTab === "savings"}
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto py-8 px-6">
          <Routes>
            <Route path="/" element={<Navigate to="/transactions" replace />} />
            <Route
              path="/transactions"
              element={
                <div className="space-y-8">
                  <div className="text-center mb-8">
                    <h2 className="text-4xl font-bold text-gray-800 mb-3">
                      Manajemen Transaksi
                    </h2>
                    <p className="text-gray-600 text-lg">
                      Catat dan kelola semua pemasukan & pengeluaran Anda
                    </p>
                  </div>
                  <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    <div className="xl:col-span-1">
                      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sticky top-8">
                        <div className="text-center mb-6">
                          <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <span className="text-2xl">💸</span>
                          </div>
                          <h3 className="text-2xl font-bold text-gray-800">
                            Tambah Transaksi
                          </h3>
                          <p className="text-gray-600 mt-2">
                            Catat transaksi baru
                          </p>
                        </div>
                        <TransactionForm
                          onTransactionAdded={handleDataUpdated}
                        />
                      </div>
                    </div>
                    <div className="xl:col-span-2">
                      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-6">
                          <h3 className="text-2xl font-bold text-white">
                            Riwayat Transaksi
                          </h3>
                          <p className="text-blue-100 mt-1">
                            Semua transaksi keuangan Anda
                          </p>
                        </div>
                        <TransactionList key={refreshKey} />
                      </div>
                    </div>
                  </div>
                </div>
              }
            />
            <Route
              path="/savings"
              element={
                <div className="space-y-8">
                  <div className="text-center mb-8">
                    <h2 className="text-4xl font-bold text-gray-800 mb-3">
                      Target Menabung
                    </h2>
                    <p className="text-gray-600 text-lg">
                      Tetapkan dan pantau progres target menabung Anda
                    </p>
                  </div>
                  <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6">
                      <h3 className="text-2xl font-bold text-white">
                        Target Menabung Saya
                      </h3>
                      <p className="text-green-100 mt-1">
                        Kelola impian dan tujuan finansial Anda
                      </p>
                    </div>
                    <Savings onSavingsUpdated={handleDataUpdated} />
                  </div>
                </div>
              }
            />
          </Routes>
        </main>

        {/* Modern Footer */}
        <footer className="bg-white border-t mt-16">
          <div className="max-w-7xl mx-auto py-8 px-6">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="flex items-center space-x-3 mb-4 md:mb-0">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-2 rounded-xl">
                  <span className="text-lg">💰</span>
                </div>
                <div>
                  <p className="font-bold text-gray-800">Money Tracker</p>
                  <p className="text-gray-500 text-sm">
                    Kelola keuangan dengan mudah
                  </p>
                </div>
              </div>
              <div className="text-center md:text-right">
                <p className="text-gray-600 text-sm">
                  © 2024 Money Tracker. All rights reserved.
                </p>
                <p className="text-gray-500 text-xs mt-1">
                  Dibuat dengan ❤️ untuk mengelola keuangan
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

// Komponen Loading Screen yang Terpisah
const AppLoadingScreen = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 flex items-center justify-center">
      <div className="text-center text-white">
        {/* Animated Logo */}
        <div className="relative mb-8">
          <div className="w-32 h-32 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center shadow-2xl">
              <span className="text-4xl">💰</span>
            </div>
          </div>
          {/* Pulsing Effect */}
          <div className="absolute inset-0 rounded-3xl border-4 border-white/30 animate-ping"></div>
        </div>

        {/* App Name */}
        <h1 className="text-5xl font-bold mb-4 tracking-tight">
          MonTrack
        </h1>

        {/* Tagline */}
        <p className="text-xl text-white/80 mb-8 font-light">
          Kelola Keuangan dengan Mudah
        </p>

        {/* Animated Progress Bar */}
        <div className="w-64 mx-auto bg-white/20 rounded-full h-2 mb-8 overflow-hidden">
          <div
            className="bg-white h-2 rounded-full animate-progress"
            style={{
              animation: "progress 2s ease-in-out infinite",
            }}
          ></div>
        </div>

        {/* Loading Text dengan Animation */}
        <div className="space-y-2">
          <p className="text-white/70 text-lg animate-pulse">
            Memuat aplikasi...
          </p>
          <div className="flex justify-center space-x-1">
            <div
              className="w-2 h-2 bg-white rounded-full animate-bounce"
              style={{ animationDelay: "0ms" }}
            ></div>
            <div
              className="w-2 h-2 bg-white rounded-full animate-bounce"
              style={{ animationDelay: "150ms" }}
            ></div>
            <div
              className="w-2 h-2 bg-white rounded-full animate-bounce"
              style={{ animationDelay: "300ms" }}
            ></div>
          </div>
        </div>

        {/* Copyright */}
        <p className="text-white/50 text-sm mt-12">© 2024 Money Tracker</p>
      </div>

      <style jsx>{`
        @keyframes progress {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
};

// IncomeInfo Component (Hanya satu kali didefinisikan)
const IncomeInfo = () => {
  const incomeData = JSON.parse(localStorage.getItem("userIncome") || "{}");
  const [showRecommendations, setShowRecommendations] = useState(false);

  if (!incomeData.amount) return null;

  const getIncomeLabel = () => {
    const typeMap = {
      school_allowance: { icon: "🎒", label: "Uang Sekolah" },
      salary: { icon: "💼", label: "Gaji" },
    };

    const cycleMap = {
      daily: "Harian",
      weekly: "Mingguan",
      monthly: "Bulanan",
      yearly: "Tahunan",
    };

    const type = typeMap[incomeData.type] || { icon: "💰", label: "Pemasukan" };
    return `${type.icon} ${type.label} • ${cycleMap[incomeData.cycle]}`;
  };

  return (
    <>
      <div className="flex items-center space-x-4">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
          {getIncomeLabel()}: Rp {incomeData.amount.toLocaleString("id-ID")}
        </div>

        <button
          onClick={() => setShowRecommendations(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg transition-all duration-300 transform hover:scale-105"
        >
          💡 Lihat Rekomendasi
        </button>
      </div>

      {showRecommendations && (
        <MoneyRecommendations onClose={() => setShowRecommendations(false)} />
      )}
    </>
  );
};

export default App;
