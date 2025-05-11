
import { ReactNode } from "react";
import Sidebar from "./Sidebar";

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="lg:pl-64 pt-16 lg:pt-0">
        <main className="container mx-auto p-4">
          {children}
        </main>
      </div>
    </div>
  );
}
