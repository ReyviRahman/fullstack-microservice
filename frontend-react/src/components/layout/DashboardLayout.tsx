import { Outlet } from "react-router-dom";
import Sidebar from "./admin/Sidebar";
import { jwtDecode } from "jwt-decode"; // Pastikan sudah install
import SidebarUser from "./user/SidebarUser";

// Interface untuk hasil decode token
interface JwtPayload {
  role: string;
}

// Helper function untuk ambil role
const getUserRole = (): string | null => {
  const token = localStorage.getItem("accessToken");
  if (!token) return null;
  try {
    const decoded = jwtDecode<JwtPayload>(token);
    return decoded.role;
  } catch (error: any) {
    console.error(error)
    return null;
  }
};

export default function DashboardLayout() {
  const role = getUserRole();

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      
      {/* LOGIC PEMILIHAN TAMPILAN */}
      {role === 'ADMIN' ? (
        // Layout Admin: Flex Row (Sidebar Kiri)
        <div className="flex h-screen overflow-hidden">
           <Sidebar />
           <main className="flex-1 overflow-y-auto p-8">
             <Outlet />
           </main>
        </div>
      ) : (
        <div className="flex h-screen overflow-hidden">
           <SidebarUser />
           <main className="flex-1 overflow-y-auto p-8">
             <Outlet />
           </main>
        </div>
      )}

    </div>
  );
}