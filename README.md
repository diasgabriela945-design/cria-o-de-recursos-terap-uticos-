# Minhas Finanças 💗

App pessoal de controle financeiro (uso exclusivo de uma pessoa). Funciona no
celular, no tablet e no computador, e pode ser instalado na tela inicial (PWA).

> Este README será completado ao final do projeto (backup, publicação etc.).
> Já pronto: **(a)** estrutura e login · **(b)** lançamentos, contas/cartões, categorias e exportação CSV · **(c)** aba Fatura com importação de arquivo · **(e)** painel, orçamento e metas · gastos fixos/variáveis, investimentos e olhinho para ocultar valores.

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

### 4. Crie as tabelas do banco de dados
1. No Supabase, abra o menu **SQL Editor** e clique em **New query**.
2. No projeto, abra o arquivo `supabase/migrations/0001_estrutura.sql`, copie **todo** o conteúdo e cole no editor.
3. Clique em **Run**. Deve aparecer "Success. No rows returned".
   (Isso é feito uma única vez. As categorias padrão são criadas sozinhas no primeiro acesso.)

### 5. Coloque as chaves no projeto
Na pasta do projeto, copie o arquivo de exemplo:
```bash
cp .env.example .env.local
```
Abra o `.env.local` (no VS Code ou Bloco de Notas) e cole os valores do passo anterior.
Esse arquivo **nunca** vai para o GitHub.

### 6. Rode o app
```bash
npm run dev
```
Abra http://localhost:3000 no navegador e entre com o e-mail e a senha que você criou.

### Primeiros passos dentro do app
1. **Mais → Contas e cartões**: cadastre "Conta Nubank", "Cartão Nubank", "Conta Bradesco",
   "Cartão Bradesco" e "Dinheiro". Nos cartões, informe o dia de fechamento e de vencimento.
2. **Lançamentos → botão +**: adicione receitas e despesas. Compras no cartão podem ser parceladas
   (o app cria uma parcela em cada fatura).
3. **Mais → Categorias**: crie, renomeie ou mude cores e ícones.
4. **Exportar**: em Lançamentos (mês filtrado) ou em Mais → "Exportar tudo (backup CSV)".

### Aba Fatura (conferir a fatura do cartão)
1. **Baixe a fatura no app do banco.** Nubank: abra a fatura do mês → "Exportar fatura" (arquivo CSV).
   Passe o arquivo para o computador (por e-mail, Google Drive, WhatsApp Web etc.).
2. No app: **Fatura → escolha o cartão e o mês → "Importar fatura"** → selecione o arquivo.
   Confira a prévia (categorias sugeridas, itens repetidos desmarcados) e toque em **Importar**.
3. **Digite o total da fatura** (como aparece no app do banco) e toque em **Conferir**:
   - ✅ "A fatura bate!" — tudo certo;
   - ⚠️ "Faltam R$ X" ou "Há R$ X a mais" — o app mostra parcelas que deveriam estar na fatura,
     lançamentos duplicados (destacados em amarelo) e dicas do que pode ser.
4. **Próximas faturas**: projeção das parcelas que ainda vão vencer.
5. **Categorias que aprendem**: ao corrigir a categoria de um lançamento, o app guarda a regra e
   aplica automaticamente nos próximos do mesmo estabelecimento.
6. **Errou a importação?** Mais → Importar fatura ou extrato → "Importações recentes" → **Desfazer**.

### Painel, orçamento e metas
- **Início (painel)**: alertas de orçamento, entradas/saídas/saldo do mês, saldo de cada conta,
  fatura atual de cada cartão, gastos por categoria e gráfico dos últimos 6 meses
  (toque em "Ver em tabela" para ver os números).
- **Mais → Orçamento do mês**: defina um limite por categoria. O app avisa ao passar de **80%** (⚠️)
  e de **100%** (🚨). No mês atual, se nada foi definido, os limites do mês anterior são copiados.
- **Mais → Metas de economia**: crie metas (valor e prazo), registre quanto guardou ou retirou e
  acompanhe a barra de progresso. Com prazo, o app calcula quanto guardar por mês.

### Gastos fixos e variáveis, investimentos e olhinho
> ⚠️ Estas funções precisam do arquivo `supabase/migrations/0002_fixos_investimentos.sql` rodado no
> Supabase (SQL Editor → New query → colar → Run), uma única vez. Enquanto não rodar, o app mostra um aviso.

- **Mais → Gastos fixos e variáveis**:
  - topo: quanto foi para gastos **fixos** e **variáveis** no mês (pela categoria de cada lançamento;
    mude o tipo da categoria em Mais → Categorias);
  - aba **Contas fixas**: cadastre aluguel, internet, academia etc. com valor e dia de vencimento.
    Todo mês aparecem como ⏳ A vencer, ⚠️ Atrasada ou ✅ Paga. Ao marcar como paga você pode
    criar o lançamento da despesa automaticamente (e desmarcar apaga esse lançamento);
  - aba **Planejamento**: planilha do mês com descrição, valor previsto e valor gasto, separada em
    fixos e variáveis. Salva sozinha. Dá para copiar a planilha do mês anterior.
- **Mais → Investimentos**: cadastre cada investimento e registre aplicações e resgates. O app mostra
  o total aplicado (não mexe no saldo das contas e não calcula rendimentos).
- **Olhinho 👁️ na tela inicial**: toque para borrar/mostrar os valores. A escolha fica salva neste aparelho.

Formatos aceitos: **CSV** (Nubank fatura e conta, e CSVs com colunas de data, descrição e valor) e **OFX**.
PDF ainda não é aceito.

### Testar no tablet/celular (mesma rede Wi-Fi)
Ao rodar `npm run dev`, aparece um endereço "Network" (ex.: `http://192.168.0.10:3000`).
Abra esse endereço no navegador do tablet. *A instalação na tela inicial só funciona
depois que o app for publicado online (etapa final), porque exige endereço seguro (https).*

### Rodar os testes automáticos
```bash
npm test
```

## Regras de cálculo (resumo)
- Valores guardados em centavos (sem erros de arredondamento).
- **Fatura do cartão**: compras feitas *antes* do dia de fechamento entram na fatura daquele mês;
  compras *no dia* do fechamento ou depois vão para a próxima. A fatura leva o nome do mês de vencimento.
- **Parcelas**: o valor total é dividido igualmente; os centavos que sobram ficam na 1ª parcela.
- **Pagamento de fatura** não conta como gasto (as compras do cartão já contaram).
- **Conferência**: soma da fatura = compras à vista + parcelas + tarifas/juros − estornos
  (pagamentos não entram). Diferença = total digitado − soma.
- **Duplicados**: mesma data/valor/descrição vindos de lugares diferentes, a mesma parcela duas
  vezes, ou um lançamento manual com o mesmo valor de um importado (até 5 dias de distância).
  Duas linhas iguais no mesmo arquivo do banco são consideradas compras reais.
- **Gastos e saídas**: estornos diminuem as saídas (não contam como entrada).
- **Orçamento**: % usado = gasto da categoria no mês ÷ limite; alerta em 80% e estouro em 100%.
- **Metas**: guardado = soma dos aportes − retiradas; por mês = quanto falta ÷ meses até o prazo.
- **Projeção**: para cada compra parcelada, a partir da parcela mais recente, as restantes caem
  uma por mês nas próximas faturas.

## Segurança
- Senhas de banco **nunca** são guardadas.
- Chaves ficam só em variáveis de ambiente (`.env.local` / painel da hospedagem), nunca no código.
- Cadastro público desligado: somente a usuária criada manualmente consegue entrar.
