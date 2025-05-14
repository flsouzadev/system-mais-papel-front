
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "../ui/button";
import { toast } from "sonner";

interface ClientFilesUploadProps {
  clientId?: string | null;
  onFilesUploaded?: () => void;
  disabled?: boolean;
}

export default function ClientFilesUpload({ clientId, onFilesUploaded, disabled }: ClientFilesUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files ? Array.from(event.target.files) : [];
    setFiles(selectedFiles);
  };

  const handleUpload = async () => {
    if (!files.length || !clientId) return;
    setUploading(true);
    try {
      for (const file of files) {
        const path = `${clientId}/${file.name}`;
        // Upload para o storage
        const { error } = await supabase.storage.from("client_files").upload(path, file, { upsert: true });
        if (error) throw error;

        // Cria referência no banco
        await supabase
          .from("client_files")
          .insert([{
            client_id: clientId,
            user_id: (await supabase.auth.getUser()).data.user?.id,
            file_name: file.name,
            file_path: path,
            file_type: file.type,
            file_size: file.size,
          }]);
      }
      toast.success("Arquivos enviados com sucesso!");
      setFiles([]);
      onFilesUploaded && onFilesUploaded();
    } catch (e: any) {
      toast.error("Erro ao enviar arquivos: " + e.message);
    }
    setUploading(false);
  };

  return (
    <div className="flex flex-col gap-2">
      <input
        type="file"
        accept=".pdf,.jpeg,.jpg"
        multiple
        onChange={handleFileChange}
        disabled={disabled}
        className="block"
      />
      <Button type="button" onClick={handleUpload} disabled={disabled || uploading || !files.length}>
        {uploading ? "Enviando..." : "Anexar arquivos"}
      </Button>
      {files.length > 0 && (
        <ul className="text-xs text-muted-foreground">
          {files.map(file => (
            <li key={file.name}>{file.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
