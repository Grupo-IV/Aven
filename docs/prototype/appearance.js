// Select the palette and opening animation before the first paint.
const systemDark=matchMedia('(prefers-color-scheme: dark)')
const colourModes=['light','dark','system']
function resolveTheme(mode){return mode==='dark'||(mode==='system'&&systemDark.matches)?'dark':'light'}
function displayTheme(mode){
 if(document.documentElement)document.documentElement.dataset.theme=resolveTheme(mode)
}
try{
 displayTheme(JSON.parse(localStorage.getItem('aven.hifi.11'))?.settings?.theme)
 const firstOpen=!localStorage.getItem('aven.intro.seen')
 document.documentElement.dataset.intro=firstOpen?'first':'return'
 localStorage.setItem('aven.intro.seen','1')
}catch{displayTheme('light')}
