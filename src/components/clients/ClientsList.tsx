import { useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { Link } from "react-router-dom";
import { ClientWithDetails } from "@/models/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Pencil } from "lucide-react";

interface ClientsListProps {
  clients: ClientWithDetails[];
  showStatus?: boolean;
  title: string;
  description?: string;
}

export default function ClientsList({ clients, showStatus = false, title, description }: ClientsListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const { deleteClient } = useAppContext();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  // Filter clients by search term
  const filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.phone.includes(searchTerm)
  );

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Função de deletar cliente
  const handleDelete = async (clientId: string) => {
    await deleteClient(clientId);
    setConfirmId(null);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle className="text-xl md:text-2xl">{title}</CardTitle>
              <CardDescription className="text-sm md:text-base">
                {description || `${filteredClients.length} cliente${filteredClients.length !== 1 ? 's' : ''} no total`}
              </CardDescription>
            </div>
            <div className="relative w-full max-w-xs md:max-w-[250px]">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar cliente..."
                className="pl-8 w-full text-base rounded-lg"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredClients.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {searchTerm ? "Nenhum cliente encontrado com esse termo." : "Nenhum cliente cadastrado ainda."}
            </p>
          ) : (
            <div className="overflow-x-auto max-w-full" style={{ WebkitOverflowScrolling: "touch" }}>
              <Table className="min-w-[600px] md:min-w-full text-sm md:text-base">
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Telefone</TableHead>
                    {showStatus && (
                      <>
                        <TableHead className="hidden xl:table-cell">Pago</TableHead>
                        <TableHead className="hidden xl:table-cell">Pronto</TableHead>
                        <TableHead className="hidden xl:table-cell">Etiqueta</TableHead>
                        <TableHead className="hidden xl:table-cell">Postado</TableHead>
                        <TableHead className="hidden xl:table-cell">Finalizado</TableHead>
                      </>
                    )}
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredClients.map((client) => (
                    <TableRow key={client.id} className="hover:bg-muted transition-colors">
                      <TableCell className="font-medium">{client.name}</TableCell>
                      <TableCell>{client.phone}</TableCell>
                      
                      {showStatus && (
                        <>
                          <TableCell className="hidden xl:table-cell">
                            <Badge variant={client.paymentReceived ? "secondary" : "outline"}>
                              {client.paymentReceived ? "Sim" : "Não"}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden xl:table-cell">
                            <Badge variant={client.productReady ? "secondary" : "outline"}>
                              {client.productReady ? "Sim" : "Não"}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden xl:table-cell">
                            <Badge variant={client.labelGenerated ? "secondary" : "outline"}>
                              {client.labelGenerated ? "Sim" : "Não"}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden xl:table-cell">
                            <Badge variant={client.productPosted ? "secondary" : "outline"}>
                              {client.productPosted ? "Sim" : "Não"}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden xl:table-cell">
                            <Badge variant={client.trackingFinalized ? "secondary" : "outline"}>
                              {client.trackingFinalized ? "Sim" : "Não"}
                            </Badge>
                          </TableCell>
                        </>
                      )}
                      
                      <TableCell className="text-right">
                        {formatCurrency(client.totalAmount)}
                      </TableCell>
                      <TableCell className="flex gap-2 justify-end items-center">
                        {/* Botão Editar (ícone lápis) */}
                        <Button
                          variant="ghost"
                          size="icon"
                          asChild
                          className="text-primary p-2 md:p-2"
                          aria-label="Editar"
                        >
                          <Link to={`/clientes/${client.id}`} className="flex items-center">
                            <Pencil className="h-5 w-5" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Excluir"
                          onClick={() => setConfirmId(client.id)}
                          className="text-red-500 p-2 md:p-2"
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      <Dialog open={!!confirmId} onOpenChange={() => setConfirmId(null)}>
        <DialogContent>
          <DialogTitle>Excluir Cliente</DialogTitle>
          <DialogDescription>
            Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita.
          </DialogDescription>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmId(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={() => confirmId && handleDelete(confirmId)}>
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
