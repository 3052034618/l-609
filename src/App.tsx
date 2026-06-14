import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
import { AppLayout } from "@/components/layout/AppLayout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Rooms from "@/pages/Rooms";
import RoomBooking from "@/pages/RoomBooking";
import Dining from "@/pages/Dining";
import KitchenOrders from "@/pages/KitchenOrders";
import OrdersCenter from "@/pages/OrdersCenter";
import Meetings from "@/pages/Meetings";
import Wellness from "@/pages/Wellness";
import StaffSchedule from "@/pages/StaffSchedule";
import Equipment from "@/pages/Equipment";
import Energy from "@/pages/Energy";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AppLayoutWrapper({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((state) => state.user);

  return (
    <AppLayout role={user?.role || "admin"}>{children}</AppLayout>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AppLayoutWrapper>
                <Dashboard />
              </AppLayoutWrapper>
            </ProtectedRoute>
          }
        />

        <Route
          path="/rooms"
          element={
            <ProtectedRoute>
              <AppLayoutWrapper>
                <Rooms />
              </AppLayoutWrapper>
            </ProtectedRoute>
          }
        />

        <Route
          path="/rooms/booking"
          element={
            <ProtectedRoute>
              <AppLayoutWrapper>
                <RoomBooking />
              </AppLayoutWrapper>
            </ProtectedRoute>
          }
        />

        <Route
          path="/dining"
          element={
            <ProtectedRoute>
              <AppLayoutWrapper>
                <Dining />
              </AppLayoutWrapper>
            </ProtectedRoute>
          }
        />

        <Route
          path="/dining/kitchen"
          element={
            <ProtectedRoute>
              <AppLayoutWrapper>
                <KitchenOrders />
              </AppLayoutWrapper>
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <AppLayoutWrapper>
                <OrdersCenter />
              </AppLayoutWrapper>
            </ProtectedRoute>
          }
        />

        <Route
          path="/meetings"
          element={
            <ProtectedRoute>
              <AppLayoutWrapper>
                <Meetings />
              </AppLayoutWrapper>
            </ProtectedRoute>
          }
        />

        <Route
          path="/wellness"
          element={
            <ProtectedRoute>
              <AppLayoutWrapper>
                <Wellness />
              </AppLayoutWrapper>
            </ProtectedRoute>
          }
        />

        <Route
          path="/staff/schedule"
          element={
            <ProtectedRoute>
              <AppLayoutWrapper>
                <StaffSchedule />
              </AppLayoutWrapper>
            </ProtectedRoute>
          }
        />

        <Route
          path="/equipment"
          element={
            <ProtectedRoute>
              <AppLayoutWrapper>
                <Equipment />
              </AppLayoutWrapper>
            </ProtectedRoute>
          }
        />

        <Route
          path="/energy"
          element={
            <ProtectedRoute>
              <AppLayoutWrapper>
                <Energy />
              </AppLayoutWrapper>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
