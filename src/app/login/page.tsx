import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-10">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-3xl font-bold text-on-primary">
          R$
        </div>
        <h1 className="text-2xl font-bold">Minhas Finanças</h1>
        <p className="mt-1 text-muted">Entre para continuar</p>
      </div>

      {isSupabaseConfigured() ? (
        <LoginForm />
      ) : (
        <div className="card text-sm leading-relaxed">
          <p className="font-semibold">Quase lá! Falta configurar o banco de dados.</p>
          <p className="mt-2 text-muted">
            Crie o arquivo <code>.env.local</code> (copie de <code>.env.example</code>) e preencha
            com os dados do seu projeto no Supabase. Depois reinicie o app com{" "}
            <code>npm run dev</code>.
          </p>
        </div>
      )}
    </main>
  );
}
