# FichaFit

Ficha de treino semanal em PWA — mobile-first, offline-first, sem backend e sem login.

- **Locker 🔒/🔓**: abre sempre travado (só leitura; check de exercício e cronômetro de descanso funcionam). Destravado edita tudo.
- **Tabela** `IMG | EXERCÍCIO | SÉRIES | REPS | DESCANSO | CARGA` com carga anterior (`Ant:`), cronômetro flutuante e check de conclusão.
- **Persistência**: `localStorage` em tempo real + `navigator.storage.persist()`.
- **Compartilhar**: link compacto (`?p=…`, formato binário em base64url; links antigos `?plan=…` ainda abrem) via WhatsApp/`navigator.share`; ao abrir o link, o app oferece importar e substituir a ficha.
- **Importar link**: cole o link recebido para carregar a ficha dentro do app (no iPhone, o link aberto direto vai para o Safari, que guarda os dados separado do app instalado).
- **Imagens**: `public/exercises/<slug>.png` (lista em `public/exercises/README.md`); há fallback quando ausentes.

## Desenvolvimento

```bash
npm install
npm run dev
npm run build      # tsc + vite build
npm run icons      # regenera logo/ícones a partir de scripts/logo-source.jpeg
```

Para publicar em subpasta (GitHub Pages): `VITE_BASE=/fichafit/ npm run build`.
