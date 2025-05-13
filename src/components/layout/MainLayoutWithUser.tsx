
import { useState } from "react";
import Sidebar from "./Sidebar";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { UserNav } from "./UserNav";

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayoutWithUser({ children }: MainLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isMobile = useIsMobile();

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar para dispositivos móveis */}
      {isMobile && (
        <div
          className={`fixed inset-0 bg-background/80 backdrop-blur-sm z-50 transition-transform duration-300 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="h-full w-64 p-4 bg-background border-r">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Sidebar para desktop */}
      {!isMobile && (
        <div className="hidden md:flex h-screen w-64 flex-col border-r bg-background">
          <div className="p-4 flex-1 overflow-y-auto">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Conteúdo principal */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="border-b h-14 flex items-center px-4">
          <div className="flex items-center gap-2">
            {isMobile && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Abrir menu</span>
              </Button>
            )}
            <h1 className="text-lg font-semibold">Mais Papel</h1>
          </div>
          <div className="ml-auto">
            <UserNav />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
