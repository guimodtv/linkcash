import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { DollarSign, Clock, CheckCircle, XCircle } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Withdrawals() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [amount, setAmount] = useState("");
  const [isRequesting, setIsRequesting] = useState(false);

  const { data: stats } = trpc.user.getStats.useQuery();
  const { data: withdrawals, isLoading, refetch } = trpc.withdrawals.list.useQuery();
  const { data: settings } = trpc.settings.get.useQuery();

  const requestWithdrawalMutation = trpc.withdrawals.create.useMutation({
    onSuccess: () => {
      setAmount("");
      refetch();
      toast.success("Saque solicitado com sucesso!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  const handleRequestWithdrawal = async () => {
    if (!amount) {
      toast.error("Digite o valor do saque");
      return;
    }

    const withdrawAmount = parseFloat(amount);
    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
      toast.error("Digite um valor válido");
      return;
    }

    setIsRequesting(true);
    try {
      await requestWithdrawalMutation.mutateAsync({ amount: withdrawAmount });
    } finally {
      setIsRequesting(false);
    }
  };

  const minimumWithdrawal = settings?.minimumWithdrawal || 10;
  const balance = stats?.balance || 0;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Saques</h1>
          <p className="text-slate-600">Solicite e acompanhe seus saques</p>
        </div>

        {/* Balance Card */}
        <Card className="card-elegant bg-gradient-to-r from-green-600 to-emerald-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 mb-2">Saldo Disponível</p>
                <p className="text-4xl font-bold">
                  R$ {typeof balance === 'number' ? balance.toFixed(2) : "0.00"}
                </p>
              </div>
              <DollarSign className="w-16 h-16 opacity-20" />
            </div>
          </CardContent>
        </Card>

        {/* Request Withdrawal Form */}
        <Card className="card-elegant border-blue-200">
          <CardHeader>
            <CardTitle>Solicitar Saque</CardTitle>
            <CardDescription>
              Mínimo: R$ {minimumWithdrawal.toFixed(2)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Valor (R$)</label>
                <Input
                  type="number"
                  placeholder="100.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="input-elegant"
                  min={minimumWithdrawal}
                  step="0.01"
                />
              </div>
              <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-600">
                <p>
                  {typeof balance === 'number' && balance >= minimumWithdrawal
                    ? `✓ Você pode sacar até R$ ${balance.toFixed(2)}`
                    : `✗ Saldo insuficiente. Mínimo: R$ ${minimumWithdrawal.toFixed(2)}`}
                </p>
              </div>
              <Button
                onClick={handleRequestWithdrawal}
                disabled={
                  isRequesting ||
                  requestWithdrawalMutation.isPending ||
                  (typeof balance === 'number' && balance < minimumWithdrawal)
                }
                className="w-full btn-primary"
              >
                {isRequesting ? "Processando..." : "Solicitar Saque"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Withdrawals History */}
        <div>
          <h2 className="text-xl font-bold mb-4">Histórico de Saques</h2>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-slate-200 rounded-lg animate-pulse"></div>
              ))}
            </div>
          ) : withdrawals && withdrawals.length > 0 ? (
            <div className="space-y-4">
              {withdrawals.map((withdrawal) => (
                <Card key={withdrawal.id} className="card-elegant">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {withdrawal.status === "pending" && (
                          <Clock className="w-8 h-8 text-yellow-600" />
                        )}
                        {withdrawal.status === "approved" && (
                          <CheckCircle className="w-8 h-8 text-green-600" />
                        )}
                        {withdrawal.status === "rejected" && (
                          <XCircle className="w-8 h-8 text-red-600" />
                        )}

                        <div>
                          <p className="font-semibold">
                            R$ {(withdrawal.amount as any).toFixed(2)}
                          </p>
                          <p className="text-sm text-slate-600">
                            {new Date(withdrawal.requestedAt).toLocaleDateString("pt-BR")}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                            withdrawal.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : withdrawal.status === "approved"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {withdrawal.status === "pending" && "Pendente"}
                          {withdrawal.status === "approved" && "Aprovado"}
                          {withdrawal.status === "rejected" && "Rejeitado"}
                        </span>
                      </div>
                    </div>

                    {withdrawal.approvedAt && (
                      <p className="text-xs text-slate-500 mt-3">
                        Aprovado em: {new Date(withdrawal.approvedAt).toLocaleDateString("pt-BR")}
                      </p>
                    )}
                    {withdrawal.rejectedAt && (
                      <p className="text-xs text-slate-500 mt-3">
                        Rejeitado em: {new Date(withdrawal.rejectedAt).toLocaleDateString("pt-BR")}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="card-elegant text-center py-12">
              <CardContent>
                <p className="text-slate-600 mb-4">Você ainda não solicitou nenhum saque</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Info */}
        <Card className="card-elegant border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-700">ℹ️ Informações</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-700 space-y-2">
            <p>• Saques são processados em até 5 dias úteis</p>
            <p>• Mínimo de saque: R$ {minimumWithdrawal.toFixed(2)}</p>
            <p>• Você receberá uma confirmação por email</p>
            <p>• Saques rejeitados devolvem o saldo à sua conta</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
