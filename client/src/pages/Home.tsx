import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BarChart3, Zap, Users, DollarSign, Link2, Shield } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  if (isAuthenticated && user) {
    navigate("/dashboard");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <Link2 className="w-8 h-8 text-blue-700" />
            <span className="text-2xl font-bold text-gradient">LinkCash</span>
          </div>
          <a href={getLoginUrl()}>
            <Button className="btn-primary">Entrar</Button>
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container py-20 md:py-32">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-in-up">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Transforme seus <span className="text-gradient">links em renda</span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Encurte seus links, ganhe com cada clique. Sistema completo de monetização com indicações, anti-fraude e painel administrativo elegante.
            </p>
            <div className="flex gap-4">
              <a href={getLoginUrl()}>
                <Button size="lg" className="btn-primary">
                  Começar Agora <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </a>
              <Button size="lg" variant="outline" className="rounded-lg border-2 border-slate-300">
                Saiba Mais
              </Button>
            </div>
          </div>

          <div className="animate-slide-in-right">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl blur-3xl opacity-20"></div>
              <div className="card-elegant relative">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <span className="font-mono text-sm text-slate-600">link.cash/abc123</span>
                    <span className="text-green-600 font-bold">+R$ 0.50</span>
                  </div>
                  <div className="h-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"></div>
                  <p className="text-sm text-slate-600">Ganho por 1000 cliques válidos</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-20">
        <div className="container">
          <h2 className="text-4xl font-bold text-center mb-4">Funcionalidades Poderosas</h2>
          <p className="text-center text-slate-600 mb-16 max-w-2xl mx-auto">
            Tudo que você precisa para monetizar seus links e crescer sua renda
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Link2,
                title: "Encurtamento Inteligente",
                description: "Gere links curtos únicos ou personalizados em segundos",
              },
              {
                icon: Zap,
                title: "Ganhos Automáticos",
                description: "Receba por cada clique válido. Sem limites de ganho",
              },
              {
                icon: Users,
                title: "Sistema de Indicação",
                description: "Ganhe comissão com cada usuário que você indicar",
              },
              {
                icon: BarChart3,
                title: "Estatísticas Detalhadas",
                description: "Acompanhe cliques, ganhos e performance em tempo real",
              },
              {
                icon: Shield,
                title: "Anti-Fraude Avançado",
                description: "Proteção contra cliques inválidos e bots",
              },
              {
                icon: DollarSign,
                title: "Saques Fáceis",
                description: "Solicite saques com mínimo acessível e aprovação rápida",
              },
            ].map((feature, idx) => (
              <Card key={idx} className="card-elegant hover:border-blue-300">
                <CardHeader>
                  <feature.icon className="w-12 h-12 text-blue-600 mb-4" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="container">
          <h2 className="text-4xl font-bold text-center mb-16">Como Funciona</h2>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: 1, title: "Cadastre-se", description: "Crie sua conta em segundos" },
              { step: 2, title: "Encurte Links", description: "Gere links curtos para compartilhar" },
              { step: 3, title: "Compartilhe", description: "Distribua seus links na web" },
              { step: 4, title: "Ganhe", description: "Receba por cada clique válido" },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { number: "10K+", label: "Usuários Ativos" },
              { number: "1M+", label: "Links Criados" },
              { number: "R$ 500K+", label: "Ganhos Distribuídos" },
            ].map((stat, idx) => (
              <div key={idx} className="card-elegant text-center">
                <p className="text-4xl font-bold text-gradient mb-2">{stat.number}</p>
                <p className="text-slate-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-700 via-purple-600 to-orange-500">
        <div className="container text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Pronto para Começar?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Junte-se a milhares de usuários que já estão ganhando com LinkCash
          </p>
          <a href={getLoginUrl()}>
            <Button size="lg" className="bg-white text-blue-700 hover:bg-slate-100 font-bold">
              Criar Conta Grátis <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="container">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Link2 className="w-6 h-6 text-blue-400" />
                <span className="font-bold text-white">LinkCash</span>
              </div>
              <p className="text-sm">Transformando cliques em renda</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Produto</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Recursos</a></li>
                <li><a href="#" className="hover:text-white">Preços</a></li>
                <li><a href="#" className="hover:text-white">API</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Empresa</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Blog</a></li>
                <li><a href="#" className="hover:text-white">Contato</a></li>
                <li><a href="#" className="hover:text-white">Suporte</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Privacidade</a></li>
                <li><a href="#" className="hover:text-white">Termos</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-sm">
            <p>&copy; 2026 LinkCash. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
