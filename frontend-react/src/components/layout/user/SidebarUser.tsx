import { Link, useLocation } from "react-router-dom";

export default function SidebarUser() {
  const location = useLocation();

  // Helper untuk mengecek menu aktif
  const isActive = (path: string) => location.pathname === path;

  // Fungsi Logout Dummy
  const handleLogout = () => {
    // Hapus token & redirect
    localStorage.removeItem("accessToken");
    window.location.href = "/login";
  };

  return (
    <aside className="w-64 bg-blue-600 text-white flex flex-col shadow-xl z-10 min-h-screen">
      
      {/* --- HEADER --- */}
      <div className="h-16 flex items-center px-6 border-b border-blue-500 gap-3">
        <IconWallet />
        <span className="font-bold tracking-wide text-lg">DOMPET PNBP</span>
      </div>

      {/* --- MENU ITEMS --- */}
      <nav className="flex-1 py-6 space-y-2">
        
        <SidebarItem 
          to="/" 
          label="Dashboard" 
          icon={<IconDashboard />} 
          active={isActive('/')} 
        />
        
        <SidebarItem 
          to="/products" 
          label="Pembelian Produk" 
          icon={<IconShoppingBag />} 
          active={isActive('/products')} 
        />
        
        <SidebarItem 
          to="/transactions" 
          label="History Pembayaran" 
          icon={<IconHistory />} 
          active={isActive('/transactions')} 
        />

        {/* --- LOGOUT (Tombol Terpisah) --- */}
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-6 py-3 text-sm font-medium text-blue-100 hover:bg-blue-500 hover:text-white transition-colors text-left"
        >
          <IconLogout />
          <span>Logout</span>
        </button>

      </nav>
    </aside>
  );
}

// --- Komponen Item Menu ---
function SidebarItem({ to, label, icon, active }: { to: string, label: string, icon: React.ReactNode, active: boolean }) {
  return (
    <Link 
      to={to} 
      className={`flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors ${
        active 
          ? 'bg-blue-700 text-white border-r-4 border-white' // Style Aktif
          : 'text-blue-100 hover:bg-blue-500 hover:text-white' // Style Tidak Aktif
      }`}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}

// --- ICON SVG (Sesuai Gambar) ---

const IconWallet = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>
);

const IconDashboard = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
);

const IconShoppingBag = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
);

const IconHistory = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
);

const IconLogout = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
);