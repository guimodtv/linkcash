import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function Redirect() {
  const [location] = useLocation();
  const [countdown, setCountdown] = useState(8);
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Extract short code from URL
  const shortCode = location.split("/").pop() || "";

  const recordClickMutation = trpc.clicks.recordClick.useMutation({
    onSuccess: (data) => {
      if (data.originalUrl) {
        setIsRedirecting(true);
        setTimeout(() => {
          window.location.href = data.originalUrl;
        }, 500);
      }
    },
    onError: () => {
      // Redirect even on error after delay
      setTimeout(() => {
        window.history.back();
      }, 2000);
    },
  });

  useEffect(() => {
    // Record the click
    const userAgent = navigator.userAgent;
    const referrer = document.referrer;
    const ipAddress = "0.0.0.0"; // Will be set by backend from request

    recordClickMutation.mutate({
      shortCode,
      ipAddress,
      userAgent,
      referrer,
    });
  }, [shortCode]);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown(countdown - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  const handleContinue = () => {
    if (recordClickMutation.data?.originalUrl) {
      setIsRedirecting(true);
      setTimeout(() => {
        window.location.href = recordClickMutation.data.originalUrl;
      }, 500);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Loading State */}
        {recordClickMutation.isPending && (
          <div className="card-elegant text-center py-12">
            <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-slate-600">Carregando...</p>
          </div>
        )}

        {/* Ad Banner Section */}
        {recordClickMutation.data && !isRedirecting && (
          <div className="card-elegant space-y-8">
            {/* Ad Space */}
            <div className="bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl p-12 text-center min-h-64 flex items-center justify-center">
              <div className="space-y-4">
                <div className="text-6xl">📢</div>
                <p className="text-slate-600 text-lg">Espaço para Publicidade</p>
                <p className="text-sm text-slate-500">Seu anúncio aqui</p>
              </div>
            </div>

            {/* Countdown Section */}
            <div className="text-center space-y-6">
              <div>
                <p className="text-slate-600 mb-2">Você será redirecionado em:</p>
                <div className="inline-flex items-center justify-center">
                  <div className="relative w-32 h-32">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                      <circle
                        cx="60"
                        cy="60"
                        r="54"
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="2"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="54"
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="2"
                        strokeDasharray={`${(countdown / 8) * 339.3} 339.3`}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-4xl font-bold text-blue-600">{countdown}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Continue Button */}
              <div>
                <Button
                  onClick={handleContinue}
                  disabled={countdown > 0}
                  className="btn-primary px-8 py-3 text-lg"
                  size="lg"
                >
                  {countdown > 0 ? `Aguarde ${countdown}s` : "Continuar Agora"}
                </Button>
              </div>

              {/* Info */}
              <p className="text-sm text-slate-500">
                ✓ Clique registrado com sucesso
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {recordClickMutation.isError && (
          <div className="card-elegant text-center py-12">
            <div className="text-4xl mb-4">⚠️</div>
            <p className="text-slate-600 mb-4">Link inválido ou expirado</p>
            <Button
              onClick={() => window.history.back()}
              variant="outline"
              className="rounded-lg"
            >
              Voltar
            </Button>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-slate-500">
          <p>Powered by LinkCash - Transformando cliques em renda 💰</p>
        </div>
      </div>
    </div>
  );
}
