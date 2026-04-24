import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { BarChart3, Users, Link2, DollarSign } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [cpmValue, setCpmValue] = useState("");
  const [commissionPercent, setCommissionPercent] = useState("");
  const [minimumWithdrawal, setMinimumWithdrawal] = useState("");

  const { data: settings, refetch: refetchSettings } = trpc.settings.get.useQuery();
  const { data: users } = trpc.admin.getAllUsers.useQuery();
  const { data: links } = trpc.admin.getAllLinks.useQuery();
  const { data: withdrawals } = trpc.admin.getAllWithdrawals.useQuery();

  const updateSettingsMutation = trpc.settings.update.useMutation({
    onSuccess: () => {
      refetchSettings();
      toast.success("Configurações atualizadas!");
      setCpmValue("");
      setCommissionPercent("");
      setMinimumWithdrawal("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const approveWithdrawalMutation = trpc.admin.approveWithdrawal.useMutation({
    onSuccess: () => {
      toast.success("Saque aprovado!");
    },
  });

  const rejectWithdrawalMutation = trpc.admin.rejectWithdrawal.useMutation({
    onSuccess: () => {
      toast.success("Saque rejeitado!");
    },
  });

  if (!isAuthenticated || user?.role !== "admin") {
    navigate("/");
    return null;
  }

  const handleUpdateSettings = async () => {
    const updates: any = {};
    if (cpmValue) updates.cpmValue = parseFloat(cpmValue);
    if (commissionPercent) updates.referralCommissionPercent = parseInt(commissionPercent);
    if (minimumWithdrawal) updates.minimumWithdrawal = parseFloat(minimumWithdrawal);

    if (Object.keys(updates).length === 0) {
      toast.error("Preencha pelo menos um campo");
      return;
    }

    await updateSettingsMutation.mutateAsync(updates);
  };

  const totalUsers = users?.length || 0;
  const totalLinks = links?.length || 0;
  const totalClicks = links?.reduce((sum, link) => sum + link.clicks, 0) || 0;
  const totalEarnings = links?.reduce((sum, link) => sum + (link.earnings as any), 0) || 0;
  const pendingWithdrawals = withdrawals?.filter((w) => w.status === "pending") || [];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Painel Administrativo</h1>
          <p className="text-slate-600">Gerencie a plataforma LinkCash</p>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="card-elegant">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
              <Users className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalUsers}</div>
            </CardContent>
          </Card>

          <Card className="card-elegant">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total de Links</CardTitle>
              <Link2 className="w-5 h-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalLinks}</div>
            </CardContent>
          </Card>

          <Card className="card-elegant">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total de Cliques</CardTitle>
              <BarChart3 className="w-5 h-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalClicks}</div>
            </CardContent>
          </Card>

          <Card className="card-elegant">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ganhos Totais</CardTitle>
              <DollarSign className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">R$ {(totalEarnings as any).toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Settings */}
        <Card className="card-elegant border-blue-200">
          <CardHeader>
            <CardTitle>Configurações da Plataforma</CardTitle>
            <CardDescription>Ajuste os parâmetros de monetização</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">CPM (R$ por 1000 cliques)</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder={settings?.cpmValue?.toString() || "0.50"}
                    value={cpmValue}
                    onChange={(e) => setCpmValue(e.target.value)}
                    className="input-elegant flex-1"
                    step="0.01"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Comissão de Indicação (%)</label>
                <Input
                  type="number"
                  placeholder={settings?.referralCommissionPercent?.toString() || "30"}
                  value={commissionPercent}
                  onChange={(e) => setCommissionPercent(e.target.value)}
                  className="input-elegant"
                  min="0"
                  max="100"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Mínimo de Saque (R$)</label>
                <Input
                  type="number"
                  placeholder={settings?.minimumWithdrawal?.toString() || "10.00"}
                  value={minimumWithdrawal}
                  onChange={(e) => setMinimumWithdrawal(e.target.value)}
                  className="input-elegant"
                  step="0.01"
                />
              </div>

              <Button
                onClick={handleUpdateSettings}
                disabled={updateSettingsMutation.isPending}
                className="w-full btn-primary"
              >
                Salvar Configurações
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Pending Withdrawals */}
        <div>
          <h2 className="text-xl font-bold mb-4">Saques Pendentes ({pendingWithdrawals.length})</h2>
          {pendingWithdrawals.length > 0 ? (
            <div className="space-y-3">
              {pendingWithdrawals.map((withdrawal) => (
                <Card key={withdrawal.id} className="card-elegant">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">Usuário #{withdrawal.userId}</p>
                        <p className="text-sm text-slate-600">
                          R$ {(withdrawal.amount as any).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="btn-primary"
                          onClick={() =>
                            approveWithdrawalMutation.mutate({ withdrawalId: withdrawal.id })
                          }
                        >
                          Aprovar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            rejectWithdrawalMutation.mutate({ withdrawalId: withdrawal.id })
                          }
                        >
                          Rejeitar
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="card-elegant text-center py-8">
              <CardContent>
                <p className="text-slate-600">Nenhum saque pendente</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Users List */}
        <div>
          <h2 className="text-xl font-bold mb-4">Usuários ({totalUsers})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold">Nome</th>
                  <th className="text-left py-3 px-4 font-semibold">Email</th>
                  <th className="text-left py-3 px-4 font-semibold">Saldo</th>
                  <th className="text-left py-3 px-4 font-semibold">Role</th>
                </tr>
              </thead>
              <tbody>
                {users?.slice(0, 10).map((u) => (
                  <tr key={u.id} className="border-b border-border hover:bg-slate-50">
                    <td className="py-3 px-4">{u.name}</td>
                    <td className="py-3 px-4">{u.email}</td>
                    <td className="py-3 px-4">R$ {(u.balance as any).toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                          u.role === "admin"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-slate-100 text-slate-800"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
