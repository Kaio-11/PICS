# Publicar o site

Site 100% estático: HTML, CSS, JS, favicon, manifesto, service worker e ícones. Não precisa de build, banco ou instalação. As fontes (Fraunces e Karla) vêm do Google Fonts; sem internet, o navegador usa as fontes de reserva.

## Instalar na tela inicial (app)

O site é um PWA: depois de publicado em HTTPS, pode ser adicionado à tela inicial.

- **iPhone/iPad:** abrir no Safari → Compartilhar → **Adicionar à Tela de Início**.
- **Android:** abrir no Chrome → menu ⋮ → **Adicionar à tela inicial** ou **Instalar app**.

O service worker (`sw.js`) guarda o site em cache: depois da primeira visita, ele abre mesmo sem internet. Para forçar atualização depois de mudar arquivos, troque a versão em `CACHE` no `sw.js` (ex.: `pics-na-espera-v2`).

## Recomendação: Vercel

**GitHub é onde o código fica; Vercel é onde o site fica no ar.** Você pode usar os dois: guardar a pasta no GitHub e importar no Vercel. Se quiser só um, use o Vercel.

### Caminho A — pelo site do Vercel (sem instalar nada)

1. Crie uma conta gratuita em <https://vercel.com> (pode entrar com Google ou GitHub).
2. Suba a pasta `site/` em um repositório no GitHub:
   - GitHub → **New repository** → dê um nome (ex.: `pics-na-espera`) → **Create**.
   - **Add file** → **Upload files** → arraste `index.html`, `styles.css`, `script.js`, `favicon.svg`, `manifest.webmanifest`, `sw.js`, `README.md` e a pasta `icons/` → **Commit changes**.
3. No Vercel: **Add New… → Project** → importe o repositório.
4. Configuração: **Framework Preset = Other**; **Build Command** vazio; **Output Directory** vazio (ou raiz). Clique em **Deploy**.
5. O Vercel entrega um endereço gratuito tipo `https://pics-na-espera.vercel.app`.

### Caminho B — pela linha de comando

Precisa de Node.js instalado (<https://nodejs.org>).

```bash
npm i -g vercel
cd "C:\Faculdade 27.1\Acao_PICS_Sala_Espera\site"
vercel
```

Siga o assistente (login, nome do projeto) e confirme. Para publicar de novo depois: `vercel --prod`.

### Depois de publicar

- Teste o link no celular: pausa, botões, seções e o modo brincadeira.
- Mande o endereço final para o grupo.
- **Atualize o QR code**: os impressos atuais apontam para a página do Ministério da Saúde. Quando o site estiver no ar, gere um QR novo apontando para ele e substitua no cartaz e nos cartões.

## Alternativa: GitHub Pages

1. Repositório público com os arquivos na raiz.
2. **Settings → Pages → Source: Deploy from a branch → main / (root)**.
3. O site fica em `https://SEU-USUARIO.github.io/pics-na-espera/`.

Serve, mas o Vercel é mais rápido de atualizar e não depende de configuração de branch.

## Alternativa: Netlify

Também aceita arrastar a pasta no painel (<https://app.netlify.com/drop>) e é o caminho mais curto se você não quiser GitHub nem Node.
