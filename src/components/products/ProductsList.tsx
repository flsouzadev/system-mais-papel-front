
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Edit, Trash2 } from "lucide-react";
import { useState } from "react";
import EditProductDialog from "./EditProductDialog";
import DeleteProductDialog from "./DeleteProductDialog";

export default function ProductsList() {
  const { products, deleteProduct } = useAppContext();
  const [editProduct, setEditProduct] = useState<string | null>(null);
  const [deleteProductId, setDeleteProductId] = useState<string | null>(null);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Produtos Cadastrados</CardTitle>
        <CardDescription>
          {products.length} produto{products.length !== 1 ? 's' : ''} no total
        </CardDescription>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            Nenhum produto cadastrado ainda.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead className="text-right">Preço</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-right">{formatCurrency(product.price)}</TableCell>
                  <TableCell className="text-right flex gap-2 justify-end">
                    <button
                      className="text-blue-500 hover:underline"
                      onClick={() => setEditProduct(product.id)}
                      title="Editar"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      className="text-red-500 hover:underline"
                      onClick={() => setDeleteProductId(product.id)}
                      title="Excluir"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
      <EditProductDialog
        open={!!editProduct}
        productId={editProduct}
        onClose={() => setEditProduct(null)}
      />
      <DeleteProductDialog
        open={!!deleteProductId}
        productId={deleteProductId}
        onClose={() => setDeleteProductId(null)}
        onDelete={async () => {
          if (deleteProductId) await deleteProduct(deleteProductId);
          setDeleteProductId(null);
        }}
      />
    </Card>
  );
}
