import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api"; // Import api yang tadi kita buat

export default function LoginPage() {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const navigate = useNavigate();

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // --- 1. PANGGIL API LEBIH SIMPEL ---
      // api.post(url, data)
      const response = await api.post("/login", { 
        username, 
        password 
      });

      // Axios otomatis menganggap sukses jika status 2xx
      const data = response.data; // Data user ada di sini

      console.log("Login Berhasil:", data);

      // 2. Simpan Token
      localStorage.setItem("accessToken", data.token);

      // 3. Redirect
      navigate("/");

    } catch (err: any) {
      // --- ERROR HANDLING AXIOS ---
      // Axios menyimpan respon error dari backend di err.response
      if (err.response && err.response.data && err.response.data.message) {
        // Ini pesan dari Backend (misal: "Password salah", "Akun dinonaktifkan")
        setError(err.response.data.message);
      } else {
        // Ini error koneksi (server mati/internet putus)
        setError("Gagal terhubung ke server. Coba lagi nanti.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 sm:p-10 w-full max-w-[450px]">
        
        {/* Header */}
        <div className="text-center mb-8">
           {/* ... (Bagian SVG Icon sama seperti sebelumnya) ... */}
           <h1 className="text-2xl font-bold text-blue-600 mb-2 tracking-wide">DOMPET PNBP</h1>
           <p className="text-sm text-gray-500 px-4 leading-tight">Digital Online Management & Payment Electronic Transaction</p>
        </div>

        {/* Alert Error */}
        {error && (
          <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
            <strong className="font-bold">Login Gagal! </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2 pl-1">Username</label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition duration-200 outline-none text-gray-700 placeholder-gray-400"
              placeholder="Masukkan username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2 pl-1">Password</label>
            <input
              type="password"
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition duration-200 outline-none text-gray-700 placeholder-gray-400"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full text-white font-semibold py-3 px-4 rounded-lg transition duration-300 ease-in-out flex items-center justify-center gap-2 shadow-md hover:shadow-lg focus:ring-4 focus:ring-blue-300 
                ${isLoading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
            >
              {isLoading ? "Memproses..." : "Masuk"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}