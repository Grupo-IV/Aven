import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import guia from './sections/guide.mjs'
import cenas from './sections/scenarios.mjs'
const input=process.argv[2] && resolve(process.argv[2])
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=f=>fs.readFileSync(f,'utf8'),write=(f,s)=>fs.writeFileSync(f,s)
if(input)write('interface/sample.html',read(input))
const tokens=JSON.parse(read('interface/aven-tokens.json'))
const vars=obj=>Object.entries(obj).map(([k,v])=>'  '+k+': '+v+';').join('\n')
write('interface/aven-tokens.css',`:root, [data-theme="light"] {
  color-scheme: light;
${vars(tokens.css)}
}
[data-theme="dark"] {
  color-scheme: dark;
${vars(tokens.dark)}
}
@media (prefers-color-scheme: dark) {
  [data-theme="system"] {
    color-scheme: dark;
${vars(tokens.dark)}
  }
}
@media (max-width: 1250px) { :root { --aven-rail: var(--aven-rail-small) } }
@media (min-width: 1550px) { :root { --aven-rail: var(--aven-rail-large) } }
`)
const uri=f=>'data:'+({svg:'image/svg+xml',ttf:'font/ttf'}[f.split('.').pop()])+';base64,'+fs.readFileSync(f).toString('base64')
const files=fs.readdirSync('icons').filter(f=>f.endsWith('.svg')).sort()
const icon=name=>read('icons/'+name+'.svg').trim().replace('<svg ','<svg class="av-ico" aria-hidden="true" ')
const svg=s=>s.replace(/\[\[(\w+)\]\]/g,(_,name)=>icon(name))
const requirements=JSON.parse(read('sections/requirements-map.json'))
const lookup=id=>guia.find(row=>row[0]===id)[3]
write('coverage.md','# Aven · Referências de interface v1.0\n\nAs ligações identificam padrões visuais e exemplos locais. A aceitação funcional depende da implementação dos serviços.\n\n| ID | Capacidade | Padrão |\n|---|---|---|\n'+requirements.map(([rf,label,id])=>`| ${rf} | ${label} | [${lookup(id)}](index.html#${id}) |`).join('\n')+'\n')
const sections={
 icones:`<input id="filterIcons" class="av-field" type="search" placeholder="Pesquisar entre ${files.length} ícones" aria-label="Pesquisar ícones"><div class="icons">${files.map(f=>`<button class="copyIcon" title="Copiar SVG de ${f.slice(0,-4)}">${icon(f.slice(0,-4))}<small>${f.slice(0,-4)}</small></button>`).join('')}</div><p hidden id="noIcons">Nenhum ícone encontrado.</p>`,
 mapa:`<table class="av-table"><thead><tr><th>ID</th><th>Capacidade</th><th>Padrão</th></tr></thead><tbody>${requirements.map(([rf,label,id])=>`<tr><th scope="row">${rf}</th><td>${label}</td><td><a href="#${id}">${lookup(id)}</a></td></tr>`).join('')}</tbody></table>`
}
let last='',nav='',body=''
const sectionFiles={inicio:'overview',marca:'brand',cor:'color',tipo:'typography',quadro:'board',ritmo:'rhythm',eventos:'events',decisao:'decision'}
const extraFiles={acesso:'access-extra',ajuda:'help-extra',assistente:'assistant-extra',metodos:'methods-extra',risco:'risk-extra',trabalho:'work-extra'}
for(const [id,group,symbol,name,intro='',examples=[],notes=[]] of guia){
 if(group!==last){nav+='<h4>'+group+'</h4>';last=group}
 nav+=`<a href="#${id}">${icon(symbol)}<span>${name}</span></a>`
 const f='sections/'+(sectionFiles[id]??id)+'.html',extra='sections/'+(extraFiles[id]??id+'-extra')+'.html'
 const content=sections[id]??(fs.existsSync(f)?read(f):'')
 const sample=examples.length?`<div class="samples"><div class="av-row">${examples.map((k,i)=>`<button class="av-btn ${i?'':'primary'}" data-demo="${k}">${cenas[k][0]} ${icon('ArrowUpRight')}</button>`).join('')}</div><small>Exemplos interactivos com dados fictícios. Fechar repõe o exemplo.</small></div>`:''
 const rules=notes.length?`<div class="rules">${notes.map(([key,text])=>`<div><strong>${key}</strong><p>${text}</p></div>`).join('')}</div>`:''
 body+=`<section hidden id="${id}" class="chapter" aria-label="${name}">${id==='inicio'?'':`<div class="eyebrow">${group}</div><h1>${name}</h1>`}${intro?'<p>'+intro+'</p>':''}${fs.existsSync(extra)?read(extra):''}${sample}${content}${rules}</section>`
}
const css=['aven-tokens','aven-ui','patterns','base','catalog'].map(f=>read('interface/'+f+'.css')).join('\n').replace(/@import url\([^)]+\);/g,'').replaceAll('../typography/','typography/').replaceAll('../illustrations/','illustrations/').replace(/url\(((?:typography|illustrations)\/[^)]+)\)/g,(_,f)=>'url('+uri(f)+')')
const html=svg(read('sections/layout.html').replace('<!--nav-->',nav).replace('<!--body-->',body)).replace(/(src|href)="((?:brand|app|providers)\/[^"]+\.svg)"/g,(_,attr,f)=>attr+'="'+uri(f)+'"')
const raw=read('interface/sample.html')
if(!raw.includes('function startWalk(')||!raw.includes('history.pushState('))throw Error('A amostra precisa do HTML autónomo do Aven com o tour e a navegação.')
// As demonstrações usam memória isolada e uma rota interna, sem tocar na sessão do leitor.
const demo=raw.replaceAll('localStorage','demoStorage').replaceAll('location.hash','demoHash').replace("history.pushState(null,'','#'+k)","demoHash='#'+k")
.replace('<head>','<head><script>const demoStore=new Map(),demoStorage={getItem:k=>demoStore.get(k)??null,setItem:(k,v)=>demoStore.set(k,v)};let demoHash="__ROUTE__"</script>')
.replace('syncTheme();render();scrollSettings()\n\nstartIntro()',`db.signed=demoHash!=='#login'
db.providers=[true,true]; db.settings.theme='__THEME__'; db.projects[0].method='__METHOD__'
document.documentElement.dataset.intro='__INTRO__'
syncTheme();render();scrollSettings()
if('__INTRO__'==='skip')$('splash').remove();else startIntro()
requestAnimationFrame(()=>{__ACTION__})
`)
if(!demo.includes('__ACTION__'))throw Error('Confirmar o ponto de entrada da amostra.')
const models=JSON.stringify({cenas,demo}).replaceAll('<','\\u003c')
const scripts=['samples','select','catalog'].map(n=>read('interface/'+n+'.js')).join('\n;\n')
write('index.html',html.replace('<!--style-->',()=>'<style>'+css+'</style>').replace('<!--scripts-->',()=>'<script type="application/json" id="models">'+models+'</script><script>'+scripts+'</script>'))
