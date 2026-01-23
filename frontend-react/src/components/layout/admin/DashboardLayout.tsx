import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function DashboardLayout() {
  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      
      {/* 1. Sidebar (Tetap diam di kiri) */}
      <Sidebar />

      {/* 2. Area Konten Utama (Berubah-ubah isinya) */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden p-8">
        {/* <Outlet /> akan diganti dengan UserPage, ProductPage, dll sesuai URL */}
        <Outlet />
      </main>

    </div>
  );
}