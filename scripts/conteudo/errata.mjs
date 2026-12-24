// Confere (padrão) ou aplica (--aplicar, só depois do "Aprovo" do Bruno) as trocas de dados/errata-2026-12-23.json nos artigos no ar.
import { createClient } from '@supabase/supabase-js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const E = JSON.parse(readFileSync('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/dados/' + (process.argv[2] ?? 'errata-2026-12-23.json'), 'utf8')), aplicar = process.argv.includes('--aplicar');
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const { data, error } = await s.from('posts').select('id,slug,status,updated_at,content,components,answer_summary,excerpt,meta_description').in('slug', Object.keys(E.artigos)); if (error) throw error;
const { data: pub } = await s.from('posts').select('slug').eq('status', 'published'); const ok = new Set(pub.map(p => p.slug));
let falhou = false;
for (const [slug, trocas] of Object.entries(E.artigos)) {
  const p = data.find(x => x.slug === slug), n = trocas.map(() => 0);
  const passa = o => typeof o === 'string' ? trocas.reduce((t, [de, para], i) => { const k = t.split(de); n[i] += k.length - 1; return k.join(para); }, o) : Array.isArray(o) ? o.map(passa) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, x]) => [k, passa(x)])) : o;
  const novo = passa({ content: p.content, components: p.components, answer_summary: p.answer_summary, excerpt: p.excerpt, meta_description: p.meta_description });
  for (const v of [E.valores[slug] ?? []].flat()) { const alvo = v.caminho.slice(0, -1).reduce((o, k) => o[k], novo.components), k = v.caminho.at(-1); if (alvo[k] !== v.de) throw new Error(slug + ': valor é ' + alvo[k]); alvo[k] = v.para; }
  const mortos = [...(novo.content + JSON.stringify(novo.components)).matchAll(/\/atualidades\/([a-z0-9-]+)/g)].map(m => m[1]).filter(x => !ok.has(x));
  const bem = n.every(x => x >= 1) && !mortos.length; falhou ||= !bem;
  console.log(bem ? '✅' : '❌', slug, '| trocas por item:', n.join(' '), mortos.length ? '| link morto: ' + mortos : '');
  if (aplicar && bem) { mkdirSync('scripts/.cache/backup', { recursive: true }); writeFileSync(`scripts/.cache/backup/${slug}-${Date.now()}.json`, JSON.stringify(p, null, 1)); const { error: e } = await s.from('posts').update(novo).eq('id', p.id).eq('updated_at', p.updated_at); if (e) throw e; console.log('   aplicado'); }
}
if (!aplicar) console.log('nada foi gravado'); if (falhou) process.exit(1);
