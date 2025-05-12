
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAppContext } from "@/context/AppContext";
import { ArrowLeft, Calendar, Download, FilterIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";

export default function ReportsPage() {
  const { clients, getClientsByDateRange } = useAppContext();
  const [startDate, setStartDate] = useState<string>(
    format(new Date(new Date().setDate(new Date().getDate() - 7)), "yyyy-MM-dd")
  );
  const [endDate, setEndDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const [filteredClients, setFilteredClients] = useState(clients);
  const [isFiltered, setIsFiltered] = useState(false);
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };
  
  // Apply date filter
  const applyFilter = () => {
    const filtered = getClientsByDateRange(startDate, endDate);
    setFilteredClients(filtered);
    setIsFiltered(true);
  };
  
  // Reset filter
  const resetFilter = () => {
    setFilteredClients(clients);
    setIsFiltered(false);
  };
  
  // Use filtered clients or all clients
  const displayClients = isFiltered ? filteredClients : clients;
  
  // Calculate totals based on displayed clients
  const totalSales = displayClients.reduce((acc, client) => acc + client.totalAmount, 0);
  const totalCommissions = displayClients.reduce((acc, client) => acc + client.commission, 0);
  
  // Generate CSV export of clients and purchases
  const exportToCSV = () => {
    // Header row
    let csvContent = "Nome,Telefone,Método de Envio,Total,Comissão,Finalizado,Data de Cadastro\n";
    
    // Add client rows
    displayClients.forEach(client => {
      const isFinished = client.labelGenerated && client.productPosted && client.trackingFinalized;
      const createdDate = client.createdAt ? new Date(client.createdAt).toLocaleDateString('pt-BR') : '';
      
      csvContent += [
        `"${client.name}"`,
        `"${client.phone}"`,
        `"${client.shippingMethod}"`,
        `${client.totalAmount.toFixed(2)}`,
        `${client.commission.toFixed(2)}`,
        isFinished ? "Sim" : "Não",
        `"${createdDate}"`
      ].join(",") + "\n";
    });
    
    // Create download link
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `relatorio_vendas_${startDate}_a_${endDate}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
            <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
            <p className="text-muted-foreground">
              Visualize os relatórios de vendas e comissões
            </p>
          </div>
        </div>
        <Button onClick={exportToCSV} variant="outline" className="gap-1">
          <Download className="h-4 w-4" />
          <span>Exportar CSV</span>
        </Button>
      </div>
      
      {/* Date filter */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <FilterIcon className="h-5 w-5" />
            Filtrar por período
          </CardTitle>
          <CardDescription>
            Selecione um período para filtrar os dados do relatório
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="w-full sm:w-auto">
              <label htmlFor="start-date" className="text-sm font-medium mb-1 block">
                Data inicial
              </label>
              <div className="flex items-center">
                <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
            </div>
            
            <div className="w-full sm:w-auto">
              <label htmlFor="end-date" className="text-sm font-medium mb-1 block">
                Data final
              </label>
              <div className="flex items-center">
                <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={applyFilter}>
                Aplicar filtro
              </Button>
              {isFiltered && (
                <Button variant="outline" onClick={resetFilter}>
                  Limpar filtro
                </Button>
              )}
            </div>
          </div>
          
          {isFiltered && (
            <p className="mt-4 text-sm text-muted-foreground">
              {filteredClients.length} cliente(s) encontrado(s) no período de{" "}
              {new Date(startDate).toLocaleDateString("pt-BR")} a{" "}
              {new Date(endDate).toLocaleDateString("pt-BR")}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Resumo Financeiro</CardTitle>
            <CardDescription>
              {isFiltered 
                ? `Total de vendas e comissões de ${new Date(startDate).toLocaleDateString("pt-BR")} a ${new Date(endDate).toLocaleDateString("pt-BR")}` 
                : 'Total de vendas e comissões'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total de Vendas</p>
              <p className="text-3xl font-bold">{formatCurrency(totalSales)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total de Comissões (10%)</p>
              <p className="text-3xl font-bold text-secondary">{formatCurrency(totalCommissions)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Clientes Cadastrados</p>
              <p className="text-3xl font-bold">{displayClients.length}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Desempenho por Método de Envio</CardTitle>
            {isFiltered && (
              <CardDescription>
                Período: {new Date(startDate).toLocaleDateString("pt-BR")} a {new Date(endDate).toLocaleDateString("pt-BR")}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Método</TableHead>
                  <TableHead className="text-right">Clientes</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Comissão</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {["Betel", "Correios", "Retirada Tatuí"].map((method) => {
                  const methodClients = displayClients.filter(c => c.shippingMethod === method);
                  const methodTotal = methodClients.reduce((acc, c) => acc + c.totalAmount, 0);
                  const methodCommission = methodClients.reduce((acc, c) => acc + c.commission, 0);
                  
                  return (
                    <TableRow key={method}>
                      <TableCell className="font-medium">{method}</TableCell>
                      <TableCell className="text-right">{methodClients.length}</TableCell>
                      <TableCell className="text-right">{formatCurrency(methodTotal)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(methodCommission)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Vendas por Cliente</CardTitle>
          <CardDescription>
            {isFiltered 
              ? `Detalhamento das vendas no período selecionado` 
              : 'Detalhamento de todas as vendas'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Telefone</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead className="text-right">Produtos</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Comissão</TableHead>
                  <TableHead className="text-center">Finalizado</TableHead>
                  <TableHead>Data</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayClients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell className="font-medium">
                      <Link to={`/clientes/${client.id}`} className="hover:underline">
                        {client.name}
                      </Link>
                    </TableCell>
                    <TableCell>{client.phone}</TableCell>
                    <TableCell>{client.shippingMethod}</TableCell>
                    <TableCell className="text-right">{client.purchases.length}</TableCell>
                    <TableCell className="text-right">{formatCurrency(client.totalAmount)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(client.commission)}</TableCell>
                    <TableCell className="text-center">
                      {client.labelGenerated && client.productPosted && client.trackingFinalized ? "Sim" : "Não"}
                    </TableCell>
                    <TableCell>
                      {client.createdAt ? new Date(client.createdAt).toLocaleDateString('pt-BR') : ''}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
