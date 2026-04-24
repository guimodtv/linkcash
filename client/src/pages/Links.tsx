import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Copy, Trash2, ExternalLink, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Links() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [originalUrl, setOriginalUrl] = useState("");
  const [title, setTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const { data: links, isLoading, refetch } = trpc.links.list.useQuery();
  const createLinkMutation = trpc.links.create.useMutation({
    onSuccess: () => {
      setOriginalUrl("");
      setTitle("");
      refetch();
      toast.success("Link criado com sucesso!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteLinkMutation = trpc.links.delete.useMutation({
    onSuccess: () => {
      refetch();
      toast.success("Link deletado com sucesso!");
    },
  });

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  const handleCreateLink = async () => {
    if (!originalUrl) {
      toast.error("Digite a URL original");
      return;
    }

    setIsCreating(true);
    try {
      await createLinkMutation.mutateAsync({ originalUrl, title });
    } finally {
      setIsCreating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copiado para a área de transferência!");
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Meus Links</h1>
          <p className="text-slate-600">Crie e gerencie seus links curtos monetizados</p>
        </div>

        {/* Create Link Form */}
        <Card className="card-elegant border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Criar Novo Link
            </CardTitle>
            <CardDescription>Encurte uma URL e comece a ganhar com cliques</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">URL Original</label>
                <Input
                  placeholder="https://exemplo.com/pagina-muito-longa"
                  value={originalUrl}
                  onChange={(e) => setOriginalUrl(e.target.value)}
                  className="input-elegant"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Título (opcional)</label>
                <Input
                  placeholder="Meu Link Especial"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input-elegant"
                />
              </div>
              <Button
                onClick={handleCreateLink}
                disabled={isCreating || createLinkMutation.isPending}
                className="w-full btn-primary"
              >
                {isCreating ? "Criando..." : "Criar Link"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Links List */}
        <div>
          <h2 className="text-xl font-bold mb-4">Seus Links</h2>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-24 bg-slate-200 rounded-lg animate-pulse"></div>
              ))}
            </div>
          ) : links && links.length > 0 ? (
            <div className="space-y-4">
              {links.map((link) => (
                <Card key={link.id} className="card-elegant hover:border-blue-300">
                  <CardContent className="pt-6">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <div className="mb-3">
                          <p className="text-sm text-slate-600 mb-1">Link Curto</p>
                          <div className="flex items-center gap-2">
                            <code className="bg-slate-100 px-3 py-2 rounded text-sm font-mono break-all">
                              {link.shortUrl}
                            </code>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(`${window.location.origin}${link.shortUrl}`)}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600 mb-1">URL Original</p>
                          <p className="text-sm truncate text-blue-600 hover:underline">
                            <a href={link.originalUrl} target="_blank" rel="noopener noreferrer">
                              {link.originalUrl}
                            </a>
                          </p>
                        </div>
                        {link.title && (
                          <div className="mt-2">
                            <p className="text-sm text-slate-600">Título: {link.title}</p>
                          </div>
                        )}
                      </div>

                      <div className="bg-slate-50 p-4 rounded-lg">
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs text-slate-600">Cliques Válidos</p>
                            <p className="text-2xl font-bold">{link.validClicks}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-600">Ganhos</p>
                            <p className="text-xl font-bold text-green-600">
                              R$ {(link.earnings as any).toFixed(2)}
                            </p>
                          </div>
                          <div className="pt-2 space-y-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="w-full"
                              onClick={() => copyToClipboard(`${window.location.origin}${link.shortUrl}`)}
                            >
                              <Copy className="w-4 h-4 mr-2" />
                              Copiar
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="w-full"
                              onClick={() =>
                                deleteLinkMutation.mutate({ linkId: link.id })
                              }
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Deletar
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="card-elegant text-center py-12">
              <CardContent>
                <p className="text-slate-600 mb-4">Você ainda não criou nenhum link</p>
                <Button className="btn-primary" onClick={() => document.querySelector("input")?.focus()}>
                  Criar Primeiro Link
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
