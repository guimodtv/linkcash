import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Copy, Users, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Referrals() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const { data: referralData } = trpc.user.getReferralStats.useQuery();
  const { data: referralLink } = trpc.user.getReferralLink.useQuery();

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copiado para a área de transferência!");
  };

  const referralUrl = referralLink
    ? `${window.location.origin}/auth?ref=${referralLink.referralCode}`
    : "";

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Sistema de Indicação</h1>
          <p className="text-slate-600">Ganhe comissão indicando amigos</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="card-elegant">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total de Indicações</CardTitle>
              <Users className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{referralData?.totalReferrals || 0}</div>
              <p className="text-xs text-slate-600 mt-1">Usuários indicados</p>
            </CardContent>
          </Card>

          <Card className="card-elegant">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Comissão Total</CardTitle>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                R$ {referralData?.totalCommission ? Number(referralData.totalCommission).toFixed(2) : "0.00"}
              </div>
              <p className="text-xs text-slate-600 mt-1">Ganhos com indicações</p>
            </CardContent>
          </Card>

          <Card className="card-elegant">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Comissão Média</CardTitle>
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                R${" "}
                {referralData && referralData.totalReferrals > 0
                  ? (Number(referralData.totalCommission) / referralData.totalReferrals).toFixed(2)
                  : "0.00"}
              </div>
              <p className="text-xs text-slate-600 mt-1">Por indicação</p>
            </CardContent>
          </Card>
        </div>

        {/* Referral Link Card */}
        <Card className="card-elegant border-blue-200 bg-gradient-to-br from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle>Seu Link de Referência</CardTitle>
            <CardDescription>Compartilhe este link para ganhar comissão</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-white p-4 rounded-lg border-2 border-blue-200">
              <p className="text-sm text-slate-600 mb-2">Link de Convite</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-slate-50 px-4 py-3 rounded font-mono text-sm break-all">
                  {referralUrl}
                </code>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copyToClipboard(referralUrl)}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <Button
                className="btn-primary"
                onClick={() => copyToClipboard(referralUrl)}
              >
                <Copy className="w-4 h-4 mr-2" />
                Copiar Link
              </Button>
              <Button
                className="btn-secondary"
                onClick={() => {
                  const text = `Ganhe dinheiro com LinkCash! Use meu código de referência e comece a monetizar seus links: ${referralUrl}`;
                  navigator.clipboard.writeText(text);
                  toast.success("Mensagem copiada!");
                }}
              >
                Compartilhar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* How It Works */}
        <Card className="card-elegant border-green-200">
          <CardHeader>
            <CardTitle className="text-green-700">Como Funciona</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold">
                1
              </div>
              <div>
                <p className="font-medium">Compartilhe seu link</p>
                <p className="text-sm text-slate-600">Envie seu link de referência para amigos</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold">
                2
              </div>
              <div>
                <p className="font-medium">Amigos se cadastram</p>
                <p className="text-sm text-slate-600">Eles criam conta usando seu link</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold">
                3
              </div>
              <div>
                <p className="font-medium">Ganhe comissão</p>
                <p className="text-sm text-slate-600">Receba 30% dos ganhos deles automaticamente</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Referrals List */}
        <div>
          <h2 className="text-xl font-bold mb-4">Seus Indicados</h2>
          {referralData && referralData.referrals && referralData.referrals.length > 0 ? (
            <div className="space-y-3">
              {referralData.referrals.map((referral) => (
                <Card key={referral.id} className="card-elegant">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Usuário #{referral.referredUserId}</p>
                        <p className="text-sm text-slate-600">
                          Indicado em {new Date(referral.createdAt).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-600">
                          R$ {Number(referral.commissionEarned).toFixed(2)}
                        </p>
                        <p className="text-xs text-slate-600">Comissão ganha</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="card-elegant text-center py-12">
              <CardContent>
                <Users className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                <p className="text-slate-600 mb-4">Você ainda não tem indicações</p>
                <p className="text-sm text-slate-500">Comece a compartilhar seu link!</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Tips */}
        <Card className="card-elegant border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-700">💡 Dicas para Aumentar Indicações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-700">
            <p>• Compartilhe em redes sociais e grupos</p>
            <p>• Mencione quanto você já ganhou</p>
            <p>• Crie conteúdo sobre LinkCash</p>
            <p>• Envie para contatos que possam se interessar</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
