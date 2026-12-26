
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import ForgotPassword from "./pages/auth/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import StockMovements from "./pages/StockMovements";
import Departments from "./pages/Departments";
import Members from "./pages/Members";
import Roles from "./pages/Roles";
import Settings from "./pages/Settings";
import HelpSupport from "./pages/HelpSupport";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyEmail from "./pages/auth/VerifyEmail";
import SetPassword from "./pages/auth/SetPassword";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("rwts_access_token");
  return token ? children : <Navigate to="/login" replace />;
}

function ExistingApp() {
  return (
    <AppLayout>
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="stock-movements" element={<StockMovements />} />
        <Route path="departments" element={<Departments />} />
        <Route path="members" element={<Members />} />
        <Route path="roles" element={<Roles />} />
        <Route path="settings" element={<Settings />} />
        <Route path="help-support" element={<HelpSupport />} />
      </Routes>
    </AppLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/set-password" element={<SetPassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/app/*" element={
          <ProtectedRoute><ExistingApp /></ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
