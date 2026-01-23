import { Navigate, Outlet } from "react-router-dom";
import { jwtDecode } from "jwt-decode"; // Import library-nya

// Definisikan bentuk isi Token kamu (sesuai backend)
interface JwtPayload {
  user_id: number;
  email: string;
  role: string; // <-- Kita butuh ini
  exp: number;  // Expiration time
}

const getUserRole = (): string | null => {
  const token = localStorage.getItem("accessToken");
  
  if (!token) return null;

  try {
    // 1. Decode token pakai library (lebih simpel & aman)
    const decoded = jwtDecode<JwtPayload>(token);
    
    return decoded.role; // Ambil role-nya

  } catch (error) {
    console.error(error)
    return null; // Token tidak valid/rusak
  }
};

interface ProtectedRouteProps {
  allowedRoles: string[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const userRole = getUserRole();

  // 1. Kalau tidak ada role (belum login / token expired) -> Login
  if (!userRole) {
    return <Navigate to="/login" replace />;
  }

  // 2. Kalau role tidak cocok -> Dashboard
  if (!allowedRoles.includes(userRole)) {
    return <Navigate to="/" replace />;
  }

  // 3. Lolos -> Render halaman
  return <Outlet />;
}