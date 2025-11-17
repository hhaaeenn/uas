import React, { useState } from "react";
import TransactionForm from "./TransactionForm";
import TransactionList from "./TransactionList";
import Savings from "./Savings";

const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState("transactions");
  const [refreshKey, setRefreshKey] = useState(0);

  const handleDataUpdated = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const tabs = [
    { id: "transactions", name: "Transaksi", icon: "💳" },
    { id: "savings", name: "Menabung", icon: "🎯" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 text-white p-2 rounded-lg">
                <span className="text-xl">💰</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Money Tracker
                </h1>
                <p className="text-sm text-gray-500">
                  Kelola keuangan harianmu
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">Halo,</p>
                <p className="font-semibold text-gray-900">{user.username}</p>
              </div>
              <button
                onClick={onLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition duration-200 font-medium"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition duration-200 ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.icon}</span>
                <span>{tab.name}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {activeTab === "transactions" && (
            <div className="space-y-6">
              <TransactionForm onTransactionAdded={handleDataUpdated} />
              <TransactionList key={refreshKey} />
            </div>
          )}

          {activeTab === "savings" && (
            <Savings onSavingsUpdated={handleDataUpdated} />
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
