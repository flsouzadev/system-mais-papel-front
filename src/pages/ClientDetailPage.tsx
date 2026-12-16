import ClientDetails from "@/components/clients/ClientDetails";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import NotFound from "./NotFound";

export default function ClientDetailPage() {
  const { clientId } = useParams<{ clientId: string }>();
  const { getClientById, isLoading } = useAppContext();
  const client = getClientById(clientId || "");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!client) {
    return <NotFound />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/clientes">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Detalhes do Cliente</h1>
      </div>

      <ClientDetails client={client} />
    </div>
  );
}
