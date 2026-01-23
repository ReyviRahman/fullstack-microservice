// src/services/api.ts
import axios from "axios";

// 1. Buat Instance
const api = axios.create({
  baseURL: "http://localhost:8080/api",
  withCredentials: true, // WAJIB: Agar cookie refreshToken terkirim saat hit endpoint refresh
  headers: {
    "Content-Type": "application/json",
  },
});

// 2. Request Interceptor (Otomatis tempel Token)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 3. Response Interceptor (Otomatis Refresh Token jika 401)
api.interceptors.response.use(
  (response) => {
    // Jika respons sukses (200-299), kembalikan saja langsung
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Cek jika errornya 401 DAN request ini belum pernah kita coba ulang (retry)
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      
      // Tandai request ini sudah pernah dicoba ulang agar tidak looping infinit
      originalRequest._retry = true;

      try {
        // A. Coba minta token baru ke Backend
        // Karena withCredentials: true, browser otomatis kirim Cookie refreshToken
        const refreshResponse = await api.post("/refresh-token");

        // B. Ambil token baru dari respon
        const { accessToken } = refreshResponse.data;

        // C. Simpan token baru ke LocalStorage
        localStorage.setItem("accessToken", accessToken);

        // D. Update header Authorization di request yang gagal tadi dengan token baru
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        // E. Ulangi request awal tersebut (Retry)
        return api(originalRequest);

      } catch (refreshError) {
        // F. Jika Refresh Token juga gagal (misal sudah > 7 hari atau server mati)
        console.error("Sesi habis, silakan login ulang.");
        
        // Hapus data kotor
        localStorage.removeItem("accessToken");

        // Tendang ke halaman login (Menggunakan window.location karena ini bukan React Component)
        window.location.href = "/login";
        
        return Promise.reject(refreshError);
      }
    }

    // Jika error bukan 401, lempar error seperti biasa
    return Promise.reject(error);
  }
);

export default api;