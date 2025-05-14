
import { useState, useEffect } from "react";
import { useAppContext } from "@/context/AppContext";
import { Dialog, DialogContent, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function EditProductDialog({ open, productId, onClose }: {
  open: boolean;
  productId: string | null;
  onClose: () => void;
}) {
  const { products, editProduct } = useAppContext();
  const product = products.find(p => p.id === productId);
  const [name, setName] = useState(product?.name || "");
  const [price, setPrice] = useState(product?.price?.toString() || "");

  useEffect(() => {
    setName(product?.name || "");
    setPrice(product?.price?.toString() || "");
  }, [productId, product]);

  if (!open || !product) return null;

  const handleSave = async () => {
    await editProduct(productId!, { name, price: parseFloat(price) });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogTitle>Editar Produto</DialogTitle>
        <div className="space-y-4">
          <Input
            label="Nome"
            placeholder="Nome do produto"
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <Input
            label="Preço"
            type="number"
            placeholder="Preço"
            value={price}
            onChange={e => setPrice(e.target.value)}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
