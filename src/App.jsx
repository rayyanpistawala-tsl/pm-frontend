import { AuthProvider, useAuth } from "@/context/AuthContext";
import { DashboardProvider } from "@/context/DashboardContext";
import { LoginPanel } from "@/components/LoginPanel";
import { Dashboard } from "@/pages/Dashboard";

function AppContent() {
  const { token } = useAuth();
  return token ? (
    <DashboardProvider>
      <Dashboard />
    </DashboardProvider>
  ) : (
    <LoginPanel />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
