
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { ShippingMethod } from "@/models/types";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import ClientsList from "@/components/clients/ClientsList";

export default function ShippingPage() {
  const { method } = useParams<{ method: string }>();
  const { getClientsByShippingMethod } = useAppContext();
  
  // Map route parameter to shipping method
  const shippingMethodMap: Record<string, ShippingMethod> = {
    betel: "Betel",
    correios: "Correios",
    tatui: "Retirada Tatuí"
  };
  
  const shippingMethod = shippingMethodMap[method || ""] as ShippingMethod;
  
  // Get clients by shipping method
  const clients = getClientsByShippingMethod(shippingMethod);
  
  // Filter clients that are not complete (all status fields are not true)
  const pendingClients = clients.filter(
    client => !(client.paymentReceived && client.productReady && client.labelGenerated && client.productPosted && client.trackingFinalized)
  );
  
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
            <h1 className="text-3xl font-bold tracking-tight">Envio: {shippingMethod}</h1>
            <p className="text-muted-foreground">
              Gerencie o status de envio dos seus pedidos
            </p>
          </div>
        </div>
        <Button asChild>
          <Link to="/clientes/novo">
            <Plus className="h-4 w-4 mr-1" /> Novo Cliente
          </Link>
        </Button>
      </div>
      
      <ClientsList 
        clients={pendingClients}
        showStatus={true}
        title={`Envios pendentes - ${shippingMethod}`}
        description={`${pendingClients.length} cliente${pendingClients.length !== 1 ? 's' : ''} com envio pendente`}
      />
    </div>
  );
}
