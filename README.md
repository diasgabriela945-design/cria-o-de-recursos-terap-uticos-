# Minhas Finanças 💗

App pessoal de controle financeiro, de uso exclusivo de uma pessoa. Funciona no celular, no
tablet e no computador, pode ser instalado na tela inicial (PWA), tem tema claro/escuro
automático e cor rosa.

---

## Índice
1. [O que o app faz](#1-o-que-o-app-faz)
2. [Tecnologias](#2-tecnologias)
3. [Instalar no computador (primeira vez)](#3-instalar-no-computador-primeira-vez)
4. [Uso no dia a dia](#4-uso-no-dia-a-dia)
5. [Publicar na internet (Vercel)](#5-publicar-na-internet-vercel)
6. [Instalar no celular e no tablet](#6-instalar-no-celular-e-no-tablet)
7. [Importar a fatura do cartão](#7-importar-a-fatura-do-cartão)
8. [Backup](#8-backup)
9. [Conexão com os bancos e consentimento](#9-conexão-com-os-bancos-e-consentimento)
10. [Segurança](#10-segurança)
11. [Regras de cálculo](#11-regras-de-cálculo)
12. [Problemas comuns](#12-problemas-comuns)
13. [Para desenvolvedores](#13-para-desenvolvedores)

---

## 1. O que o app faz

| Tela | O que tem |
|---|---|
| **Início** | Alertas de orçamento, entradas/saídas/saldo do mês, saldo de cada conta, fatura atual de cada cartão, gastos por categoria, gráfico dos últimos 6 meses, fixos x variáveis, contas fixas a pagar, total investido, metas. **Olhinho 👁️** para ocultar os valores. |
| **Lançamentos** | Receitas e despesas por mês, filtros (conta/cartão, categoria, tipo, busca), compras parceladas, exportar CSV. |
| **Fatura** | Escolha o cartão e o mês, importe o arquivo da fatura, digite o total e veja se bate. Mostra compras à vista, parcelas, tarifas/juros/estornos, duplicados, parcelas faltando e a projeção das próximas faturas. |
| **Mais → Contas e cartões** | Conta corrente, cartão (com dia de fechamento e vencimento) e dinheiro. |
| **Mais → Categorias** | Criar, renomear, mudar cor/ícone e marcar como gasto **fixo** ou **variável**. |
| **Mais → Orçamento do mês** | Limite por categoria, com alerta em **80%** e **100%**. |
| **Mais → Metas de economia** | Metas com valor, prazo, aportes/retiradas e barra de progresso. |
| **Mais → Gastos fixos e variáveis** | Contas fixas do mês (a vencer / atrasada / paga) e planilha de planejamento (previsto x gasto). |
| **Mais → Investimentos** | Quanto você aplicou em cada investimento (aplicações e resgates). |
| **Mais → Importar fatura ou extrato** | Importar CSV/OFX e desfazer importações. |
| **Mais → Exportar / Backup** | CSV dos lançamentos e backup completo de todos os dados. |

As categorias **aprendem**: quando você corrige a categoria de um lançamento, o app guarda a regra
e aplica nos próximos do mesmo estabelecimento.

---

## 2. Tecnologias

- **Next.js + TypeScript**: telas e servidor no mesmo projeto.
- **Tailwind CSS**: visual mobile-first.
- **Supabase** (grátis): banco de dados Postgres na nuvem + login.
- **Vercel** (grátis para uso pessoal): hospedagem na internet.
- **Vitest**: testes automáticos das regras de cálculo.

Por quê: custo zero, uma linguagem só, ferramentas muito usadas (fácil achar ajuda) e publicação
com poucos cliques.

---

## 3. Instalar no computador (primeira vez)

> Já fez isso? Pule para [Uso no dia a dia](#4-uso-no-dia-a-dia).

### 3.1 Programas
1. **Node.js**: baixe a versão **LTS** em https://nodejs.org e instale (Avançar, Avançar…).
2. **Git**: https://git-scm.com/download/win (pode manter as opções padrão).
3. Confira se a **data e a hora do Windows estão certas** (relógio → "Ajustar data e hora" →
   "Definir horário automaticamente" → "Sincronizar agora"). Com a data errada a instalação falha.

### 3.2 Baixar o projeto
Abra o **Git Bash** e rode, uma linha de cada vez:
```bash
cd ~/Documents
git clone https://github.com/diasgabriela945-design/cria-o-de-recursos-terap-uticos-.git financas
cd financas
npm install
```
> No Git Bash, **Ctrl+V não cola**: use o botão direito do mouse → *Paste*, ou **Shift + Insert**.

### 3.3 Banco de dados no Supabase
1. Acesse https://supabase.com → **Start your project** → entre com o GitHub.
2. **New project**: nome `financas`, gere e **guarde** a senha do banco, região **South America (São Paulo)**.
3. **Bloquear cadastros**: Authentication → **Sign In / Providers** → desligue
   **Allow new users to sign up** → Save.
4. **Criar sua usuária**: Authentication → **Users** → **Add user → Create new user** → e-mail e
   senha, marque **Auto Confirm User** → Create user.
5. **Criar as tabelas** (rode os dois arquivos, nesta ordem, uma única vez cada):
   - SQL Editor → **+ New query** → cole todo o conteúdo de `supabase/migrations/0001_estrutura.sql` → **Run**.
   - **+ New query** → cole `supabase/migrations/0002_fixos_investimentos.sql` → **Run**.
   - Se aparecer o aviso *"Potential issue detected"*, clique em **Run and enable RLS**.
   - O resultado esperado é **"Success. No rows returned"**.
   - Dica: para abrir um arquivo pelo Git Bash, use `notepad supabase/migrations/0001_estrutura.sql`
     (copie com Ctrl+A, Ctrl+C e feche o Bloco de Notas).

### 3.4 Chaves do projeto
1. No Supabase: botão **Connect** → **App Frameworks** → **Next.js**. Você verá o endereço
   (`NEXT_PUBLIC_SUPABASE_URL`) e a chave **anon** ou **publishable**.
   ⚠️ **Nunca** use a chave **secret** / **service_role**.
2. No Git Bash, dentro da pasta `financas`:
   ```bash
   cp .env.example .env.local
   notepad .env.local
   ```
3. Troque só o que vem depois do `=` (sem espaços, sem aspas, com **um** `https://`):
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...   (ou sb_publishable_...)
   ```
4. Salve (Ctrl+S) e **feche o Bloco de Notas** (o Git Bash fica esperando até você fechar).

### 3.5 Ligar o app
```bash
npm run dev
```
Abra **http://localhost:3000** e entre com o e-mail e a senha criados no Supabase.

### 3.6 Primeiros passos dentro do app
1. **Mais → Contas e cartões**: cadastre Conta Nubank, Cartão Nubank, Conta Bradesco, Cartão
   Bradesco e Dinheiro (nos cartões, informe o dia de fechamento e de vencimento).
2. **Mais → Categorias**: ajuste as categorias e quais são gastos fixos.
3. **Lançamentos → +** ou **Fatura → Importar fatura**.

---

## 4. Uso no dia a dia

**No computador (sem publicar):**
```bash
cd ~/Documents/financas
npm run dev
```
Abra http://localhost:3000. Para desligar: **Ctrl + C** no Git Bash (ou feche a janela).
Enquanto o app está ligado, o Git Bash fica ocupado — para digitar outros comandos, aperte
Ctrl + C antes ou abra outra janela do Git Bash.

**Pegar uma versão nova do app** (quando houver novidades):
```bash
cd ~/Documents/financas
git pull
npm install
npm run dev
```
Se a novidade trouxer um arquivo novo em `supabase/migrations/`, rode-o no SQL Editor do Supabase
(o app mostra um aviso amarelo quando falta).

**Depois de publicado** (seção 5), basta abrir o app no celular/tablet/computador — sem Git Bash.

---

## 5. Publicar na internet (Vercel)

A Vercel hospeda o app de graça e gera um endereço seguro (https), por exemplo
`minhas-financas.vercel.app`. Os dados continuam no mesmo Supabase.

1. Acesse https://vercel.com → **Sign Up** → escolha **Hobby** (uso pessoal) → **Continue with GitHub**.
2. Na tela inicial da Vercel: **Add New… → Project**.
3. Encontre o repositório `cria-o-de-recursos-terap-uticos-` e clique em **Import**.
   - Se ele não aparecer: clique em **Adjust GitHub App Permissions** e libere o acesso a esse repositório.
4. Na tela de configuração:
   - **Project Name**: por exemplo `minhas-financas` (vira o endereço `minhas-financas.vercel.app`).
   - **Framework Preset**: deve aparecer **Next.js** sozinho.
   - Abra **Environment Variables** e adicione as **duas** variáveis, com os **mesmos valores do
     seu `.env.local`**:
     | Key | Value |
     |---|---|
     | `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxxxxxx.supabase.co` |
     | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | sua chave anon/publishable |
5. Clique em **Deploy** e espere 1–3 minutos. Ao terminar, clique na imagem do site ou em
   **Continue to Dashboard → Visit** para abrir o endereço.
6. No Supabase: Authentication → **URL Configuration** → em **Site URL** coloque o endereço da
   Vercel (ex.: `https://minhas-financas.vercel.app`) → **Save**.
7. Abra o endereço e faça login. Pronto!

**Atualizações**: sempre que o ramo `main` do GitHub receber mudanças, a Vercel publica a versão
nova sozinha em 1–3 minutos.

**Mudou a chave do Supabase?** Vercel → seu projeto → **Settings → Environment Variables** →
edite → depois **Deployments → ⋯ → Redeploy**.

---

## 6. Instalar no celular e no tablet

Depois de publicado (seção 5):

- **Chrome (Android, inclusive Galaxy Tab S6 Lite)**: abra o endereço → menu **⋮** →
  **Instalar app** (ou **Adicionar à tela inicial**) → **Instalar**.
- **Samsung Internet**: abra o endereço → menu **≡** → **Adicionar página a** → **Tela inicial**.
- **iPhone/iPad (Safari)**: botão **Compartilhar** → **Adicionar à Tela de Início**.

O ícone rosa "R$" aparece na tela inicial e o app abre em tela cheia.

---

## 7. Importar a fatura do cartão

1. **Nubank**: no app, abra a fatura do mês → **Exportar fatura** (CSV). Envie o arquivo para você
   mesma (e-mail, WhatsApp Web, Google Drive) e baixe no aparelho onde vai importar.
2. No app: **Fatura** → escolha o cartão e o mês (mês do **vencimento**) → **Importar fatura** →
   escolha o arquivo.
3. Confira a prévia: tipos (compra, parcela, IOF, estorno, pagamento) e categorias sugeridas.
   Itens que já existem no app vêm desmarcados.
4. **Importar** → digite o **total da fatura** do app do banco → **Conferir**.
5. Fatura ainda aberta? Importe de novo quando fechar: só as compras novas entram.
6. Errou? **Mais → Importar fatura ou extrato → Importações recentes → Desfazer**.

Formatos aceitos: **CSV** (fatura e extrato do Nubank e CSVs com colunas de data, descrição e
valor) e **OFX**. **PDF ainda não é aceito.**

---

## 8. Backup

Seus dados ficam no Supabase (na nuvem), não no computador. Mesmo assim, faça cópias:

- **Backup completo** (recomendado 1× por mês): **Mais → Baixar backup completo**. Baixa um arquivo
  `.json` com **todos** os dados (contas, lançamentos, faturas, orçamentos, metas, fixos,
  investimentos). Guarde em lugar seguro (ex.: Google Drive pessoal) e **não compartilhe** — ele
  contém seus dados financeiros. Para restaurar a partir dele, peça ajuda a um desenvolvedor.
- **Planilha (CSV)**: **Mais → Exportar tudo (backup CSV)** — todos os lançamentos, abre no Excel.
- **Supabase**: o plano gratuito **pausa projetos sem uso por 7 dias**. Para evitar isso, a Vercel
  chama `/api/keepalive` uma vez por dia (configurado em `vercel.json`), o que mantém o banco ativo.
  Se mesmo assim ele pausar, o app mostra a página **"O banco de dados não respondeu"**: entre em
  https://supabase.com, abra o projeto e clique em **Restore project**. Os dados continuam lá.

---

## 9. Conexão com os bancos e consentimento

Por escolha da usuária, o app **não usa Open Finance**: os dados entram por **importação de
arquivos** (CSV/OFX) baixados nos apps dos bancos, e por lançamentos manuais. Por isso **não existe
consentimento bancário para renovar** e o app **nunca** recebe senhas de banco.

Se no futuro quiser conexão automática, a opção gratuita estudada é a Pluggy via "Meu Pluggy"
(Open Finance, consentimento renovado no app do banco a cada até 12 meses).

---

## 10. Segurança

- **Uma única usuária**: cadastro público desligado no Supabase; só a conta criada manualmente entra.
- **Cada registro só pode ser lido/alterado pela dona** (Row Level Security em todas as tabelas).
- **Nenhuma senha de banco** é guardada.
- **Chaves só em variáveis de ambiente** (`.env.local` no computador, painel da Vercel online) —
  nunca no código. O `.env.local` não vai para o GitHub.
- Usa apenas a chave **anon/publishable** (nunca a *secret*/*service_role*).
- Cabeçalhos de segurança contra abertura do app dentro de outros sites.
- O service worker do PWA **não guarda** dados financeiros em cache.

---

## 11. Regras de cálculo

- Valores guardados em **centavos** (sem erros de arredondamento). Datas em dd/mm/aaaa.
- **Fatura**: compras feitas *antes* do dia de fechamento entram na fatura daquele mês; *no dia*
  do fechamento ou depois vão para a próxima. A fatura leva o nome do mês do **vencimento**.
- **Parcelas**: valor total dividido igualmente; centavos que sobram na 1ª parcela.
- **Conferência da fatura**: soma = compras à vista + parcelas + tarifas/juros − estornos
  (pagamentos não entram). Diferença = total digitado − soma.
- **Duplicados**: mesma data/valor/descrição vindos de lugares diferentes, a mesma parcela duas
  vezes, ou lançamento manual com o mesmo valor de um importado (até 5 dias). Duas linhas iguais no
  mesmo arquivo do banco são compras reais.
- **Projeção**: a partir da parcela mais recente de cada compra, as restantes caem uma por mês.
- **Entradas/saídas**: pagamento de fatura não conta (as compras já contaram); estorno diminui as saídas.
- **Orçamento**: % = gasto da categoria no mês ÷ limite; alerta em 80%, estouro em 100%. No mês
  atual, se nada foi definido, copia os limites do mês anterior.
- **Metas**: guardado = aportes − retiradas; por mês = quanto falta ÷ meses até o prazo.
- **Fixos x variáveis**: pela marcação da categoria de cada gasto (sem categoria = variável).
- **Investimentos**: total aplicado = aplicações − resgates (sem rendimentos).

---

## 12. Problemas comuns

| Problema | Solução |
|---|---|
| Não consigo colar no Git Bash | Botão direito → *Paste*, ou **Shift + Insert**. |
| Digito e nada acontece no Git Bash | O app está ligado (sem `$` no final) ou o Bloco de Notas está aberto. Aperte **Ctrl + C** ou feche o Bloco de Notas. |
| `CERT_NOT_YET_VALID` no `npm install` | Data/hora do Windows errada. Sincronize o relógio e rode `rm -rf node_modules` e `npm install`. |
| "Não foi possível conectar ao banco de dados" | Confira o `.env.local` (um só `https://`, chave completa, sem espaços) e reinicie com `npm run dev`. Online: confira as variáveis na Vercel. Projeto pausado? Veja a seção 8. |
| "O banco de dados não respondeu" ou erro `504 MIDDLEWARE_INVOCATION_TIMEOUT` | Projeto do Supabase pausado: supabase.com → projeto → **Restore project**, espere alguns minutos e tente de novo. |
| "E-mail ou senha incorretos" | Recrie a usuária no Supabase (Authentication → Users) com **Auto Confirm User**. |
| Aviso amarelo "Falta atualizar o banco de dados" | Rode o arquivo `.sql` indicado no SQL Editor do Supabase. |
| `cp: target ... is not a directory` | Espaço a mais no comando: é `.env.example` tudo junto. |
| Arquivo de fatura não reconhecido | O app mostra os nomes das colunas encontradas. Envie essa mensagem (sem os dados) para ajustar. |

---

## 13. Para desenvolvedores

```bash
npm run dev     # servidor de desenvolvimento (http://localhost:3000)
npm test        # testes das regras de cálculo (Vitest)
npm run lint    # verificação de código
npm run build   # build de produção
```

**Estrutura**
```
src/app/(app)/        telas internas (início, lançamentos, fatura, mais, orçamento, metas, fixos, investimentos, importar)
src/app/login/        tela e ações de login
src/app/api/          exportar CSV e backup completo
src/components/       componentes visuais (menu, gráficos, campos)
src/lib/              regras de negócio puras + testes (*.test.ts) e acesso a dados (data.ts)
supabase/migrations/  SQL do banco (rodar em ordem no SQL Editor)
```

**Banco de dados**: `0001_estrutura.sql` (contas, categorias, lançamentos, importações, regras,
faturas, orçamentos, metas) e `0002_fixos_investimentos.sql` (tipo fixo/variável, contas fixas,
planejamento, investimentos). Todas as tabelas com RLS `user_id = auth.uid()`.
