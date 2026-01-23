import { Routes, Route } from "react-router-dom";
import LoginPage from "./pages/auth/LoginPage";
import DashboardLayout from "./components/layout/DashboardLayout";
import UserManagementPage from "./pages/admin/users/UserManagementPage";
import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardPage from "./pages/dashboard/DashboardPage";
import ProductPage from "./pages/admin/products/ProductPage";

function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute allowedRoles={["ADMIN", "PEMBELI"]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<DashboardPage />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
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
