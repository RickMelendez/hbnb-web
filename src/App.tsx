import { Route, Routes } from "react-router";

import { AuthProvider } from "./auth/AuthContext";
import { Nav } from "./components/Nav";
import { ScrollToTop } from "./components/ScrollToTop";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PlacePage } from "./pages/PlacePage";
import { RegisterPage } from "./pages/RegisterPage";

export function App() {
  return (
    <AuthProvider>
      <ScrollToTop />
      <Nav />
      <main className="page">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/places/:placeId" element={<PlacePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </AuthProvider>
  );
}
