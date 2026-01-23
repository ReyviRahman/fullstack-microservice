import { useState, useEffect, FormEvent } from 'react';
import api from '../../../services/api'; 

// --- Tipe Data ---
interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  status: string | number; // Bisa string 'Aktif' atau angka 1
}

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- STATE BARU: Untuk melacak ID yang sedang diedit ---
  // Jika null = Mode Tambah
  // Jika ada ID = Mode Edit
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    username: '',
    password: '', // Password kosong default
    role: 'PEMBELI',
    status: '1' // Default 1 (Aktif)
  });

  // --- 1. FETCH DATA USER ---
  const fetchUsers = async () => {
    setIsLoadingData(true);
    try {
      const response = await api.get('/users'); 
      // Handle response structure dari backend
      if (response.data && Array.isArray(response.data.data)) {
         setUsers(response.data.data); 
      } else {
         setUsers([]); 
      }
    } catch (error) {
      console.error("Gagal ambil data user:", error);
      setUsers([]);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // --- 2. HANDLE INPUT CHANGE ---
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // --- 3. HANDLE BUKA MODAL (ADD MODE) ---
  const openAddModal = () => {
    setEditingId(null); // Reset ID (Tanda mode tambah)
    setFormData({
      name: '', email: '', username: '', password: '', role: 'PEMBELI', status: '1'
    });
    setIsModalOpen(true);
  };

  // --- 4. HANDLE BUKA MODAL (EDIT MODE) ---
  const openEditModal = (user: User) => {
    setEditingId(user.id); // Simpan ID yang mau diedit
    
    // Konversi status dari DB ke value select (1/0)
    // Asumsi di DB statusnya bisa 'Aktif'/'1' atau 'Nonaktif'/'0'
    let statusValue = '1';
    if (user.status === 'Nonaktif' || user.status === 0 || user.status === '0') {
      statusValue = '0';
    }

    setFormData({
      name: user.name,
      email: user.email,
      username: user.username,
      password: '', // Kosongkan password saat edit (biar gak ketimpa hash)
      role: user.role,
      status: statusValue
    });
    setIsModalOpen(true);
  };

  // --- 5. SUBMIT FORM (BISA POST ATAU PUT) ---
  const handleSaveUser = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingId) {
        // --- LOGIC UPDATE (PUT) ---
        await api.put(`/users/${editingId}`, formData);
        alert("User berhasil diperbarui!");
      } else {
        // --- LOGIC TAMBAH (POST) ---
        await api.post('/users', formData);
        alert("User berhasil ditambahkan!");
      }

      setIsModalOpen(false);
      fetchUsers(); // Refresh tabel

    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || "Terjadi kesalahan";
      alert("Error: " + msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- 6. HANDLE DELETE ---
  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Yakin ingin menghapus user "${name}"?`)) return;
    try {
      await api.delete(`/users/${id}`);
      alert("User berhasil dihapus!");
      fetchUsers();
    } catch (error: any) {
      alert("Gagal menghapus: " + (error.response?.data?.message || "Error Server"));
    }
  };

  // Filter Search Logic
  const filteredUsers = users.filter(user => 
    (user.name?.toLowerCase() || '').includes(search.toLowerCase()) || 
    (user.username?.toLowerCase() || '').includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center gap-2 mb-6 text-blue-600">
        <IconUsers size={28} />
        <h1 className="text-2xl font-bold">Manajemen Users</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="w-full sm:w-auto">
            <label className="block text-sm text-gray-500 mb-1">Cari User</label>
            <input 
              type="text" 
              placeholder="Ketik nama atau username..." 
              className="w-full sm:w-80 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 transition"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          {/* TOMBOL TAMBAH PAKAI FUNGSI BARU */}
          <button 
            onClick={openAddModal}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium flex items-center gap-2 transition shadow-sm mt-5 sm:mt-0"
          >
            <IconPlus />
            Tambah User
          </button>
        </div>

        <div className="overflow-x-auto">
          {isLoadingData ? (
            <div className="text-center py-10 text-gray-500">Memuat data...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-700 text-sm uppercase">
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Nama Lengkap</th>
                  <th className="px-4 py-3 font-semibold">Username</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold text-center">Status</th>
                  <th className="px-4 py-3 font-semibold text-center w-32">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-600">
                {filteredUsers.length > 0 ? filteredUsers.map((user, index) => {
                  // Cek Status Logic
                  const isActive = user.status === 'Aktif' || user.status === 'ACTIVE' || user.status === 1 || user.status === '1';
                  
                  return (
                    <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                      <td className="px-4 py-3">{index + 1}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{user.name}</td>
                      <td className="px-4 py-3">{user.username}</td>
                      <td className="px-4 py-3 text-gray-500">{user.email}</td>
                      <td className="px-4 py-3">
                         <span className="font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-xs">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
                        }`}>
                          {isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          
                          {/* TOMBOL EDIT - PANGGIL FUNGSI EDIT */}
                          <button 
                            onClick={() => openEditModal(user)}
                            className="p-1.5 text-blue-500 border border-blue-200 rounded hover:bg-blue-50 transition"
                          >
                             <IconEdit />
                          </button>

                          <button 
                            onClick={() => handleDelete(user.id, user.name)}
                            className="p-1.5 text-red-500 border border-red-200 rounded hover:bg-red-50 transition"
                          >
                             <IconTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr><td colSpan={7} className="text-center py-6">Data kosong.</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* --- SATU MODAL UNTUK DUA FUNGSI (ADD & EDIT) --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm animate-fadeIn p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden transform transition-all scale-100">
            
            <div className="bg-blue-600 px-6 py-4 flex justify-between items-center text-white">
              <h3 className="font-bold text-lg flex items-center gap-2">
                {editingId ? <IconEdit /> : <IconPlusCircle />}
                {/* JUDUL DINAMIS */}
                {editingId ? 'Edit Data User' : 'Tambah User Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-blue-100 hover:text-white hover:bg-blue-700 p-1 rounded-full transition">
                <IconClose />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-5">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Nama Lengkap</label>
                  <input 
                    name="name" type="text" required
                    value={formData.name} onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
                  <input 
                    name="email" type="email" required
                    value={formData.email} onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Username</label>
                  <input 
                    name="username" type="text" required
                    value={formData.username} onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                     Password {editingId && <span className="text-xs font-normal text-gray-500">(Kosongkan jika tidak diubah)</span>}
                  </label>
                  <input 
                    name="password" type="password" 
                    // Kalau Tambah WAJIB, Kalau Edit OPTIONAL
                    required={!editingId} 
                    value={formData.password} onChange={handleChange}
                    placeholder={editingId ? "Biarkan kosong..." : "Masukkan password"}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Role / Group</label>
                <div className="relative">
                  <select name="role" value={formData.role} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white cursor-pointer">
                    <option value="ADMIN">ADMIN</option>
                    <option value="PEMBELI">PEMBELI</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500"><svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg></div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Status</label>
                <div className="relative">
                  <select name="status" value={formData.status} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white cursor-pointer">
                    <option value="1">Aktif</option>
                    <option value="0">Nonaktif</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500"><svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg></div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2 rounded-lg bg-gray-500 hover:bg-gray-600 text-white font-medium transition">Batal</button>
                <button type="submit" disabled={isSubmitting} className={`px-5 py-2 rounded-lg text-white font-medium flex items-center gap-2 transition shadow-md ${isSubmitting ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"}`}>
                  {isSubmitting ? "Menyimpan..." : <><IconCheck /> Simpan</>}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Icons
const IconUsers = ({ size = 20 }: { size?: number }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>);
const IconPlus = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>);
const IconEdit = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>);
const IconTrash = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>);
const IconPlusCircle = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>);
const IconClose = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>);
const IconCheck = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>);