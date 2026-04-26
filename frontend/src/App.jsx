// App entry point
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./Layout/Layout";

import Dashboard from "./pages/Dashboard/Dashboard";
import Clients from "./pages/Clients/Clients";
import Vehicles from "./pages/Vehicles/Vehicles";
import Mechanics from "./pages/Mechanics/Mechanics";
import Services from "./pages/Services/Services";
import Appointments from "./pages/Appointments/Appointments";
import Reports from "./pages/Reports/Reports";

import Login from "./pages/Login/Login";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="clients" element={<Clients />} />
          <Route path="vehicles" element={<Vehicles />} />
          <Route path="mechanics" element={<Mechanics />} />
          <Route path="services" element={<Services />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;