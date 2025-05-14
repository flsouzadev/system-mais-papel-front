import { useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { X, Plus, Package, MapPin, Calendar } from "lucide-react";
import { BetelDeliveryDay, ShippingMethod } from "@/models/types";
import { useNavigate } from "react-router-dom";

const formSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  phone: z.string().min(8, "Telefone inválido"),
  shippingMethod: z.enum(["Betel", "Correios", "Retirada Tatuí"] as const),
  purchases: z.array(
    z.object({
      productId: z.string().min(1, "Produto é obrigatório"),
      quantity: z.string().refine(val => !isNaN(Number(val)) && Number(val) > 0, "Quantidade deve ser um número positivo"),
      unitPrice: z.number(),
      observations: z.string().optional()
    })
  ).min(1, "Selecione pelo menos um produto"),
  // Correios shipping details
  cep: z.string().optional(),
  address: z.string().optional(),
  number: z.string().optional(),        // NOVO campo
  complement: z.string().optional(),    // NOVO campo
  neighborhood: z.string().optional(),  // NOVO campo
  city: z.string().optional(),
  state: z.string().optional(),
  shippingCost: z.string().optional(),
  packageHeight: z.string().optional(),
  packageLength: z.string().optional(),
  packageWidth: z.string().optional(),
  packageWeight: z.string().optional(),
  // Betel shipping details
  deliveryDay: z.enum(["Segunda-feira", "Terça-feira", "Quarta-feira"] as const).optional(),
  deliveryDate: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function ClientForm() {
  const { products, addClient } = useAppContext();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetchingCep, setIsFetchingCep] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      shippingMethod: "Betel" as ShippingMethod,
      purchases: [{ productId: "", quantity: "1", unitPrice: 0, observations: "" }],
      cep: "",
      address: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "",
      shippingCost: "",
      packageHeight: "",
      packageLength: "",
      packageWidth: "",
      packageWeight: "",
      deliveryDay: "Segunda-feira" as BetelDeliveryDay,
      deliveryDate: ""
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "purchases"
  });

  const shippingMethod = form.watch("shippingMethod");

  // Update unit price when product changes
  const handleProductChange = (index: number, productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      const currentPurchases = form.getValues("purchases");
      currentPurchases[index].unitPrice = product.price;
      form.setValue("purchases", currentPurchases);
    }
  };

  // Fetch address from CEP
  const fetchAddressByCep = async (cep: string) => {
    if (!cep || cep.length < 8) return;
    
    setIsFetchingCep(true);
    try {
      const formattedCep = cep.replace(/\D/g, '');
      const response = await fetch(`https://viacep.com.br/ws/${formattedCep}/json/`);
      const data = await response.json();
      
      if (!data.erro) {
        form.setValue("address", `${data.logradouro}${data.complemento ? `, ${data.complemento}` : ''}`);
        form.setValue("city", data.localidade);
        form.setValue("state", data.uf);
      } else {
        toast.error("CEP não encontrado");
      }
    } catch (error) {
      console.error("Error fetching CEP:", error);
      toast.error("Erro ao buscar o CEP");
    } finally {
      setIsFetchingCep(false);
    }
  };

  const onSubmit = (data: FormValues) => {
    setIsSubmitting(true);

    // Parse quantities from string to number
    const purchases = data.purchases.map(purchase => ({
      productId: purchase.productId,
      quantity: parseInt(purchase.quantity),
      unitPrice: purchase.unitPrice,
      observations: purchase.observations || ""
    }));

    // Create shipping details based on shipping method
    let shippingDetails = undefined;
    
    if (data.shippingMethod === 'Correios') {
      shippingDetails = {
        cep: data.cep || '',
        address: data.address || '',
        number: data.number || '',
        complement: data.complement || '',
        neighborhood: data.neighborhood || '',
        city: data.city || '',
        state: data.state || '',
        shippingCost: data.shippingCost ? parseFloat(data.shippingCost) : 0,
        packageHeight: data.packageHeight ? parseFloat(data.packageHeight) : 0,
        packageLength: data.packageLength ? parseFloat(data.packageLength) : 0,
        packageWidth: data.packageWidth ? parseFloat(data.packageWidth) : 0,
        packageWeight: data.packageWeight ? parseFloat(data.packageWeight) : 0,
      };
    } else if (data.shippingMethod === 'Betel') {
      shippingDetails = {
        deliveryDay: data.deliveryDay as BetelDeliveryDay,
        deliveryDate: data.deliveryDate || '',
      };
    }

    // Set the current date and time as the creation date
    const now = new Date();

    // Add client with parsed data and current date
    addClient(
      {
        name: data.name,
        phone: data.phone,
        shippingMethod: data.shippingMethod,
        paymentReceived: true, // Default to true as mentioned by user
        productReady: false,
        labelGenerated: false,
        productPosted: false,
        trackingFinalized: false,
        shippingDetails,
        createdAt: now.toISOString(), // Use current date/time
      },
      purchases
    );

    // Reset form and show success toast
    toast.success("Cliente cadastrado com sucesso");
    setIsSubmitting(false);
    
    // Navigate based on shipping method
    navigate(`/envio/${
      data.shippingMethod === "Betel" ? "betel" : 
      data.shippingMethod === "Correios" ? "correios" : "tatui"
    }`);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Cadastrar Cliente</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome do cliente</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Nome completo" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefone</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="(00) 00000-0000" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="shippingMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Método de envio</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o método de envio" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Betel">Betel</SelectItem>
                      <SelectItem value="Correios">Correios</SelectItem>
                      <SelectItem value="Retirada Tatuí">Retirada Tatuí</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {shippingMethod === 'Correios' && (
              <div className="space-y-4 border rounded-lg p-4 bg-slate-50">
                <h3 className="font-medium flex items-center gap-2">
                  <MapPin className="h-5 w-5" /> 
                  Informações para Correios
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="cep"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CEP</FormLabel>
                        <div className="flex gap-2">
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="00000-000" 
                              onChange={(e) => {
                                field.onChange(e);
                                if (e.target.value.length >= 8) {
                                  fetchAddressByCep(e.target.value);
                                }
                              }}
                            />
                          </FormControl>
                          <Button 
                            type="button" 
                            variant="outline"
                            onClick={() => fetchAddressByCep(field.value)}
                            disabled={isFetchingCep || !field.value}
                          >
                            Buscar
                          </Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Endereço (Rua)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Rua" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="number"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Número</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Número" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="complement"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Complemento</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Complemento" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="neighborhood"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bairro</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Bairro" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cidade</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Cidade" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Estado</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="UF" maxLength={2} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <h3 className="font-medium flex items-center gap-2 pt-2">
                  <Package className="h-5 w-5" /> 
                  Dimensões da Caixa
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <FormField
                    control={form.control}
                    name="packageHeight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Altura (cm)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" min="0" placeholder="0" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="packageLength"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Comprimento (cm)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" min="0" placeholder="0" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="packageWidth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Largura (cm)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" min="0" placeholder="0" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="packageWeight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Peso (kg)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" step="0.1" min="0" placeholder="0" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                    control={form.control}
                    name="shippingCost"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preço do Frete (R$)</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="number" 
                            step="0.01" 
                            min="0"
                            placeholder="0.00" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
              </div>
            )}

            {shippingMethod === 'Betel' && (
              <div className="space-y-4 border rounded-lg p-4 bg-slate-50">
                <h3 className="font-medium flex items-center gap-2">
                  <Calendar className="h-5 w-5" /> 
                  Informações para entrega Betel
                </h3>
                
                <FormField
                  control={form.control}
                  name="deliveryDay"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Dia de entrega semanal</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-col space-y-1"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="Segunda-feira" id="segunda" />
                            <FormLabel htmlFor="segunda" className="font-normal">
                              Segunda-feira
                            </FormLabel>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="Terça-feira" id="terca" />
                            <FormLabel htmlFor="terca" className="font-normal">
                              Terça-feira
                            </FormLabel>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="Quarta-feira" id="quarta" />
                            <FormLabel htmlFor="quarta" className="font-normal">
                              Quarta-feira
                            </FormLabel>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="deliveryDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de entrega</FormLabel>
                      <FormControl>
                        <Input {...field} type="date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium">Produtos comprados</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ productId: "", quantity: "1", unitPrice: 0, observations: "" })}
                >
                  <Plus className="h-4 w-4 mr-1" /> Adicionar produto
                </Button>
              </div>

              {fields.length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  Adicione pelo menos um produto
                </p>
              )}

              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-1 gap-2 items-end mb-6 border-b pb-4">
                  <div className="grid grid-cols-[1fr_auto_auto] gap-2 items-end mb-3">
                    <div className="space-y-2">
                      <FormField
                        control={form.control}
                        name={`purchases.${index}.productId`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className={index !== 0 ? "sr-only" : undefined}>
                              Produto
                            </FormLabel>
                            <Select
                              onValueChange={(value) => {
                                field.onChange(value);
                                handleProductChange(index, value);
                              }}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione um produto" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {products.map(product => (
                                  <SelectItem key={product.id} value={product.id}>
                                    {product.name} - R$ {product.price.toFixed(2)}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-2 w-20">
                      <FormField
                        control={form.control}
                        name={`purchases.${index}.quantity`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className={index !== 0 ? "sr-only" : undefined}>
                              Qtd.
                            </FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                type="number" 
                                min="1" 
                                onChange={(e) => {
                                  // Allow only positive integers
                                  const value = e.target.value.replace(/[^0-9]/g, '');
                                  if (value === '' || parseInt(value) > 0) {
                                    field.onChange(value);
                                  }
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="mb-2"
                      onClick={() => fields.length > 1 && remove(index)}
                      disabled={fields.length <= 1}
                    >
                      <X className="h-4 w-4" />
                      <span className="sr-only">Remover produto</span>
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name={`purchases.${index}.observations`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={index !== 0 ? "sr-only" : undefined}>
                            Observações
                          </FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="Observações sobre o produto (opcional)"
                              className="resize-none"
                              rows={2}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              ))}
              <FormMessage>{form.formState.errors.purchases?.message}</FormMessage>
            </div>

            <Button 
              type="submit" 
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Cadastrando..." : "Cadastrar Cliente"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
