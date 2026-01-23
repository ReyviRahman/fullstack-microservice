import React, { useState } from 'react';

// --- Tipe Data Dummy ---
interface User {
  id: number;
  nama: string;
  username: string;
  email: string;
  role: string;
  status: 'Aktif' | 'Nonaktif';
}

const initialData: User[] = [
  { id: 1, nama: 'Andi Pratama', username: 'andi.p', email: 'andi@kemendagri.go.id', role: 'Admin', status: 'Aktif' },
  { id: 2, nama: 'Siti Rahmawati', username: 'siti.r', email: 'siti@kemenkes.go.id', role: 'Pembeli', status: 'Nonaktif' },
];

export default function DashboardAdmin() {
  const [users, setUsers] = useState<User[]>(initialData);
  const [search, setSearch] = useState('');

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      
      {/* --- SIDEBAR --- */}
      <aside className="w-64 bg-blue-600 text-white flex flex-col shadow-xl z-10">
        {/* Sidebar Header */}
        <div className="h-16 flex items-center px-6 border-b border-blue-500 gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
             <path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4"/>
             <path d="M4 6v12c0 1.1.9 2 2 2h14v-4"/>
             <path d="M18 12a2 2 0 0 0 0 4h4v-4h-4z"/>
          </svg>
          <span className="font-bold tracking-wide">DOMPET PNBP</span>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 py-6 space-y-1">
          <SidebarItem icon={<IconDashboard />} label="Dashboard" />
          <SidebarItem icon={<IconUsers />} label="Users" active />
          <SidebarItem icon={<IconFolder />} label="Master Produk" />
          <SidebarItem icon={<IconLogout />} label="Logout" />
        </nav>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 p-8 overflow-y-auto">
        
        {/* Header Title */}
        <div className="flex items-center gap-2 mb-6 text-blue-600">
          <IconUsers size={28} />
          <h1 className="text-2xl font-bold">Manajemen Users</h1>
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          
          {/* Toolbar: Search & Add Button */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="w-full sm:w-auto">
              <label className="block text-sm text-gray-500 mb-1">Cari User</label>
              <input 
                type="text" 
                placeholder="Ketik nama atau username..." 
                className="w-full sm:w-80 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium flex items-center gap-2 transition shadow-sm mt-5 sm:mt-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Tambah User
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-700 text-sm uppercase">
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Nama Lengkap</th>
                  <th className="px-4 py-3 font-semibold">Username</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Role / Group</th>
                  <th className="px-4 py-3 font-semibold text-center">Status</th>
                  <th className="px-4 py-3 font-semibold text-center w-32">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-600">
                {users.map((user, index) => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{user.nama /* Handle typo key logic */}</td>
                    <td className="px-4 py-3">{user.username}</td>
                    <td className="px-4 py-3 text-gray-500">{user.email}</td>
                    <td className="px-4 py-3">{user.role}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        user.status === 'Aktif' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-200 text-gray-600'
                      }`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button className="p-1.5 text-blue-500 border border-blue-200 rounded hover:bg-blue-50 transition" title="Edit">
                           <IconEdit />
                        </button>
                        <button className="p-1.5 text-red-500 border border-red-200 rounded hover:bg-red-50 transition" title="Delete">
                           <IconTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </main>
    </div>
  );
}

// --- Helper Components untuk Icon & Sidebar ---

function SidebarItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <a href="#" className={`flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors ${
      active 
        ? 'bg-blue-700 text-white border-r-4 border-cyan-400' 
        : 'text-blue-100 hover:bg-blue-500 hover:text-white'
    }`}>
      {icon}
      <span>{label}</span>
    </a>
  );
}

// Simple SVG Icons
const IconDashboard = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
);
const IconUsers = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
);
const IconFolder = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
);
const IconLogout = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
);
const IconEdit = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
);
const IconTrash = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
);