// Guarda o jogo no aparelho (só no endereço próprio): da segunda vez abre sem baixar nada, e funciona sem internet.
// A página vem sempre da rede primeiro, então versão nova aparece na hora; os arquivos de j/ têm o nome preso ao conteúdo e podem ficar guardados.
function P1(b){return b+'?nova'}
var C='ceu-1',FIXO=/\/j\/[a-z0-9-]+-[0-9a-f]{10}\.js$/;
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){var q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
 if(FIXO.test(u.pathname)){e.respondWith(caches.open(C).then(function(c){return c.match(u.pathname).then(function(m){return m||fetch(q).then(function(r){if(r.ok)e.waitUntil(c.put(u.pathname,r.clone()));return r})})}));return}
 if(q.mode==='navigate'&&u.pathname.replace(/index\.html$/,'')===new URL(self.registration.scope).pathname){var P=new URL(self.registration.scope).pathname;
  e.respondWith(caches.open(C).then(function(c){return c.match(P).then(function(m){
   var rede=fetch(P,{cache:'no-cache'}).then(function(r){if(r.ok)e.waitUntil(c.put(P1(P),r.clone()));return r});
   if(!m)return rede;return Promise.race([rede.catch(function(){return m}),new Promise(function(k){setTimeout(function(){k(m)},2500)})])})}))}});
// a página avisa quais arquivos usa: guarda os que faltam e joga fora os de versões antigas
self.addEventListener('message',function(e){var L=e.data&&e.data.arq;if(!L)return;var base=new URL(self.registration.scope).pathname,p0=function(f){return base+f},M=(e.data.mais||[]).map(p0);/* mais: músicas que ficam se já desceram, mas não são baixadas à toa */L=L.map(p0);
 e.waitUntil(caches.open(C).then(function(c){return c.keys().then(function(K){return Promise.all(K.map(function(k){var p=new URL(k.url).pathname;return p.indexOf(base+'j/')===0&&FIXO.test(p)&&L.indexOf(p)<0&&M.indexOf(p)<0?c.delete(k):0}))}).then(function(){return L.reduce(function(a,f){return a.then(function(){return c.match(f).then(function(m){return m||fetch(f).then(function(r){return r.ok&&c.put(f,r)}).catch(function(){})})})},Promise.resolve())}).then(function(){/* a página só é guardada depois dos arquivos dela: sem internet, nunca abre pela metade */return c.match(P1(base)).then(function(r){return r||fetch(base)}).then(function(r){return r&&r.clone().text().then(function(t){return L.every(function(f){return t.indexOf(f.slice(base.length))>=0})&&c.put(base,r)})})})}))});
