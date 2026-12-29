
window.addEventListener('hashchange',route)
window.addEventListener('keydown',e=>{
 if(!db.signed||location.hash==='#login')return
 if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='s'&&railQuery.matches&&!dlg.open){e.preventDefault();return toggleSide()}
 if(e.key==='Escape'&&!dlg.open)menu(false)
 if(!dlg.open&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();menu(false);search()}
})
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){db=JSON.parse(e.newValue);syncTheme();dlg.close();render();toast('Dados actualizados noutra janela. Confirma o estado actual.')}})
matchMedia('(max-width:970px)').addEventListener('change',()=>menu(false))
if(location.hash==='#assistente')tabKey=1
syncTheme();render();scrollSettings()

startIntro()
