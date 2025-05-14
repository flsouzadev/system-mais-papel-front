
import React from "react";
import { Input } from "../ui/input";

interface CorreiosDetailsInputsProps {
  value: {
    address?: string;
    number?: string;
    complement?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    cep?: string;
    shippingCost?: number;
    packageHeight?: number;
    packageLength?: number;
    packageWidth?: number;
    packageWeight?: number;
  };
  onChange: (changes: Partial<CorreiosDetailsInputsProps["value"]>) => void;
}

export default function CorreiosDetailsInputs({ value, onChange }: CorreiosDetailsInputsProps) {
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          placeholder="Endereço"
          value={value.address || ""}
          onChange={e => onChange({ address: e.target.value })}
          className="flex-1"
        />
        <Input
          placeholder="Número"
          value={value.number || ""}
          onChange={e => onChange({ number: e.target.value })}
          className="w-28"
        />
      </div>
      <div className="flex gap-2">
        <Input
          placeholder="Complemento"
          value={value.complement || ""}
          onChange={e => onChange({ complement: e.target.value })}
          className="flex-1"
        />
        <Input
          placeholder="Bairro"
          value={value.neighborhood || ""}
          onChange={e => onChange({ neighborhood: e.target.value })}
          className="flex-1"
        />
      </div>
      <div className="flex gap-2">
        <Input
          placeholder="Cidade"
          value={value.city || ""}
          onChange={e => onChange({ city: e.target.value })}
        />
        <Input
          placeholder="Estado"
          value={value.state || ""}
          onChange={e => onChange({ state: e.target.value })}
        />
      </div>
      <div className="flex gap-2">
        <Input
          placeholder="CEP"
          value={value.cep || ""}
          onChange={e => onChange({ cep: e.target.value })}
        />
        <Input
          type="number"
          placeholder="Frete (R$)"
          value={value.shippingCost ?? ""}
          onChange={e => onChange({ shippingCost: Number(e.target.value) })}
        />
      </div>
      <div className="flex gap-2">
        <Input
          type="number"
          placeholder="Altura (cm)"
          value={value.packageHeight ?? ""}
          onChange={e => onChange({ packageHeight: Number(e.target.value) })}
        />
        <Input
          type="number"
          placeholder="Largura (cm)"
          value={value.packageWidth ?? ""}
          onChange={e => onChange({ packageWidth: Number(e.target.value) })}
        />
        <Input
          type="number"
          placeholder="Comprimento (cm)"
          value={value.packageLength ?? ""}
          onChange={e => onChange({ packageLength: Number(e.target.value) })}
        />
        <Input
          type="number"
          placeholder="Peso (kg)"
          value={value.packageWeight ?? ""}
          onChange={e => onChange({ packageWeight: Number(e.target.value) })}
        />
      </div>
    </div>
  );
}
