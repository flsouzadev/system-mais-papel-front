
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppContext } from "@/context/AppContext";
import { Package, Users, Truck, CheckSquare } from "lucide-react";
import { Link } from "react-router-dom";

export default function DashboardCards() {
  const { products, clients, getFinishedClients } = useAppContext();
  const finishedClients = getFinishedClients();
  
  // Calculate total sales and commissions
  const totalSales = clients.reduce((acc, client) => acc + client.totalAmount, 0);
  const totalCommissions = clients.reduce((acc, client) => acc + client.commission, 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const cards = [
    {
      title: "Total de Produtos",
      value: products.length.toString(),
      description: "Produtos cadastrados",
      icon: <Package className="h-5 w-5" />,
      link: "/produtos"
    },
    {
      title: "Total de Clientes",
      value: clients.length.toString(),
      description: "Clientes cadastrados",
      icon: <Users className="h-5 w-5" />,
      link: "/clientes"
    },
    {
      title: "Vendas Totais",
      value: formatCurrency(totalSales),
      description: "Em todos os pedidos",
      icon: <Truck className="h-5 w-5" />,
      link: "/relatorios"
    },
    {
      title: "Envios Finalizados",
      value: finishedClients.length.toString(),
      description: `${formatCurrency(totalCommissions)} em comissões`,
      icon: <CheckSquare className="h-5 w-5" />,
      link: "/finalizados"
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, i) => (
        <Link to={card.link} key={i}>
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
              <div className="p-1 bg-muted rounded-md">
                {card.icon}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.description}</p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
