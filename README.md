# FlowFinance 💼📊

**FlowFinance** é uma aplicação completa, minimalista e intuitiva de gestão financeira pessoal e empresarial. Projetada com foco na usabilidade e performance, permite acompanhar receitas, despesas parceladas, metas de economia, relatórios avançados com exportação e sincronização na nuvem em tempo real com autenticação Google e Firebase Firestore.

---

## 🚀 Funcionalidades Principais

- **🔐 Autenticação & Sincronização na Nuvem**
  - Login seguro com uma conta Google (Firebase Authentication).
  - Sincronização em tempo real via **Firebase Firestore** para acessar seus dados em qualquer dispositivo.
  - Funciona também em modo offline/local com suporte a `localStorage`.

- **💰 Gestão de Transações**
  - Cadastro rápido de receitas e despesas.
  - Suporte a **compras parceladas** com cálculo e geração automática de parcelas futuras.
  - Marque lançamentos como **Pagos** ou **Pendentes** com um único clique.
  - Lançamentos recorrentes.

- **📅 Filtros de Período Personalizados & Busca**
  - Navegação entre meses.
  - **Filtro por intervalo de datas customizado** (Data Inicial e Data Final).
  - Atalhos rápidos de período: *7 Dias*, *30 Dias*, *Este Mês*, *Este Ano*.
  - Busca textual em tempo real e filtros por categoria, tipo e status.

- **🎯 Metas de Economia Flexíveis**
  - Defina nome da meta (ex: *Reserva de Emergência*, *Viagem*, *Aporte*) e valor alvo mensal.
  - Barra de progresso dinâmica que indica a porcentagem alcançada e quanto falta para atingir a meta.

- **📈 Relatórios & Gráficos Interativos**
  - Indicadores de Saldo Atual, Receitas e Despesas do período.
  - Distribuição visual por categoria e balanço mensal.
  - Exportação completa de relatórios em **PDF** e **CSV**.

- **🎨 Design & PWA**
  - Interface responsiva com suporte a **Modo Escuro (Dark Mode)** e **Modo Claro**.
  - Suporte a instalação como **PWA (Progressive Web App)** no celular e desktop.

---

## 🛠️ Tecnologias Utilizadas

- **Frontend:** React 18, TypeScript, Vite
- **Estilização:** Tailwind CSS, Lucide React Icons
- **Backend & Banco de Dados:** Firebase Firestore, Firebase Authentication
- **Documentação & Validação:** TypeScript `--noEmit` & ESLint

---

## 📂 Estrutura do Projeto

```
├── firebase-blueprint.json    # Esquema das coleções Firestore
├── firestore.rules            # Regras de segurança Firestore por usuário
├── src/
│   ├── components/            # Componentes React (Dashboard, TransactionList, Modais, etc.)
│   ├── lib/                   # Configurações Firebase e Firestore Realtime Sync
│   ├── utils/                 # Formatadores de moeda/data e storage local
│   ├── types.ts               # Tipagens globais em TypeScript
│   ├── App.tsx                # Componente principal e gerenciamento de estado
│   └── main.tsx               # Ponto de entrada da aplicação
└── package.json
```

---

## 💻 Como Rodar o Projeto Localmente

1. **Clone o repositório:**
   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd flowfinance
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

4. Acesse no seu navegador em `http://localhost:3000`.

---

## ☁️ Como Fazer Deploy na Vercel

O projeto está pronto para ser publicado na Vercel em poucos passos:

### Opção 1: Pela Interface Web da Vercel (Recomendado)
1. Faça upload do código para o **GitHub** ou **GitLab**.
2. Acesse [vercel.com](https://vercel.com) e clique em **Add New Project**.
3. Importe o repositório do seu projeto.
4. O Vercel detectará automaticamente a framework **Vite**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Clique em **Deploy**.

### Opção 2: Pelo Vercel CLI
```bash
npm install -g vercel
vercel
```

> ⚠️ **Importante (Autenticação Google):**
> Após publicar na Vercel, acesse o **Firebase Console** > **Authentication** > **Settings** > **Authorized domains** e adicione o domínio gerado pela Vercel (ex: `seu-app.vercel.app`) para permitir o login com Google na URL de produção.

---

## 🔒 Regras de Segurança (Firestore Rules)

Os dados no Firestore são isolados por usuário authenticated (`request.auth.uid == userId`):

```groovy
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /{document=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```
