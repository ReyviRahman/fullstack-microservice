import { Routes, Route } from "react-router-dom";
import LoginPage from "./pages/auth/LoginPage";
import DashboardLayout from "./components/layout/admin/DashboardLayout";
import UserManagementPage from "./pages/admin/users/UserManagementPage";
import ProtectedRoute from "./routes/ProtectedRoute";

const ProductPage = () => <div className="text-2xl">Halaman Master Produk</div>;

function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'PEMBELI']} />}>
          <Route path="/" element={<ProductPage />} />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/users" element={<UserManagementPage />} />
            <Route path="/products" element={<ProductPage />} />
          </Route>
        </Route>
         <Route path="/users" element={<UserManagementPage />} />
      </Routes>
    </>
  );
}

export default App;
