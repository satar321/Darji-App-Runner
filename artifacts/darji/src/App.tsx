import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";

import Home from "@/pages/Home";
import MechanicsList from "@/pages/MechanicsList";
import MechanicDetail from "@/pages/MechanicDetail";
import ReportPage from "@/pages/ReportPage";
import Login from "@/pages/Login";
import NotFound from "@/pages/not-found";

import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminMechanics from "@/pages/admin/AdminMechanics";
import AdminReports from "@/pages/admin/AdminReports";
import AdminStaff from "@/pages/admin/AdminStaff";
import { RoleGuard } from "@/components/RoleGuard";

const queryClient = new QueryClient();

function AdminRouter() {
  return (
    <RoleGuard requireRole="owner|supervisor">
      <Switch>
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/mechanics" component={AdminMechanics} />
        <Route path="/admin/reports" component={AdminReports} />
        <Route path="/admin/staff" component={AdminStaff} />
        <Route component={NotFound} />
      </Switch>
    </RoleGuard>
  );
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/mechanics" component={MechanicsList} />
        <Route path="/mechanics/:id" component={MechanicDetail} />
        <Route path="/report" component={ReportPage} />
        <Route path="/login" component={Login} />
        <Route path="/admin/*" component={AdminRouter} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
