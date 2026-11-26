# Minhas Finanças 💗

App pessoal de controle financeiro (uso exclusivo de uma pessoa). Funciona no
celular, no tablet e no computador, e pode ser instalado na tela inicial (PWA).

> Este README será completado ao final do projeto (backup, publicação etc.).
> Por enquanto ele cobre a **Etapa (a): estrutura do app e login**.

## Tecnologias
- **Next.js + TypeScript**: telas e servidor no mesmo projeto.
- **Tailwind CSS**: visual (rosa, claro/escuro automático, botões grandes).
- **Supabase**: banco de dados na nuvem e login.
- **Vitest**: testes automáticos das regras de cálculo.

## Como rodar no seu computador (Windows)

### 1. Instale os programas (só na primeira vez)
1. **Node.js**: baixe a versão "LTS" em https://nodejs.org e instale (Avançar, Avançar…).
2. **Git**: baixe em https://git-scm.com/download/win e instale (pode manter as opções padrão).
3. (Opcional, recomendado) **VS Code**: https://code.visualstudio.com, para ver e editar os arquivos.

### 2. Baixe o projeto
Abra o programa **"Git Bash"** (instalado junto com o Git) e rode:
```bash
cd ~/Documents
git clone https://github.com/diasgabriela945-design/cria-o-de-recursos-terap-uticos-.git financas
cd financas
git checkout claude/personal-finance-app-dfmhij
npm install
```

### 3. Crie o banco de dados no Supabase (grátis)
1. Acesse https://supabase.com e clique em **Start your project**. Entre com sua conta do GitHub.
2. Clique em **New project**. Nome: `financas`. Crie uma senha forte para o banco (guarde-a
   num lugar seguro). Região: **South America (São Paulo)**. Clique em **Create new project**.
3. **Desligue o cadastro de novas pessoas** (só você usa o app):
   menu **Authentication → Sign In / Providers** → desative **Allow new users to sign up** → **Save**.
4. **Crie a sua usuária**: menu **Authentication → Users** → **Add user → Create new user**.
   Digite seu e-mail e uma senha, marque **Auto Confirm User** e clique em **Create user**.
5. Pegue as chaves: menu **Project Settings → API** (ou o botão **Connect**). Você vai precisar de:
   - **Project URL** (algo como `https://abcd1234.supabase.co`)
   - **anon public key** (um texto bem longo)

### 4. Coloque as chaves no projeto
Na pasta do projeto, copie o arquivo de exemplo:
```bash
cp .env.example .env.local
```
Abra o `.env.local` (no VS Code ou Bloco de Notas) e cole os valores do passo anterior.
Esse arquivo **nunca** vai para o GitHub.

### 5. Rode o app
```bash
npm run dev
```
Abra http://localhost:3000 no navegador e entre com o e-mail e a senha que você criou.

### Testar no tablet/celular (mesma rede Wi-Fi)
Ao rodar `npm run dev`, aparece um endereço "Network" (ex.: `http://192.168.0.10:3000`).
Abra esse endereço no navegador do tablet. *A instalação na tela inicial só funciona
depois que o app for publicado online (etapa final), porque exige endereço seguro (https).*

### Rodar os testes automáticos
```bash
npm test
```

## Segurança
- Senhas de banco **nunca** são guardadas.
- Chaves ficam só em variáveis de ambiente (`.env.local` / painel da hospedagem), nunca no código.
- Cadastro público desligado: somente a usuária criada manualmente consegue entrar.
