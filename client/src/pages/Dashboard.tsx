import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { BarChart3, Link2, Zap, DollarSign, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { data: stats, isLoading } = trpc.user.getStats.useQuery();

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-slate-200 rounded-lg"></div>
          <div className="grid md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-slate-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="card-elegant bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Bem-vindo, {user?.name || "Usuário"}!</h1>
              <p className="text-blue-100">Acompanhe seu desempenho e ganhos em tempo real</p>
            </div>
            <TrendingUp className="w-16 h-16 opacity-20" />
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="card-elegant">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Saldo Atual</CardTitle>
              <DollarSign className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">R$ {stats?.balance ? (stats.balance as any).toFixed(2) : "0.00"}</div>
              <p className="text-xs text-slate-600 mt-1">Disponível para saque</p>
            </CardContent>
          </Card>

          <Card className="card-elegant">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Links Criados</CardTitle>
              <Link2 className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalLinks || 0}</div>
              <p className="text-xs text-slate-600 mt-1">Links ativos</p>
            </CardContent>
          </Card>

          <Card className="card-elegant">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Cliques Válidos</CardTitle>
              <Zap className="w-5 h-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalValidClicks || 0}</div>
              <p className="text-xs text-slate-600 mt-1">Cliques monetizados</p>
            </CardContent>
          </Card>

          <Card className="card-elegant">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ganhos Totais</CardTitle>
              <BarChart3 className="w-5 h-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">R$ {stats?.totalEarnings ? (stats.totalEarnings as any).toFixed(2) : "0.00"}</div>
              <p className="text-xs text-slate-600 mt-1">Desde o início</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="card-elegant">
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
              <CardDescription>Acesse as funcionalidades principais</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full btn-primary" onClick={() => navigate("/links")}>
                Meus Links
              </Button>
              <Button className="w-full btn-secondary" onClick={() => navigate("/referrals")}>
                Indicações
              </Button>
              <Button className="w-full btn-accent" onClick={() => navigate("/withdrawals")}>
                Saques
              </Button>
            </CardContent>
          </Card>

          <Card className="card-elegant">
            <CardHeader>
              <CardTitle>Link de Referência</CardTitle>
              <CardDescription>Convide amigos e ganhe comissão</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-slate-50 p-3 rounded-lg mb-3 break-all text-sm font-mono">
                {stats?.referralCode && `link.cash/ref/${stats.referralCode}`}
              </div>
              <Button className="w-full" variant="outline" size="sm">
                Copiar Link
              </Button>
            </CardContent>
          </Card>

          <Card className="card-elegant">
            <CardHeader>
              <CardTitle>Informações</CardTitle>
              <CardDescription>Dados da sua conta</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>
                <span className="text-slate-600">Email:</span>
                <p className="font-medium">{user?.email}</p>
              </div>
              <div>
                <span className="text-slate-600">Membro desde:</span>
                <p className="font-medium">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString("pt-BR") : "-"}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Info Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="card-elegant border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-700">💡 Dica</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">Quanto mais links você criar e compartilhar, maior será seu potencial de ganho. Comece com seus links mais populares!</p>
            </CardContent>
          </Card>

          <Card className="card-elegant border-purple-200">
            <CardHeader>
              <CardTitle className="text-purple-700">🎯 Meta</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">Você está a apenas R$ {stats?.balance ? (100 - (stats.balance as any)).toFixed(2) : "100.00"} de atingir R$ 100 em ganhos!</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
