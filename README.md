# TOLK — Official Artist Experience

Site oficial de **TOLK** — DJ, produtor e fundador da **Shield Records**.
Bass House / Tech House. Experiência audiovisual em página única, estática, sem dependências de build.

## Stack

- HTML5 semântico + SEO (Open Graph, JSON-LD `MusicGroup`)
- CSS autoral (design tokens, grid, motion, reduced-motion)
- JavaScript vanilla (IntersectionObserver, rAF, WebGL)
- WebGL hero shader (fbm domain warp) com fallback CSS
- Deploy estático na Vercel

Zero frameworks. Zero bundler. Zero cookies. Zero tracking.

## Estrutura

```
tolk/
├── index.html
├── vercel.json
├── assets/
│   ├── favicon.svg
│   ├── css/style.css
│   ├── js/config.js
│   ├── js/shader.js
│   ├── js/main.js
│   └── img/tolk-portrait.jpg
├── robots.txt
└── README.md
```

## Rodar local

```powershell
npx serve . -l 4173
# http://localhost:4173
```

Abrir `index.html` direto funciona, mas o Spotify embed e o clipboard exigem `http://`/`https://`.

## Conteúdo e integrações

| Canal | URL |
|---|---|
| Instagram | https://www.instagram.com/tolklive |
| Spotify | https://open.spotify.com/artist/6Gi9CgctHfrDxsc5qGBb4r |
| YouTube | https://www.youtube.com/@Tolklive |
| DM / booking | https://ig.me/m/tolklive |

Regra editorial aplicada: nenhuma foto, evento, release ou dado biográfico foi inventado.
O retrato em `The Artist` é a foto oficial do perfil do Spotify. Os frames de `Behind the Decks`
e `The Movement` são placeholders gráficos (CSS) prontos para receber mídia oficial.

### Substituir mídia real

1. Coloque os arquivos em `assets/img/` (ex.: `deck-01.jpg`, `aftermovie-01.mp4`).
2. Em `index.html`, troque o `<span class="deck__art">` por
   `<img class="deck__art" src="/assets/img/deck-01.jpg" alt="...">` (o CSS já cobre `position:absolute`).
3. Para vídeo, use `<video class="deck__art" autoplay muted loop playsinline>`.
4. Atualize `alt` e os links de cada card.

## Formulário de booking

`assets/js/config.js`:

```js
window.TOLK_CONFIG = {
  bookingEmail: "",   // ex.: "booking@dominio.com"  -> abre cliente de e-mail
  formEndpoint: "",   // ex.: Formspree / API própria -> POST JSON
  ...
};
```

Ordem de fallback:

1. `formEndpoint` presente → `POST application/json` com `{name,email,type,date,venue,budget,message}`.
2. `bookingEmail` presente → `mailto:` montado com assunto e briefing.
3. Nenhum dos dois → copia o briefing para o clipboard e abre a DM oficial (`ig.me/m/tolklive`).

O honeypot (`company`) descarta bots sem feedback.

## Deploy

```powershell
vercel --prod
```

`vercel.json` define `cleanUrls`, cache de assets e headers de segurança.

## Performance

- Sem bibliotecas externas além das fontes (Google Fonts, `display=swap`).
- Shader limitado a ~45 fps, DPR máx. 1.6 e teto de 2.4 MP; pausa fora da viewport e com aba oculta.
- `prefers-reduced-motion` respeitado em CSS e JS.
- Imagens com `loading="lazy"` e dimensões declaradas.

## Acessibilidade

Skip link, foco visível, `aria-live` no status do formulário, labels explícitos,
menu com `aria-expanded` e fechamento por `Esc`, contraste alto em ambos os temas.

## QA

Checklist manual:

- [ ] Hero com shader e fallback sem WebGL
- [ ] Navegação, menu mobile e âncoras com offset
- [ ] Reveals, parallax e statement scroll-linked
- [ ] Rail arrastável (mouse) e scroll nativo (touch)
- [ ] Formulário: validação, honeypot e três fluxos de envio
- [ ] Spotify embed carregando
- [ ] 390px, 768px, 1440px e 2560px sem overflow horizontal
