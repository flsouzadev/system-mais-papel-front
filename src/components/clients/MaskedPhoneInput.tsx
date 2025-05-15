
import React from "react";

interface MaskedPhoneInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  value: string;
  onChange: (value: string) => void;
}

export default function MaskedPhoneInput({ value, onChange, ...props }: MaskedPhoneInputProps) {
  // Faz o input do telefone ficar no formato (11) 91234-5678 automaticamente
  const format = (val: string) => {
    const nums = val.replace(/\D/g, "").substring(0, 11);
    if (nums.length <= 2) return `(${nums}`;
    if (nums.length <= 7) return `(${nums.slice(0,2)}) ${nums.slice(2)}`;
    if (nums.length <= 11) return `(${nums.slice(0,2)}) ${nums.slice(2,7)}-${nums.slice(7,11)}`;
    return val;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    onChange(format(raw));
  };

  return (
    <input
      {...props}
      maxLength={16}
      value={value}
      onChange={handleChange}
      className="block w-full px-4 py-2 border border-gray-300 rounded focus:outline-none"
      placeholder="(11) 91234-5678"
      type="text"
      inputMode="numeric"
    />
  );
}
