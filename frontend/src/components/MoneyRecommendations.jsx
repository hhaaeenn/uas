import React, { useState, useEffect } from "react";

const MoneyRecommendations = ({ onClose }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [userIncome, setUserIncome] = useState(null);

  useEffect(() => {
    console.log("MoneyRecommendations mounted");
    loadUserIncome();
    generateRecommendations();
  }, []);

  const loadUserIncome = () => {
    const incomeData = JSON.parse(localStorage.getItem("userIncome") || "{}");
    console.log("User income:", incomeData);
    setUserIncome(incomeData);
  };

  const generateRecommendations = () => {
    const incomeData = JSON.parse(localStorage.getItem("userIncome") || "{}");
    console.log("Generating recommendations for:", incomeData);

    if (!incomeData.amount) {
      console.log("No income data found");
      setRecommendations([
        {
          id: 1,
          title: "💰 Mulai dengan Menetapkan Pemasukan",
          description:
            "Silakan tentukan pemasukan rutin Anda terlebih dahulu untuk mendapatkan rekomendasi yang personalized.",
          icon: "💡",
          priority: "high",
          category: "setup",
        },
      ]);
      return;
    }

    const amount = incomeData.amount;
    const type = incomeData.type;
    const cycle = incomeData.cycle;

    let recs = [];

    if (type === "school_allowance") {
      recs = [
        {
          id: 1,
          title: "💰 Aturan 50-30-20",
          description: `Dari Rp ${amount.toLocaleString("id-ID")}, alokasikan:
• 50% (Rp ${Math.floor(amount * 0.5).toLocaleString(
            "id-ID"
          )}) untuk kebutuhan sekolah
• 30% (Rp ${Math.floor(amount * 0.3).toLocaleString(
            "id-ID"
          )}) untuk jajan & hiburan  
• 20% (Rp ${Math.floor(amount * 0.2).toLocaleString("id-ID")}) untuk tabungan`,
          icon: "📊",
          priority: "high",
          category: "budgeting",
        },
        {
          id: 2,
          title: "🎯 Target Menabung Kecil",
          description:
            "Mulai dengan target menabung Rp 10.000-50.000 per minggu untuk membeli barang yang diinginkan",
          icon: "🎯",
          priority: "medium",
          category: "savings",
        },
      ];
    } else {
      recs = [
        {
          id: 1,
          title: "🏠 Budgeting Bulanan yang Sehat",
          description: `Dari gaji Rp ${amount.toLocaleString("id-ID")}/bulan:
• 50% untuk kebutuhan primer
• 20% untuk tabungan & investasi  
• 20% untuk cicilan & kebutuhan sekunder
• 10% untuk hiburan & self-reward`,
          icon: "📈",
          priority: "high",
          category: "budgeting",
        },
        {
          id: 2,
          title: "🚀 Dana Darurat",
          description: `Targetkan dana darurat sebesar Rp ${Math.floor(
            amount * 6
          ).toLocaleString("id-ID")} (6x pengeluaran bulanan)`,
          icon: "🚀",
          priority: "high",
          category: "emergency",
        },
      ];
    }

    setRecommendations(recs);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "bg-red-100 border-red-300 text-red-800";
      case "medium":
        return "bg-yellow-100 border-yellow-300 text-yellow-800";
      case "low":
        return "bg-green-100 border-green-300 text-green-800";
      default:
        return "bg-gray-100 border-gray-300 text-gray-800";
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-white">
                💡 Rekomendasi Pengelolaan Uang
              </h2>
              <p className="text-blue-100 mt-1">
                Tips personal berdasarkan pemasukan Anda
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-blue-200 text-2xl font-bold transition duration-200"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          <div className="space-y-4">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className="border-2 border-gray-200 rounded-2xl p-5 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-lg">
                    {rec.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-lg text-gray-900">
                        {rec.title}
                      </h3>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(
                          rec.priority
                        )}`}
                      >
                        {rec.priority === "high" ? "Penting" : "Disarankan"}
                      </span>
                    </div>
                    <p className="text-gray-600 whitespace-pre-line">
                      {rec.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-6 border-t border-gray-200">
          <div className="text-center">
            <button
              onClick={onClose}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white py-3 px-8 rounded-xl font-bold text-lg shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              Mulai Kelola Keuangan
            </button>
            <p className="text-gray-600 text-sm mt-3">
              💡 Rekomendasi akan disesuaikan dengan perkembangan pengeluaran
              Anda
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoneyRecommendations;
