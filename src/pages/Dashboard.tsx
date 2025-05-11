
import DashboardCards from "@/components/dashboard/DashboardCards";
import ShippingStatusCards from "@/components/dashboard/ShippingStatusCards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppContext } from "@/context/AppContext";
import { Package, Plus, Users } from "lucide-react";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const { clients } = useAppContext();
  
  // Get the three most recent clients
  const recentClients = [...clients]
    .sort((a, b) => b.id.localeCompare(a.id))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-2 md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Gerencie suas vendas e acompanhe seus envios
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild className="gap-1">
            <Link to="/clientes/novo">
              <Users className="h-4 w-4" />
              <span>Novo Cliente</span>
            </Link>
          </Button>
          <Button asChild variant="outline" className="gap-1">
            <Link to="/produtos/novo">
              <Package className="h-4 w-4" />
              <span>Novo Produto</span>
            </Link>
          </Button>
        </div>
      </div>

      <DashboardCards />
      
      <ShippingStatusCards />
      
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Clientes Recentes</CardTitle>
              <CardDescription>
                {clients.length > 0 
                  ? "Últimos clientes cadastrados" 
                  : "Nenhum cliente cadastrado ainda"}
              </CardDescription>
            </div>
            {clients.length > 0 && (
              <Button asChild variant="ghost" size="sm">
                <Link to="/clientes">Ver todos</Link>
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {clients.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-muted-foreground mb-4">
                Você ainda não tem clientes cadastrados
              </p>
              <Button asChild>
                <Link to="/clientes/novo">
                  <Plus className="h-4 w-4 mr-1" /> Cadastrar Cliente
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentClients.map(client => (
                <Link 
                  key={client.id}
                  to={`/clientes/${client.id}`}
                  className="block"
                >
                  <div className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-md transition-colors">
                    <div>
                      <h3 className="font-medium">{client.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {client.phone}
                      </p>
                    </div>
                    <div className="text-sm text-right">
                      <p className="font-medium">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL'
                        }).format(client.totalAmount)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {client.purchases.length} produto{client.purchases.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
