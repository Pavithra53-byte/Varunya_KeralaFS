import { Home, Thermometer, CloudRain, MessageCircle } from "lucide-react";
import varunyaLogo from "@/assets/varunya-logo.png";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Home", url: "/", icon: Home },
  { title: "Temperature", url: "/temperature", icon: Thermometer },
  { title: "Rainfall", url: "/rainfall", icon: CloudRain },
  { title: "VARUNYA Chat", url: "/chatbot", icon: MessageCircle },
];

export function AppSidebar() {
  const location = useLocation();

  return (
    <Sidebar className="border-r-0">
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <img src={varunyaLogo} alt="VARUNYA" className="w-9 h-9 rounded-lg object-cover" />
          <div>
            <h1 className="text-lg font-bold font-display text-sidebar-primary tracking-tight">
              VARUNYA
            </h1>
            <p className="text-[10px] text-sidebar-foreground/60">Kerala Climate Intelligence</p>
          </div>
        </div>
      </div>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/40 text-xs uppercase tracking-widest">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location.pathname === item.url}
                  >
                    <NavLink
                      to={item.url}
                      end={item.url === "/"}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto p-6">
          <div className="rounded-lg bg-sidebar-accent/50 p-4">
            <p className="text-xs text-sidebar-foreground/50 leading-relaxed">
              📍 Wayanad, Kerala<br />
              Lat: 11.685° N<br />
              Lon: 76.132° E
            </p>
          </div>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
