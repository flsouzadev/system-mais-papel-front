
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "./context/AppContext";
import { AuthProvider } from "./context/AuthContext";
import MainLayoutWithUser from "./components/layout/MainLayoutWithUser";
import ProtectedRoute from "./components/auth/ProtectedRoute";

// Pages
import Index from "./pages/Index";
import ProductsPage from "./pages/ProductsPage";
import NewProductPage from "./pages/NewProductPage";
import ClientsPage from "./pages/ClientsPage";
import NewClientPage from "./pages/NewClientPage";
import ClientDetailPage from "./pages/ClientDetailPage";
import ShippingPage from "./pages/ShippingPage";
import FinishedPage from "./pages/FinishedPage";
import ReportsPage from "./pages/ReportsPage";
import NotFound from "./pages/NotFound";
import AuthPage from "./pages/AuthPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <AuthProvider>
        <AppProvider>
          <BrowserRouter>
            <Routes>
              {/* Rota de autenticação */}
              <Route path="/auth" element={<AuthPage />} />
              
              {/* Rotas protegidas */}
              <Route element={<ProtectedRoute />}>
                <Route element={
                  <MainLayoutWithUser>
                    <Outlet />
                  </MainLayoutWithUser>
                }>
                  <Route path="/" element={<Index />} />
                  
                  {/* Product Routes */}
                  <Route path="/produtos" element={<ProductsPage />} />
                  <Route path="/produtos/novo" element={<NewProductPage />} />
                  
                  {/* Client Routes */}
                  <Route path="/clientes" element={<ClientsPage />} />
                  <Route path="/clientes/novo" element={<NewClientPage />} />
                  <Route path="/clientes/:clientId" element={<ClientDetailPage />} />
                  
                  {/* Shipping Routes */}
                  <Route path="/envio/:method" element={<ShippingPage />} />
                  <Route path="/finalizados" element={<FinishedPage />} />
                  
                  {/* Reports */}
                  <Route path="/relatorios" element={<ReportsPage />} />
                </Route>
              </Route>
              
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AppProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
