
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { Link } from "react-router-dom";
import { Plus, Users } from "lucide-react";
import ClientsList from "@/components/clients/ClientsList";

export default function ClientsPage() {
  const { clients } = useAppContext();
  
  // Filter out clients with all statuses completed
  const activeClients = clients.filter(
    client => !(client.paymentReceived && client.productReady && client.labelGenerated && client.productPosted && client.trackingFinalized)
  );
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-2 md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground">
            Gerencie seus clientes e suas compras
          </p>
        </div>
        <Button asChild>
          <Link to="/clientes/novo">
            <Plus className="h-4 w-4 mr-1" /> Cadastrar Cliente
          </Link>
        </Button>
      </div>
      
      <ClientsList 
        clients={activeClients}
        title="Clientes Ativos"
        description={`${activeClients.length} cliente${activeClients.length !== 1 ? 's' : ''} em processamento`}
      />
    </div>
  );
}
