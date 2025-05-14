
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "../ui/button";
import { Download } from "lucide-react";

interface FileInfo {
  id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  created_at: string;
}

export default function ClientFilesList({ clientId }: { clientId: string }) {
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!clientId) return;
    setLoading(true);
    supabase
      .from("client_files")
      .select("*")
      .eq("client_id", clientId)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setFiles(data);
        setLoading(false);
      });
  }, [clientId]);

  const handleDownload = async (file: FileInfo) => {
    const { data, error } = await supabase.storage.from("client_files").download(file.file_path);
    if (error) return;
    const url = window.URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.file_name;
    a.click();
    setTimeout(() => window.URL.revokeObjectURL(url), 1000);
  };

  if (loading) return <div className="py-2">Carregando anexos...</div>;
  if (!files.length) return null;

  return (
    <div className="mt-3">
      <span className="font-medium text-sm">Arquivos anexados:</span>
      <ul className="space-y-1 mt-2">
        {files.map(file => (
          <li key={file.id} className="flex items-center gap-2">
            <span className="truncate max-w-xs">{file.file_name}</span>
            <Button variant="ghost" size="icon" onClick={() => handleDownload(file)}>
              <Download className="h-4 w-4" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
