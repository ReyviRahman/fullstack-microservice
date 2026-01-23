import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("accessToken"); 
    navigate("/login", { replace: true });
  };

  // Helper untuk mengecek menu aktif
  const isActive = (path: string) => location.pathname === path;

  return (
    <aside className="w-64 bg-blue-600 text-white flex flex-col shadow-xl z-10 min-h-screen">
      {/* Header Sidebar */}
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
        <SidebarItem 
          to="/" 
          label="Dashboard" 
          icon={<IconDashboard />} 
          active={isActive('/')} 
        />
        <SidebarItem 
          to="/users" 
          label="Users" 
          icon={<IconUsers />} 
          active={isActive('/users')} 
        />
        <SidebarItem 
          to="/products" 
          label="Master Produk" 
          icon={<IconFolder />} 
          active={isActive('/products')} 
        />
        
        {/* Logout (Biasanya logic khusus, tidak pakai Link) */}
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-6 py-3 text-sm font-medium text-blue-100 hover:bg-blue-500 hover:text-white transition-colors">
          <IconLogout />
          <span>Logout</span>
        </button>
      </nav>
    </aside>
  );
}

// Komponen Item Menu Kecil
function SidebarItem({ to, label, icon, active }: { to: string, label: string, icon: React.ReactNode, active: boolean }) {
  return (
    <Link to={to} className={`flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors ${
      active 
        ? 'bg-blue-700 text-white border-r-4 border-cyan-400' 
        : 'text-blue-100 hover:bg-blue-500 hover:text-white'
    }`}>
      {icon}
      <span>{label}</span>
    </Link>
  );
}

// --- Icons (Sama seperti sebelumnya) ---
const IconDashboard = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>);
const IconUsers = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>);
const IconFolder = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>);
const IconLogout = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>);