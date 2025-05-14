import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Client, Product, Purchase, ClientWithDetails, ShippingMethod } from "@/models/types";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface AppContextType {
  products: Product[];
  clients: ClientWithDetails[];
  addProduct: (product: Omit<Product, "id">) => Promise<void>;
  addClient: (client: Omit<Client, "id" | "purchases">, purchases: Array<Omit<Purchase, "id" | "clientId" | "productName">>) => Promise<void>;
  getClientById: (id: string) => ClientWithDetails | undefined;
  updateClient: (client: ClientWithDetails) => Promise<void>;
  getProductById: (id: string) => Product | undefined;
  getClientsByShippingMethod: (method: ShippingMethod) => ClientWithDetails[];
  getFinishedClients: () => ClientWithDetails[];
  getClientsByDateRange: (startDate: string, endDate: string) => ClientWithDetails[];
  isLoading: boolean;
  deleteClient: (clientId: string) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  editProduct: (productId: string, values: { name: string; price: number }) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Calculate client details (total amount and commission)
const calculateClientDetails = (client: Client, products: Product[]): ClientWithDetails => {
  let totalAmount = 0;

  // Calculate total amount
  client.purchases.forEach(purchase => {
    totalAmount += purchase.quantity * purchase.unitPrice;
  });

  // Calcular comissão em base correta (removendo frete para Correios)
  let commissionBase = totalAmount;
  if (
    client.shippingMethod === "Correios" &&
    client.shippingDetails &&
    "shippingCost" in client.shippingDetails &&
    typeof client.shippingDetails.shippingCost === "number"
  ) {
    commissionBase -= client.shippingDetails.shippingCost;
  }
  // Comissão agora de 8%
  const commission = commissionBase * 0.08;

  return {
    ...client,
    totalAmount,
    commission
  };
};

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  // Carregar produtos do Supabase
  const { data: supabaseProducts, isLoading: productsLoading } = useQuery({
    queryKey: ["products", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("user_id", user.id);
        
      if (error) {
        toast.error("Erro ao carregar produtos: " + error.message);
        return [];
      }
      
      return data as Product[];
    },
    enabled: !!user,
  });

  // Carregar clientes e compras do Supabase
  const { data: supabaseClients, isLoading: clientsLoading } = useQuery({
    queryKey: ["clients", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      // Obter todos os clientes
      const { data: clientsData, error: clientsError } = await supabase
        .from("clients")
        .select("*")
        .eq("user_id", user.id);
        
      if (clientsError) {
        toast.error("Erro ao carregar clientes: " + clientsError.message);
        return [];
      }
      
      // Para cada cliente, obter suas compras
      const clientsWithPurchases = await Promise.all(
        clientsData.map(async (client) => {
          const { data: purchasesData, error: purchasesError } = await supabase
            .from("purchases")
            .select("*")
            .eq("client_id", client.id)
            .eq("user_id", user.id);
            
          if (purchasesError) {
            console.error("Erro ao carregar compras:", purchasesError);
            return { 
              id: client.id,
              name: client.name,
              phone: client.phone,
              shippingMethod: client.shipping_method as ShippingMethod,
              paymentReceived: client.payment_received || false,
              productReady: client.product_ready || false,
              labelGenerated: client.label_generated || false,
              productPosted: client.product_posted || false,
              trackingFinalized: client.tracking_finalized || false,
              purchases: [],
              createdAt: client.created_at || new Date().toISOString()
            };
          }
          
          // Mapear dados do banco para o formato da aplicação
          const purchases = (purchasesData || []).map(p => ({
            id: p.id,
            clientId: p.client_id,
            productId: p.product_id,
            productName: p.product_name,
            quantity: p.quantity,
            unitPrice: p.unit_price,
            observations: p.observations || null
          }));
          
          // Obter detalhes de envio, se houver
          let shippingDetails = undefined;
          
          if (client.shipping_method === "Correios") {
            const { data: correiosData, error: correiosError } = await supabase
              .from("correios_shipping_details")
              .select("*")
              .eq("client_id", client.id)
              .eq("user_id", user.id)
              .single();
              
            if (!correiosError && correiosData) {
              shippingDetails = {
                cep: correiosData.cep,
                address: correiosData.address,
                city: correiosData.city,
                state: correiosData.state,
                shippingCost: Number(correiosData.shipping_cost),
                packageHeight: Number(correiosData.package_height),
                packageLength: Number(correiosData.package_length),
                packageWidth: Number(correiosData.package_width),
                packageWeight: Number(correiosData.package_weight)
              };
            }
          } else if (client.shipping_method === "Betel") {
            const { data: betelData, error: betelError } = await supabase
              .from("betel_shipping_details")
              .select("*")
              .eq("client_id", client.id)
              .eq("user_id", user.id)
              .single();
              
            if (!betelError && betelData) {
              shippingDetails = {
                deliveryDay: betelData.delivery_day,
                deliveryDate: betelData.delivery_date
              };
            }
          }
          
          return {
            id: client.id,
            name: client.name,
            phone: client.phone,
            shippingMethod: client.shipping_method as ShippingMethod,
            paymentReceived: client.payment_received || false,
            productReady: client.product_ready || false,
            labelGenerated: client.label_generated || false,
            productPosted: client.product_posted || false,
            trackingFinalized: client.tracking_finalized || false,
            purchases: purchases,
            shippingDetails,
            createdAt: client.created_at || new Date().toISOString()
          };
        })
      );
      
      return clientsWithPurchases as Client[];
    },
    enabled: !!user,
  });

  // Atualizar estado local quando os dados do Supabase mudarem
  useEffect(() => {
    if (supabaseProducts) {
      setProducts(supabaseProducts);
    }
  }, [supabaseProducts]);

  useEffect(() => {
    if (supabaseClients) {
      setClients(supabaseClients);
    }
  }, [supabaseClients]);

  // Status de carregamento
  useEffect(() => {
    setIsLoading(productsLoading || clientsLoading);
  }, [productsLoading, clientsLoading]);

  // Calcular detalhes dos clientes, desconsiderando frete na comissão
  const clientsWithDetails: ClientWithDetails[] = clients.map(client => {
    let totalAmount = 0;
    client.purchases.forEach(purchase => {
      totalAmount += purchase.quantity * purchase.unitPrice;
    });

    // Remover FRETE da comissão caso método de envio seja Correios
    let commissionBase = totalAmount;
    if (
      client.shippingMethod === "Correios" &&
      client.shippingDetails &&
      "shippingCost" in client.shippingDetails &&
      typeof client.shippingDetails.shippingCost === "number"
    ) {
      commissionBase -= client.shippingDetails.shippingCost;
    }
    const commission = commissionBase * 0.08;

    return {
      ...client,
      totalAmount,
      commission
    };
  });

  // Adicionar produto
  const addProductMutation = useMutation({
    mutationFn: async (product: Omit<Product, "id">) => {
      if (!user) throw new Error("Usuário não autenticado");
      
      const { data, error } = await supabase
        .from("products")
        .insert([{ ...product, user_id: user.id }])
        .select();
        
      if (error) throw new Error(error.message);
      return data[0] as Product;
    },
    onSuccess: (newProduct) => {
      queryClient.invalidateQueries({ queryKey: ["products", user?.id] });
      toast.success("Produto adicionado com sucesso!");
    },
    onError: (error: Error) => {
      toast.error(`Erro ao adicionar produto: ${error.message}`);
    }
  });

  // Adicionar cliente e suas compras
  const addClientMutation = useMutation({
    mutationFn: async (data: { 
      client: Omit<Client, "id" | "purchases">, 
      purchases: Array<Omit<Purchase, "id" | "clientId" | "productName">>
    }) => {
      if (!user) throw new Error("Usuário não autenticado");
      
      // 1. Inserir cliente
      const { data: clientData, error: clientError } = await supabase
        .from("clients")
        .insert([{
          name: data.client.name,
          phone: data.client.phone,
          shipping_method: data.client.shippingMethod,
          payment_received: data.client.paymentReceived || false,
          product_ready: data.client.productReady || false,
          label_generated: data.client.labelGenerated || false,
          product_posted: data.client.productPosted || false,
          tracking_finalized: data.client.trackingFinalized || false,
          user_id: user.id
        }])
        .select();
      
      if (clientError) throw new Error(clientError.message);
      const newClientId = clientData[0].id;
      
      // 2. Para cada compra, inserir no banco de dados
      for (const purchase of data.purchases) {
        const product = products.find(p => p.id === purchase.productId);
        
        const { error: purchaseError } = await supabase
          .from("purchases")
          .insert([{
            client_id: newClientId,
            product_id: purchase.productId,
            product_name: product?.name || "Produto desconhecido",
            quantity: purchase.quantity,
            unit_price: purchase.unitPrice,
            observations: purchase.observations || null,
            user_id: user.id
          }]);
          
        if (purchaseError) throw new Error(purchaseError.message);
      }
      
      // 3. Inserir detalhes de envio, se fornecidos
      if (data.client.shippingDetails) {
        if (data.client.shippingMethod === "Correios") {
          const correiosDetails = data.client.shippingDetails as any;
          
          const { error: correiosError } = await supabase
            .from("correios_shipping_details")
            .insert([{
              client_id: newClientId,
              cep: correiosDetails.cep,
              address: correiosDetails.address,
              city: correiosDetails.city,
              state: correiosDetails.state,
              shipping_cost: correiosDetails.shippingCost || 0,
              package_height: correiosDetails.packageHeight || 0,
              package_length: correiosDetails.packageLength || 0,
              package_width: correiosDetails.packageWidth || 0,
              package_weight: correiosDetails.packageWeight || 0,
              user_id: user.id
            }]);
            
          if (correiosError) throw new Error(correiosError.message);
        } else if (data.client.shippingMethod === "Betel") {
          const betelDetails = data.client.shippingDetails as any;
          
          const { error: betelError } = await supabase
            .from("betel_shipping_details")
            .insert([{
              client_id: newClientId,
              delivery_day: betelDetails.deliveryDay,
              delivery_date: betelDetails.deliveryDate,
              user_id: user.id
            }]);
            
          if (betelError) throw new Error(betelError.message);
        }
      }
      
      return newClientId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients", user?.id] });
      toast.success("Cliente adicionado com sucesso!");
    },
    onError: (error: Error) => {
      toast.error(`Erro ao adicionar cliente: ${error.message}`);
    }
  });

  // Atualizar cliente
  const updateClientMutation = useMutation({
    mutationFn: async (client: ClientWithDetails) => {
      if (!user) throw new Error("Usuário não autenticado");
      
      // 1. Atualizar dados do cliente
      const { error: clientError } = await supabase
        .from("clients")
        .update({
          name: client.name,
          phone: client.phone,
          shipping_method: client.shippingMethod,
          payment_received: client.paymentReceived,
          product_ready: client.productReady,
          label_generated: client.labelGenerated,
          product_posted: client.productPosted,
          tracking_finalized: client.trackingFinalized
        })
        .eq("id", client.id)
        .eq("user_id", user.id);
        
      if (clientError) throw new Error(clientError.message);
      
      // 2. Se houver detalhes de envio, atualizar também
      if (client.shippingDetails) {
        if (client.shippingMethod === "Correios") {
          const correiosDetails = client.shippingDetails as any;
          
          // Verificar se já existe um registro
          const { data: existingData, error: checkError } = await supabase
            .from("correios_shipping_details")
            .select("id")
            .eq("client_id", client.id)
            .eq("user_id", user.id);
            
          if (checkError) throw new Error(checkError.message);
          
          if (existingData && existingData.length > 0) {
            // Atualizar o registro existente
            const { error: updateError } = await supabase
              .from("correios_shipping_details")
              .update({
                cep: correiosDetails.cep,
                address: correiosDetails.address,
                city: correiosDetails.city,
                state: correiosDetails.state,
                shipping_cost: correiosDetails.shippingCost || 0,
                package_height: correiosDetails.packageHeight || 0,
                package_length: correiosDetails.packageLength || 0,
                package_width: correiosDetails.packageWidth || 0,
                package_weight: correiosDetails.packageWeight || 0
              })
              .eq("client_id", client.id)
              .eq("user_id", user.id);
              
            if (updateError) throw new Error(updateError.message);
          } else {
            // Inserir novo registro
            const { error: insertError } = await supabase
              .from("correios_shipping_details")
              .insert([{
                client_id: client.id,
                cep: correiosDetails.cep,
                address: correiosDetails.address,
                city: correiosDetails.city,
                state: correiosDetails.state,
                shipping_cost: correiosDetails.shippingCost || 0,
                package_height: correiosDetails.packageHeight || 0,
                package_length: correiosDetails.packageLength || 0,
                package_width: correiosDetails.packageWidth || 0,
                package_weight: correiosDetails.packageWeight || 0,
                user_id: user.id
              }]);
              
            if (insertError) throw new Error(insertError.message);
          }
        } else if (client.shippingMethod === "Betel") {
          const betelDetails = client.shippingDetails as any;
          
          // Verificar se já existe um registro
          const { data: existingData, error: checkError } = await supabase
            .from("betel_shipping_details")
            .select("id")
            .eq("client_id", client.id)
            .eq("user_id", user.id);
            
          if (checkError) throw new Error(checkError.message);
          
          if (existingData && existingData.length > 0) {
            // Atualizar o registro existente
            const { error: updateError } = await supabase
              .from("betel_shipping_details")
              .update({
                delivery_day: betelDetails.deliveryDay,
                delivery_date: betelDetails.deliveryDate
              })
              .eq("client_id", client.id)
              .eq("user_id", user.id);
              
            if (updateError) throw new Error(updateError.message);
          } else {
            // Inserir novo registro
            const { error: insertError } = await supabase
              .from("betel_shipping_details")
              .insert([{
                client_id: client.id,
                delivery_day: betelDetails.deliveryDay,
                delivery_date: betelDetails.deliveryDate,
                user_id: user.id
              }]);
              
            if (insertError) throw new Error(insertError.message);
          }
        }
      }
      
      return client.id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients", user?.id] });
      toast.success("Cliente atualizado com sucesso!");
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar cliente: ${error.message}`);
    }
  });

  const addProduct = async (product: Omit<Product, "id">) => {
    await addProductMutation.mutateAsync(product);
  };

  const addClient = async (
    clientData: Omit<Client, "id" | "purchases">, 
    purchasesData: Array<Omit<Purchase, "id" | "clientId" | "productName">>
  ) => {
    await addClientMutation.mutateAsync({
      client: clientData,
      purchases: purchasesData
    });
  };

  const getProductById = (id: string): Product | undefined => {
    return products.find(product => product.id === id);
  };

  const getClientById = (id: string): ClientWithDetails | undefined => {
    const client = clients.find(client => client.id === id);
    if (!client) return undefined;
    return calculateClientDetails(client, products);
  };

  const updateClient = async (updatedClient: ClientWithDetails) => {
    await updateClientMutation.mutateAsync(updatedClient);
  };

  const getClientsByShippingMethod = (method: ShippingMethod): ClientWithDetails[] => {
    return clientsWithDetails.filter(client => client.shippingMethod === method);
  };

  const getFinishedClients = (): ClientWithDetails[] => {
    return clientsWithDetails.filter(
      client => client.labelGenerated && client.productPosted && client.trackingFinalized
    );
  };

  const getClientsByDateRange = (startDate: string, endDate: string): ClientWithDetails[] => {
    return clientsWithDetails.filter(client => {
      const clientDate = new Date(client.createdAt);
      const start = new Date(startDate);
      const end = new Date(endDate);
      // Set end date to end of day
      end.setHours(23, 59, 59, 999);
      
      return clientDate >= start && clientDate <= end;
    });
  };

  // NOVA FUNÇÃO DELETAR CLIENTE
  const deleteClient = async (clientId: string) => {
    if (!user) throw new Error("Usuário não autenticado");
    const { error } = await supabase
      .from("clients")
      .delete()
      .eq("id", clientId)
      .eq("user_id", user.id);

    if (error) {
      toast.error(`Erro ao deletar cliente: ${error.message}`);
    } else {
      toast.success("Cliente deletado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["clients", user?.id] });
    }
  };

  // NOVA FUNÇÃO DELETAR PRODUTO
  const deleteProduct = async (productId: string) => {
    if (!user) throw new Error("Usuário não autenticado");
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId)
      .eq("user_id", user.id);

    if (error) {
      toast.error(`Erro ao deletar produto: ${error.message}`);
    } else {
      toast.success("Produto deletado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["products", user?.id] });
    }
  };

  // NOVA FUNÇÃO EDITAR PRODUTO
  const editProduct = async (productId: string, values: { name: string; price: number }) => {
    if (!user) throw new Error("Usuário não autenticado");
    const { error } = await supabase
      .from("products")
      .update({ name: values.name, price: values.price })
      .eq("id", productId)
      .eq("user_id", user.id);

    if (error) {
      toast.error(`Erro ao editar produto: ${error.message}`);
    } else {
      toast.success("Produto atualizado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["products", user?.id] });
    }
  };

  return (
    <AppContext.Provider
      value={{
        products,
        clients: clientsWithDetails,
        addProduct,
        addClient,
        getClientById,
        updateClient,
        getProductById,
        getClientsByShippingMethod,
        getFinishedClients,
        getClientsByDateRange,
        isLoading,
        deleteClient,
        deleteProduct,
        editProduct
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};
