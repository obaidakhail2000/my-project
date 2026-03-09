import { Switch, Route } from "wouter";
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

function Router() {
  return (
    <Switch>
      {/* Public / Non-dashboard Routes */}
      <Route path="/review" component={ReviewFlow} />
      <Route path="/review/:tableId" component={ReviewFlow} />
      <Route path="/print" component={PrintView} />
      
      {/* Protected / Dashboard Routes */}
      <Route>
        <DashboardLayout>
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/tables" component={Tables} />
            <Route path="/reviews" component={ReviewsList} />
            <Route path="/settings" component={Settings} />
            <Route component={NotFound} />
          </Switch>
        </DashboardLayout>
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
