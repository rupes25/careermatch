import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import "./App.css";
import { Toaster } from "react-hot-toast";

import Dashboard from "./common/Dashboard";
import Login from "./common/Login";
import Signup from "./common/Signup";
import Home, { Workspace } from "./pages/Home.jsx";
import Resume from "./pages/Resume.jsx";

import ProtectedRoute from "./Config/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthProvider";
import Jobs from "./pages/Jobs";
import Info from "./pages/Info";

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            fontFamily: '"DM Sans", sans-serif',
            background: "#163832",
            color: "#DAF1DE",
            border: "1px solid #235347",
            borderRadius: "12px",
          },
        }}
      />
      <AuthProvider>
        <Routes>

          {/* Public Routes */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/privacy" element={<Info privacy />} />
          <Route path="/terms" element={<Info />} />
          <Route path="*" element={<Navigate to="/" replace />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Workspace />}>
              <Route path="/home" element={<Home />} />
              <Route path="/resume" element={<Resume />} />
              <Route path="/jobs" element={<Jobs key="recommended" view="recommended" />} />
              <Route path="/saved-jobs" element={<Jobs key="saved" view="saved" />} />
              <Route path="/applications" element={<Jobs key="applications" view="applications" />} />
            </Route>
          </Route>

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
