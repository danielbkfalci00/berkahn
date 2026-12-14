---
tipo: documentacao
criado: 2026-12-11
atualizado: 2026-12-11
tags: [domain/brand, project/material, status/active]
ai_summary: Prompt para o Codex gerar as capas (blog 1200x800 e LinkedIn 1080x1350) dos 10 artigos novos do calendário de janeiro e fevereiro de 2027.
status: active
projeto: materiais
---

# Tarefa para o Codex: capas de 10 artigos novos da Berkahn

Hub: [[blog]] · catálogo: [[banco-imagens]]

Repositório: `C:\Users\bruno\Documents\Pessoal\Site Berkahn`

## Contexto

São dez artigos novos que vão ao ar em janeiro e fevereiro de 2027. Gere as capas a partir dos prompts de imagem já prontos. Não publique nada, não altere artigos, não rode `scripts/conteudo/pauta.mjs` e não faça commit. A tarefa termina com os arquivos de imagem salvos.

## Entrada

Um prompt por artigo, em `C:\Users\bruno\Documents\Pessoal\Site Berkahn\.worktrees\conteudo-dez\Berkahn-Vault\40-content\linkedin\2026-12-a-2027-02\prompts\`:

| Data do post | Slug |
|---|---|
| 04/01 | tendencias-construcao-2027 |
| 07/01 | preco-steel-frame-cub-incc-2023-2026 |
| 11/01 | contrato-obra-art-rrt-cronograma |
| 14/01 | laje-seca-steel-frame |
| 01/02 | iptu-2027-sao-paulo-casa-nova |
| 04/02 | selic-2027-financiamento-construcao |
| 10/02 | checklist-fiscalizar-obra-steel-frame |
| 12/02 | obra-epoca-de-chuva-steel-frame |
| 22/02 | ampliacao-vertical-steel-frame-sobre-laje |
| 25/02 | ence-obrigatoria-etiqueta-eficiencia-casa |

O arquivo de cada um é `<slug>.prompt.txt`. Cada prompt pede 5 cenários. Gere os 5 de cada artigo, 50 imagens no total.

Referência visual (mesmo estilo documental, obra real de Light Steel Frame, luz natural, sem cara de render): `Docs/banco-imagens/capas-blog/2026-11-codex/`.

## Regras de conteúdo

- Nenhum texto, logo, marca d'água ou letreiro legível.
- Nenhuma pessoa com rosto identificável.
- Casa de médio e grande porte (200 a 400 m²). Nunca casa pequena ou popular.
- Perfis leves de aço galvanizado (Light Steel Frame), nunca estrutura metálica pesada nem alvenaria.
- Sujeito no terço esquerdo ou direito, com folga em cima e embaixo, para o recorte funcionar nos dois formatos.

## Saída

Pasta: `C:\Users\bruno\Documents\Pessoal\Site Berkahn\Docs\banco-imagens\capas-blog\2026-12-codex\`

Para cada slug e variação N (1 a 5), salve:

- `<slug>-v<N>-original.png`
- `<slug>-v<N>-blog.jpg`, 1200x800, JPEG qualidade 88
- `<slug>-v<N>-linkedin.jpg`, 1080x1350, JPEG qualidade 88

Recorte com `sharp`, que já está instalado:

```js
import sharp from "sharp";
await sharp(src).resize(1200, 800, { fit: "cover", position: "attention" }).jpeg({ quality: 88 }).toFile(blogOut);
await sharp(src).resize(1080, 1350, { fit: "cover", position: "attention" }).jpeg({ quality: 88 }).toFile(linkedinOut);
```

Por fim, crie `INDEX.md` na pasta de saída: uma linha por variação com slug, N, cenário em uma frase e defeitos visíveis (mão deformada, texto, perfil torto). Marque com `*` a melhor variação de cada slug.

## Pronto quando

Existem 150 arquivos (50 originais, 50 blog, 50 LinkedIn) e o INDEX.md.
