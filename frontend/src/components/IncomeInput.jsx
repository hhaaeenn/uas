import React, { useState } from "react";
import MoneyRecommendations from "./MoneyRecommendations";

const IncomeInput = ({ onIncomeSet, user }) => {
  const [incomeType, setIncomeType] = useState("school_allowance");
  const [amount, setAmount] = useState("");
  const [cycle, setCycle] = useState("daily");
  const [showRecommendations, setShowRecommendations] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!amount || parseFloat(amount) <= 0) {
      alert("Masukkan jumlah uang yang valid");
      return;
    }

    const incomeData = {
      type: incomeType,
      amount: parseFloat(amount),
      cycle: cycle,
      date: new Date().toISOString().split("T")[0],
    };

    // Simpan ke localStorage
    localStorage.setItem("userIncome", JSON.stringify(incomeData));

    // Tampilkan rekomendasi
    setShowRecommendations(true);
  };

  const handleCloseRecommendations = () => {
    setShowRecommendations(false);
    onIncomeSet(); // Panggil fungsi parent untuk lanjut ke app utama
  };

  // Jika show recommendations, tampilkan modal rekomendasi
  if (showRecommendations) {
    return <MoneyRecommendations onClose={handleCloseRecommendations} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-3xl shadow-2xl border border-gray-100">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
            <span className="text-2xl text-white">💰</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Selamat Datang!
          </h2>
          <p className="text-gray-600 mb-2">
            Halo, {user?.username || "User"}! 👋
          </p>
          <p className="text-gray-500 text-sm">
            Mulai kelola keuanganmu dengan menetapkan pemasukan rutin
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Income Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Jenis Pemasukan
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIncomeType("school_allowance")}
                className={`py-4 px-4 border-2 rounded-xl text-center font-medium transition-all duration-300 ${
                  incomeType === "school_allowance"
                    ? "border-blue-500 bg-blue-50 text-blue-700 shadow-md"
                    : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                <div className="text-2xl mb-2">🎒</div>
                <div className="text-sm font-semibold">Uang Sekolah</div>
              </button>

              <button
                type="button"
                onClick={() => setIncomeType("salary")}
                className={`py-4 px-4 border-2 rounded-xl text-center font-medium transition-all duration-300 ${
                  incomeType === "salary"
                    ? "border-green-500 bg-green-50 text-green-700 shadow-md"
                    : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                <div className="text-2xl mb-2">💼</div>
                <div className="text-sm font-semibold">Gaji</div>
              </button>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Jumlah{" "}
              {incomeType === "school_allowance" ? "Uang Sekolah" : "Gaji"}
            </label>
            <div className="relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-gray-500 text-lg">Rp</span>
              </div>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="block w-full pl-14 pr-4 py-4 text-lg border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0"
                required
                min="0"
                step="1000"
              />
            </div>
          </div>

          {/* Cycle Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Periode
            </label>
            <div className="grid grid-cols-3 gap-2">
              {incomeType === "school_allowance" ? (
                <>
                  <button
                    type="button"
                    onClick={() => setCycle("daily")}
                    className={`py-3 px-2 border-2 rounded-lg text-center text-sm font-medium transition-all duration-200 ${
                      cycle === "daily"
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Harian
                  </button>
                  <button
                    type="button"
                    onClick={() => setCycle("weekly")}
                    className={`py-3 px-2 border-2 rounded-lg text-center text-sm font-medium transition-all duration-200 ${
                      cycle === "weekly"
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Mingguan
                  </button>
                  <button
                    type="button"
                    onClick={() => setCycle("monthly")}
                    className={`py-3 px-2 border-2 rounded-lg text-center text-sm font-medium transition-all duration-200 ${
                      cycle === "monthly"
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Bulanan
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setCycle("weekly")}
                    className={`py-3 px-2 border-2 rounded-lg text-center text-sm font-medium transition-all duration-200 ${
                      cycle === "weekly"
                        ? "border-green-500 bg-green-50 text-green-700"
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Mingguan
                  </button>
                  <button
                    type="button"
                    onClick={() => setCycle("monthly")}
                    className={`py-3 px-2 border-2 rounded-lg text-center text-sm font-medium transition-all duration-200 ${
                      cycle === "monthly"
                        ? "border-green-500 bg-green-50 text-green-700"
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Bulanan
                  </button>
                  <button
                    type="button"
                    onClick={() => setCycle("yearly")}
                    className={`py-3 px-2 border-2 rounded-lg text-center text-sm font-medium transition-all duration-200 ${
                      cycle === "yearly"
                        ? "border-green-500 bg-green-50 text-green-700"
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Tahunan
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <div className="text-blue-500 text-lg">💡</div>
              <div className="text-sm text-blue-700">
                <p className="font-semibold">Tips:</p>
                <p>
                  {incomeType === "school_allowance"
                    ? "Masukkan uang saku yang biasa kamu terima untuk mengelola pengeluaran harian."
                    : "Tetapkan gaji rutin untuk merencanakan pengeluaran bulanan dengan lebih baik."}
                </p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white py-4 px-4 rounded-xl font-bold text-lg shadow-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300"
          >
            💰 Lihat Rekomendasi & Mulai
          </button>

          {/* Skip Option */}
          <div className="text-center">
            <button
              type="button"
              onClick={() => onIncomeSet()}
              className="text-gray-500 hover:text-gray-700 text-sm font-medium transition duration-200"
            >
              Lewati untuk sekarang
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default IncomeInput;
