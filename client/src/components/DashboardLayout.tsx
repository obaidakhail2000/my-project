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
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard, MessageSquare, QrCode, Settings, Printer,
  BarChart2, Bell, LogOut, User, ChevronDown
} from "lucide-react";
import { ReactNode, useState } from "react";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { useNotifications, useMarkNotificationsRead } from "@/hooks/use-notifications";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Popover, PopoverContent, PopoverTrigger
} from "@/components/ui/popover";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Reviews", href: "/reviews", icon: MessageSquare },
  { name: "Analytics", href: "/analytics", icon: BarChart2 },
  { name: "Tables & QR", href: "/tables", icon: QrCode },
  { name: "Print Center", href: "/print", icon: Printer },
  { name: "Settings", href: "/settings", icon: Settings },
];

function NotificationBell() {
  const { data: notifications } = useNotifications();
  const markRead = useMarkNotificationsRead();
  const [open, setOpen] = useState(false);

  const unread = notifications?.filter(n => !n.isRead) || [];

  const handleOpen = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && unread.length > 0) {
      setTimeout(() => markRead.mutate(), 1500);
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <PopoverTrigger asChild>
        <button
          data-testid="button-notifications"
          className="relative p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-all"
        >
          <Bell className="w-5 h-5" />
          {unread.length > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-400 animate-pulse" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-80 p-0 rounded-2xl border-0 shadow-2xl overflow-hidden"
        side="right"
        align="start"
      >
        <div className="bg-gradient-to-br from-[#3b0764] to-[#1e3a8a] px-4 py-3">
          <div className="flex items-center justify-between">
            <h3 className="text-white font-semibold text-sm">Notifications</h3>
            {unread.length > 0 && (
              <span className="bg-red-400 text-white text-xs rounded-full px-2 py-0.5 font-medium">{unread.length} new</span>
            )}
          </div>
        </div>
        <div className="max-h-72 overflow-y-auto bg-white">
          {(!notifications || notifications.length === 0) ? (
            <div className="py-8 text-center text-muted-foreground text-sm">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
              No notifications yet
            </div>
          ) : (
            notifications.map(notif => (
              <div
                key={notif.id}
                data-testid={`notification-${notif.id}`}
                className={`px-4 py-3 border-b border-border/40 last:border-0 ${!notif.isRead ? 'bg-primary/5' : ''}`}
              >
                <p className="text-sm text-foreground leading-snug">{notif.message}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(notif.createdAt).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function AppSidebar() {
  const [location, setLocation] = useLocation();
  const { data: user } = useAuth();
  const logout = useLogout();

  const handleLogout = async () => {
    await logout.mutateAsync();
    setLocation("/login");
  };

  return (
    <Sidebar variant="sidebar" className="border-r-0 shadow-xl shadow-black/20">
      <SidebarHeader className="p-5 pb-4">
        <Link href="/" className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center text-white shadow-lg">
            <span className="text-lg font-black">M</span>
          </div>
          <div>
            <span className="text-sm font-bold text-white leading-none block">Meta Automation</span>
            <span className="text-xs text-white/50 leading-none block mt-0.5">Menu Platform</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-3 flex flex-col justify-between h-full pb-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => {
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                return (
                  <SidebarMenuItem key={item.name} className="mb-0.5">
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.name}>
                      <Link
                        href={item.href}
                        data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 ${
                          isActive
                            ? "bg-white/15 text-white shadow-sm"
                            : "text-white/60 hover:text-white hover:bg-white/8"
                        }`}
                      >
                        <item.icon className="w-4.5 h-4.5 shrink-0" />
                        <span className="font-medium text-sm">{item.name}</span>
                        {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60" />}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Bottom user area */}
        <div className="mt-auto pt-4 border-t border-white/10">
          <div className="flex items-center gap-2">
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  data-testid="button-user-menu"
                  className="flex-1 flex items-center gap-2.5 px-3 py-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-all"
                >
                  <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-sm font-medium truncate flex-1 text-left">{user?.username || "Account"}</span>
                  <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-52 rounded-xl border-0 shadow-2xl"
                side="right"
                align="end"
              >
                <div className="px-3 py-2 border-b border-border/50">
                  <p className="text-xs text-muted-foreground">Signed in as</p>
                  <p className="font-semibold text-sm text-foreground truncate">{user?.username}</p>
                </div>
                <DropdownMenuItem asChild>
                  <Link href="/settings" className="cursor-pointer">
                    <Settings className="w-4 h-4 mr-2" /> Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  data-testid="button-logout"
                  onClick={handleLogout}
                  className="text-destructive focus:text-destructive cursor-pointer"
                >
                  <LogOut className="w-4 h-4 mr-2" /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "4rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={style}>
      <div className="flex h-screen w-full bg-background overflow-hidden">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center px-4 py-2 border-b border-border/40 bg-background/80 backdrop-blur-sm shrink-0">
            <SidebarTrigger data-testid="button-sidebar-toggle" className="text-muted-foreground hover:text-foreground" />
          </header>
          <main className="flex-1 overflow-y-auto relative scroll-smooth">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
