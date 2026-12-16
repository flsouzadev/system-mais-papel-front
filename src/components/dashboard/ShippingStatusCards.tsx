
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppContext } from "@/context/AppContext";
import { Progress } from "@/components/ui/progress";
import { ShippingMethod } from "@/models/types";
import { Link } from "react-router-dom";

export default function ShippingStatusCards() {
  const { clients, getClientsByShippingMethod } = useAppContext();
  
  const shippingMethods: { 
    label: string; 
    value: ShippingMethod; 
    route: string;
    color: string;
  }[] = [
    { label: "Betel", value: "Betel", route: "/envio/betel", color: "bg-primary" },
    { label: "Correios", value: "Correios", route: "/envio/correios", color: "bg-secondary" },
    { label: "Retirada Tatuí", value: "Retirada Tatuí", route: "/envio/tatui", color: "bg-accent" }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {shippingMethods.map((method) => {
        const methodClients = getClientsByShippingMethod(method.value);
        const total = methodClients.length;
        const pendingCount = methodClients.filter(
          client => !(client.paymentReceived && client.productReady && client.labelGenerated && client.productPosted && client.trackingFinalized)
        ).length;
        const completedCount = total - pendingCount;
        const completionRate = total > 0 ? Math.round((completedCount / total) * 100) : 0;
        
        return (
          <Link to={method.route} key={method.value}>
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle>{method.label}</CardTitle>
                <CardDescription>
                  {total} cliente{total !== 1 ? 's' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Progress value={completionRate} className={method.color} />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{pendingCount} pendentes</span>
                  <span>{completedCount} finalizados</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
