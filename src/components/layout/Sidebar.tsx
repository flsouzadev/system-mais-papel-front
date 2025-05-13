
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  Home, 
  Package, 
  Users, 
  Truck, 
  Folder, 
  BarChart4, 
  CheckSquare,
  Menu,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface SidebarProps {
  onClose?: () => void; // Tornando a prop opcional
}

const navItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: <Home className="h-5 w-5" />,
  },
  {
    title: "Produtos",
    href: "/produtos",
    icon: <Package className="h-5 w-5" />,
  },
  {
    title: "Clientes",
    href: "/clientes",
    icon: <Users className="h-5 w-5" />,
  },
  {
    title: "Betel",
    href: "/envio/betel",
    icon: <Truck className="h-5 w-5" />,
  },
  {
    title: "Correios",
    href: "/envio/correios",
    icon: <Truck className="h-5 w-5" />,
  },
  {
    title: "Retirada Tatuí",
    href: "/envio/tatui",
    icon: <Folder className="h-5 w-5" />,
  },
  {
    title: "Finalizados",
    href: "/finalizados",
    icon: <CheckSquare className="h-5 w-5" />,
  },
  {
    title: "Relatórios",
    href: "/relatorios",
    icon: <BarChart4 className="h-5 w-5" />,
  },
];

export default function Sidebar({ onClose }: SidebarProps) {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleNavItemClick = () => {
    if (onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile toggle button */}
      <Button
        variant="outline"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={toggleSidebar}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-white border-r shadow-sm transition-transform duration-300 transform lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          <div className="p-4 border-b">
            <h2 className="text-xl font-bold text-primary">Controle de Vendas</h2>
          </div>
          <nav className="flex-1 p-4 space-y-1 overflow-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={handleNavItemClick}
                className={cn(
                  "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors",
                  location.pathname === item.href || 
                  (item.href !== '/' && location.pathname.startsWith(item.href))
                    ? "bg-primary/10 text-primary"
                    : "text-gray-700 hover:bg-gray-100"
                )}
              >
                <span className="mr-3">{item.icon}</span>
                {item.title}
              </Link>
            ))}
          </nav>
        </div>
      </aside>
      
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => {
            toggleSidebar();
            if (onClose) onClose();
          }}
        />
      )}
    </>
  );
}
