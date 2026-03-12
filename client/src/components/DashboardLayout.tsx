import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, MessageSquare, QrCode, Settings, Printer,
  BarChart2, Bell, LogOut, User, ChevronDown, Star, Menu, X
} from "lucide-react";
import { ReactNode, useState } from "react";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { useNotifications, useMarkNotificationsRead } from "@/hooks/use-notifications";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Reviews", href: "/dashboard/reviews", icon: MessageSquare },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart2 },
  { name: "Tables & QR", href: "/dashboard/tables", icon: QrCode },
  { name: "Print Center", href: "/dashboard/print", icon: Printer },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

function NotificationBell() {
  const { data: notifications } = useNotifications();
  const markRead = useMarkNotificationsRead();
  const [open, setOpen] = useState(false);

  const unread = notifications?.filter(n => !n.isRead) || [];

  return (
    <Popover open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (isOpen && unread.length > 0) setTimeout(() => markRead.mutate(), 1500);
    }}>
      <PopoverTrigger asChild>
        <button
          data-testid="button-notifications"
          className="relative p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-all"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unread.length > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-400 animate-pulse" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 rounded-2xl border-0 shadow-2xl overflow-hidden" side="right" align="start">
        <div className="bg-gradient-to-br from-[#3b0764] to-[#1e3a8a] px-4 py-3 flex items-center justify-between">
          <h3 className="text-white font-semibold text-sm">Notifications</h3>
          {unread.length > 0 && (
            <span className="bg-red-400 text-white text-xs rounded-full px-2 py-0.5 font-medium">{unread.length} new</span>
          )}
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

function Sidebar({ onClose }: { onClose?: () => void }) {
  const [location] = useLocation();
  const { data: user } = useAuth();
  const logout = useLogout();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    await logout.mutateAsync();
    setLocation("/login");
    onClose?.();
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#3b0764] via-[#4c0882] to-[#1e3a8a]">
      {/* Logo */}
      <div className="p-5 pb-4 flex items-center justify-between">
        <Link href="/dashboard" onClick={onClose} className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-300 to-blue-300 flex items-center justify-center shadow-lg shrink-0">
            <Star className="w-5 h-5 text-white fill-current" />
          </div>
          <div className="min-w-0">
            <span className="text-sm font-bold text-white leading-none block">Meta Automation</span>
            <span className="text-xs text-white/50 leading-none block mt-0.5">Menu Platform</span>
          </div>
        </Link>
        {onClose && (
          <button onClick={onClose} className="text-white/60 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = location === item.href || (item.href !== "/dashboard" && location.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              data-testid={`nav-${item.name.toLowerCase().replace(/[\s&]/g, '-')}`}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-150 group ${
                isActive
                  ? "bg-white/20 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              <item.icon className="w-4.5 h-4.5 shrink-0" />
              <span className="font-medium text-sm">{item.name}</span>
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/70" />}
            </Link>
          );
        })}
      </nav>

      {/* User area */}
      <div className="p-3 pt-4 border-t border-white/10 mt-auto">
        <div className="flex items-center gap-1">
          <NotificationBell />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                data-testid="button-user-menu"
                className="flex-1 flex items-center gap-2.5 px-3 py-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-all min-w-0"
              >
                <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                  <User className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-sm font-medium truncate flex-1 text-left">{user?.username || "Account"}</span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-52 rounded-xl border-0 shadow-2xl" side="right" align="end">
              <div className="px-3 py-2 border-b border-border/50">
                <p className="text-xs text-muted-foreground">Signed in as</p>
                <p className="font-semibold text-sm text-foreground truncate">{user?.username}</p>
              </div>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings" onClick={onClose} className="cursor-pointer">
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
    </div>
  );
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col overflow-hidden shadow-xl shadow-black/20">
        <Sidebar />
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 shadow-2xl">
            <Sidebar onClose={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-border/40 bg-background/95 backdrop-blur-sm shrink-0">
          <button
            data-testid="button-sidebar-toggle"
            className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <TopBreadcrumb />
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto scroll-smooth">
          {children}
        </main>
      </div>
    </div>
  );
}

function TopBreadcrumb() {
  const [location] = useLocation();
  const crumb = navigation.find(n => location === n.href || (n.href !== "/dashboard" && location.startsWith(n.href)));
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Star className="w-4 h-4 text-primary" />
      <span className="text-foreground font-semibold">{crumb?.name || "Dashboard"}</span>
    </div>
  );
}
