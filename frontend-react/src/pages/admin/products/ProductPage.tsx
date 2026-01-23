import { useState, useEffect, FormEvent } from 'react';
import api from '../../../services/api';

// --- Tipe Data ---
interface Product {
  id: number;
  name: string;
  harga: number;
}

export default function ProductPage() {
  // State Data
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // State Modal & Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // State untuk melacak mode Edit (null = Mode Tambah, Angka = Mode Edit)
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    harga: '' // String agar input kosong terlihat bersih
  });

  // --- 1. GET DATA PRODUK ---
  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/products');
      if (response.data && Array.isArray(response.data.data)) {
        setProducts(response.data.data);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("Gagal ambil produk:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // --- 2. HANDLE INPUT CHANGE ---
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // --- 3. BUKA MODAL TAMBAH ---
  const openAddModal = () => {
    setEditingId(null); // Mode Tambah
    setFormData({ name: '', harga: '' }); // Reset Form
    setIsModalOpen(true);
  };

  // --- 4. BUKA MODAL EDIT ---
  const openEditModal = (product: Product) => {
    setEditingId(product.id); // Mode Edit (Simpan ID)
    setFormData({
      name: product.name,
      harga: String(product.harga).split('.')[0] // Isi form dengan data lama
    });
    setIsModalOpen(true);
  };

  // --- 5. SIMPAN (CREATE / UPDATE) ---
  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      name: formData.name,
      harga: Number(formData.harga)
    };

    try {
      if (editingId) {
        // --- LOGIC UPDATE (PUT) ---
        await api.put(`/products/${editingId}`, payload);
        alert("Produk berhasil diperbarui!");
      } else {
        // --- LOGIC CREATE (POST) ---
        await api.post('/products', payload);
        alert("Produk berhasil ditambahkan!");
      }

      setIsModalOpen(false);
      fetchProducts(); // Refresh tabel

    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || "Gagal menyimpan produk";
      alert("Error: " + msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- 6. HAPUS PRODUK ---
  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Yakin ingin menghapus produk "${name}"?`)) return;

    try {
      await api.delete(`/products/${id}`);
      alert("Produk berhasil dihapus");
      fetchProducts(); // Refresh tabel
    } catch (error: any) {
      console.error(error);
      alert("Gagal menghapus: " + (error.response?.data?.message || "Error Server"));
    }
  };

  // Format Rupiah
  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value).replace('IDR', 'Rp');
  };

  return (
    <div className="font-sans">
      
      {/* Judul Halaman */}
      <div className="flex items-center gap-2 mb-4 text-blue-600">
        <IconFolderOpen />
        <h1 className="text-xl font-bold">Data Master Produk</h1>
      </div>

      {/* Container Card */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
        
        {/* Header Biru */}
        <div className="bg-blue-500 px-6 py-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-2 font-bold text-md">
            <IconList />
            <span>Daftar Produk API</span>
          </div>
          
          <button 
            onClick={openAddModal}
            className="bg-white text-gray-700 px-4 py-1.5 rounded-md text-sm font-semibold flex items-center gap-2 hover:bg-gray-100 transition shadow-sm"
          >
            <IconPlusCircle />
            Tambah Produk
          </button>
        </div>

        {/* Tabel Data */}
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="text-center py-10 text-gray-500">Memuat data produk...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-gray-200 text-gray-800 text-sm font-bold">
                  <th className="px-6 py-4 w-12 text-center">#</th>
                  <th className="px-6 py-4 border-l border-gray-200">Nama Produk</th>
                  <th className="px-6 py-4 text-center border-l border-gray-200 w-48">Harga per Token/Hit</th>
                  <th className="px-6 py-4 text-center border-l border-gray-200 w-32">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-600">
                {products.length > 0 ? products.map((product, index) => (
                  <tr key={product.id} className={`border-b border-gray-100 hover:bg-gray-50 transition ${index % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'}`}>
                    <td className="px-6 py-4 text-center font-medium">{index + 1}</td>
                    <td className="px-6 py-4 border-l border-gray-100 font-medium text-gray-700">
                      {product.name}
                    </td>
                    <td className="px-6 py-4 text-center border-l border-gray-100 text-gray-700">
                      {formatRupiah(product.harga)}
                    </td>
                    <td className="px-6 py-4 text-center border-l border-gray-100">
                      <div className="flex items-center justify-center gap-2">
                        
                        {/* TOMBOL EDIT */}
                        <button 
                          onClick={() => openEditModal(product)}
                          className="p-1.5 text-blue-500 border border-blue-300 rounded hover:bg-blue-50 transition bg-white" 
                          title="Edit"
                        >
                          <IconEdit />
                        </button>

                        {/* TOMBOL DELETE */}
                        <button 
                          onClick={() => handleDelete(product.id, product.name)}
                          className="p-1.5 text-red-500 border border-red-300 rounded hover:bg-red-50 transition bg-white" 
                          title="Delete"
                        >
                          <IconTrash />
                        </button>

                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-gray-400">Belum ada data produk.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* --- MODAL POPUP (REUSABLE UNTUK ADD & EDIT) --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fadeIn p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden transform transition-all scale-100">
            
            {/* Modal Header */}
            <div className="bg-blue-600 px-6 py-4 flex justify-between items-center text-white">
              <h3 className="font-bold text-lg flex items-center gap-2">
                {/* Ikon & Judul Berubah Dinamis */}
                {editingId ? <IconEditOutline /> : <IconPlusCircleOutline />}
                {editingId ? 'Edit Data Produk' : 'Tambah Produk Baru'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-blue-100 hover:text-white hover:bg-blue-700 p-1 rounded-full transition"
              >
                <IconClose />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveProduct} className="p-6 space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Nama Produk</label>
                  <input 
                    name="name"
                    type="text" 
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Masukkan nama produk" 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Harga per Token / Hit</label>
                  <input 
                    name="harga"
                    type="number" 
                    required
                    min="0"
                    value={formData.harga}
                    onChange={handleChange}
                    placeholder="5000" 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  />
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2 rounded-lg bg-gray-500 hover:bg-gray-600 text-white font-medium transition"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className={`px-5 py-2 rounded-lg text-white font-medium flex items-center gap-2 transition shadow-md
                    ${isSubmitting ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                >
                  {isSubmitting ? 'Menyimpan...' : (
                    <>
                      <IconSave /> Simpan
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// --- ICON COMPONENTS ---
const IconFolderOpen = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/><path d="M2 10h20"/></svg>);
const IconList = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>);
const IconPlusCircle = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>);
const IconEdit = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>);
const IconTrash = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>);
const IconPlusCircleOutline = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>);
const IconEditOutline = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>);
const IconClose = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>);
const IconSave = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>);