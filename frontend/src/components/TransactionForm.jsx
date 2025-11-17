import React, { useState } from "react";
import { transactionsAPI } from "../services/api";
import Swal from "sweetalert2";

const TransactionForm = ({ onTransactionAdded }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: "",
    type: "pengeluaran",
    category: "",
    description: "",
    transaction_date: new Date().toISOString().split("T")[0],
  });

  const categories = {
    pengeluaran: [
      "Makanan",
      "Transportasi",
      "Belanja",
      "Hiburan",
      "Kesehatan",
      "Lainnya",
    ],
    pemasukan: ["Gaji", "Bonus", "Investasi", "Hadiah", "Lainnya"],
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await transactionsAPI.create({
        ...formData,
        amount: parseFloat(formData.amount),
      });

      if (response.data.success) {
        onTransactionAdded();
        setFormData({
          amount: "",
          type: "pengeluaran",
          category: "",
          description: "",
          transaction_date: new Date().toISOString().split("T")[0],
        });

        // SweetAlert Success
        Swal.fire({
          title: "Berhasil!",
          text: "Transaksi berhasil ditambahkan!",
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#3B82F6",
          timer: 2000,
          timerProgressBar: true,
        });
      }
    } catch (error) {
      // SweetAlert Error
      Swal.fire({
        title: "Gagal!",
        text:
          "Gagal menambahkan transaksi: " +
          (error.response?.data?.message || "Terjadi kesalahan"),
        icon: "error",
        confirmButtonText: "OK",
        confirmButtonColor: "#EF4444",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-5 border-b border-gray-200">
        <h3 className="text-lg leading-6 font-medium text-gray-900">
          Tambah Transaksi Baru
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Catat pemasukan dan pengeluaran harianmu
        </p>
      </div>

      <div className="px-6 py-5">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Transaction Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Jenis Transaksi
              </label>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, type: "pengeluaran" })
                  }
                  className={`flex-1 py-3 px-4 border rounded-lg text-center font-medium transition duration-200 ${
                    formData.type === "pengeluaran"
                      ? "border-red-300 bg-red-50 text-red-700"
                      : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  💸 Pengeluaran
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, type: "pemasukan" })
                  }
                  className={`flex-1 py-3 px-4 border rounded-lg text-center font-medium transition duration-200 ${
                    formData.type === "pemasukan"
                      ? "border-green-300 bg-green-50 text-green-700"
                      : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  💰 Pemasukan
                </button>
              </div>
            </div>

            {/* Amount */}
            <div>
              <label
                htmlFor="amount"
                className="block text-sm font-medium text-gray-700"
              >
                Jumlah Uang
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">Rp</span>
                </div>
                <input
                  type="number"
                  id="amount"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                  className="block w-full pl-12 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="0"
                  required
                  min="0"
                  step="100"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Category */}
            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-gray-700"
              >
                Kategori
              </label>
              <select
                id="category"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="mt-1 block w-full pl-3 pr-10 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                required
              >
                <option value="">Pilih Kategori</option>
                {categories[formData.type].map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label
                htmlFor="transaction_date"
                className="block text-sm font-medium text-gray-700"
              >
                Tanggal Transaksi
              </label>
              <input
                type="date"
                id="transaction_date"
                value={formData.transaction_date}
                onChange={(e) =>
                  setFormData({ ...formData, transaction_date: e.target.value })
                }
                className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                required
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700"
            >
              Keterangan
            </label>
            <input
              type="text"
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Deskripsi transaksi (opsional)"
            />
          </div>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={loading || !formData.amount || !formData.category}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
            >
              {loading ? (
                <span className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Menambah...
                </span>
              ) : (
                `Tambah ${
                  formData.type === "pengeluaran" ? "Pengeluaran" : "Pemasukan"
                }`
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
