
import { useState, useEffect } from "react";
import { useAppContext } from "@/context/AppContext";
import { ClientWithDetails, BetelShippingDetails, CorreiosShippingDetails } from "@/models/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { isFinishedClient } from "@/api/mappers";

interface ClientDetailsProps {
  client: ClientWithDetails;
}

export default function ClientDetails({ client }: ClientDetailsProps) {
  const { updateStatus } = useAppContext();
  const navigate = useNavigate();
  
  // Local state to manage checkbox changes
  const [paymentReceived, setPaymentReceived] = useState(client.paymentReceived || false);
  const [productReady, setProductReady] = useState(client.productReady || false);
  const [labelGenerated, setLabelGenerated] = useState(client.labelGenerated || false);
  const [productPosted, setProductPosted] = useState(client.productPosted || false);
  const [trackingFinalized, setTrackingFinalized] = useState(client.trackingFinalized || false);
  const [hasChanges, setHasChanges] = useState(false);

  // Track changes to checkboxes
  useEffect(() => {
    const changed = 
      paymentReceived !== (client.paymentReceived || false) || 
      productReady !== (client.productReady || false) || 
      labelGenerated !== (client.labelGenerated || false) || 
      productPosted !== (client.productPosted || false) || 
      trackingFinalized !== (client.trackingFinalized || false);
    
    setHasChanges(changed);
  }, [paymentReceived, productReady, labelGenerated, productPosted, trackingFinalized, client]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const handleStatusUpdate = async () => {
    const updatedClient = {
      ...client,
      paymentReceived,
      productReady,
      labelGenerated,
      productPosted,
      trackingFinalized
    };

    try {
      await updateStatus(client.id, {
        version: client.version ?? 0,
        paymentReceived,
        productReady,
        labelGenerated,
        productPosted,
        trackingFinalized,
      });
    } catch {
      // O toast de erro (inclusive 409 de versão) é exibido pelo AppContext.
      return;
    }

    if (isFinishedClient(updatedClient)) {
      navigate("/finalizados");
    } else {
      navigate(`/envio/${
        updatedClient.shippingMethod === "Betel" ? "betel" :
        updatedClient.shippingMethod === "Correios" ? "correios" : "tatui"
      }`);
    }
  };

  // Get shipping method badge color
  const getShippingBadgeVariant = (method: string) => {
    switch (method) {
      case "Betel": return "default";
      case "Correios": return "secondary";
      case "Retirada Tatuí": return "outline";
      default: return "default";
    }
  };

  // Render address details based on shipping method
  const renderShippingDetails = () => {
    if (!client.shippingDetails) return null;

    if (client.shippingMethod === "Correios") {
      const details = client.shippingDetails as CorreiosShippingDetails;
      return (
        <div className="mt-4 space-y-3 border rounded-md p-4">
          <h4 className="font-medium">Endereço para Envio</h4>
          <div className="grid gap-1 text-sm">
            <p><span className="font-medium">CEP:</span> {details.cep}</p>
            <p><span className="font-medium">Endereço:</span> {details.address}</p>
            <p><span className="font-medium">Cidade:</span> {details.city}</p>
            <p><span className="font-medium">Estado:</span> {details.state}</p>
            <p><span className="font-medium">Custo de envio:</span> {formatCurrency(details.shippingCost)}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-2">
            <div>
              <h5 className="text-sm font-medium">Dimensões</h5>
              <div className="grid gap-1 text-sm mt-1">
                <p><span className="font-medium">Altura:</span> {details.packageHeight} cm</p>
                <p><span className="font-medium">Comprimento:</span> {details.packageLength} cm</p>
                <p><span className="font-medium">Largura:</span> {details.packageWidth} cm</p>
              </div>
            </div>
            <div>
              <h5 className="text-sm font-medium">Peso</h5>
              <p className="text-sm mt-1"><span className="font-medium">Peso:</span> {details.packageWeight} kg</p>
            </div>
          </div>
        </div>
      );
    } else if (client.shippingMethod === "Betel") {
      const details = client.shippingDetails as BetelShippingDetails;
      return (
        <div className="mt-4 space-y-3 border rounded-md p-4">
          <h4 className="font-medium">Informações para Entrega Betel</h4>
          <div className="grid gap-1 text-sm">
            <p><span className="font-medium">Dia da Entrega:</span> {details.deliveryDay}</p>
            <p><span className="font-medium">Data da Entrega:</span> {details.deliveryDate}</p>
          </div>
        </div>
      );
    }
    
    return null;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>{client.name}</span>
            <Badge variant={getShippingBadgeVariant(client.shippingMethod)}>
              {client.shippingMethod}
            </Badge>
          </CardTitle>
          <CardDescription>
            Telefone: {client.phone}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* New status checkboxes in sequence */}
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="paymentReceived" 
                checked={paymentReceived}
                onCheckedChange={(checked) => setPaymentReceived(checked === true)}
              />
              <label htmlFor="paymentReceived" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Pedido Pago
              </label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="productReady" 
                checked={productReady}
                disabled={!paymentReceived}
                onCheckedChange={(checked) => setProductReady(checked === true)}
              />
              <label 
                htmlFor="productReady" 
                className={`text-sm font-medium leading-none ${!paymentReceived ? 'text-muted-foreground' : ''} peer-disabled:cursor-not-allowed peer-disabled:opacity-70`}
              >
                Produto Pronto
              </label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="labelGenerated" 
                checked={labelGenerated}
                disabled={!paymentReceived || !productReady}
                onCheckedChange={(checked) => setLabelGenerated(checked === true)}
              />
              <label 
                htmlFor="labelGenerated" 
                className={`text-sm font-medium leading-none ${!paymentReceived || !productReady ? 'text-muted-foreground' : ''} peer-disabled:cursor-not-allowed peer-disabled:opacity-70`}
              >
                Etiqueta Gerada
              </label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="productPosted" 
                checked={productPosted}
                disabled={!paymentReceived || !productReady || !labelGenerated}
                onCheckedChange={(checked) => setProductPosted(checked === true)}
              />
              <label 
                htmlFor="productPosted" 
                className={`text-sm font-medium leading-none ${!paymentReceived || !productReady || !labelGenerated ? 'text-muted-foreground' : ''} peer-disabled:cursor-not-allowed peer-disabled:opacity-70`}
              >
                Produto Postado
              </label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="trackingFinalized" 
                checked={trackingFinalized}
                disabled={!paymentReceived || !productReady || !labelGenerated || !productPosted}
                onCheckedChange={(checked) => setTrackingFinalized(checked === true)}
              />
              <label 
                htmlFor="trackingFinalized" 
                className={`text-sm font-medium leading-none ${!paymentReceived || !productReady || !labelGenerated || !productPosted ? 'text-muted-foreground' : ''} peer-disabled:cursor-not-allowed peer-disabled:opacity-70`}
              >
                Rastreio Finalizado
              </label>
            </div>
          </div>
          
          {/* Display Shipping Details */}
          {renderShippingDetails()}
          
          <div>
            <h3 className="font-semibold mb-2">Produtos comprados</h3>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produto</TableHead>
                    <TableHead className="text-right">Qtd.</TableHead>
                    <TableHead className="text-right">Preço Unit.</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {client.purchases.map((purchase) => (
                    <TableRow key={purchase.id}>
                      <TableCell className="font-medium">
                        {purchase.productName}
                        {purchase.observations && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Observações: {purchase.observations}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-right">{purchase.quantity}</TableCell>
                      <TableCell className="text-right">{formatCurrency(purchase.unitPrice)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(purchase.quantity * purchase.unitPrice)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-1">
              <p className="text-sm font-medium">Total do pedido</p>
              <p className="text-xl font-semibold">{formatCurrency(client.totalAmount)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Comissão (8%)</p>
              <p className="text-xl font-semibold text-secondary">{formatCurrency(client.commission)}</p>
            </div>
          </div>
        </CardContent>
        
        <CardFooter className="flex justify-between">
          <Button 
            variant="outline" 
            onClick={() => navigate(-1)}
          >
            Voltar
          </Button>
          <Button 
            onClick={handleStatusUpdate}
            disabled={!hasChanges}
          >
            Salvar Alterações
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
