import { Link, useLocation } from "wouter";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem, 
  SidebarProvider,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { LayoutDashboard, MessageSquare, QrCode, Settings, Printer, Star } from "lucide-react";
import { ReactNode } from "react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Reviews", href: "/reviews", icon: MessageSquare },
  { name: "Tables & QR", href: "/tables", icon: QrCode },
  { name: "Print Center", href: "/print", icon: Printer },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar variant="sidebar" className="border-r-0 shadow-xl shadow-black/10">
      <SidebarHeader className="p-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center text-white shadow-lg shadow-primary/30">
            <Star className="w-6 h-6 fill-current" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white font-display">
            RepuMaster
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-3 pt-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => {
                const isActive = location === item.href;
                return (
                  <SidebarMenuItem key={item.name} className="mb-1">
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.name}>
                      <Link 
                        href={item.href} 
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                          isActive 
                            ? "bg-white/10 text-white shadow-inner" 
                            : "text-white/70 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        <item.icon className={`w-5 h-5 ${isActive ? "text-primary-foreground" : ""}`} />
                        <span className="font-medium text-[15px]">{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={style}>
      <div className="flex h-screen w-full bg-background overflow-hidden">
        <AppSidebar />
        <main className="flex-1 overflow-y-auto relative scroll-smooth">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
