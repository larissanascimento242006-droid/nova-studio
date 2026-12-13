# 📬 Como receber os briefings e pedidos dos clientes (e-mail + planilha)

Este guia conecta o formulário do site a uma **planilha do Google** e ao **e-mail das sócias**.
Cada pedido enviado pelo site faz duas coisas automaticamente:

1. Vira uma **linha nova na planilha** (com data, nome, contato e o briefing completo)
2. Dispara um **e-mail** para as duas sócias com o resumo do pedido

Tudo grátis, pelo Google Apps Script. Configuração única, ~15 minutos.

---

## Passo 1 — Criar a planilha

1. Acesse [sheets.new](https://sheets.new) (com a conta Google da NOVA, se houver)
2. Renomeie a planilha para **NOVA STUDIO — Pedidos**
3. Compartilhe a planilha com a e-mail da outra sócia (botão **Compartilhar**, canto superior direito)

## Passo 2 — Colar o script

1. Na planilha, menu **Extensões → Apps Script**
2. Apague todo o código que aparecer e cole o bloco abaixo
3. Na linha `const TO = [...]`, troque pelos **e-mails das duas sócias** (entre aspas, separados por vírgula)

```javascript
const SHEET_NAME = 'Pedidos';
const TO = ['email-da-socia-1@gmail.com', 'email-da-socia-2@gmail.com'];

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) sh = ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(['Data', 'Nome', 'E-mail', 'WhatsApp', 'Canal preferido', 'Marca/Projeto', 'Resumo do briefing']);
    }
    sh.appendRow([new Date(), d.nome, d.email, d.whatsapp || '-', d.canal || '-', d.marca || '-', d.resumo || '-']);

    MailApp.sendEmail({
      to: TO.join(','),
      subject: 'Briefing NOVA STUDIO — ' + (d.marca || d.nome || 'Novo pedido'),
      body:
        'Novo briefing recebido pelo site:\n\n' +
        'Nome: ' + d.nome + '\n' +
        'E-mail: ' + d.email + '\n' +
        'WhatsApp: ' + (d.whatsapp || '-') + '\n' +
        'Canal preferido: ' + (d.canal || '-') + '\n' +
        'Marca/Projeto: ' + (d.marca || '-') + '\n\n' +
        '—— Resumo do briefing ——\n' + (d.resumo || '-')
    });

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

4. Salve (ícone de disquete ou `Ctrl+S`)

## Passo 3 — Publicar

1. Clique em **Implantar → Nova implantação**
2. Na engrenagem ao lado de "Selecionar tipo", escolha **App da Web**
3. Configure:
   - **Descrição**: `Recebedor de briefings do site`
   - **Executar como**: **Eu** (sua conta)
   - **Quem tem acesso**: **Qualquer pessoa** *(necessário para o site conseguir enviar)*
4. Clique em **Implantar** e autorize (escolha sua conta → "Avançado" → "Acessar ... (não seguro)" → Permitir — é o seu próprio script)
5. **Copie a URL do app da Web** (termina em `/exec`) e **envie para a Vibe** — ela conecta ao site

## Passo 4 — Testar

Depois que a URL estiver conectada ao site, envie um briefing de teste pela aba **Pedidos**
e confira: a linha aparece na aba **Pedidos** da planilha e o e-mail chega para as duas sócias.

---

## Perguntas frequentes

**É privado?** Sim. A planilha só é acessível por quem vocês convidarem. A URL do app
da Web só *recebe* dados — não expõe a planilha nem permite leitura de volta.

**Quanto custa?** Nada. A cota gratuita do Gmail/Apps Script (~100 e-mails/dia) é
muito acima do volume inicial de pedidos.

**E se o cliente não tiver internet boa?** O formulário avisa se o envio falhar e
sugere o contato por WhatsApp — nada é perdido em silêncio.

**Quero mudar os e-mails depois?** É só editar a linha `const TO = [...]` no Apps
Script e clicar em **Implantar → Gerenciar implantações → ✏️ Editar → Versão: Nova → Implantar**.
