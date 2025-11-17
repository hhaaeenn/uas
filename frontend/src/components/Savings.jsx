import React, { useState, useEffect } from "react";
import { savingsAPI } from "../services/api";
import Swal from "sweetalert2";

const Savings = ({ onSavingsUpdated }) => {
  const [savings, setSavings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showAddMoneyForm, setShowAddMoneyForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedSaving, setSelectedSaving] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    target_name: "",
    target_amount: "",
    current_amount: "",
    deadline: getDefaultDeadline(),
    description: "",
  });
  const [addMoneyData, setAddMoneyData] = useState({
    amount: "",
    note: "",
  });
  const [editFormData, setEditFormData] = useState({
    target_name: "",
    target_amount: "",
    current_amount: "",
    deadline: "",
    description: "",
  });

  // Fungsi untuk mendapatkan tanggal default (30 hari dari sekarang)
  function getDefaultDeadline() {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date.toISOString().split("T")[0];
  }

  // Fungsi untuk memperbaiki format tanggal dari backend
  const fixDateFromBackend = (dateString) => {
    if (!dateString) return null;

    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return new Date().toISOString().split("T")[0];
    }

    return dateString;
  };

  useEffect(() => {
    loadSavings();
  }, []);

  const loadSavings = async () => {
    try {
      const response = await savingsAPI.getAll();
      if (response.data.success) {
        const fixedSavings = response.data.data.map((saving) => ({
          ...saving,
          deadline: fixDateFromBackend(saving.deadline),
          last_added_date: fixDateFromBackend(saving.last_added_date),
          created_at: fixDateFromBackend(saving.created_at),
          updated_at: fixDateFromBackend(saving.updated_at),
        }));
        setSavings(fixedSavings);
      }
    } catch (error) {
      console.error("Gagal memuat data menabung:", error);
    }
  };

  const calculateProgress = (current, target) => {
    if (target === 0) return 0;
    const progress = (current / target) * 100;
    return Math.min(Math.max(progress, 0), 100);
  };

  // Validasi untuk memastikan current_amount tidak negatif dan tidak melebihi target
  const validateCurrentAmount = (current, target) => {
    return Math.max(0, Math.min(current, target));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validasi tanggal
    const deadline = new Date(formData.deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (deadline < today) {
      Swal.fire({
        title: "Tanggal Tidak Valid!",
        text: "Target tanggal tidak boleh kurang dari hari ini!",
        icon: "warning",
        confirmButtonText: "OK",
        confirmButtonColor: "#F59E0B",
      });
      setLoading(false);
      return;
    }

    // Validasi: current amount tidak boleh lebih besar dari target
    const currentAmount = parseFloat(formData.current_amount) || 0;
    const targetAmount = parseFloat(formData.target_amount);

    if (currentAmount > targetAmount) {
      Swal.fire({
        title: "Jumlah Tidak Valid!",
        text: "Jumlah awal tidak boleh lebih besar dari target!",
        icon: "warning",
        confirmButtonText: "OK",
        confirmButtonColor: "#F59E0B",
      });
      setLoading(false);
      return;
    }

    if (targetAmount <= 0) {
      Swal.fire({
        title: "Target Tidak Valid!",
        text: "Target jumlah harus lebih dari 0!",
        icon: "warning",
        confirmButtonText: "OK",
        confirmButtonColor: "#F59E0B",
      });
      setLoading(false);
      return;
    }

    try {
      const response = await savingsAPI.create({
        ...formData,
        target_amount: targetAmount,
        current_amount: currentAmount,
        last_added_date:
          currentAmount > 0 ? new Date().toISOString().split("T")[0] : null,
        last_added_amount: currentAmount > 0 ? currentAmount : null,
        last_added_note: currentAmount > 0 ? "Setoran awal" : null,
      });

      if (response.data.success) {
        onSavingsUpdated();
        setShowForm(false);
        setFormData({
          target_name: "",
          target_amount: "",
          current_amount: "",
          deadline: getDefaultDeadline(),
          description: "",
        });
        await loadSavings();

        // SweetAlert Success
        Swal.fire({
          title: "Berhasil!",
          text: "Target menabung berhasil ditambahkan!",
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#10B981",
          timer: 2000,
          timerProgressBar: true,
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Gagal!",
        text:
          "Gagal menambahkan target menabung: " +
          (error.response?.data?.message || "Terjadi kesalahan"),
        icon: "error",
        confirmButtonText: "OK",
        confirmButtonColor: "#EF4444",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddMoney = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const addAmount = parseFloat(addMoneyData.amount);

      if (isNaN(addAmount) || addAmount <= 0) {
        Swal.fire({
          title: "Jumlah Tidak Valid!",
          text: "Masukkan jumlah yang valid!",
          icon: "warning",
          confirmButtonText: "OK",
          confirmButtonColor: "#F59E0B",
        });
        setLoading(false);
        return;
      }

      const newCurrentAmount = selectedSaving.current_amount + addAmount;
      const today = new Date().toISOString().split("T")[0];

      // Validasi: tidak boleh melebihi target
      if (newCurrentAmount > selectedSaving.target_amount) {
        Swal.fire({
          title: "Melebihi Target!",
          text: "Jumlah yang ditambahkan melebihi target tabungan!",
          icon: "warning",
          confirmButtonText: "OK",
          confirmButtonColor: "#F59E0B",
        });
        setLoading(false);
        return;
      }

      const safeCurrentAmount = validateCurrentAmount(
        newCurrentAmount,
        selectedSaving.target_amount
      );

      const response = await savingsAPI.update(selectedSaving.id, {
        current_amount: safeCurrentAmount,
        last_added_date: today,
        last_added_amount: addAmount,
        last_added_note: addMoneyData.note || "Tambahan tabungan",
      });

      if (response.data.success) {
        onSavingsUpdated();
        setShowAddMoneyForm(false);
        setAddMoneyData({ amount: "", note: "" });
        setSelectedSaving(null);
        await loadSavings();

        // Tampilkan hasil progres dengan SweetAlert
        const progress = calculateProgress(
          safeCurrentAmount,
          selectedSaving.target_amount
        );

        Swal.fire({
          title: "Berhasil Menabung! 🎉",
          html: `
            <div class="text-left">
              <p class="mb-2">✅ Berhasil menambahkan <strong>Rp ${addAmount.toLocaleString(
                "id-ID"
              )}</strong> ke tabungan!</p>
              <div class="border-t pt-2 mt-2">
                <p class="text-sm">📊 <strong>Progress:</strong> ${progress.toFixed(
                  1
                )}%</p>
                <p class="text-sm">💰 <strong>Terkumpul:</strong> Rp ${safeCurrentAmount.toLocaleString(
                  "id-ID"
                )} dari Rp ${selectedSaving.target_amount.toLocaleString(
            "id-ID"
          )}</p>
                <p class="text-sm">📅 <strong>Terakhir menabung:</strong> ${formatDate(
                  today
                )}</p>
              </div>
            </div>
          `,
          icon: "success",
          confirmButtonText: "Mantap!",
          confirmButtonColor: "#10B981",
          width: 500,
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Gagal!",
        text:
          "Gagal menambah tabungan: " +
          (error.response?.data?.message || "Terjadi kesalahan"),
        icon: "error",
        confirmButtonText: "OK",
        confirmButtonColor: "#EF4444",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validasi tanggal
      const deadline = new Date(editFormData.deadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (deadline < today) {
        Swal.fire({
          title: "Tanggal Tidak Valid!",
          text: "Target tanggal tidak boleh kurang dari hari ini!",
          icon: "warning",
          confirmButtonText: "OK",
          confirmButtonColor: "#F59E0B",
        });
        setLoading(false);
        return;
      }

      // Validasi: current amount tidak boleh lebih besar dari target
      const currentAmount = parseFloat(editFormData.current_amount) || 0;
      const targetAmount = parseFloat(editFormData.target_amount);

      if (currentAmount > targetAmount) {
        Swal.fire({
          title: "Jumlah Tidak Valid!",
          text: "Jumlah terkumpul tidak boleh lebih besar dari target!",
          icon: "warning",
          confirmButtonText: "OK",
          confirmButtonColor: "#F59E0B",
        });
        setLoading(false);
        return;
      }

      if (targetAmount <= 0) {
        Swal.fire({
          title: "Target Tidak Valid!",
          text: "Target jumlah harus lebih dari 0!",
          icon: "warning",
          confirmButtonText: "OK",
          confirmButtonColor: "#F59E0B",
        });
        setLoading(false);
        return;
      }

      const safeCurrentAmount = validateCurrentAmount(
        currentAmount,
        targetAmount
      );

      const response = await savingsAPI.update(selectedSaving.id, {
        target_name: editFormData.target_name,
        target_amount: targetAmount,
        current_amount: safeCurrentAmount,
        deadline: editFormData.deadline,
        description: editFormData.description,
      });

      if (response.data.success) {
        onSavingsUpdated();
        setShowEditForm(false);
        setSelectedSaving(null);
        await loadSavings();

        Swal.fire({
          title: "Berhasil!",
          text: "Target menabung berhasil diupdate!",
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#10B981",
          timer: 2000,
          timerProgressBar: true,
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Gagal!",
        text:
          "Gagal mengupdate target menabung: " +
          (error.response?.data?.message || "Terjadi kesalahan"),
        icon: "error",
        confirmButtonText: "OK",
        confirmButtonColor: "#EF4444",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, targetName) => {
    const result = await Swal.fire({
      title: "Hapus Target Menabung?",
      html: `Apakah Anda yakin ingin menghapus target <strong>"${targetName}"</strong>?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#6B7280",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      try {
        await savingsAPI.delete(id);
        await loadSavings();

        Swal.fire({
          title: "Dihapus!",
          text: "Target menabung berhasil dihapus.",
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#10B981",
          timer: 1500,
          timerProgressBar: true,
        });
      } catch (error) {
        Swal.fire({
          title: "Gagal!",
          text:
            "Gagal menghapus target menabung: " +
            (error.response?.data?.message || "Terjadi kesalahan"),
          icon: "error",
          confirmButtonText: "OK",
          confirmButtonColor: "#EF4444",
        });
      }
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Tanggal tidak valid";

      return date.toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch (error) {
      return "Tanggal tidak valid";
    }
  };

  const formatShortDate = (dateString) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Invalid";

      return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
      });
    } catch (error) {
      return "Invalid";
    }
  };

  const getDaysRemaining = (deadline) => {
    if (!deadline) return 0;
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const targetDate = new Date(deadline);
      targetDate.setHours(0, 0, 0, 0);

      if (isNaN(targetDate.getTime())) return 0;

      const diffTime = targetDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 0;
    } catch (error) {
      return 0;
    }
  };

  const getDaysSinceLastAdd = (lastAddedDate) => {
    if (!lastAddedDate) return null;
    try {
      const today = new Date();
      const lastDate = new Date(lastAddedDate);

      if (isNaN(lastDate.getTime())) return null;

      const diffTime = today - lastDate;
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    } catch (error) {
      return null;
    }
  };

  const openAddMoneyForm = (saving) => {
    setSelectedSaving(saving);
    setShowAddMoneyForm(true);
    setAddMoneyData({ amount: "", note: "" });
  };

  const openEditForm = (saving) => {
    setSelectedSaving(saving);
    setEditFormData({
      target_name: saving.target_name,
      target_amount: saving.target_amount,
      current_amount: saving.current_amount,
      deadline: saving.deadline,
      description: saving.description || "",
    });
    setShowEditForm(true);
  };

  // Fungsi untuk mendapatkan status progress
  const getProgressStatus = (saving) => {
    const progress = calculateProgress(
      saving.current_amount,
      saving.target_amount
    );

    if (progress >= 100) {
      return {
        status: "completed",
        text: "Target Tercapai! 🎉",
        color: "from-green-500 to-emerald-500",
      };
    } else if (progress >= 75) {
      return {
        status: "almost",
        text: "Hampir Tercapai! 🔥",
        color: "from-yellow-500 to-orange-500",
      };
    } else if (progress >= 50) {
      return {
        status: "halfway",
        text: "Setengah Jalan! 💪",
        color: "from-blue-500 to-purple-500",
      };
    } else if (progress >= 25) {
      return {
        status: "quarter",
        text: "Perlu Konsisten! 📈",
        color: "from-blue-400 to-purple-400",
      };
    } else {
      return {
        status: "started",
        text: "Ayo Mulai! 🚀",
        color: "from-gray-400 to-gray-500",
      };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">
                Target Menabung
              </h3>
              <p className="mt-1 text-gray-500">
                Kelola target menabung dan pantau progresnya
              </p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              {showForm ? "✕ Batal" : "+ Target Baru"}
            </button>
          </div>
        </div>
      </div>

      {/* Add Savings Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="px-6 py-5 border-b border-gray-200">
            <h4 className="text-xl font-bold text-gray-900">
              Buat Target Menabung Baru
            </h4>
          </div>
          <div className="px-6 py-5">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="target_name"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Nama Target
                  </label>
                  <input
                    type="text"
                    id="target_name"
                    value={formData.target_name}
                    onChange={(e) =>
                      setFormData({ ...formData, target_name: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Contoh: Beli Laptop, Liburan, dll"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="target_amount"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Target Jumlah
                  </label>
                  <div className="mt-1 relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">Rp</span>
                    </div>
                    <input
                      type="number"
                      id="target_amount"
                      value={formData.target_amount}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          target_amount: e.target.value,
                        })
                      }
                      className="block w-full pl-12 pr-3 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      placeholder="0"
                      required
                      min="1000"
                      step="1000"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="current_amount"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Jumlah Awal (Opsional)
                  </label>
                  <div className="mt-1 relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">Rp</span>
                    </div>
                    <input
                      type="number"
                      id="current_amount"
                      value={formData.current_amount}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          current_amount: e.target.value,
                        })
                      }
                      className="block w-full pl-12 pr-3 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      placeholder="0"
                      min="0"
                      step="1000"
                      max={formData.target_amount || undefined}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Kosongkan jika ingin mulai dari 0. Tidak boleh lebih dari
                    target.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="deadline"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Target Tanggal
                  </label>
                  <input
                    type="date"
                    id="deadline"
                    value={formData.deadline}
                    onChange={(e) =>
                      setFormData({ ...formData, deadline: e.target.value })
                    }
                    min={new Date().toISOString().split("T")[0]}
                    className="mt-1 block w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Minimal tanggal hari ini
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700"
                >
                  Deskripsi
                </label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Deskripsi target menabung..."
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                >
                  {loading ? "Menyimpan..." : "Simpan Target"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Savings Form */}
      {showEditForm && selectedSaving && (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="px-6 py-5 border-b border-gray-200">
            <h4 className="text-xl font-bold text-gray-900">
              Edit Target Menabung: {selectedSaving.target_name}
            </h4>
          </div>
          <div className="px-6 py-5">
            <form onSubmit={handleEdit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit_target_name"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Nama Target
                  </label>
                  <input
                    type="text"
                    id="edit_target_name"
                    value={editFormData.target_name}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        target_name: e.target.value,
                      })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Contoh: Beli Laptop, Liburan, dll"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit_target_amount"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Target Jumlah
                  </label>
                  <div className="mt-1 relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">Rp</span>
                    </div>
                    <input
                      type="number"
                      id="edit_target_amount"
                      value={editFormData.target_amount}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          target_amount: e.target.value,
                        })
                      }
                      className="block w-full pl-12 pr-3 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      placeholder="0"
                      required
                      min="1000"
                      step="1000"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit_current_amount"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Jumlah Terkumpul
                  </label>
                  <div className="mt-1 relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">Rp</span>
                    </div>
                    <input
                      type="number"
                      id="edit_current_amount"
                      value={editFormData.current_amount}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          current_amount: e.target.value,
                        })
                      }
                      className="block w-full pl-12 pr-3 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      placeholder="0"
                      min="0"
                      step="1000"
                      max={editFormData.target_amount || undefined}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Tidak boleh lebih dari target.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="edit_deadline"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Target Tanggal
                  </label>
                  <input
                    type="date"
                    id="edit_deadline"
                    value={editFormData.deadline}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        deadline: e.target.value,
                      })
                    }
                    min={new Date().toISOString().split("T")[0]}
                    className="mt-1 block w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Minimal tanggal hari ini
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit_description"
                  className="block text-sm font-medium text-gray-700"
                >
                  Deskripsi
                </label>
                <textarea
                  id="edit_description"
                  value={editFormData.description}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Deskripsi target menabung..."
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowEditForm(false)}
                  className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                >
                  {loading ? "Mengupdate..." : "Update Target"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Money Form */}
      {showAddMoneyForm && selectedSaving && (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="px-6 py-5 border-b border-gray-200">
            <h4 className="text-xl font-bold text-gray-900">
              Tambah Tabungan: {selectedSaving.target_name}
            </h4>
            <p className="text-gray-500 mt-1">
              Terakhir menabung:{" "}
              {selectedSaving.last_added_date
                ? formatDate(selectedSaving.last_added_date)
                : "Belum pernah"}
            </p>
          </div>
          <div className="px-6 py-5">
            <form onSubmit={handleAddMoney} className="space-y-6">
              <div className="bg-blue-50 rounded-xl p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Target:</p>
                    <p className="font-semibold">
                      {formatCurrency(selectedSaving.target_amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Terkumpul:</p>
                    <p className="font-semibold text-green-600">
                      {formatCurrency(selectedSaving.current_amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Progress:</p>
                    <p className="font-semibold text-blue-600">
                      {calculateProgress(
                        selectedSaving.current_amount,
                        selectedSaving.target_amount
                      ).toFixed(1)}
                      %
                    </p>
                  </div>
                  {selectedSaving.last_added_date && (
                    <div>
                      <p className="text-gray-600">Hari sejak terakhir:</p>
                      <p className="font-semibold">
                        {getDaysSinceLastAdd(selectedSaving.last_added_date)}{" "}
                        hari
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="add_amount"
                  className="block text-sm font-medium text-gray-700"
                >
                  Jumlah yang Ditambahkan
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">Rp</span>
                  </div>
                  <input
                    type="number"
                    id="add_amount"
                    value={addMoneyData.amount}
                    onChange={(e) =>
                      setAddMoneyData({
                        ...addMoneyData,
                        amount: e.target.value,
                      })
                    }
                    className="block w-full pl-12 pr-3 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="0"
                    required
                    min="1000"
                    step="1000"
                    max={
                      selectedSaving.target_amount -
                      selectedSaving.current_amount
                    }
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Maksimal:{" "}
                  {formatCurrency(
                    selectedSaving.target_amount - selectedSaving.current_amount
                  )}
                </p>
              </div>

              <div>
                <label
                  htmlFor="note"
                  className="block text-sm font-medium text-gray-700"
                >
                  Catatan (Opsional)
                </label>
                <input
                  type="text"
                  id="note"
                  value={addMoneyData.note}
                  onChange={(e) =>
                    setAddMoneyData({ ...addMoneyData, note: e.target.value })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Catatan untuk tabungan ini..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  Tanggal hari ini: {new Date().toLocaleDateString("id-ID")}
                </p>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddMoneyForm(false);
                    setSelectedSaving(null);
                  }}
                  className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading || !addMoneyData.amount}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                >
                  {loading
                    ? "Menambah..."
                    : `Tambah ${formatCurrency(
                        parseFloat(addMoneyData.amount || 0)
                      )}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Savings List */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
        <div className="px-6 py-5 border-b border-gray-200">
          <h4 className="text-xl font-bold text-gray-900">
            Daftar Target Menabung
          </h4>
          <p className="text-gray-500 mt-1">{savings.length} target menabung</p>
        </div>
        <div className="divide-y divide-gray-200">
          {savings.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="text-gray-400 mb-4">
                <svg
                  className="mx-auto h-16 w-16"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                  />
                </svg>
              </div>
              <p className="text-gray-500 text-lg font-medium">
                Belum ada target menabung
              </p>
              <p className="text-gray-400 mt-2">
                Klik "Target Baru" untuk membuat target pertama
              </p>
            </div>
          ) : (
            savings.map((saving) => {
              const progressStatus = getProgressStatus(saving);

              return (
                <div
                  key={saving.id}
                  className="px-6 py-5 hover:bg-gray-50 transition duration-200"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h5 className="text-xl font-bold text-gray-900">
                            {saving.target_name}
                          </h5>
                          <div className="flex items-center space-x-2 mt-1">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${progressStatus.color} text-white`}
                            >
                              {progressStatus.text}
                            </span>
                            {saving.last_added_date && (
                              <p className="text-sm text-gray-500">
                                Terakhir menabung:{" "}
                                {formatDate(saving.last_added_date)}
                                {saving.last_added_amount && (
                                  <span className="text-green-600 ml-2">
                                    (+{formatCurrency(saving.last_added_amount)}
                                    )
                                  </span>
                                )}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => openAddMoneyForm(saving)}
                            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 transform hover:scale-105"
                          >
                            💰 Tambah
                          </button>
                          <button
                            onClick={() => openEditForm(saving)}
                            className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 transform hover:scale-105"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() =>
                              handleDelete(saving.id, saving.target_name)
                            }
                            className="text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-50 transition duration-200"
                            title="Hapus target"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>

                      {saving.description && (
                        <p className="text-gray-600 mb-4">
                          {saving.description}
                        </p>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                        <div className="text-center">
                          <p className="text-sm text-gray-500">Target</p>
                          <p className="font-bold text-gray-900">
                            {formatCurrency(saving.target_amount)}
                          </p>
                        </div>

                        <div className="text-center">
                          <p className="text-sm text-gray-500">Terkumpul</p>
                          <p className="font-bold text-green-600">
                            {formatCurrency(saving.current_amount)}
                          </p>
                        </div>

                        <div className="text-center">
                          <p className="text-sm text-gray-500">Kekurangan</p>
                          <p className="font-bold text-orange-600">
                            {formatCurrency(
                              Math.max(
                                saving.target_amount - saving.current_amount,
                                0
                              )
                            )}
                          </p>
                        </div>

                        <div className="text-center">
                          <p className="text-sm text-gray-500">Sisa Hari</p>
                          <p
                            className={`font-bold ${
                              getDaysRemaining(saving.deadline) < 30
                                ? "text-red-600"
                                : "text-gray-900"
                            }`}
                          >
                            {getDaysRemaining(saving.deadline)} hari
                          </p>
                        </div>

                        <div className="text-center">
                          <p className="text-sm text-gray-500">
                            Terakhir Menabung
                          </p>
                          <p className="font-bold text-blue-600">
                            {saving.last_added_date
                              ? formatShortDate(saving.last_added_date)
                              : "-"}
                          </p>
                          {saving.last_added_amount && (
                            <p className="text-xs text-green-600 mt-1">
                              +{formatCurrency(saving.last_added_amount)}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-3">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-500">Progress</span>
                          <span
                            className={`font-bold ${
                              saving.current_amount >= saving.target_amount
                                ? "text-green-600"
                                : "text-blue-600"
                            }`}
                          >
                            {calculateProgress(
                              saving.current_amount,
                              saving.target_amount
                            ).toFixed(1)}
                            %
                            {saving.current_amount >= saving.target_amount &&
                              " 🎉 Target Tercapai!"}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className={`h-3 rounded-full transition-all duration-500 bg-gradient-to-r ${progressStatus.color}`}
                            style={{
                              width: `${Math.min(
                                calculateProgress(
                                  saving.current_amount,
                                  saving.target_amount
                                ),
                                100
                              )}%`,
                            }}
                          ></div>
                        </div>
                      </div>

                      <div className="text-sm text-gray-500">
                        Target selesai: {formatDate(saving.deadline)}
                        {saving.last_added_date && (
                          <span className="ml-4">
                            • Terakhir menabung:{" "}
                            {formatDate(saving.last_added_date)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Savings;
