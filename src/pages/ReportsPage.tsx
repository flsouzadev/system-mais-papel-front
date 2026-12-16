import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/context/AuthContext";
import { reportsApi } from "@/api/endpoints";
import { toShippingMethodLabel } from "@/api/mappers";
import { ApiError } from "@/api/client";
import { ArrowLeft, Calendar, Download, FilterIcon, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format, subDays } from "date-fns";
import { toast } from "sonner";

const todayIso = () => format(new Date(), "yyyy-MM-dd");
const defaultStartIso = () => format(subDays(new Date(), 7), "yyyy-MM-dd");

function formatDateBr(value?: string) {
  if (!value) return "";
  const [year, month, day] = value.slice(0, 10).split("-");
  return day && month && year ? `${day}/${month}/${year}` : value;
}

export default function ReportsPage() {
  const { user } = useAuth();
  const [startDate, setStartDate] = useState<string>(defaultStartIso());
  const [endDate, setEndDate] = useState<string>(todayIso());
  const [appliedRange, setAppliedRange] = useState({
    from: defaultStartIso(),
    to: todayIso(),
  });
  const [isFiltered, setIsFiltered] = useState(false);

  const reportQuery = useQuery({
    queryKey: ["report", user?.id, appliedRange.from, appliedRange.to],
    queryFn: () => reportsApi.get(appliedRange.from, appliedRange.to),
    enabled: !!user,
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const applyFilter = () => {
    if (!startDate || !endDate) {
      toast.error("Informe a data inicial e a data final");
      return;
    }
    if (startDate > endDate) {
      toast.error("A data inicial não pode ser posterior à data final");
      return;
    }
    setAppliedRange({ from: startDate, to: endDate });
    setIsFiltered(true);
  };

  const resetFilter = () => {
    const from = defaultStartIso();
    const to = todayIso();
    setStartDate(from);
    setEndDate(to);
    setAppliedRange({ from, to });
    setIsFiltered(false);
  };

  const exportToCSV = async () => {
    try {
      const { blob, filename } = await reportsApi.downloadCsv(
        appliedRange.from,
        appliedRange.to
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Erro ao exportar CSV");
    }
  };

  if (reportQuery.isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (reportQuery.isError || !reportQuery.data) {
    const message =
      reportQuery.error instanceof ApiError
        ? reportQuery.error.message
        : "Erro ao carregar o relatório";
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <p className="text-center text-muted-foreground">{message}</p>
      </div>
    );
  }

  const report = reportQuery.data;
  const summary = report.summary ?? {};
  const byShippingMethod = report.byShippingMethod ?? [];
  const clients = report.clients ?? [];
  const periodLabel = `${formatDateBr(report.from)} a ${formatDateBr(report.to)}`;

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
              <Button onClick={applyFilter}>Aplicar filtro</Button>
              {isFiltered && (
                <Button variant="outline" onClick={resetFilter}>
                  Limpar filtro
                </Button>
              )}
            </div>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            {clients.length} cliente(s) encontrado(s) no período de {periodLabel}
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Resumo Financeiro</CardTitle>
            <CardDescription>
              Total de vendas e comissões de {periodLabel}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total de Vendas</p>
              <p className="text-3xl font-bold">{formatCurrency(summary.totalSales ?? 0)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total de Comissões (8%)</p>
              <p className="text-3xl font-bold text-secondary">
                {formatCurrency(summary.totalCommissions ?? 0)}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Clientes Cadastrados</p>
              <p className="text-3xl font-bold">{summary.clients ?? clients.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Desempenho por Método de Envio</CardTitle>
            <CardDescription>Período: {periodLabel}</CardDescription>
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
                {byShippingMethod.map((method) => (
                  <TableRow key={method.method}>
                    <TableCell className="font-medium">
                      {toShippingMethodLabel(method.method)}
                    </TableCell>
                    <TableCell className="text-right">{method.clients ?? 0}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(method.totalSales ?? 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(method.totalCommissions ?? 0)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vendas por Cliente</CardTitle>
          <CardDescription>Detalhamento das vendas no período selecionado</CardDescription>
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
                {clients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell className="font-medium">
                      <Link to={`/clientes/${client.id}`} className="hover:underline">
                        {client.name}
                      </Link>
                    </TableCell>
                    <TableCell>{client.phone}</TableCell>
                    <TableCell>{toShippingMethodLabel(client.shippingMethod)}</TableCell>
                    <TableCell className="text-right">{client.purchaseCount ?? 0}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(client.totalAmount ?? 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(client.commission ?? 0)}
                    </TableCell>
                    <TableCell className="text-center">
                      {client.finished ? "Sim" : "Não"}
                    </TableCell>
                    <TableCell>{formatDateBr(client.createdAt)}</TableCell>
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
