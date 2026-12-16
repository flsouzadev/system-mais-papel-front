import { createContext, useContext, useMemo, ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ClientWithDetails, Product, ShippingMethod } from "@/models/types";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/api/client";
import type { ApiClientRequest, ApiStatusUpdate } from "@/api/types";
import { clientsApi, productsApi } from "@/api/endpoints";
import { isFinishedClient, toLegacyClient } from "@/api/mappers";

interface AppContextType {
  products: Product[];
  clients: ClientWithDetails[];
  addProduct: (product: Omit<Product, "id">) => Promise<void>;
  addClient: (request: ApiClientRequest) => Promise<void>;
  updateClient: (id: string, request: ApiClientRequest) => Promise<void>;
  updateStatus: (id: string, payload: ApiStatusUpdate) => Promise<ClientWithDetails>;
  getClientById: (id: string) => ClientWithDetails | undefined;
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

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Erro inesperado";
}

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const productsQuery = useQuery({
    queryKey: ["products", user?.id],
    queryFn: () => productsApi.listAll(),
    enabled: !!user,
  });

  const clientsQuery = useQuery({
    queryKey: ["clients", user?.id],
    queryFn: () => clientsApi.list(),
    enabled: !!user,
  });

  const products: Product[] = useMemo(
    () =>
      (productsQuery.data ?? []).map((product) => ({
        id: product.id ?? "",
        name: product.name ?? "",
        price: product.price ?? 0,
      })),
    [productsQuery.data]
  );
  const clients: ClientWithDetails[] = useMemo(
    () => (clientsQuery.data ?? []).map(toLegacyClient),
    [clientsQuery.data]
  );

  const invalidateProducts = () =>
    queryClient.invalidateQueries({ queryKey: ["products", user?.id] });
  const invalidateClients = () =>
    queryClient.invalidateQueries({ queryKey: ["clients", user?.id] });

  const addProductMutation = useMutation({
    mutationFn: (product: Omit<Product, "id">) =>
      productsApi.create({ name: product.name, price: product.price }),
    onSuccess: () => {
      invalidateProducts();
      toast.success("Produto adicionado com sucesso!");
    },
    onError: (error) => toast.error(`Erro ao adicionar produto: ${errorMessage(error)}`),
  });

  const editProductMutation = useMutation({
    mutationFn: ({ productId, values }: { productId: string; values: { name: string; price: number } }) =>
      productsApi.update(productId, values),
    onSuccess: () => {
      invalidateProducts();
      toast.success("Produto atualizado com sucesso!");
    },
    onError: (error) => toast.error(`Erro ao editar produto: ${errorMessage(error)}`),
  });

  const deleteProductMutation = useMutation({
    mutationFn: (productId: string) => productsApi.remove(productId),
    onSuccess: () => {
      invalidateProducts();
      toast.success("Produto deletado com sucesso!");
    },
    onError: (error) => toast.error(`Erro ao deletar produto: ${errorMessage(error)}`),
  });

  const addClientMutation = useMutation({
    mutationFn: (request: ApiClientRequest) => clientsApi.create(request),
    onSuccess: () => {
      invalidateClients();
      toast.success("Cliente adicionado com sucesso!");
    },
    onError: (error) => toast.error(`Erro ao adicionar cliente: ${errorMessage(error)}`),
  });

  const updateClientMutation = useMutation({
    mutationFn: ({ id, request }: { id: string; request: ApiClientRequest }) =>
      clientsApi.update(id, request),
    onSuccess: () => {
      invalidateClients();
      toast.success("Cliente atualizado com sucesso!");
    },
    onError: (error) => toast.error(`Erro ao atualizar cliente: ${errorMessage(error)}`),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ApiStatusUpdate }) =>
      clientsApi.updateStatus(id, payload),
    onSuccess: () => {
      invalidateClients();
      toast.success("Status do cliente atualizado com sucesso");
    },
    onError: (error) => toast.error(`Erro ao atualizar status: ${errorMessage(error)}`),
  });

  const deleteClientMutation = useMutation({
    mutationFn: (clientId: string) => clientsApi.remove(clientId),
    onSuccess: () => {
      invalidateClients();
      toast.success("Cliente deletado com sucesso!");
    },
    onError: (error) => toast.error(`Erro ao deletar cliente: ${errorMessage(error)}`),
  });

  const addProduct = async (product: Omit<Product, "id">) => {
    await addProductMutation.mutateAsync(product);
  };

  const editProduct = async (productId: string, values: { name: string; price: number }) => {
    await editProductMutation.mutateAsync({ productId, values });
  };

  const deleteProduct = async (productId: string) => {
    await deleteProductMutation.mutateAsync(productId);
  };

  const addClient = async (request: ApiClientRequest) => {
    await addClientMutation.mutateAsync(request);
  };

  const updateClient = async (id: string, request: ApiClientRequest) => {
    await updateClientMutation.mutateAsync({ id, request });
  };

  const updateStatus = async (id: string, payload: ApiStatusUpdate) => {
    const updated = await updateStatusMutation.mutateAsync({ id, payload });
    return toLegacyClient(updated);
  };

  const deleteClient = async (clientId: string) => {
    await deleteClientMutation.mutateAsync(clientId);
  };

  const getProductById = (id: string) => products.find((product) => product.id === id);

  const getClientById = (id: string) => clients.find((client) => client.id === id);

  const getClientsByShippingMethod = (method: ShippingMethod) =>
    clients.filter((client) => client.shippingMethod === method);

  const getFinishedClients = () => clients.filter(isFinishedClient);

  const getClientsByDateRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    return clients.filter((client) => {
      const clientDate = new Date(client.createdAt);
      return clientDate >= start && clientDate <= end;
    });
  };

  const isLoading = !!user && (productsQuery.isLoading || clientsQuery.isLoading);

  return (
    <AppContext.Provider
      value={{
        products,
        clients,
        addProduct,
        addClient,
        updateClient,
        updateStatus,
        getClientById,
        getProductById,
        getClientsByShippingMethod,
        getFinishedClients,
        getClientsByDateRange,
        isLoading,
        deleteClient,
        deleteProduct,
        editProduct,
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
