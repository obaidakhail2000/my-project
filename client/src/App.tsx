import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { DashboardLayout } from "@/components/DashboardLayout";
import Dashboard from "@/pages/dashboard";
import Tables from "@/pages/tables";
import ReviewsList from "@/pages/reviews";
import ReviewFlow from "@/pages/review-flow";
import PrintView from "@/pages/print-view";
import Settings from "@/pages/settings";
import Analytics from "@/pages/analytics";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-3 w-64">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      {/* Public routes — no layout */}
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/review" component={ReviewFlow} />
      <Route path="/review/:tableId" component={ReviewFlow} />
      <Route path="/print" component={PrintView} />

      {/* Protected dashboard routes */}
      <Route>
        <ProtectedRoute>
          <DashboardLayout>
            <Switch>
              <Route path="/" component={Dashboard} />
              <Route path="/reviews" component={ReviewsList} />
              <Route path="/analytics" component={Analytics} />
              <Route path="/tables" component={Tables} />
              <Route path="/settings" component={Settings} />
              <Route component={NotFound} />
            </Switch>
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
