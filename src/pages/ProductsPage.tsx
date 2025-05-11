
import { Button } from "@/components/ui/button";
import ProductsList from "@/components/products/ProductsList";
import { Link } from "react-router-dom";
import { Package, Plus } from "lucide-react";

export default function ProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-2 md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Produtos</h1>
          <p className="text-muted-foreground">
            Gerencie os produtos disponíveis para venda
          </p>
        </div>
        <Button asChild>
          <Link to="/produtos/novo">
            <Plus className="h-4 w-4 mr-1" /> Cadastrar Produto
          </Link>
        </Button>
      </div>
      
      <ProductsList />
    </div>
  );
}
