
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Client, Product, Purchase, ClientWithDetails, ShippingMethod } from "@/models/types";

interface AppContextType {
  products: Product[];
  clients: ClientWithDetails[];
  addProduct: (product: Omit<Product, "id">) => void;
  addClient: (client: Omit<Client, "id" | "purchases">, purchases: Array<Omit<Purchase, "id" | "clientId" | "productName">>) => void;
  getClientById: (id: string) => ClientWithDetails | undefined;
  updateClient: (client: ClientWithDetails) => void;
  getProductById: (id: string) => Product | undefined;
  getClientsByShippingMethod: (method: ShippingMethod) => ClientWithDetails[];
  getFinishedClients: () => ClientWithDetails[];
  getClientsByDateRange: (startDate: string, endDate: string) => ClientWithDetails[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Generate a simple ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

// Calculate client details (total amount and commission)
const calculateClientDetails = (client: Client, products: Product[]): ClientWithDetails => {
  let totalAmount = 0;
  
  // Calculate total amount
  client.purchases.forEach(purchase => {
    totalAmount += purchase.quantity * purchase.unitPrice;
  });
  
  // Calculate commission (10%)
  const commission = totalAmount * 0.1;
  
  return {
    ...client,
    totalAmount,
    commission
  };
};

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const storedProducts = localStorage.getItem("products");
    return storedProducts ? JSON.parse(storedProducts) : [];
  });
  
  const [clients, setClients] = useState<Client[]>(() => {
    const storedClients = localStorage.getItem("clients");
    return storedClients ? JSON.parse(storedClients) : [];
  });

  // Calculate clients with details whenever products or clients change
  const clientsWithDetails: ClientWithDetails[] = clients.map(client => 
    calculateClientDetails(client, products)
  );

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("clients", JSON.stringify(clients));
  }, [clients]);

  const addProduct = (product: Omit<Product, "id">) => {
    const newProduct: Product = {
      id: generateId(),
      ...product
    };
    
    setProducts(prev => [...prev, newProduct]);
  };

  const addClient = (
    clientData: Omit<Client, "id" | "purchases">, 
    purchasesData: Array<Omit<Purchase, "id" | "clientId" | "productName">>
  ) => {
    const clientId = generateId();
    
    // Create purchases with IDs and client reference
    const purchases: Purchase[] = purchasesData.map(purchase => {
      const product = products.find(p => p.id === purchase.productId);
      return {
        id: generateId(),
        clientId,
        productName: product?.name || "Produto desconhecido",
        ...purchase
      };
    });
    
    // Always ensure we have a creation date
    const now = new Date();
    const createdAt = clientData.createdAt || now.toISOString();
    
    const newClient: Client = {
      id: clientId,
      ...clientData,
      purchases,
      createdAt // Ensure createdAt is always set
    };
    
    setClients(prev => [...prev, newClient]);
  };

  const getProductById = (id: string): Product | undefined => {
    return products.find(product => product.id === id);
  };

  const getClientById = (id: string): ClientWithDetails | undefined => {
    const client = clients.find(client => client.id === id);
    if (!client) return undefined;
    return calculateClientDetails(client, products);
  };

  const updateClient = (updatedClient: ClientWithDetails) => {
    setClients(prev => 
      prev.map(client => 
        client.id === updatedClient.id ? 
          { 
            ...updatedClient,
            // Preserve shipping details when updating
            shippingDetails: updatedClient.shippingDetails || client.shippingDetails,
            // Remove calculated fields when storing
            totalAmount: undefined, 
            commission: undefined 
          } as Client : 
          client
      )
    );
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
        getClientsByDateRange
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
