import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import { Toaster } from "react-hot-toast";

import Dashboard from "./common/Dashboard";
import Login from "./common/Login";
import Signup from "./common/Signup";
import Home, { Workspace } from "./pages/Home.jsx";
import Resume from "./pages/Resume.jsx";

import ProtectedRoute from "./Config/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthProvider";
// import Profile from "./components/Profile.jsx";

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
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

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Workspace />}>
              <Route path="/home" element={<Home />} />
              <Route path="/resume" element={<Resume />} />
            </Route>
            {/* <Route path="/profile" element={<Profile />} /> */}
          </Route>

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
