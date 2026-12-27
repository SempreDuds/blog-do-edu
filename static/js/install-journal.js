(() => {
  const script = document.currentScript;
  const root = (script && script.dataset.root) || '/blog-do-edu/';
  let installEvent = null;
  const buttons=()=>document.querySelectorAll('[data-install-journal]');
  const guide=()=>document.querySelector('#edu-install-guide');
  const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  function update(){buttons().forEach(b=>{b.hidden=standalone();});}
  if('serviceWorker' in navigator && window.isSecureContext){window.addEventListener('load',()=>navigator.serviceWorker.register(new URL('sw.js',new URL(root,location.origin)),{scope:root}).catch(()=>{}));}
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installEvent=event;update();});
  window.addEventListener('appinstalled',()=>{installEvent=null;update();if(guide())guide().hidden=true;});
  document.addEventListener('DOMContentLoaded',()=>{
    update();buttons().forEach(button=>button.addEventListener('click',async()=>{
      if(standalone())return;
      if(installEvent){const event=installEvent;installEvent=null;try{await event.prompt();await event.userChoice;}catch(_){}update();return;}
      const el=guide();if(el){el.hidden=!el.hidden;if(!el.hidden)el.scrollIntoView({block:'nearest'});}
      else location.href=new URL('instalar/',new URL(root,location.origin)).href;
    }));
  });
})();
