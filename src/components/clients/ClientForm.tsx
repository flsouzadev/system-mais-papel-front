import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BetelDeliveryDay, ShippingMethod } from "@/models/types";
import { toast } from "sonner";
import MaskedPhoneInput from "./MaskedPhoneInput";
import ClientFilesUpload from "./ClientFilesUpload";
import ClientFilesList from "./ClientFilesList";
import CorreiosDetailsInputs from "./CorreiosDetailsInputs";

export default function ClientForm() {
  const navigate = useNavigate();
  const { clientId } = useParams<{ clientId: string }>();
  const { products, getClientById, addClient, updateClient } = useAppContext();
  
  // Form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("Betel");
  const [paymentReceived, setPaymentReceived] = useState(false);
  const [productReady, setProductReady] = useState(false);
  const [labelGenerated, setLabelGenerated] = useState(false);
  const [productPosted, setProductPosted] = useState(false);
  const [trackingFinalized, setTrackingFinalized] = useState(false);
  
  // Betel shipping details
  const [deliveryDay, setDeliveryDay] = useState<BetelDeliveryDay>("Segunda-feira");
  const [deliveryDate, setDeliveryDate] = useState("");
  
  // Correios shipping details
  const [correiosDetails, setCorreiosDetails] = useState({
    address: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
    cep: "",
    shippingCost: 0,
    packageHeight: 0,
    packageLength: 0,
    packageWidth: 0,
    packageWeight: 0
  });
  
  // Purchases
  const [purchases, setPurchases] = useState<Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
    observations?: string;
  }>>([{ productId: "", quantity: 1, unitPrice: 0 }]);
  
  // Load client data if editing
  useEffect(() => {
    if (clientId) {
      const client = getClientById(clientId);
      if (client) {
        setName(client.name);
        setPhone(client.phone);
        setShippingMethod(client.shippingMethod);
        setPaymentReceived(client.paymentReceived);
        setProductReady(client.productReady);
        setLabelGenerated(client.labelGenerated);
        setProductPosted(client.productPosted);
        setTrackingFinalized(client.trackingFinalized);
        
        // Set shipping details based on shipping method
        if (client.shippingMethod === "Betel" && client.shippingDetails) {
          const betelDetails = client.shippingDetails as any;
          setDeliveryDay(betelDetails.deliveryDay);
          setDeliveryDate(betelDetails.deliveryDate);
        } else if (client.shippingMethod === "Correios" && client.shippingDetails) {
          const correiosDetails = client.shippingDetails as any;
          setCorreiosDetails({
            address: correiosDetails.address || "",
            number: "",  // New field
            complement: "", // New field
            neighborhood: "", // New field
            city: correiosDetails.city || "",
            state: correiosDetails.state || "",
            cep: correiosDetails.cep || "",
            shippingCost: correiosDetails.shippingCost || 0,
            packageHeight: correiosDetails.packageHeight || 0,
            packageLength: correiosDetails.packageLength || 0,
            packageWidth: correiosDetails.packageWidth || 0,
            packageWeight: correiosDetails.packageWeight || 0
          });
        }
        
        // Set purchases
        if (client.purchases.length > 0) {
          setPurchases(client.purchases.map(p => ({
            productId: p.productId,
            quantity: p.quantity,
            unitPrice: p.unitPrice,
            observations: p.observations
          })));
        }
      }
    }
  }, [clientId, getClientById]);
  
  // Handle shipping method change
  const handleShippingMethodChange = (value: string) => {
    setShippingMethod(value as ShippingMethod);
  };
  
  // Handle purchase changes
  const handlePurchaseChange = (index: number, field: string, value: any) => {
    const updatedPurchases = [...purchases];
    
    if (field === "productId") {
      const product = products.find(p => p.id === value);
      if (product) {
        updatedPurchases[index] = {
          ...updatedPurchases[index],
          [field]: value,
          unitPrice: product.price
        };
      } else {
        updatedPurchases[index] = {
          ...updatedPurchases[index],
          [field]: value
        };
      }
    } else {
      updatedPurchases[index] = {
        ...updatedPurchases[index],
        [field]: value
      };
    }
    
    setPurchases(updatedPurchases);
  };
  
  // Add new purchase
  const handleAddPurchase = () => {
    setPurchases([...purchases, { productId: "", quantity: 1, unitPrice: 0 }]);
  };
  
  // Remove purchase
  const handleRemovePurchase = (index: number) => {
    if (purchases.length > 1) {
      const updatedPurchases = [...purchases];
      updatedPurchases.splice(index, 1);
      setPurchases(updatedPurchases);
    }
  };
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!name || !phone || !shippingMethod) {
      toast.error("Por favor, preencha todos os campos obrigatórios.");
      return;
    }
    
    // Validate purchases
    for (const purchase of purchases) {
      if (!purchase.productId || purchase.quantity <= 0 || purchase.unitPrice <= 0) {
        toast.error("Por favor, preencha corretamente todos os produtos.");
        return;
      }
    }
    
    try {
      // Prepare shipping details based on shipping method
      let shippingDetails: any = undefined;
      
      if (shippingMethod === "Betel") {
        shippingDetails = {
          deliveryDay,
          deliveryDate
        };
      } else if (shippingMethod === "Correios") {
        // Combine address with number, complement and neighborhood
        const fullAddress = `${correiosDetails.address}, ${correiosDetails.number}${
          correiosDetails.complement ? `, ${correiosDetails.complement}` : ''
        }${correiosDetails.neighborhood ? `, ${correiosDetails.neighborhood}` : ''}`;
        
        shippingDetails = {
          cep: correiosDetails.cep,
          address: fullAddress,
          city: correiosDetails.city,
          state: correiosDetails.state,
          shippingCost: correiosDetails.shippingCost,
          packageHeight: correiosDetails.packageHeight,
          packageLength: correiosDetails.packageLength,
          packageWidth: correiosDetails.packageWidth,
          packageWeight: correiosDetails.packageWeight
        };
      }
      
      if (clientId) {
        // Update existing client
        const client = getClientById(clientId);
        if (client) {
          await updateClient({
            ...client,
            name,
            phone,
            shippingMethod,
            paymentReceived,
            productReady,
            labelGenerated,
            productPosted,
            trackingFinalized,
            shippingDetails,
            purchases: purchases.map(p => ({
              ...p,
              id: client.purchases.find(cp => cp.productId === p.productId)?.id || "",
              clientId: client.id,
              productName: products.find(prod => prod.id === p.productId)?.name || ""
            }))
          });
          toast.success("Cliente atualizado com sucesso!");
        }
      } else {
        // Add new client
        await addClient(
          {
            name,
            phone,
            shippingMethod,
            paymentReceived,
            productReady,
            labelGenerated,
            productPosted,
            trackingFinalized,
            shippingDetails,
            createdAt: new Date().toISOString() // Corrigido aqui
          },
          purchases
        );
        toast.success("Cliente adicionado com sucesso!");
      }
      
      // Navigate back to clients list
      navigate("/clientes");
    } catch (error) {
      toast.error("Erro ao salvar cliente. Por favor, tente novamente.");
      console.error(error);
    }
  };
  
  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                placeholder="Nome do cliente"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="phone">Telefone</Label>
              <MaskedPhoneInput
                id="phone"
                value={phone}
                onChange={setPhone}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            
            <div>
              <Label htmlFor="shipping-method">Método de Envio</Label>
              <Select
                value={shippingMethod}
                onValueChange={handleShippingMethodChange}
              >
                <SelectTrigger id="shipping-method">
                  <SelectValue placeholder="Selecione o método de envio" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Betel">Betel</SelectItem>
                  <SelectItem value="Correios">Correios</SelectItem>
                  <SelectItem value="Retirada Tatuí">Retirada Tatuí</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Shipping details based on shipping method */}
            {shippingMethod === "Betel" && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="delivery-day">Dia de Entrega</Label>
                  <Select
                    value={deliveryDay}
                    onValueChange={(value) => setDeliveryDay(value as BetelDeliveryDay)}
                  >
                    <SelectTrigger id="delivery-day">
                      <SelectValue placeholder="Selecione o dia de entrega" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Segunda-feira">Segunda-feira</SelectItem>
                      <SelectItem value="Terça-feira">Terça-feira</SelectItem>
                      <SelectItem value="Quarta-feira">Quarta-feira</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="delivery-date">Data de Entrega</Label>
                  <Input
                    id="delivery-date"
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                  />
                </div>
              </div>
            )}
            
            {shippingMethod === "Correios" && (
              <CorreiosDetailsInputs
                value={correiosDetails}
                onChange={(changes) => setCorreiosDetails({ ...correiosDetails, ...changes })}
              />
            )}
            
            <div className="space-y-2">
              <Label>Status</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="payment-received"
                    checked={paymentReceived}
                    onCheckedChange={(checked) => setPaymentReceived(checked === true)}
                  />
                  <Label htmlFor="payment-received">Pagamento Recebido</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="product-ready"
                    checked={productReady}
                    onCheckedChange={(checked) => setProductReady(checked === true)}
                  />
                  <Label htmlFor="product-ready">Produto Pronto</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="label-generated"
                    checked={labelGenerated}
                    onCheckedChange={(checked) => setLabelGenerated(checked === true)}
                  />
                  <Label htmlFor="label-generated">Etiqueta Gerada</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="product-posted"
                    checked={productPosted}
                    onCheckedChange={(checked) => setProductPosted(checked === true)}
                  />
                  <Label htmlFor="product-posted">Produto Postado</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="tracking-finalized"
                    checked={trackingFinalized}
                    onCheckedChange={(checked) => setTrackingFinalized(checked === true)}
                  />
                  <Label htmlFor="tracking-finalized">Rastreio Finalizado</Label>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Produtos</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddPurchase}
                >
                  Adicionar Produto
                </Button>
              </div>
              
              {purchases.map((purchase, index) => (
                <div key={index} className="space-y-2 p-3 border rounded-md">
                  <div className="flex items-center justify-between">
                    <Label>Produto {index + 1}</Label>
                    {purchases.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemovePurchase(index)}
                      >
                        Remover
                      </Button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <Label htmlFor={`product-${index}`}>Produto</Label>
                      <Select
                        value={purchase.productId}
                        onValueChange={(value) => handlePurchaseChange(index, "productId", value)}
                      >
                        <SelectTrigger id={`product-${index}`}>
                          <SelectValue placeholder="Selecione um produto" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} - R$ {product.price.toFixed(2)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor={`quantity-${index}`}>Quantidade</Label>
                      <Input
                        id={`quantity-${index}`}
                        type="number"
                        min="1"
                        value={purchase.quantity}
                        onChange={(e) => handlePurchaseChange(index, "quantity", parseInt(e.target.value))}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor={`price-${index}`}>Preço Unitário</Label>
                      <Input
                        id={`price-${index}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={purchase.unitPrice}
                        onChange={(e) => handlePurchaseChange(index, "unitPrice", parseFloat(e.target.value))}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor={`observations-${index}`}>Observações</Label>
                      <Textarea
                        id={`observations-${index}`}
                        placeholder="Observações sobre o produto"
                        value={purchase.observations || ""}
                        onChange={(e) => handlePurchaseChange(index, "observations", e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* File upload section */}
            <div className="space-y-2">
              <Label>Anexos</Label>
              <ClientFilesUpload clientId={clientId} />
              {clientId && <ClientFilesList clientId={clientId} />}
            </div>
          </div>
          
          <Button type="submit" className="w-full">
            {clientId ? "Atualizar Cliente" : "Cadastrar Cliente"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
