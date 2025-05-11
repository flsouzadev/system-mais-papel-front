
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ClientsList from "@/components/clients/ClientsList";

export default function FinishedPage() {
  const { getFinishedClients } = useAppContext();
  
  // Get finished clients (all status fields are true)
  const finishedClients = getFinishedClients();
  
  // Calculate total commission
  const totalCommission = finishedClients.reduce(
    (total, client) => total + client.commission,
    0
  );
  
  const formattedCommission = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(totalCommission);
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-2 md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Envios Finalizados</h1>
            <p className="text-muted-foreground">
              Clientes com todos os status de envio concluídos
            </p>
          </div>
        </div>
      </div>
      
      <div className="bg-secondary/10 border border-secondary/20 rounded-lg p-4">
        <div className="flex flex-col md:flex-row gap-2 justify-between">
          <div>
            <h2 className="text-lg font-semibold">Total de Comissão</h2>
            <p className="text-muted-foreground">
              10% do valor total das vendas finalizadas
            </p>
          </div>
          <div className="text-2xl font-bold text-secondary">
            {formattedCommission}
          </div>
        </div>
      </div>
      
      <ClientsList 
        clients={finishedClients}
        title="Envios Finalizados"
        description={`${finishedClients.length} cliente${finishedClients.length !== 1 ? 's' : ''} com envio finalizado`}
      />
    </div>
  );
}
