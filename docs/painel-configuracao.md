# 🔐 Configuração do painel de pedidos (/admin)

Guia único de configuração — feito uma vez, em ~10 minutos.

## 1. Criar a tabela no banco

1. Abra o projeto `nova-studio` em [supabase.com/dashboard](https://supabase.com/dashboard)
2. No menu lateral, clique em **SQL Editor** → **New query**
3. Abra o arquivo `docs/supabase-setup.sql` deste repositório, **copie tudo** e cole no editor
4. Clique em **Run** (ou Ctrl+Enter). Deve aparecer "Success. No rows returned"

Isso cria a tabela `pedidos` com as regras de segurança: visitantes só conseguem
**enviar** pedidos; **ler e atualizar** só com login da equipe.

## 2. Fechar o cadastro para estranhos

1. Menu lateral → **Authentication** → **Providers** → **Email**
2. Desligue a opção **"Allow new users to sign up"** → Save

Assim ninguém consegue criar conta por conta própria — só as usuárias que
você cadastrar no passo 3.

## 3. Criar as contas de vocês

1. Menu lateral → **Authentication** → **Users** → **Add user** → **Create new user**
2. Preencha o e-mail da primeira sócia, crie uma senha (ela pode trocar depois),
   marque **"Auto Confirm User"** → Create
3. Repita para a segunda sócia

Pronto: essas duas contas são as únicas que entram no painel.

## 4. Primeiro acesso

- Endereço do painel: **https://larissanascimento242006-droid.github.io/nova-studio/admin/**
- Entre com o e-mail e a senha criados no passo 3
- Dica: ao abrir no celular, use "Adicionar à tela de início" para acessar rápido

## 5. Como o fluxo funciona

1. Cliente preenche o briefing em **/pedidos/** (ou na home)
2. O pedido é gravado no banco com referência única (`NOVA-2026-XXXX`)
   e o cliente só vê "enviado" depois da confirmação do servidor
3. O Formspree **continua** mandando o e-mail de aviso para vocês
4. No painel: pedidos mais recentes primeiro → clique para ler tudo,
   mudar o andamento, salvar observações internas e exportar **.md** ou **PDF**

## 6. Segurança — o que protege o quê

- A chave no código (`sb_publishable_…`) é pública **por design**; ela não dá
  acesso a nenhum dado
- A leitura e alteração de pedidos exige login (regras RLS no servidor, passo 1)
- O painel está marcado como `noindex` — não aparece em buscas; e mesmo com o
  link, quem não tem conta vê apenas a tela de login
