(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();function e(e){let n=t[e],r=[],i=[];n.halfColumn;for(let e=n.halfColumn===`left`?.5:0;e<=n.cellsX+1e-6;e+=1)r.push(e);for(let e=0;e<=n.cellsY+1e-6;e+=1)i.push(e);return{xs:r,ys:i}}var t={320:{kind:`320`,name:`T-BOXX 320`,cellsX:8,cellsY:6,maxBinHeightMm:63.5,lidSpots:2,handleEdge:`front`},330:{kind:`330`,name:`T-BOXX 330`,cellsX:8,cellsY:6,maxBinHeightMm:95.5,lidSpots:2,handleEdge:`front`},120:{kind:`120`,name:`T-BOXX 120`,cellsX:3.5,cellsY:5,halfColumn:`left`,maxBinHeightMm:63.5,lidSpots:0}},n={320:{x:444,y:358},330:{x:444,y:358},120:{x:205,y:357}};function r(e=`320`){let t=n[e],r=n[120];return e===`120`?[{cx:0,cy:0,sx:r.x,sy:r.y}]:[-1,1].map(e=>({cx:e*t.x/4,cy:0,sx:r.x,sy:r.y}))}var i=e=>t[e].maxBinHeightMm>=90?`H95`:`H63`,a=`ABCDEF`;function o(e){let n=t[e];return Array.from({length:Math.ceil(n.cellsX)},(e,t)=>n.halfColumn===`left`?t===0?`1/2`:String(t):String(t+1))}var s=e=>Array.from({length:t[e].cellsY},(e,t)=>a[t]);function c(e,n){let r=t[e],i=r.halfColumn===`left`,a=1e-6,c=e=>i?e===0?0:.5+(e-1):e,l=e=>i?.5+e:e+1,u=o(e).filter((e,t)=>l(t)>n.x+a&&c(t)<n.x+n.w-a),d=s(e).filter((e,t)=>r.cellsY-t>n.y+a&&r.cellsY-1-t<n.y+n.h-a),f=e=>e.length===0?`off the grid`:e.length===1?e[0]:`${e[0]}–${e[e.length-1]}`;return`${f(d)}, ${f(u)}`}var l=e=>t[e].lidSpots||+(e===`120`),u=e=>Array.from({length:l(e.kind)},(t,n)=>e.lidSpots?.[n]??null);function d(e,t){for(let n of e.cases){let e=u(n).indexOf(t);if(e>=0)return{host:n,i:e}}return null}function f(e,t){let n=[],r=new Set([t]);for(let i=d(e,t);i&&!r.has(i.host.id);i=d(e,i.host.id))r.add(i.host.id),n.push(i.host);return n}function p(e,t,n){let r=e.cases.find(e=>e.id===t),i=e.cases.find(e=>e.id===n);return!r||!i||r.kind!==`120`||l(i.kind)===0||t===n?!1:!f(e,n).some(e=>e.id===t)}var m=(e,t)=>{let n=t.kind===`120`?u(t)[0]:null;return n?e.cases.find(e=>e.id===n&&e.kind===`120`):void 0};function h(e,t){for(let n of e.cases)n.lidSpots?.includes(t)&&(n.lidSpots=n.lidSpots.map(e=>e===t?null:e))}function g(e,t,n,r){if(!p(e,t,n))return!1;let i=e.cases.find(e=>e.id===n);if(r<0||r>=l(i.kind))return!1;h(e,t);let a=u(i);return a[r]=t,i.lidSpots=a,!0}function _(e,t){e.cases=e.cases.filter(e=>e.id!==t),h(e,t)}var v=`modulepreload`,y=function(e){return`/sortimo-planner/`+e},b={},x={},S=function(e){return e.pathname.endsWith(`.css`)},C=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},w=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=y(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=S(i);return C(b,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?x[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:v,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete x[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(x[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},T=/Maximum call stack size exceeded/,E=class{worker;queue=[];running=null;nextId=1;listeners=new Set;generator=null;setupError=null;onPage=!1;pageRender=null;pageBusy=!1;opts;constructor(e={}){this.opts=e,this.spawn()}onChange(e){return this.listeners.add(e),()=>this.listeners.delete(e)}render(e,t,n=`manifold`,r=`stl`,i){let a=this.nextId++,o,s={id:a,status:`queued`,result:new Promise(e=>o=e)};return this.queue.push({req:{type:`render`,id:a,entry:e,defines:t,backend:n,format:r,...i?{files:i}:{}},job:s,resolve:o}),this.emit(s,`queued`),this.pump(),s}cancel(e){let t=this.queue.findIndex(t=>t.job.id===e);if(t>=0){let[e]=this.queue.splice(t,1);this.finish(e,`cancelled`,{ok:!1,ms:0,setupMs:0,exitCode:`cancelled`,logs:[]})}else if(this.running?.job.id===e){let e=this.running;this.running=null,this.onPage||(this.worker.terminate(),this.spawn()),this.finish(e,`cancelled`,{ok:!1,ms:0,setupMs:0,exitCode:`cancelled`,logs:[]}),this.pump()}}restart(){this.worker.terminate(),this.generator=null,this.setupError=null,this.pageRender=null,this.spawn()}spawn(){this.worker=new Worker(new URL(`/sortimo-planner/assets/worker-fxw6E2HL.js`,``+import.meta.url),{type:`module`,name:this.opts.lazy?`rules`:`render`}),this.worker.onmessage=({data:e})=>this.onMessage(e),this.worker.onerror=e=>{let t=this.running;t&&(this.running=null,this.worker.terminate(),this.spawn(),this.finish(t,`failed`,{ok:!1,ms:0,setupMs:0,exitCode:`worker error: ${e.message}`,logs:[]}),this.pump())}}onMessage(e){if(e.type===`ready`){this.generator=e.generator;return}if(e.type===`error`){this.setupError=e.message;return}let t=this.running;t&&t.job.id===e.id&&(e.type===`log`?this.listeners.forEach(t=>t(e.id,`rendering`,e.line)):!e.ok&&!this.onPage&&T.test(String(e.exitCode))?(this.onPage=!0,this.worker.terminate(),this.listeners.forEach(t=>t(e.id,`rendering`,`This browser's workers can't run the generator; rendering on the page instead (the page may pause).`)),this.running=null,this.queue.unshift(t),this.pump()):(this.running=null,this.finish(t,e.ok?`done`:`failed`,e),this.pump()))}async runOnPage(e){this.pageBusy=!0;try{if(!this.pageRender){let{createEngine:e}=await w(async()=>{let{createEngine:e}=await import(`./engine-K0hw3i47.js`);return{createEngine:e}},[]);this.pageRender=e(e=>this.onMessage(e),!!this.opts.lazy)}await new Promise(e=>setTimeout(e,50)),await this.pageRender(e)}catch(t){this.onMessage({type:`done`,id:e.id,ok:!1,ms:0,setupMs:0,exitCode:`page render: ${t}`,logs:[]})}finally{this.pageBusy=!1,this.pump()}}pump(){this.running||this.pageBusy||!this.queue.length||(this.running=this.queue.shift(),this.emit(this.running.job,`rendering`),this.onPage?this.runOnPage(this.running.req):this.worker.postMessage(this.running.req))}finish(e,t,n){e.resolve({ok:n.ok,stl:n.stl,off:n.off,echo:n.echo,ms:n.ms,setupMs:n.setupMs,exitCode:n.exitCode,logs:n.logs}),this.emit(e.job,t)}emit(e,t){e.status=t,this.listeners.forEach(n=>n(e.id,t))}},D=[`shelf`,`slot`,`vslot`,`cullenect`],O=[`back`,`front`,`left`,`right`],k=e=>e.col===void 0?e.face:`${e.col},${e.row},${e.face}`,A=e=>e.col===void 0;function j(e){if(!e||typeof e!=`object`)return;let{col:t,row:n,face:r,kind:i,text:a}=e;if(!O.includes(r)||!D.includes(i))return;let o=e=>Number.isSafeInteger(e)&&e>=0,s=t===void 0&&n===void 0;if(!s&&!(o(t)&&o(n)))return;let c=typeof a==`string`?a.replace(/[;\r\n]+/g,` `):``;return{...s?{}:{col:t,row:n},face:r,kind:i,...c.trim()?{text:c}:{}}}var M=e=>e.flatMap(e=>j(e)??[]);function N(e){let t={...e};if(`labels`in t&&(Array.isArray(t.labels)?t.labels=M(t.labels):delete t.labels),`cullenectWidth`in t){let e=t.cullenectWidth;typeof e==`number`&&Number.isFinite(e)&&e>0||delete t.cullenectWidth}return t}var ee=e=>M(e).map(e=>`${k(e)},${e.kind}${e.kind===`shelf`&&e.text?`,${e.text}`:``}`).join(`; `);function te(e){if(Array.isArray(e))return e.length===2?j({face:e[0],kind:e[1]}):j({col:e[0],row:e[1],face:e[2],kind:e[3]})}function ne(e,t){let n=new Map(Array.isArray(t.holderTexts)?t.holderTexts:[]);return e.flatMap(e=>{let r=te(e);return r?j({...r,text:A(r)?t.labelText:n.get(k(r))})??[]:[]})}function P(e,t){return e.labels===void 0?t?ne(t.labelsMap,e):void 0:e.labels}function F(e,t){let n=P(e,t);return e.labels===void 0?n.map(e=>({entry:e,row:t.labels.find(t=>{let n=te(t.entry);return!!n&&k(n)===k(e)})})):n.map((e,n)=>({entry:e,row:t.labels[n]}))}var re=e=>Math.max(e.labelHeight,e.stackingLip?15+Math.max(0,1.5-(e.wallThickness??1.5)):14),I=e=>(e.labels??[]).filter(A);function ie(e){if(e.labels===void 0)return e.label?[e]:[];let{labels:t,...n}=e;return I(e).map(t=>({...n,label:!0,labelEdge:t.face,labelText:t.text??``,labelStyle:t.kind===`cullenect`?`shelf`:t.kind,labelHeight:t.kind===`cullenect`?re(e):e.labelHeight}))}function ae(e){if(e.labels===void 0)return e.label?e.labelEdge:void 0;let t=I(e);return t.length===1?t[0].face:void 0}function L(e,t){return e.labels===void 0?{...e,labelEdge:t}:I(e).length===1?{...e,labels:e.labels.map(e=>A(e)?{...e,face:t}:e)}:e}function oe(e){if(e.labels===void 0)return e.label?e.labelText.trim():``;let t=e.labels.filter(e=>e.kind===`shelf`&&e.text);return(t.find(A)??t[0])?.text?.trim()??``}var se=e=>e.labels===void 0?!!e.dividerLabels.trim():e.labels.some(e=>!A(e)),ce=e=>e.some(e=>e.kind===`slot`||e.kind===`vslot`),le={back:`hinge`,front:`handle`,left:`left`,right:`right`},ue={shelf:`Shelf`,slot:`Horizontal slot`,vslot:`Vertical slot`},R={footprintX:1,footprintY:1,height:`H63`,zonesX:`1`,zonesY:`1`,dividerHeight:100,label:!0,labelEdge:`back`,labelTextFacing:`auto`,labelHeight:10,labelText:``,textSize:8,magnets:!0,scoopFront:!1,scoopBack:!1,scoopLeft:!1,scoopRight:!1,scoopRadius:15,stackingLip:!1,lipHeight:2.5,labelStyle:`shelf`,cardDepth:8,cardThickness:.5,dividerLabels:``,holderTexts:[],cardText:`Label`,cardTextSize:4,cardsInExport:!1,wallThickness:1.5,dividerThickness:1.5},de=(e,t,n=1.5)=>Number.isFinite(e)?Math.round((t?Math.min(t.max,Math.max(t.min,e)):e)*10)/10:n,fe={H63:63.5,H95:95.5},pe=e=>typeof e==`number`?e:fe[e],z=1.1,me=e=>{let t=R,n=e.cardThickness??t.cardThickness,r=(e.labels===void 0?e.label?[e.labelStyle??t.labelStyle]:[]:I(e).map(e=>e.kind)).map(r=>{let i=r===`slot`?n+z:0;return 9+(r===`vslot`?Math.max(e.labelHeight,(e.cardDepth??t.cardDepth)+n+2.4):r===`cullenect`?re({labelHeight:e.labelHeight,stackingLip:!!e.stackingLip,wallThickness:e.wallThickness}):e.labelHeight)+1+i});return Math.max(15,...r)+(e.stackingLip?e.lipHeight??t.lipHeight:0)},B=e=>JSON.stringify(e),V=e=>({...R,...e}),he=[[`scoop_front`,`scoopFront`],[`scoop_back`,`scoopBack`],[`scoop_left`,`scoopLeft`],[`scoop_right`,`scoopRight`],[`scoop_radius`,`scoopRadius`],[`stacking_lip`,`stackingLip`],[`lip_height`,`lipHeight`],[`label_style`,`labelStyle`,!0],[`card_depth`,`cardDepth`],[`card_thickness`,`cardThickness`],[`divider_labels`,`dividerLabels`,!0],[`wall_thickness`,`wallThickness`],[`divider_thickness`,`dividerThickness`]],ge=e=>et(e.zonesX).values.length>1||et(e.zonesY).values.length>1?e.dividerHeight:100;function _e(e){let t=V(e).labels,n=t===void 0?V(e):{...V(e),label:t.length>0,labelEdge:`back`,labelText:``,labelStyle:`shelf`,dividerLabels:``,...t.length?{}:{labelTextFacing:`auto`}},r=n.height;return[[`footprint_x`,n.footprintX],[`footprint_y`,n.footprintY],[`bin_height`,r===`H63`?0:r===`H95`?1:2],...typeof r==`number`?[[`custom_height`,r]]:[],[`zone_ratios_x`,B(n.zonesX)],[`zone_ratios_y`,B(n.zonesY)],[`divider_height`,ge(n)],[`label`,n.label],[`label_edge`,B(n.labelEdge)],[`label_text_facing`,B(n.labelTextFacing)],[`label_height`,n.labelHeight],[`label_text`,B(n.labelText)],[`text_size`,n.textSize],[`magnets`,n.magnets],...he.filter(([,e])=>n[e]!==R[e]).map(([e,t,r])=>[e,r?B(String(n[t])):n[t]]),...t?.length?[[`labels`,B(ee(t))]]:[],...t?.length&&n.cullenectWidth?[[`cullenect_width`,n.cullenectWidth]]:[]].flatMap(([e,t])=>[`-D`,`${e}=${t}`])}var ve=[30,20];function ye(e,t,n,r={}){let i=V(r);return[[`part`,B(`card`)],[`card_text`,B(e)],[`card_length`,t],[`card_text_size`,n],...i.cardDepth===R.cardDepth?[]:[[`card_depth`,i.cardDepth]],...i.cardThickness===R.cardThickness?[]:[[`card_thickness`,i.cardThickness]]].flatMap(([e,t])=>[`-D`,`${e}=${t}`])}var be=()=>null,xe=()=>be(),Se=2.5,Ce=4,we=51.75,Te=e=>e.replace(/^ +| +$/g,``);function Ee(e){let t=/^([+-]?\d+)\/(\d+)$/.exec(e);return t?Number(t[1])/Number(t[2]):/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(e)?Number(e):NaN}function et(e){if(Te(e).length===0)return{values:[1],bad:[]};let t=Te(e).replace(/:/g,`,`).split(`,`).map(Te),n=t.map(Ee);return{values:n.map(e=>e>0?e:1),bad:t.filter((e,t)=>!(n[t]>0))}}function tt(e,t,n=R.dividerThickness){let r=et(e).values.map(e=>Math.max(1,e));if(r.length<2)return[];let i=t-(r.length-1)*n,a=r.reduce((e,t)=>e+t,0);return r.slice(1).map((e,o)=>-t/2+i*r.slice(0,o+1).reduce((e,t)=>e+t,0)/a+(o+.5)*n)}function nt(e){if(e.labels!==void 0){let t=Math.max(pe(e.height),me(e)),{labels:n,...r}=e,i=nt({...ie(e)[0]??{...r,label:!1},height:t}),a=e.labels.some(e=>A(e)||e.kind===`shelf`||e.kind===`slot`),o=i.body*ge(e)/100;return{...i,divTop:a?Math.min(o,i.body-1):o}}let t=Math.max(pe(e.height),me(e)),n=e.wallThickness??R.wallThickness,r=2*n,i=e.stackingLip?t-e.lipHeight:t,a=e.labelEdge===`back`||e.labelEdge===`front`?e.footprintX:e.footprintY,o=i-1-e.cardDepth-.3,s=e.labelStyle===`vslot`?Math.floor(we*a-Se-r+Se*(o-Ce)/(i-Ce)-14-.6):Math.floor(we*a-r-16),c=e.label&&ve.some(e=>e<=s),l=c&&e.labelStyle===`slot`,u=c&&e.labelStyle===`vslot`,d=l?e.cardThickness+.3+.8:0;return{total:t,body:i,cardMax:s,slot:l,vslot:u,wall:n,divider:e.dividerThickness??R.dividerThickness,drop:d,labelRoom:e.label?u?e.cardDepth+e.cardThickness+3.4:e.labelHeight+1+d:0,shelfDepth:e.label?e.labelHeight:0,shelfTop:i-1-d,divTop:e.label?Math.min(i*ge(e)/100,i-1):i*ge(e)/100,cavityAt:t=>[we*e.footprintX-Se-r+Se*(t-Ce)/(i-Ce),we*e.footprintY-Se-r+Se*(t-Ce)/(i-Ce)]}}function rt(e,n={},r=[]){let i=V(e),a=[],o=e=>Number.isInteger(e*2);for(let[e,t]of[[`X`,i.footprintX],[`Y`,i.footprintY]])t>=.5&&t<=8&&o(t)||a.push({level:`block`,code:`footprint`,message:`Footprint ${e} must be 0.5 to 8 in 0.5 steps (got ${t}).`});Math.min(i.footprintX,i.footprintY)>6&&a.push({level:`block`,code:`footprint-cap`,message:`Footprint ${i.footprintX} x ${i.footprintY} is too big: one side must be 6 cells or less; the largest bin is 8 x 6.`});let s=pe(i.height);if(n.caseKind){let e=t[n.caseKind];s>e.maxBinHeightMm&&a.push({level:`warn`,code:`too-tall`,message:`${s} mm is taller than ${e.maxBinHeightMm} mm, the ${e.name} limit; the lid may not close.`})}if(n.bedX&&n.bedY){let e=i.footprintX*52,t=i.footprintY*52;e<=n.bedX&&t<=n.bedY||t<=n.bedX&&e<=n.bedY||a.push({level:`warn`,code:`bed`,message:`About ${e} x ${t} mm does not fit the ${n.bedX} x ${n.bedY} mm print bed.`})}return a.concat(it(i,n.limits===void 0?xe():n.limits),r)}function it(e,t){let n=[],r=(e,t)=>n.push({level:`block`,code:e,message:t});if(t){let n=e.wallThickness??1.5,i=e.dividerThickness??1.5;n>=t.wall.min&&n<=t.wall.max||r(`wall-thickness`,`Wall thickness must be ${t.wall.min} to ${t.wall.max} mm (now ${n} mm).`),i>=t.divider.min&&i<=t.divider.max||r(`divider-thickness`,`Divider thickness must be ${t.divider.min} to ${t.divider.max} mm (now ${i} mm).`);let a=t.textFacing.get(e.labelEdge);if(e.labels===void 0&&a&&!a.includes(e.labelTextFacing)){let t=a.filter(e=>e!==`auto`).sort((t,n)=>Number(n===e.labelEdge)-Number(t===e.labelEdge)).map(e=>le[e]);r(`text-facing`,`Label text can't face the ${le[e.labelTextFacing]??e.labelTextFacing} side on a ${le[e.labelEdge]} label: choose auto, ${t.join(` or `)}.`)}}for(let[t,r]of[[`X`,e.zonesX],[`Y`,e.zonesY]]){let{bad:e}=et(r);e.length&&n.push({level:`warn`,code:`zones`,message:`Zones ${t}: ${e.map(e=>`"${e}"`).join(`, `)} ${e.length>1?`are`:`is`} not a positive number; the generator uses 1.`})}return n}var at=(e,t)=>(Array.isArray(e.holderTexts)?e.holderTexts:[]).find(e=>e?.[0]===t)?.[1]??``,ot=(e,t)=>at(e,t).trim()||e.cardText.trim()||`Label`,st=e=>new URL(`/sortimo-planner/`+e.replace(/^\//,``),self.location.origin).href,ct=e=>e.replace(/^ +| +$/g,``),lt=e=>/^[+-]?\d+$/.test(e)?Number(e):NaN;function ut(e){let t=[];for(let n of e.split(`;`)){let e=n.split(`,`).map(ct);e.length===3?t.push([lt(e[0]),lt(e[1]),e[2]]):ct(n).length>0&&t.push([void 0,void 0,n])}return t}var dt=[`left`,`right`,`front`,`back`];function ft(e){let t=V(e),n=nt(t),[r,i]=n.cavityAt(4),a=n.divider,o=tt(t.zonesX,r,a),s=tt(t.zonesY,i,a),c=o.length+1,l=s.length+1,u=(e,t,n,r)=>r?t===e.length?n/2:e[t]-a/2:t===0?-n/2:e[t-1]+a/2,d=[];for(let e=0;e<l;e++)for(let t=0;t<c;t++)d.push({i:t,j:e,x0:u(o,t,r,!1),x1:u(o,t,r,!0),y0:u(s,e,i,!1),y1:u(s,e,i,!0)});return{nx:c,ny:l,w:r,h:i,cells:d,dividers:[...o.map(e=>({x0:e-a/2,x1:e+a/2,y0:-i/2,y1:i/2})),...s.map(e=>({x0:-r/2,x1:r/2,y0:e-a/2,y1:e+a/2}))]}}var pt=(e,t,n)=>`${e},${t},${n}`;function mt(e,t,n){let r=V(e),i=n?.error===void 0?``:`the generator refused this bin: ${n.error}`,a=n?.plan?cn(r,n.plan):ln(r).map(e=>i?{entry:e,ok:!1,reason:i}:{entry:e,ok:!1,reason:``,checking:!0}),o=new Map;for(let e of a)o.has(e.entry)||o.set(e.entry,e);if(r.labels!==void 0){let e=r.labels.flatMap((e,t)=>{if(e.col===void 0)return[];let r=n?.plan?.labels[t],a=k(e);return[r?{entry:a,ok:r.ok,reason:r.reason,cardLength:r.size||void 0,x:r.x,y:r.y}:i?{entry:a,ok:!1,reason:i}:{entry:a,ok:!1,reason:``,checking:!0}]}),a=new Map([...e].reverse().map(e=>[e.entry,{placed:!0,ok:e.ok,reason:e.reason,cardLength:e.cardLength,x:e.x,y:e.y,...e.checking?{checking:!0}:{}}]));for(let e=0;e<t.ny;e++)for(let n=0;n<t.nx;n++)for(let t of dt)a.has(pt(n,e,t))||a.set(pt(n,e,t),{placed:!1,ok:!1,reason:``,checking:!0});return{results:e,faces:a,checking:!n}}let s=n?.probes,c=new Map,l=!n;for(let e=0;e<t.ny;e++)for(let n=0;n<t.nx;n++)for(let t of dt){let r=pt(n,e,t),a=o.get(r);if(a){c.set(r,{placed:!0,ok:a.ok,reason:a.reason,cardLength:a.cardLength,x:a.x,y:a.y,...a.checking?{checking:!0}:{}});continue}let u=s?.get(r);u?c.set(r,{placed:!1,ok:u.ok,reason:u.reason,cardLength:u.cardLength}):i?c.set(r,{placed:!1,ok:!1,reason:i}):(c.set(r,{placed:!1,ok:!1,reason:``,checking:!0}),l=!0)}return{results:a,faces:c,checking:l}}var ht={ok:!1,reason:`Checking with the generator…`,checking:!0};function gt(e,t){let{nx:n,ny:r}=ft(e);return(t.f===`left`?t.i===0:t.f===`right`?t.i===n-1:t.f===`front`?t.j===0:t.j===r-1)?`wall`:`divider`}function _t(e,t){let{nx:n,ny:r}=ft(e),i=n===1?``:t.i===0?`Left`:t.i===n-1?`Right`:n===3?`Middle`:`Column ${t.i+1}`,a=r===1?``:t.j===0?`handle`:t.j===r-1?`hinge`:r===3?`middle`:`row ${t.j+1}`,o=a.startsWith(`row `)?a:a&&`${a} row`,s=i.startsWith(`Column `)?i:i&&`${i} column`,c=[s,s?o:o&&`${o[0].toUpperCase()}${o.slice(1)}`].filter(Boolean).join(`, `),l=gt(e,t)===`wall`?`${le[t.f]} wall`:`${le[t.f]} divider`;return c?`${c} · ${l}`:`${l[0].toUpperCase()}${l.slice(1)}`}function vt(e,t){let n=V(e);if(n.labels!==void 0)return n;let r=P(n,t);return r?{...n,labels:r,dividerLabels:``,holderTexts:[]}:n}function yt(e,t,n,r){let i=vt(e,r),a=j(t.entry);if(i.labels===void 0||!a)return i;let o=[...i.labels];return n!==null&&n>=0&&n<o.length?o[n]=a:o.push(a),N({...i,...t.fields,labels:o})}function bt(e,t,n){let r=vt(e,n);return r.labels===void 0?r:{...r,labels:r.labels.filter((e,n)=>n!==t)}}var xt=(e,t)=>t.col===void 0?`Whole ${le[t.face]} side`:_t(e,{i:t.col,j:t.row,f:t.face});function St(e,t,n,r){let i=V(e),a={...ht,code:``,notes:[],breaks:[]},o=(e,t=``)=>({ok:!1,reason:e,code:t,notes:[],breaks:[]}),s=r.plan(i);if(!s)return a;if(!s.plan)return o(`The generator refused this bin: ${s.error}`);let c=P(i,s.plan);if(!j(t.entry))return o(`Choose a place`);let l=yt(i,t,n,s.plan),u=r.plan(l);if(!u)return a;if(!u.plan)return o(`The generator refused this bin: ${u.error}`);let d=n!==null&&n>=0&&n<c.length?n:l.labels.length-1,f=u.plan.labels[d];if(!f)return o(`Choose a place`);let p=F(i,s.plan).flatMap((e,t)=>t!==d&&e.row?.ok&&u.plan.labels[t]?.ok===!1?[xt(l,e.entry)]:[]),m=[],h=new Set(s.plan.messages);for(let e of u.plan.messages)!h.has(e)&&/scoop|lowered|lip ledge/i.test(e)&&m.push(e.replace(/^WARNING: /,``));let g=new Set((_n(i,{},s)??[]).map(e=>e.code+e.message));for(let e of _n(l,{},u)??[])e.level===`block`&&e.code!==`label-refused`&&e.code!==`divider-label`&&e.code!==`slot-no-fit`&&!g.has(e.code+e.message)&&m.push(e.message);return p.length&&m.push(`This stops ${p.length} label${p.length===1?``:`s`} fitting: ${p.join(`; `)}.`),{ok:f.ok,reason:f.ok?``:f.reason,code:f.ok?``:f.code,notes:m,breaks:p}}var Ct=/[\["\d.\-uitfn]/;function wt(e){let t=0,n=()=>{for(;t<e.length&&/\s/.test(e[t]);)t++},r=(t,n)=>{let r=t+1,i=0;for(;;){for(;r<e.length&&/\s/.test(e[r]);)r++;if(r>=e.length)return i===n;let t=e[r];if(t===`]`){if(++i>n)return!1;r++}else{if(t!==`,`)return!1;for(r++;r<e.length&&/\s/.test(e[r]);)r++;return r<e.length&&Ct.test(e[r])}}},i=a=>{n();let o=e[t];if(o===`[`){t++;let r=[];if(n(),e[t]===`]`)return t++,r;for(;;)if(r.push(i(a+1)),n(),e[t]===`,`)t++;else{if(e[t]===`]`)return t++,r;throw Error(`PLAN: expected , or ] at ${t}`)}}if(o===`"`){let n=++t;for(let i=e.indexOf(`"`,n);i>=0;i=e.indexOf(`"`,i+1))if(r(i,a))return t=i+1,e.slice(n,i);throw Error(`PLAN: unterminated string at ${n}`)}for(let[n,r]of[[`undef`,null],[`true`,!0],[`false`,!1],[`inf`,1/0],[`-inf`,-1/0],[`nan`,NaN]])if(e.startsWith(n,t)&&!/[\w.]/.test(e[t+n.length]??``))return t+=n.length,r;let s=/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(e.slice(t,t+40));if(!s)throw Error(`PLAN: unexpected "${e.slice(t,t+12)}" at ${t}`);return t+=s[0].length,Number(s[0])},a=i(0);if(n(),t!==e.length)throw Error(`PLAN: text after the value at ${t}`);return a}var Tt=e=>typeof e==`number`?e:NaN,Et=e=>e===!0,en=e=>Array.isArray(e)?e:[],tn=e=>{let t=en(e);return[en(t[0]).map(Tt),en(t[1]).map(Tt)]};function nn(e){let t=en(e);return{entry:t[0]??null,ok:t[1]===!0,reason:String(t[2]??``),code:String(t[3]??``),kind:String(t[4]??``),x:Tt(t[5]),y:Tt(t[6]),angle:Tt(t[7]),top:Tt(t[8]),size:Tt(t[9]),outer:t[10]===!0,channel:Tt(t[11]),clear:Tt(t[12]),minTotalHeight:Tt(t[13])}}function rn(e){let t=en(e);return{...nn([t[0]??null,t[1]??!1,t[2]??``,t[3]??``]),size:Tt(t[4]),minTotalHeight:Tt(t[5])}}function an(e){let t=e.find(e=>e.startsWith(`ECHO: PLAN = `));return t?on(wt(t.slice(13))):null}function on(e){let t=new Map;for(let n of en(e))Array.isArray(n)&&typeof n[0]==`string`&&t.set(n[0],n[1]??null);let n=e=>t.get(e),r=en(n(`scoop_r0`)),i=en(n(`scoop_rs`));return{raw:t,height:Tt(n(`height`)),totalHeight:Tt(n(`total_height`)),minTotalHeight:Tt(n(`min_total_height`)),wantSlot:Et(n(`want_slot`)),slot:Et(n(`slot`)),wantVslot:Et(n(`want_vslot`)),vslot:Et(n(`vslot`)),cardMax:Tt(n(`card_max`)),vmax:Tt(n(`vmax`)),card:en(n(`card`)).map(Tt),vcard:en(n(`vcard`)).map(Tt),dl:en(n(`dl`)).map(e=>{let t=en(e);return t[1]===!0?{entry:en(t[0]),ok:!0,reason:``,x:Tt(t[3]),y:Tt(t[4]),angle:Tt(t[5]),top:Tt(t[6]),cardLength:Tt(t[7]),outer:t[8]===!0,channel:Tt(t[9])}:{entry:en(t[0]),ok:!1,reason:String(t[2]??``)}}),labelsOn:Et(n(`labels_on`)),labels:en(n(`labels`)).map(nn),labelsMap:en(n(`labels_map`)).map(en),labelProbes:en(n(`label_probes`)).map(rn),divTops2:en(n(`div_tops2`)).map(Tt),baseRings:tn(n(`base_rings`)),baseSupport:tn(n(`base_support`)),scoops:r.map((e,t)=>({r0:Tt(e),r:Tt(i[t])})),messages:en(n(`messages`)).map(String)}}var sn=e=>[`front`,`back`,`left`,`right`].filter(t=>({front:e.scoopFront,back:e.scoopBack,left:e.scoopLeft,right:e.scoopRight})[t]);function cn(e,t){let n=ut(V(e).dividerLabels);return t.dl.map((e,t)=>{let r=n[t],i=r?r[0]===void 0||r[1]===void 0?String(r[2]):`${r[0]},${r[1]},${r[2]}`:typeof e.entry[0]==`number`&&typeof e.entry[1]==`number`?`${e.entry[0]},${e.entry[1]},${e.entry[2]}`:String(e.entry[2]??``);return e.ok?{entry:i,ok:!0,reason:``,cardLength:e.cardLength,x:e.x,y:e.y,angle:e.angle,top:e.top,outer:e.outer,...e.channel?{channel:e.channel}:{}}:{entry:i,ok:!1,reason:e.reason}})}var ln=e=>ut(V(e).dividerLabels).map(e=>e[0]===void 0||e[1]===void 0?String(e[2]):`${e[0]},${e[1]},${e[2]}`);function un(e,t){let n=V(e),r=[],i=(e,t,i)=>{let a=r.find(n=>n.text===e&&n.length===t&&n.source===i);a?a.count++:r.push({text:e,length:t,size:n.cardTextSize,count:1,source:i})};if(n.labels!==void 0)return n.labels.forEach((e,r)=>{let a=t.labels[r];a?.ok&&(e.kind===`slot`||e.kind===`vslot`)&&a.size>0&&i(e.text?.trim()||n.cardText.trim()||`Label`,a.size,A(e)?`slot`:`holder`)}),r;let a=t.slot?t.card[0]:t.vslot?t.vcard[0]:0;a&&i(n.labelText.trim()||n.cardText.trim()||`Label`,a,`slot`);for(let e of cn(n,t))e.ok&&e.cardLength&&i(ot(n,e.entry),e.cardLength,`holder`);return r}var dn=e=>Math.round(e*10)/10,fn=new Set([`min-height`,`slot-no-fit`,`scoop-room`,`label-refused`,`divider-label`,`divider-under-label`,`card-depth`,`generator`]);function pn(e,t){let n=V(e),r=[],i=(e,t)=>r.push({level:`block`,code:e,message:t}),a=n.labelEdge,o=pe(n.height),s=Math.round(t.minTotalHeight*1e6)/1e6,c=e=>t.messages.some(t=>e.test(t)),l=n.labels,u=I(n);if((o<s||c(/^WARNING: bin height .* is below the minimum/))&&(l===void 0?i(`min-height`,`Height ${o} mm is below the minimum ${s} mm for this floor${n.label?`, label`:``}${n.label&&n.labelStyle!==`shelf`?`, ${ue[n.labelStyle].toLowerCase()}`:``}${n.stackingLip?` and stacking lip`:``}.`):i(`min-height`,`Height ${o} mm is below the minimum ${s} mm for this floor${u.length?`, labels`:``}${n.stackingLip?` and stacking lip`:``}.`)),l?.forEach((e,r)=>{let a=t.labels[r];a&&!a.ok&&i(`label-refused`,`Label "${A(e)?`whole ${le[e.face]} side`:_t(n,{i:e.col,j:e.row,f:e.face})}" can't be placed: ${a.reason}.`)}),t.wantSlot&&!t.slot||t.wantVslot&&!t.vslot){let e=t.wantVslot?Math.floor(t.vmax):t.cardMax;i(`slot-no-fit`,`No label card fits the ${le[a]} edge: it leaves ${e} mm and the shortest card is ${Math.min(...ve)} mm. Put the label on a longer edge or use the shelf style.`)}let d=sn(n);t.scoops.forEach((e,t)=>{let r=d[t];(!(e.r>=3)||c(RegExp(`^WARNING: no room for a scoop on the ${r} wall`)))&&i(`scoop-room`,`No room for a scoop on the ${le[r]} wall: at this height its radius would be ${dn(e.r)>=3?`just under 3 mm`:`${dn(e.r)} mm`} (3 mm is the least). Make the bin taller${(l===void 0?n.label&&r===a:u.some(e=>e.face===r))?`, move the label`:``} or drop that scoop.`)});for(let e of l===void 0?cn(n,t):[])e.ok||i(`divider-label`,`Divider label "${e.entry}" can't be placed: ${e.reason}.`);if(l!==void 0){for(let e of t.messages){let t=/^WARNING: divider at .* (stands in front of|sits under) the (back|front|left|right) label /.exec(e);if(!t)continue;let n=t[1]===`stands in front of`,i=le[t[2]],a=n?`A divider stands in front of the ${i} label card and can hide part of it; use fewer dividers on that side or change their spacing.`:`A divider sits under the ${i} label shelf and leaves a sliver zone; use fewer dividers on that side or change their spacing.`;r.some(e=>e.message===a)||r.push({level:`warn`,code:`divider-under-label`,message:a})}return r}return t.messages.some(e=>/^WARNING: divider at .* (stands in front of|sits under) the /.test(e))&&r.push({level:`warn`,code:`divider-under-label`,message:t.vslot?`A divider stands in front of the ${a} label card and can hide part of it; use fewer dividers on that side or change their spacing.`:`A divider sits under the ${a} label shelf and leaves a sliver zone; use fewer dividers on that side or change their spacing.`}),r}function mn(e,t,n){let r=sn(V(e)).indexOf(n);return r<0?0:Math.max(0,t.scoops[r]?.r??0)}function hn(e){let t=new Map;for(let n of en(e)){let e=en(n),r=en(e[0]);typeof r[0]==`number`&&typeof r[1]==`number`&&typeof r[2]==`string`&&t.set(`${r[0]},${r[1]},${r[2]}`,e[1]===!0?{ok:!0,reason:``,cardLength:Tt(e[3])}:{ok:!1,reason:String(e[2]??``)})}return t}function gn(e){let t=e.find(e=>e.startsWith(`ECHO: PROBE = `));return t?hn(wt(t.slice(14))):null}function _n(e,t,n){if(!n)return null;if(n.plan)return rt(e,t,pn(e,n.plan));let r=rt(e,t,[]);return r.some(e=>e.level===`block`)?r:r.concat(vn(e,n.error))}function vn(e,t){let n=/^card depth ([\d.]+) mm needs label_height >= ([\d.]+)/.exec(t);return n?{level:`block`,code:`card-depth`,message:`A ${n[1]} mm deep card needs a label height of at least ${Math.round(Number(n[2])*10)/10} mm (now ${V(e).labelHeight} mm).`}:{level:`block`,code:/^wall_thickness /.test(t)?`wall-thickness`:/^divider_thickness /.test(t)?`divider-thickness`:/^label_text_facing /.test(t)?`text-facing`:`generator`,message:`The generator refused this bin: ${t}`}}function yn(e){let t=new Map;for(let n of en(e)){let e=en(n);typeof e[0]==`string`&&t.set(e[0],e[1]??null)}let n=e=>{let n=en(t.get(e)??null);return typeof n[0]==`number`&&typeof n[1]==`number`?{min:n[0],max:n[1]}:null},r=e=>en(e??null).filter(e=>typeof e==`string`),i=n(`wall_thickness`),a=n(`divider_thickness`),o=t.get(`card_depth_margin`);if(!i||!a||typeof o!=`number`)return null;let s=new Map;for(let e of en(t.get(`text_facing`)??null)){let t=en(e);typeof t[0]==`string`&&s.set(t[0],r(t[1]))}return{wall:i,divider:a,cardDepthMargin:o,labelEdges:r(t.get(`label_edges`)),textFacing:s,dividerLabelStyles:r(t.get(`divider_label_styles`)),labelKinds:r(t.get(`label_kinds`)),labelCodes:r(t.get(`label_codes`))}}function bn(e){let t=e.find(e=>e.startsWith(`ECHO: LIMITS = `));return t?yn(wt(t.slice(15))):null}function xn(e){return en(e).map(e=>en(e)).filter(e=>typeof e[0]==`number`&&typeof e[1]==`boolean`).map(e=>({length:e[0],fits:e[1],cardLength:Tt(e[2])}))}function Sn(e){let t=e.find(e=>e.startsWith(`ECHO: FIT = `));return t?xn(wt(t.slice(12))):null}var Cn=(e,t)=>e.find(e=>Math.abs(e.length-t)<1e-9),wn=`sortimo_rules.scad`,Tn=[wn,`lib/rules.scad`,`lib/strings.scad`,`lib/dimensions.scad`,`lib/divider_layout.scad`],En=300,er=new Map,tr=(e,t)=>e+`
`+t.join(`
`);function nr(e){let t=er.get(e);return t&&(er.delete(e),er.set(e,t)),t}function rr(e,t){for(er.delete(e),er.set(e,t);er.size>En;)er.delete(er.keys().next().value)}var ir=null,ar=null;function or(){return ar??=Promise.resolve().then(()=>fetch(st(`scad/manifest.json`))).then(e=>e.json()).then(e=>ir=e.generator.commit).catch(()=>(ar=null,``))}var sr=`sortimo-planner-plan`,cr=`plan`,lr=null;function ur(){return lr??=new Promise(e=>{try{let t=indexedDB.open(sr,1);t.onupgradeneeded=()=>t.result.createObjectStore(cr),t.onsuccess=()=>e(t.result),t.onerror=t.onblocked=()=>e(null)}catch{e(null)}})}function dr(e,t){return ur().then(n=>new Promise(r=>{if(!n)return r(void 0);try{let i=n.transaction(cr,e),a=t(i.objectStore(cr));i.oncomplete=()=>r(a.result),i.onerror=i.onabort=()=>r(void 0)}catch{r(void 0)}}))}async function fr(e,t){let n=new Uint8Array(await crypto.subtle.digest(`SHA-256`,new TextEncoder().encode(t.join(`
`))));return e+`|`+[...n].map(e=>e.toString(16).padStart(2,`0`)).join(``)}var pr=!1;async function mr(e,t,n){if(!pr){pr=!0;let t=(await dr(`readonly`,e=>e.getAllKeys())??[]).filter(t=>typeof t!=`string`||!t.startsWith(e+`|`));t.length&&await dr(`readwrite`,e=>{let n;for(let r of t)n=e.delete(r);return n})}let r=await fr(e,t);await dr(`readwrite`,e=>e.put(n,r))}var hr=e=>{if(`error`in e)return{error:e.error};try{let t=an([e.line]);if(!t)return;if(e.fit!==void 0){let n=Sn([e.fit]);return n?{plan:t,fit:n}:void 0}if(e.probe===void 0)return{plan:t};let n=gn([e.probe]);return n?{plan:t,probes:n}:void 0}catch{}},gr=null,_r=()=>gr??=new E({lazy:!0}),vr=new Map,yr=new Set;function br(e){return yr.add(e),()=>yr.delete(e)}var xr=()=>[...yr].forEach(e=>e()),Sr=e=>e.find(e=>/^ERROR: Assertion/.test(e))?.replace(/^ERROR: Assertion '.*' failed: /,``).replace(/^"|"( in file .*)?$/g,``)??e.find(e=>/^ERROR:/.test(e))??`the generator could not check this bin`,Cr=[`-D`,`probe_faces=true`],wr=[`-D`,`fit_table=true`],Tr=[`-D`,`probe_labels=true`],Er=(e,t)=>{let n={plan:[],probe:Cr,fit:wr,labels:Tr}[t===!0?`probe`:t===!1?`plan`:t];return[..._e(e),...n]};function ei(e){return ir?nr(tr(ir,Er(e,!1))):void 0}function ti(e){return ir?nr(tr(ir,Er(e,!0))):void 0}function ni(e){return ir?nr(tr(ir,Er(e,`fit`)))?.fit:void 0}var ri=null,ii=``,ai=!1,oi=e=>e+`|limits`;function si(e,t){if(ri&&ii===e)return;let n=t.find(e=>e.startsWith(`ECHO: LIMITS = `)),r=n?bn([n]):null;n&&r&&(ri=r,ii=e,dr(`readwrite`,t=>t.put(n,oi(e))),xr())}function ci(){return ir&&ii===ir?ri:(ai||(ai=!0,or().then(async e=>{let t=e?await dr(`readonly`,t=>t.get(oi(e))):void 0;if(t&&!(ri&&ii===e)){let n=bn([t]);n&&(ri=n,ii=e,xr())}})),null)}var li={firstAnswerAt:0,runs:[]},ui={plan:null,probe:null,fit:null,labels:null},di=0;function fi(e,t,n){let r=Er(e,n),i=n===`probe`,a=n===`fit`;return or().then(async o=>{let s=tr(o,r),c=nr(s);if(c)return c;let l=vr.get(s);if(l)return l;let u=(async()=>{let c=await fr(o,r),l=await dr(`readonly`,e=>e.get(c)),u=l?hr(l):void 0;if(u)return rr(s,u),pi(),xr(),u;let d=ui[n];t&&d&&d.status===`queued`&&_r().cancel(d.id),gr?.setupError&&di===0&&gr.restart();let f=performance.now(),p=_r().render(wn,r,`manifold`,`echo`,Tn);t&&(ui[n]=p),di++;let m=await p.result.finally(()=>di--);if(m.exitCode===`cancelled`)return;li.runs.push({kind:n,ms:Math.round(m.ms),setupMs:Math.round(m.setupMs),wall:Math.round(performance.now()-f)});let h=(m.echo??``).split(`
`),g;if(si(o,h),!m.ok&&!/^ERROR:/m.test(m.logs.concat(h).join(`
`)))return;try{let e=m.ok?an(h):null,t=e&&i?gn(h):null,n=e&&a?Sn(h):null;g=e?i?t?{plan:e,probes:t}:{error:`the generator did not echo PROBE`}:a?n?{plan:e,fit:n}:{error:`the generator did not echo FIT`}:{plan:e}:{error:Sr(m.logs.concat(h))}}catch(e){g={error:String(e)}}rr(s,g);let _=h.find(e=>e.startsWith(`ECHO: PLAN = `)),v=h.find(e=>e.startsWith(`ECHO: PROBE = `)),y=h.find(e=>e.startsWith(`ECHO: FIT = `));if(_?mr(o,r,i&&v?{line:_,probe:v}:a&&y?{line:_,fit:y}:{line:_}):m.ok||mr(o,r,{error:g.error}),i||a||n===`labels`){let t=Er(e,!1),n=tr(o,t);er.has(n)||(g.plan?(rr(n,{plan:g.plan}),_&&mr(o,t,{line:_})):m.ok||(rr(n,{error:g.error}),mr(o,t,{error:g.error})))}return pi(),xr(),g})();vr.set(s,u);try{return await u}finally{vr.delete(s)}})}var pi=()=>{li.firstAnswerAt||=Math.round(performance.now())},mi=(e,t=!1)=>fi(e,t,`plan`),hi=(e,t=!1)=>fi(e,t,`probe`),gi=e=>fi(e,!1,`fit`),_i=(e,t=!1)=>fi(e,t,`labels`),vi=(e,t=15e3)=>Promise.race([mi(e),new Promise(e=>setTimeout(()=>e(void 0),t))]),yi={plan:e=>ei(e)??ti(e)??(mi(e).catch(()=>void 0),void 0),probe:e=>ti(e)??(hi(e).catch(()=>void 0),ei(e)),labels:e=>function(e){return ir?nr(tr(ir,Er(e,`labels`))):void 0}(e)??(_i(e).catch(()=>void 0),void 0)};function bi(e){gi(e).catch(()=>void 0)}var xi=()=>gr?.onPage??!1;function Si(e,t){let n=t.find(e=>e.startsWith(`ECHO: PLAN = `));if(!n||!ir)return;let r=_e(e),i=tr(ir,r);if(er.has(i))return;let a=hr({line:n});a&&(rr(i,a),mr(ir,r,{line:n}),pi(),xr())}var Ci=10,wi=new Map,Ti=e=>_e(e).join(`
`);function Ei(e,t){wi.delete(e);let n=wi.get(e);for(wi.set(e,n&&n.format===`off`&&t.format===`stl`?n:t);wi.size>Ci;)wi.delete(wi.keys().next().value)}var ea=()=>wi.size,ta=null,na=()=>ta??=new E;function ra(e,t,n){let r=null,i=null,a=``,o=null,s=()=>{if(r&&=(clearTimeout(r),null),i){let e=i;i=null,na().cancel(e.id)}};return{want(c,l){var u;let d=Ti(c);if(d===a&&(r||i))return;if(s(),a=d,l)return o&&t(o.r,o.spec,!0),n(`blocked`,d);let f=((u=wi.get(d))&&(wi.delete(d),wi.set(d,u)),u);if(f)return o={r:f,spec:structuredClone(c)},t(f,c,!1),n(`cached`,d);let p=structuredClone(c);n(`waiting`,d),r=setTimeout(async()=>{r=null;let s=na().render(e,[..._e(p),`-D`,`plan_echo=true`],`manifold`,`off`);i=s,n(`rendering`,d);let c=await s.result;if(i===s&&(i=null),c.exitCode!==`cancelled`){if(c.ok&&Si(p,c.logs),c.ok&&c.off){let e={data:c.off,format:`off`};Ei(d,e),a===d&&(o={r:e,spec:p},t(e,p,!1),n(`done`,d))}else a===d&&n(`failed`,d)}},250)},stop(){s(),a=``}}}var ia=`sortimo-planner/theme`,aa=`(prefers-color-scheme: dark)`,oa=new Set,sa;function ca(){try{let e=localStorage.getItem(ia);return e===`light`||e===`dark`?e:`system`}catch{return`system`}}var la=()=>sa??=ca();function ua(){let e=la(),t=e===`system`?matchMedia(aa).matches?`dark`:`light`:e;if(document.documentElement.dataset.theme!==t){document.documentElement.dataset.theme=t;for(let e of oa)e()}}function da(e){sa=e;try{e===`system`?localStorage.removeItem(ia):localStorage.setItem(ia,e)}catch{}ua()}var fa=e=>getComputedStyle(document.documentElement).getPropertyValue(e).trim();function pa(e){return oa.add(e),()=>{oa.delete(e)}}function ma(e){let t=xe()?.[e];return` data-limit="${e}"`+(t?` min="${t.min}" max="${t.max}"`:``)}function ha(e){let t=()=>{let t=xe();if(t)for(let n of e.querySelectorAll(`input[data-limit]`)){let e=t[n.dataset.limit];e&&(n.min=String(e.min),n.max=String(e.max))}};if(t(),xe())return;let n=br(()=>{e.isConnected?xe()&&(t(),n()):n()})}var H=e=>e.versions[e.versions.length-1].bin,ga=e=>e.name.trim()||oe(e.spec)||`${e.spec.footprintX} × ${e.spec.footprintY}`;function _a(e,t){if(t.bin)return t.bin;let n=e.library.find(e=>e.id===t.ref.id),r=n?.versions.find(e=>e.n===t.ref.version);if(!n||!r)return;let i=H(n);return{spec:r.bin.spec,name:i.name,...i.tint===void 0?{}:{tint:i.tint}}}var va=()=>({schemaVersion:4,name:`Untitled`,settings:{bedX:256,bedY:256},library:[],cases:[]}),ya=0,ba=()=>`q${Date.now().toString(36)}${(ya++).toString(36)}`,xa=`This project was made with an older version of the planner and can't be opened.`;function Sa(e){let t=e;if(!t||typeof t!=`object`)throw Error(`Not a project file.`);if(t.schemaVersion===4)return wa(Ta(t));if(t.schemaVersion===3)return wa(Ta(Ca(t)));throw typeof t.schemaVersion==`number`&&t.schemaVersion<3?Error(xa):Error(`Unsupported project schemaVersion ${t.schemaVersion}.`)}function Ca(e){let t=e,n=(e,t,n)=>({spec:e,name:typeof t==`string`?t:``,...typeof n==`string`?{tint:n}:{}}),r=Array.isArray(t.library)?t.library.map(e=>!e||typeof e!=`object`||!Array.isArray(e.versions)?e:{id:e.id,versions:e.versions.map(t=>!t||typeof t!=`object`?t:{n:t.n,...t.note===void 0?{}:{note:t.note},createdAt:t.createdAt,bin:n(t.spec,e.name,e.tint)})}):t.library,i=Array.isArray(t.cases)?t.cases.map(e=>!e||typeof e!=`object`||!Array.isArray(e.placements)?e:{...e,placements:e.placements.map(e=>{if(!e||typeof e!=`object`)return e;let{spec:t,name:r,tint:i,binId:a,version:o,...s}=e;return t===void 0?{...s,ref:{id:a,version:o}}:{...s,bin:n(t,r,i)}})}):t.cases;return{...t,schemaVersion:4,library:r,cases:i}}function wa(e){let t=new Set;for(let n of Array.isArray(e.cases)?e.cases:[])for(let e of Array.isArray(n?.placements)?n.placements:[])e&&typeof e==`object`&&((typeof e.id!=`string`||t.has(e.id))&&(e.id=ba()),t.add(e.id));return e}function Ta(e){let t=e=>{let t=e;t&&typeof t==`object`&&t.spec&&typeof t.spec==`object`&&(t.spec=N(V(t.spec)),typeof t.name!=`string`&&(t.name=``))};if(Array.isArray(e.library)){for(let n of e.library)if(Array.isArray(n?.versions))for(let e of n.versions)t(e?.bin)}if(Array.isArray(e.cases)){for(let n of e.cases)if(Array.isArray(n?.placements))for(let e of n.placements)t(e?.bin)}if(Array.isArray(e.cases)){for(let t of e.cases)if(t&&typeof t==`object`&&`name`in t){let e=typeof t.name==`string`?t.name.trim().slice(0,80):``;e?t.name=e:delete t.name}}return e}var Ea=1e-9,eo=[`right`,`back`,`left`,`front`],to=(e,t)=>eo[(eo.indexOf(e)+t/90)%4],no=e=>Math.abs(e*2-Math.round(e*2))<Ea,ro=e=>Math.round(e*2)/2;function io(e,t){return t===90||t===270?{w:e.footprintY,h:e.footprintX}:{w:e.footprintX,h:e.footprintY}}var ao=`nodes`,oo=(e=ao)=>e===`nodes`?1:.5,so=e=>e-Math.floor(e+1e-6);function co(e,t){let n=[];return so(e.footprintX)>.01&&n.push(to(`right`,t)),so(e.footprintY)>.01&&n.push(to(`back`,t)),n}var lo=(e,t)=>so(io(e,t).w)>.01,uo=(e,n,r)=>r!==0&&!!t[e].halfColumn&&lo(n,r)&&co(n,r).includes(`left`);function fo(e,t,n){if(!uo(e,t,n))return t;let r=(360-n)%360,i=t.labels?.map(e=>e.col===void 0?{...e,face:to(e.face,r)}:e);return{...t,...i?{labels:i}:{},labelEdge:to(t.labelEdge,r),labelTextFacing:t.labelTextFacing===`auto`?`auto`:to(t.labelTextFacing,r)}}function po(e,n,r,i){return!t[e].halfColumn||!lo(n,r)||co(n,r).includes(`left`)&&Math.abs(i)<1e-6}function mo(t,n,r,i,a,o=ao){if(!no(i)||!no(a))return!1;if(o===`half-cell`)return!0;if(!po(t,n,r,i))return!1;let{w:s,h:c}=io(n,r),l=co(n,r),u=e(t),d=i+(l.includes(`left`)?so(s):0),f=a+(l.includes(`front`)?so(c):0),p=(e,t)=>t.some(t=>Math.abs(t-e)<1e-6);for(let e=0;e<=Math.floor(s+1e-6);e++)if(!p(d+e,u.xs))return!1;for(let e=0;e<=Math.floor(c+1e-6);e++)if(!p(f+e,u.ys))return!1;return!0}function ho(e,n,r,i,a){let o=t[e],{w:s,h:c}=io(n,r),l=null;for(let t=0;t+c<=o.cellsY+Ea;t+=.5)for(let c=0;c+s<=o.cellsX+Ea;c+=.5){let o=Math.hypot(c-i,t-a);(!l||o<l.d-Ea)&&mo(e,n,r,c,t)&&(l={x:c,y:t,d:o})}return l&&{x:l.x,y:l.y}}function go(e,t,n,r,i){let a=ho(e,t,n,r,i);if(a)return{...a,rot:n};let o=(n+180)%360,s=ho(e,t,o,r,i);return s&&{...s,rot:o}}function _o(e,t,n,r,i){let a=ho(e,t,n,r,i),o=(n+180)%360,s=ho(e,t,o,r,i);return s?a?Math.hypot(s.x-r,s.y-i)<Math.hypot(a.x-r,a.y-i)-Ea?{...s,rot:o}:{...a,rot:n}:{...s,rot:o}:a&&{...a,rot:n}}function vo(e,n,r=[0,90,180,270]){let i=r.filter(e=>lo(n,e));return!t[e].halfColumn||!i.length||i.length===r.length?[r]:[i,r.filter(e=>!i.includes(e))]}var yo=(e,t)=>vo(e,t).flat();function bo(e,t){return _a({library:e},t)?.spec}var xo=e=>`${e.footprintX} × ${e.footprintY}`;function So(e,t){let n=_a(e,t);if(!n)return;let r=t.ref?e.library.find(e=>e.id===t.ref.id):void 0;return{spec:n.spec,name:ga(n),...n.tint===void 0?{}:{tint:n.tint},bin:n,...r?{type:r,version:t.ref.version}:{}}}var Co=(e,t)=>So(e,t)?.name??(t.ref&&e.library.find(e=>e.id===t.ref.id)?ga(H(e.library.find(e=>e.id===t.ref.id))):t.ref?.id)??`a bin`;function wo(e,t){let n=bo(e,t);return n&&{x:t.x,y:t.y,...io(n,t.rot)}}var To=(e,t)=>e.x<t.x+t.w-Ea&&t.x<e.x+e.w-Ea&&e.y<t.y+t.h-Ea&&t.y<e.y+e.h-Ea;function Eo(e,n){let r=t[n];return e.x>=-1e-9&&e.y>=-1e-9&&e.x+e.w<=r.cellsX+Ea&&e.y+e.h<=r.cellsY+Ea}function es(e,t,n){for(let r of yo(t.kind,n)){let i=ts(e,t,n,r);if(i)return{...i,rot:r}}return null}function ts(e,n,r,i,a=-1){let o=t[n.kind],{w:s,h:c}=io(r,i),l=n.placements.flatMap((t,n)=>n===a?[]:[wo(e,t)].filter(e=>!!e));for(let e=0;e+c<=o.cellsY+Ea;e+=.5)for(let t=0;t+s<=o.cellsX+Ea;t+=.5){let a={x:t,y:e,w:s,h:c};if(mo(n.kind,r,i,t,e)&&!l.some(e=>To(a,e)))return{x:t,y:e}}return null}function ns(e,n){let r=pe(n.height),i=t[e].maxBinHeightMm;return r>i+Ea?`is ${r} mm tall; the ${t[e].name} takes ${i} mm.`:null}function rs(e,n){let r=[],i=e.library,a=n.placements.map(e=>wo(i,e));return n.placements.forEach((o,s)=>{let c=bo(i,o),l=Co(e,o),u={placement:s,caseId:n.id};if(!c)return r.push({level:`block`,message:`${l} v${o.ref?.version??0} is not in the library.`,...u});let d=a[s];!no(o.x)||!no(o.y)?r.push({level:`block`,message:`${l} is not on the half-cell grid.`,...u}):po(n.kind,c,o.rot,o.x)?mo(n.kind,c,o.rot,o.x,o.y)||r.push({level:`block`,message:`${l} is off the floor nodes: its base rings would not sit on the grid.`,...u}):r.push({level:`block`,message:`${l} has its half strip on the wrong side: in the ${t[n.kind].name} it belongs in the half column (turn it 180°).`,...u}),Eo(d,n.kind)||r.push({level:`block`,message:`${l} (${d.w} x ${d.h}) sticks out of the ${t[n.kind].name}.`,...u});for(let t=0;t<s;t++){let i=a[t];if(i&&To(d,i)){let i=Co(e,n.placements[t]);r.push({level:`block`,message:`${l} overlaps ${i}.`,...u})}}let f=ns(n.kind,c);f&&r.push({level:`warn`,message:`${l} ${f}`,...u});let p=rt(c,e.settings,[]).find(e=>e.code===`bed`);p&&r.push({level:`warn`,message:`${l}: ${p.message}`,...u})}),r}function is(e){let n=[],r=new Map;for(let i of e.cases){if(!i.lidSpots)continue;let a=t[i.kind].name;if(l(i.kind)===0)i.lidSpots.some(Boolean)&&n.push({level:`block`,message:`A ${a} has no lid spots.`,caseId:i.id});else for(let a of i.lidSpots){if(!a)continue;let o=e.cases.find(e=>e.id===a);o?a===i.id?n.push({level:`block`,message:`${U(e,i)} can't sit on itself.`,caseId:i.id}):f(e,i.id).some(e=>e.id===a)?n.push({level:`block`,message:`${U(e,o)} and ${U(e,i)} sit on each other.`,caseId:i.id}):o.kind===`120`?r.has(a)?n.push({level:`block`,message:`${U(e,o)} is on two lid spots.`,caseId:i.id}):r.set(a,i.id):n.push({level:`block`,message:`Only a T-BOXX 120 hooks onto a lid; ${U(e,o)} is a ${t[o.kind].name}.`,caseId:i.id}):n.push({level:`block`,message:`Lid spot on ${U(e,i)} points at a missing case.`,caseId:i.id})}}return n}function as(e,t){let n=e.cases.filter(e=>e.kind===t.kind);return`${t.kind} #${n.indexOf(t)+1}`}function U(e,t){return t.name?.trim()||as(e,t)}var os=(e,t)=>t.name?.trim()||`T-BOXX ${as(e,t)}`;function ss(e,n,r,i,a=[0,180,90,270]){let o=t[e],s=t=>Eo(t,e)&&!r.some(e=>To(t,e)),c=e=>i.x>=e.x-Ea&&i.x<=e.x+e.w+Ea&&i.y>=e.y-Ea&&i.y<=e.y+e.h+Ea;if(i.x<0||i.y<0||i.x>o.cellsX||i.y>o.cellsY)return null;for(let t of a){let{w:r,h:a}=io(n,t);for(let o=Math.max(0,ro(i.y-a));o<=i.y+Ea;o+=.5)for(let l=Math.max(0,ro(i.x-r));l<=i.x+Ea;l+=.5){let i={x:l,y:o,w:r,h:a};if(c(i)&&s(i)&&mo(e,n,t,l,o))return null}}let l=null;for(let t of a){let{w:r,h:a}=io(n,t),o=t===90||t===270;for(let n of[`x`,`y`]){if((n===`x`?r:a)<.999999999)continue;let u=n===`x`?.5:r,d=n===`y`?.5:a,f=o?{footprintX:d,footprintY:u}:{footprintX:u,footprintY:d},p=n===`x`?Math.floor(i.x*2+Ea)/2:Math.floor(i.y*2+Ea)/2;for(let r of[t,(t+180)%360]){let a=n===`x`?i.y-d/2:i.x-u/2;for(let o=Math.max(0,ro(a-1.5));o<=a+1.5+Ea;o+=.5){let a=n===`x`?p:o,m=n===`x`?o:p,h={x:a,y:m,w:u,h:d};if(!c(h)||!s(h)||!mo(e,f,r,a,m))continue;let g=Math.hypot(a+u/2-i.x,m+d/2-i.y)+(r===t?0:.01);(!l||g<l.d-Ea)&&(l={...f,x:a,y:m,rot:r,d:g})}}}}return l&&{footprintX:l.footprintX,footprintY:l.footprintY,x:l.x,y:l.y,rot:l.rot}}var cs=`sortimo-planner/defaults`,ls={fit:()=>void 0};function us(e,t=xe()){return`limit`in e?t?{...t[e.limit],step:e.step}:{step:e.step}:e}var ds={wallThickness:{limit:`wall`,step:.1},dividerThickness:{limit:`divider`,step:.1},label:`bool`,labelEdge:[`back`,`front`,`left`,`right`],labelStyle:[`shelf`,`slot`,`vslot`],textSize:{min:3,max:15,step:.5},cardDepth:{min:6,max:10,step:.5},cardThickness:{min:.3,max:1,step:.1},cardTextSize:{min:2,max:6,step:.5},dividerHeight:{min:5,max:100,step:5},scoopFront:`bool`,scoopBack:`bool`,scoopLeft:`bool`,scoopRight:`bool`,scoopRadius:{min:5,max:30,step:1},magnets:`bool`,stackingLip:`bool`,lipHeight:{min:1,max:4,step:.5}};function fs(e=xe()){return e?Math.floor((R.labelHeight-e.cardDepthMargin)*2+1e-9)/2:void 0}function ps(e,t,n){if(t===`bool`)return typeof e==`boolean`?e:void 0;if(Array.isArray(t))return t.includes(e)?e:void 0;let{min:r=-1/0,max:i=1/0,step:a}=us(t,n);if(typeof e==`number`&&Number.isFinite(e))return Math.round(Math.round(Math.min(i,Math.max(r,e))/a)*a*10)/10}function ms(e,t=xe()){let n={};if(!e||typeof e!=`object`)return n;let r=e;for(let[e,i]of Object.entries(ds)){let a=ps(r[e],i,t),o=fs(t);e===`cardDepth`&&r.labelStyle===`slot`&&typeof a==`number`&&o!==void 0&&(a=Math.min(a,o)),a!==void 0&&a!==R[e]&&(n[e]=a)}return n}var hs=function(){try{return ms(JSON.parse(localStorage.getItem(`sortimo-planner/defaults`)??`null`))}catch{return{}}}(),gs=()=>({...R,...hs}),_s=new Set;function vs(e){return _s.add(e),()=>_s.delete(e)}function ys(e){hs=ms({...hs,...e});try{Object.keys(hs).length?localStorage.setItem(cs,JSON.stringify(hs)):localStorage.removeItem(cs)}catch{}[..._s].forEach(e=>e())}var bs=()=>({...R,...hs,label:!0}),xs=e=>e.labelEdge===`back`||e.labelEdge===`front`?e.footprintX:e.footprintY;function Ss(e){if(e.labelStyle===`shelf`)return!0;let t=ls.fit(bs());return t?Cn(t,xs(e))?.fits:void 0}function Cs(e=R.footprintX,t=R.footprintY){let n={...R,...hs,footprintX:e,footprintY:t};return Ss(n)===!1&&(n.labelStyle=`shelf`),n}function ws(e,t){if(Ss(e)!==void 0||!ls.askFit)return;let n,r=()=>{let r=Ss(e);r!==void 0&&(n?.(),r===!1&&t({...e,labelStyle:`shelf`}))};n=ls.onLand?.(r),ls.askFit(bs()).then(r,()=>void 0)}var Ts=e=>e.versions[e.versions.length-1],Es=e=>H(e).tint;function ec(e,t){H(e).name=t}function tc(e,t){let n=H(e);t===void 0?delete n.tint:n.tint=t}var nc=e=>JSON.stringify(Object.entries(V(e)).sort()),rc=(e,t)=>nc(e)===nc(t),ic=e=>String(Math.round(e*100)/100),ac=e=>e?`on`:`off`,oc=e=>le[e]??e,sc=e=>e?`"${e}"`:`none`,cc={shelf:`shelf`,slot:`horizontal slot`,vslot:`vertical slot`,cullenect:`Cullenect`};function lc(e,t){let n=V(e),r=V(t),i=[];(n.footprintX!==r.footprintX||n.footprintY!==r.footprintY)&&i.push(`footprint ${n.footprintX} × ${n.footprintY} → ${r.footprintX} × ${r.footprintY} cells`),pe(n.height)!==pe(r.height)&&i.push(`height ${ic(pe(n.height))} → ${ic(pe(r.height))} mm`);for(let[e,t,a]of[[`across`,n.zonesX,r.zonesX],[`front to back`,n.zonesY,r.zonesY]]){if(t===a)continue;let n=t.split(`,`).length-1,r=a.split(`,`).length-1;i.push(n===r?`divider spacing ${e} changed`:`dividers ${e} ${n} → ${r}`)}n.dividerHeight!==r.dividerHeight&&i.push(`divider height ${n.dividerHeight}% → ${r.dividerHeight}%`),n.dividerLabels!==r.dividerLabels&&i.push(`divider labels ${sc(n.dividerLabels)} → ${sc(r.dividerLabels)}`);let a=e=>e.labels===void 0?`the old fields`:e.labels.map(e=>`${e.col===void 0?oc(e.face):k(e)} ${cc[e.kind]}${e.text?` “${e.text}”`:``}`).join(`, `)||`none`;JSON.stringify(n.labels)!==JSON.stringify(r.labels)&&i.push(`labels ${a(n)} → ${a(r)}`),n.cullenectWidth!==r.cullenectWidth&&i.push(`Cullenect width ${n.cullenectWidth?ic(n.cullenectWidth):`auto`} → ${r.cullenectWidth?`${ic(r.cullenectWidth)} mm`:`auto`}`),n.label!==r.label&&i.push(`label ${ac(n.label)} → ${ac(r.label)}`),n.labelStyle!==r.labelStyle&&i.push(`label style ${ue[n.labelStyle].toLowerCase()} → ${ue[r.labelStyle].toLowerCase()}`),n.labelEdge!==r.labelEdge&&i.push(`label edge ${oc(n.labelEdge)} → ${oc(r.labelEdge)}`),n.labelTextFacing!==r.labelTextFacing&&i.push(`label text facing ${n.labelTextFacing===`auto`?`auto`:oc(n.labelTextFacing)} → ${r.labelTextFacing===`auto`?`auto`:oc(r.labelTextFacing)}`),n.labelText!==r.labelText&&i.push(`label text ${sc(n.labelText)} → ${sc(r.labelText)}`),n.labelHeight!==r.labelHeight&&i.push(`label height ${ic(n.labelHeight)} → ${ic(r.labelHeight)} mm`),n.textSize!==r.textSize&&i.push(`text size ${ic(n.textSize)} → ${ic(r.textSize)}`),n.cardDepth!==r.cardDepth&&i.push(`card depth ${ic(n.cardDepth)} → ${ic(r.cardDepth)} mm`),n.cardThickness!==r.cardThickness&&i.push(`card thickness ${ic(n.cardThickness)} → ${ic(r.cardThickness)} mm`);let o=e=>e.wallThickness??1.5,s=e=>e.dividerThickness??1.5;o(n)!==o(r)&&i.push(`wall thickness ${ic(o(n))} → ${ic(o(r))} mm`),s(n)!==s(r)&&i.push(`divider thickness ${ic(s(n))} → ${ic(s(r))} mm`),n.magnets!==r.magnets&&i.push(`magnets ${ac(n.magnets)} → ${ac(r.magnets)}`);let c=e=>[`Front`,`Back`,`Left`,`Right`].filter(t=>e[`scoop${t}`]).map(e=>e.toLowerCase()).join(`, `)||`none`;c(n)!==c(r)&&i.push(`scoops ${c(n)} → ${c(r)}`),n.scoopRadius!==r.scoopRadius&&i.push(`scoop radius ${ic(n.scoopRadius)} → ${ic(r.scoopRadius)} mm`),n.stackingLip!==r.stackingLip&&i.push(`stacking lip ${ac(n.stackingLip)} → ${ac(r.stackingLip)}`),n.lipHeight!==r.lipHeight&&i.push(`lip height ${ic(n.lipHeight)} → ${ic(r.lipHeight)} mm`);let l=e=>e.holderTexts.map(([e,t])=>`${e} “${t}”`).join(`, `)||`none`;return l(n)!==l(r)&&i.push(`holder card texts ${l(n)} → ${l(r)}`),n.cardText!==r.cardText&&i.push(`card text ${sc(n.cardText)} → ${sc(r.cardText)}`),n.cardTextSize!==r.cardTextSize&&i.push(`card text size ${ic(n.cardTextSize)} → ${ic(r.cardTextSize)}`),n.cardsInExport!==r.cardsInExport&&i.push(`cards in export ${ac(n.cardsInExport)} → ${ac(r.cardsInExport)}`),i}function uc(e,t){let n=e.replace(/ \(\d+\)$/,``),r=new Set(t);for(let e=2;;e++)if(!r.has(`${n} (${e})`))return`${n} (${e})`}function dc(e,t,n){let r={id:n,versions:structuredClone(e.library.find(e=>e.id===t).versions)};e.library.push(r);for(let r of e.cases)for(let e of r.placements)e.ref?.id===t&&(e.ref.id=n);return r}function fc(e,t,n,r,i,a){let o={id:t,versions:[{n:1,createdAt:new Date().toISOString(),...i?{note:i}:{},bin:{spec:{...r},name:n.trim()||`Bin`,...a?{tint:a}:{}}}]};return e.library.push(o),o}function pc(e,t,n,r){let i=e.library.find(e=>e.id===t);if(!i)throw Error(`No library bin ${t}`);let a=Ts(i).n+1,o=H(i);return i.versions.push({n:a,createdAt:new Date().toISOString(),...r?{note:r}:{},bin:{spec:{...n},name:o.name,...o.tint===void 0?{}:{tint:o.tint}}}),a}function mc(e,t,n,r){let i=0;for(let a of e.cases)a.placements.forEach((e,o)=>{e.ref?.id===t&&e.ref.version!==n&&(!r||r.has(`${a.id}:${o}`))&&(e.ref.version=n,i++)});return i}function hc(e,n,r){let i=e.library.find(e=>e.id===n),a=i?.versions.find(e=>e.n===r)?.bin.spec,o=[];for(let s of e.cases)s.placements.forEach((e,l)=>{if(e.ref?.id!==n||e.ref.version===r)return;let u=i?.versions.find(t=>t.n===e.ref.version)?.bin.spec??a,d=t[s.kind].maxBinHeightMm;o.push({key:`${s.id}:${l}`,caseId:s.id,caseKind:s.kind,version:e.ref.version,place:c(s.kind,{x:e.x,y:e.y,...io(a??u,e.rot)}),fits:!a||pe(a.height)<=d+1e-6,maxMm:d})});return o}var gc=(e,t)=>e.cases.reduce((e,n)=>e+n.placements.filter(e=>e.ref?.id===t).length,0),_c=(e,t)=>structuredClone({cases:e.cases,bins:e.library.filter(e=>t.includes(e.id))});function vc(e,t){let{cases:n,bins:r,added:i}=structuredClone(t);e.cases=n,i&&(e.library=e.library.filter(e=>!i.includes(e.id)));for(let t of r){let n=e.library.findIndex(e=>e.id===t.id);n<0?e.library.push(t):e.library[n]=t}}var yc=[`back`,`front`,`left`,`right`],bc=Object.keys(R),xc=864e5,Sc=class{b=[];byte(e){this.b.push(e&255)}uint(e){if(!Number.isSafeInteger(e)||e<0)throw Error(`bad uint ${e}`);for(;e>=128;)this.byte(e%128|128),e=Math.floor(e/128);this.byte(e)}num(e){let t=Math.round(e*20);if(Number.isSafeInteger(t)&&Math.abs(t)<2**40&&Math.abs(t-e*20)<1e-9)this.uint((t<0?-t*2-1:t*2)*2);else{this.uint(1);let t=new DataView(new ArrayBuffer(8));t.setFloat64(0,e);for(let e=0;e<8;e++)this.byte(t.getUint8(e))}}str(e){let t=new TextEncoder().encode(e);this.uint(t.length);for(let e of t)this.byte(e)}opt(e){e===void 0?this.uint(0):(this.uint(1),this.str(e))}val(e){if(e===!1||e===!0)this.uint(+!!e);else if(typeof e==`number`)this.uint(2),this.num(e);else if(typeof e==`string`)this.uint(3),this.str(e);else if(Array.isArray(e)){this.uint(4),this.uint(e.length);for(let t of e)this.val(t)}else if(e===null)this.uint(5);else throw Error(`bad value`)}bytes(){return Uint8Array.from(this.b)}},Cc=class{i=0;b;constructor(e){this.b=e}byte(){if(this.i>=this.b.length)throw Error(`cut off`);return this.b[this.i++]}uint(){let e=0,t=1;for(;;){let n=this.byte();if(e+=(n&127)*t,n<128)return e;if((t*=128)>2**49)throw Error(`bad uint`)}}num(){let e=this.uint();if(e===1){let e=new DataView(new ArrayBuffer(8));for(let t=0;t<8;t++)e.setUint8(t,this.byte());return e.getFloat64(0)}if(e%2)throw Error(`bad num`);let t=e/2;return(t%2?-(t+1)/2:t/2)/20}str(){let e=this.uint();if(this.i+e>this.b.length)throw Error(`cut off`);let t=new TextDecoder(`utf-8`,{fatal:!0}).decode(this.b.subarray(this.i,this.i+e));return this.i+=e,t}opt(){return this.uint()?this.str():void 0}val(e=0){switch(this.uint()){case 0:return!1;case 1:return!0;case 2:return this.num();case 3:return this.str();case 4:{if(e>4)throw Error(`too deep`);let t=this.uint();return Array.from({length:t},()=>this.val(e+1))}case 5:return null;default:throw Error(`bad value`)}}done(){return this.i===this.b.length}},wc=(e,t)=>JSON.stringify(e)===JSON.stringify(t);function Tc(e,t){if(t.labels===void 0)e.uint(0);else{let n=M(t.labels);e.uint(n.length+1);for(let t of n)e.uint(yc.indexOf(t.face)+D.indexOf(t.kind)*4+(t.col===void 0?0:16)),t.col!==void 0&&(e.uint(t.col),e.uint(t.row)),e.opt(t.text)}t.cullenectWidth?(e.uint(1),e.num(t.cullenectWidth)):e.uint(0)}function Ec(e){let t={},n=e.uint();return n&&(t.labels=M(Array.from({length:n-1},()=>{let t=e.uint();if(t>31)throw Error(`bad label`);return{...t>=16?{col:e.uint(),row:e.uint()}:{},face:yc[t%4],kind:D[Math.floor(t/4)%4],text:e.opt()}}))),e.uint()&&(t.cullenectWidth=e.num()),t}function el(e,t,n){let r=0;bc.forEach((e,n)=>{t[e]!==void 0&&!wc(t[e],R[e])&&(r+=2**n)}),e.uint(r),bc.forEach((n,i)=>{Math.floor(r/2**i)%2&&typeof R[n]!=`boolean`&&e.val(t[n])}),n&&Tc(e,t)}function tl(e,t){let n=e.uint(),r={};if(n>=2**bc.length)throw Error(`bad spec`);return bc.forEach((t,i)=>{if(!(Math.floor(n/2**i)%2))return;let a=R[t];r[t]=typeof a==`boolean`?!a:e.val()}),{...R,...r,...t?Ec(e):{}}}function nl(e){let t=new Sc,n=new Map(e.library.map((e,t)=>[e.id,t])),r=new Map(e.cases.map((e,t)=>[e.id,t])),i=[...e.library.flatMap(e=>e.versions.map(e=>e.bin.spec)),...e.cases.flatMap(e=>e.placements.flatMap(e=>e.bin?[e.bin.spec]:[]))].some(e=>e.labels!==void 0),a=i||e.cases.some(e=>!!e.name?.trim());t.byte(i?5:a?4:3),t.str(e.name),t.num(e.settings.bedX),t.num(e.settings.bedY),t.uint(e.library.length);for(let n of e.library){let e=H(n);t.str(e.name),t.opt(e.tint),t.uint(n.versions.length);for(let e of n.versions){t.uint(e.n);let n=Date.parse(e.createdAt.slice(0,10));t.uint(Number.isFinite(n)&&n>=0?Math.floor(n/xc):0),t.opt(e.note),el(t,e.bin.spec,i)}}t.uint(e.cases.length);for(let o of e.cases){if(t.str(o.kind),a&&t.opt(o.name?.trim()||void 0),!o.lidSpots)t.uint(0);else{t.uint(1),t.uint(o.lidSpots.length);for(let e of o.lidSpots)t.uint(e===null?0:(r.get(e)??-1)+1)}t.uint(o.placements.length);for(let e of o.placements)if(t.uint(e.rot/90+(e.bin?4:0)),t.num(e.x),t.num(e.y),e.bin)t.opt(e.bin.name||void 0),t.opt(e.bin.tint),el(t,e.bin.spec,i);else{let r=n.get(e.ref.id);if(r===void 0)throw Error(`a placed bin whose type is missing`);t.uint(r),t.uint(e.ref.version)}}return t.bytes()}function rl(e){let t=new Cc(e),n=t.byte();if(n!==3&&n!==4&&n!==5)throw Error(`unknown link format`);let r=n===5,i=t.str(),a=t.num(),o=t.num(),s=Array.from({length:t.uint()},(e,n)=>{let i={id:String(n),versions:[]},a=t.str(),o=t.opt();return i.versions=Array.from({length:t.uint()},()=>{let e=t.uint(),n=new Date(t.uint()*xc).toISOString().slice(0,10),i=t.opt();return{n:e,...i===void 0?{}:{note:i},createdAt:n,bin:{spec:tl(t,r),name:a,...o===void 0?{}:{tint:o}}}}),i}),c=t.uint(),l=Array.from({length:c},(e,i)=>{let a={id:String(i),kind:t.str(),placements:[]};if(n!==3){let e=t.opt();e&&(a.name=e)}return t.uint()&&(a.lidSpots=Array.from({length:t.uint()},()=>{let e=t.uint();return e===0?null:String(e-1)})),a.placements=Array.from({length:t.uint()},()=>{let e=t.uint();if(e>7)throw Error(`bad placement`);let n=e%4*90,i=t.num(),a=t.num();if(e>=4){let e=t.opt(),o=t.opt();return{id:``,x:i,y:a,rot:n,bin:{spec:tl(t,r),name:e??``,...o===void 0?{}:{tint:o}}}}let o=t.uint();return{id:``,x:i,y:a,rot:n,ref:{id:String(o),version:t.uint()}}}),a});if(!t.done())throw Error(`trailing bytes`);for(let e of l)if(e.lidSpots?.some(e=>e!==null&&Number(e)>=c))throw Error(`bad lid spot`);return{schemaVersion:4,name:i,settings:{bedX:a,bedY:o},library:s,cases:l}}var il=`.sortimo.json`,al=e=>JSON.stringify(e,null,2)+`
`;function ol(e){let t;try{t=JSON.parse(e)}catch{throw Error(`Not a project file (not JSON).`)}return sl(t)}var sl=e=>cl(Sa(e));function cl(e){let n=e=>{throw Error(`Project file is damaged: ${e}.`)};typeof e.name!=`string`&&n(`no name`),Array.isArray(e.library)||n(`no library`),Array.isArray(e.cases)||n(`no cases`),e.settings&&typeof e.settings.bedX==`number`&&typeof e.settings.bedY==`number`||n(`no print bed settings`);for(let t of e.library){typeof t?.id==`string`&&Array.isArray(t.versions)&&t.versions.length||n(`a library bin without versions`);for(let e of t.versions)typeof e?.n==`number`&&e.bin?.spec&&typeof e.bin.spec==`object`||n(`a library bin has a bad version`)}for(let r of e.cases){typeof r?.id==`string`&&r.kind in t&&Array.isArray(r.placements)||n(`a case of unknown kind`),r.lidSpots!==void 0&&(!Array.isArray(r.lidSpots)||r.lidSpots.length>l(r.kind)||r.lidSpots.some(e=>e!==null&&typeof e!=`string`))&&n(`bad lid spots`);for(let t of r.placements)if(t&&typeof t.x==`number`&&typeof t.y==`number`&&[0,90,180,270].includes(t.rot)||n(`a bad placement`),t.bin!==void 0)typeof t.bin==`object`&&t.bin.spec&&typeof t.bin.spec==`object`&&t.ref===void 0||n(`a bad loose bin`);else{t.ref&&typeof t.ref.id==`string`&&typeof t.ref.version==`number`||n(`a bad placement`);let r=e.library.find(e=>e.id===t.ref.id);r&&r.versions.some(e=>e.n===t.ref.version)||n(`a placed bin whose type or version is missing`)}}return e}async function ll(e,t){let n=new Blob([e]).stream().pipeThrough(t);return new Uint8Array(await new Response(n).arrayBuffer())}var ul=e=>{let t=``;for(let n=0;n<e.length;n+=32768)t+=String.fromCharCode(...e.subarray(n,n+32768));return btoa(t).replace(/\+/g,`-`).replace(/\//g,`_`).replace(/=+$/,``)},dl=e=>{let t=atob(e.replace(/-/g,`+`).replace(/_/g,`/`));return Uint8Array.from(t,e=>e.charCodeAt(0))},fl=0,pl=1;async function ml(e){let t=nl(e),n=await ll(t,new CompressionStream(`deflate-raw`)),[r,i]=n.length<t.length?[pl,n]:[fl,t],a=new Uint8Array(i.length+1);return a[0]=r,a.set(i,1),ul(a)}async function hl(e){let t=()=>Error(`This share link is broken or cut off.`),n,r;try{n=dl(e.trim())}catch{throw t()}try{let e=n.subarray(1);if(n[0]!==fl&&n[0]!==pl)throw t();r=rl(n[0]===pl?await ll(e,new DecompressionStream(`deflate-raw`)):e)}catch{let e;try{e=new TextDecoder().decode(await ll(n,new DecompressionStream(`deflate-raw`))),JSON.parse(e)}catch{throw t()}return ol(e)}return sl(r)}var gl=`sortimo-planner/p/`,_l=`sortimo-planner/b/`,vl=`sortimo-planner/last`,yl=[`sortimo-planner/project-3`,`sortimo-planner/recent-3`],bl=e=>`${e}-${Math.random().toString(36).slice(2,8)}${Date.now().toString(36).slice(-3)}`,xl=(e,t)=>Array.from({length:e.length},(t,n)=>e.key(n)).filter(e=>e.startsWith(t)),Sl=e=>new Set(e.cases.flatMap(e=>e.placements.flatMap(e=>e.ref?[e.ref.id]:[]))),Cl=e=>new Set(e.cases.flatMap(e=>e.placements.flatMap(e=>e.ref?[`${e.ref.id}@${e.ref.version}`]:[])));function wl(e){let t=Sl(e);return{...e,library:e.library.filter(e=>t.has(e.id))}}function Tl(e){let t=[...Sl(e)].map(t=>e.library.find(e=>e.id===t));return nl({...e,library:t}).join(`,`)}function El(e,t){try{let n=JSON.parse(t);return ol(JSON.stringify({...va(),library:[{...n,id:e}]})).library[0]}catch{return null}}var eu=e=>e.versions[0]?.createdAt??``,tu=e=>e.sort((e,t)=>eu(e)<eu(t)?-1:eu(e)>eu(t)?1:e.id.localeCompare(t.id,`en`,{numeric:!0})),nu=e=>tu(xl(e,_l).flatMap(t=>El(t.slice(18),e.getItem(t))??[]));function ru(e,t){let{tint:n,...r}=e.bin;return{...structuredClone(e),bin:{...structuredClone(r),name:t.name,...t.tint===void 0?{}:{tint:t.tint}}}}function iu(e,t){return!e.versions.some(e=>e.n===t.n)&&(e.versions.push(ru(t,H(e))),e.versions.sort((e,t)=>e.n-t.n),!0)}function au(e,t){try{let n=JSON.parse(e),r=structuredClone(t),i=new Set;for(let e of n.cases)for(let t of e.placements){if(!t.ref)continue;let e=n.library.find(e=>e.id===t.ref.id),a=e?.versions.find(e=>e.n===t.ref.version);if(!e||!a)continue;let o=r.find(t=>t.id===e.id);o?iu(o,a)&&i.add(o.id):(r.push(structuredClone(e)),i.add(e.id))}return{project:ol(JSON.stringify({...n,library:tu(r)})),restored:[...i]}}catch{return null}}var ou=new Map;function su(e){let t,n=xl(e,gl).map(n=>{let r=n.slice(18),i=e.getItem(n),a=ou.get(r);if(a?.text===i)return a.summary;let o=au(i,t??=nu(e))?.project,s=o?{id:r,name:o.name,cases:o.cases.length,edited:o.edited??0,uses:Sl(o),versions:Cl(o)}:{id:r,broken:!0};return ou.set(r,{text:i,summary:s}),s}),r=e=>e.broken?-1:e.edited;return n.sort((e,t)=>r(t)-r(e)||e.id.localeCompare(t.id))}function cu(e,t=[]){let n=su(e).filter(e=>!e.broken);return t.find(e=>n.some(t=>t.id===e))??n[0]?.id??null}var lu=(e,t,n,r)=>su(e).filter(e=>!e.broken&&e.id!==n&&(r===void 0?e.uses.has(t):e.versions.has(`${t}@${r}`)));function uu(e,t){let n=new Set(t);if(!n.has(e))return e;for(let t=2;;t++)if(!n.has(`${e} ${t}`))return`${e} ${t}`}var du=e=>JSON.stringify(e),fu=e=>JSON.stringify([e.name,e.settings,e.cases]),pu=(e,t)=>({bins:new Map(e.library.map(e=>[e.id,du(e)])),core:fu(e),stored:t}),mu=(e,t)=>t!==null&&!El(e,t),hu=(e,t,n)=>e.setItem(gl+t,JSON.stringify(wl(n)));function gu(e,t,n){let r=Sl(t),i=0;for(let a of t.library){let t=du(a);if(n.bins.get(a.id)===t)continue;let o=e.getItem(_l+a.id);mu(a.id,o)||o===null&&n.bins.has(a.id)&&!r.has(a.id)||(e.setItem(_l+a.id,t),n.bins.set(a.id,t),i++)}return i}function _u(e,t,n,r,i=Date.now()){let a=gu(e,n,r),o=fu(n);return o===r.core?a?`saved`:`same`:r.stored&&e.getItem(`sortimo-planner/p/`+t)===null?`gone`:(n.edited=i,hu(e,t,n),Object.assign(r,{core:o,stored:!0}),`saved`)}function vu(e,t,n){for(let r of n){let n=t.library.find(e=>e.id===r);n&&!mu(r,e.getItem(`sortimo-planner/b/`+r))&&e.setItem(_l+r,du(n))}}function yu(e,t,n){return!lu(e,t,n).length&&(e.removeItem(_l+t),!0)}function bu(e,t,n,r=Date.now()){let i;try{i=JSON.parse(e.getItem(gl+t))}catch{return!1}return!i||i.name===n?!1:(e.setItem(gl+t,JSON.stringify({...i,name:n,edited:r})),!0)}var xu=(e,t)=>e.versions.find(e=>e.n===t),Su=(e,t)=>t.versions.every(t=>{let n=xu(e,t.n);return!n||rc(n.bin.spec,t.bin.spec)}),Cu=(e,t)=>t.versions.every(t=>{let n=xu(e,t.n);return!!n&&rc(n.bin.spec,t.bin.spec)}),wu=e=>e.replace(/ \(\d+\)$/,``);function Tu(e,t,n,r=()=>bl(`bin`),i=[]){let a=structuredClone(e),o=[...a],s=new Map,c=new Set,l=new Set,u=e=>n===`file`&&!/^\d+$/.test(e),d=e=>{for(let n of t.library){if(s.has(n))continue;let t=e(n,o.filter(e=>!c.has(e)));t&&(s.set(n,t),c.add(t))}};d((e,t)=>{let n=u(e.id)?t.find(t=>t.id===e.id&&Su(t,e)):void 0;return n&&l.add(e),n}),d((e,t)=>t.find(t=>H(t).name===H(e).name&&Cu(t,e))),d((e,t)=>t.find(t=>wu(H(t).name)===wu(H(e).name)&&Cu(t,e)));let f=new Set([...a.map(e=>e.id),...i]),p=new Set(a.map(e=>H(e).name)),m=new Map,h=[],g=[],_=r(),v=0;t.library.forEach((e,t)=>{let n=s.get(e);if(n){let t=H(n),r=l.has(e)?e.versions.filter(e=>!xu(n,e.n)):[];r.length&&(n.versions.push(...r.map(e=>ru(e,t))),n.versions.sort((e,t)=>e.n-t.n),h.push(n))}else{n=structuredClone(e),n.id=u(e.id)&&!f.has(e.id)?e.id:`${_}-${t}`;let r=H(e).name,i=p.has(r)?uc(r,[...p]):r;if(i!==r){for(let e of n.versions)e.bin.name=i;g.push({from:r,to:i})}f.add(n.id),p.add(i),a.push(n),h.push(n),v++}m.set(e.id,n.id)});let y=structuredClone({...t,library:[]});for(let e of y.cases)for(let t of e.placements)t.ref&&(t.ref.id=m.get(t.ref.id)??t.ref.id);return y.library=tu(a),{project:y,changed:h,added:v,renamed:g}}function Eu(e,t){let n=Tl(t),r=xl(e,gl).find(r=>{let i=au(e.getItem(r),t.library);return i&&Tl(i.project)===n});return r?r.slice(18):null}function ed(e,t,n,{now:r=Date.now(),keep:i=!0}={}){let a=Tu(nu(e),t,n,void 0,xl(e,_l).map(e=>e.slice(18)));for(let t of a.changed)e.setItem(_l+t.id,du(t));if(!i)return{...a,id:null,existing:!1};let o=Eu(e,a.project);if(o)return{...a,id:o,existing:!0};let s=bl(`p`);return hu(e,s,{...a.project,edited:a.project.edited??r}),{...a,id:s,existing:!1}}var td=e=>e.cases.length>0||e.name!==`Untitled`;function nd(e,t=Date.now()){let[n,r]=yl.map(t=>{try{let n=e.getItem(t);return n===null?null:ol(n)}catch{return null}});if(!n&&!r)return{};try{let i=!xl(e,`sortimo-planner/p/`).length&&!xl(e,`sortimo-planner/b/`).length,a=null;if(n&&i){for(let t of n.library)e.setItem(_l+t.id,du(t));td(n)&&(a=bl(`p`),hu(e,a,{...n,edited:n.edited??t}))}else n&&ed(e,n,`file`,{now:t,keep:td(n)});return r&&ed(e,r,`file`,{now:t-1,keep:td(r)}),a&&e.setItem(vl,a),yl.forEach((t,i)=>{[n,r][i]&&e.removeItem(t)}),{}}catch(e){return console.warn(`moving the old autosave failed`,e),{failed:n??r}}}var rd=[`cases`,`layout`,`bins`,`export`],id=`sortimo-planner/ui`,ad=`sortimo-planner/open`;function od(){let e=new Set;return{on:t=>(e.add(t),()=>{e.delete(t)}),emit:(...t)=>{for(let n of e)n(...t)}}}function sd(e){try{let t=JSON.parse(e.getItem(id)??`null`);if(t&&rd.includes(t.step))return{mode:t.mode===`guided`?`guided`:`free`,step:t.step}}catch{}return{mode:`free`,step:`cases`}}var cd=class{project;id=``;failed=!1;ui;kv;session;base;saveTimer;changed=od();uiChanged=od();switched=od();pruning=od();remote=od();deleted=od();failure=od();constructor(e,t){this.kv=e,this.session=t,this.ui=sd(e);let{failed:n}=nd(e);if(n){let t=nu(e).filter(e=>!n.library.some(t=>t.id===e.id));this.show(bl(`p`),{...n,library:tu([...n.library,...t])},pu(va(),!1)),this.failed=!0;return}let r=this.wanted(),i=this.get(vl),a=r===`new`?null:cu(e,[r,i]),o=a?this.read(a):null;a&&o?this.show(a,o,pu(o,!0)):(this.openFresh(r===`new`&&i?this.read(i)?.settings:void 0),r===`new`&&this.setWanted(`new`))}subscribe(e){return this.changed.on(e)}subscribeUi(e){return this.uiChanged.on(e)}onSwitch(e){return this.switched.on(e)}onPrune(e){return this.pruning.on(e)}onRemote(e){return this.remote.on(e)}onGone(e){return this.deleted.on(e)}onFail(e){return this.failure.on(e)}setUi(e){let t={...this.ui,...e};if(t.mode!==this.ui.mode||t.step!==this.ui.step){this.ui=t;try{this.kv.setItem(id,JSON.stringify(t))}catch{}this.uiChanged.emit(t)}}update(e){e(this.project),this.changed.emit(this.project),clearTimeout(this.saveTimer),this.saveTimer=setTimeout(()=>this.flush(),300)}flush(){clearTimeout(this.saveTimer);let e=this.base.stored,t;try{t=_u(this.kv,this.id,this.project,this.base)}catch(e){return console.warn(`Autosave failed (storage full or blocked); use Save file.`,e),this.setFailed(!0),!1}return t===`gone`?(this.gone(),!0):(!e&&this.base.stored&&this.remember(),this.setFailed(!1),!0)}projects(){return su(this.kv)}otherUses(e,t){return lu(this.kv,e,this.id,t)}open(e){if(e===this.id)return!0;this.flush();let t=this.read(e);return t&&this.show(e,t,pu(t,!0)),!!t}start(){this.flush(),this.openFresh(this.project.settings),this.setWanted(`new`)}duplicate(e){this.flush();let t=e===this.id?this.project:this.read(e);if(!t)return!1;let n={...structuredClone(t),name:uu(`${t.name.slice(0,72)} copy`,this.names()),edited:Date.now()},r=bl(`p`);try{hu(this.kv,r,n)}catch(e){return console.warn(`The copy could not be saved:`,e),this.setFailed(!0),!1}return this.show(r,n,pu(n,!0)),!0}remove(e){let t=e===this.id;return t&&(clearTimeout(this.saveTimer),this.keepBins()),this.kv.removeItem(gl+e),t?(this.openOther(this.project.settings),this.base.stored?`other`:`new`):(this.changed.emit(this.project),`removed`)}rename(e,t){if(e===this.id)this.update(e=>{e.name=t}),this.flush();else{try{bu(this.kv,e,t)}catch(e){console.warn(`The name could not be saved:`,e),this.setFailed(!0)}this.changed.emit(this.project)}}deleteBin(e){return this.flush(),Sl(this.project).has(e)||!yu(this.kv,e,this.id)?!1:(this.project.library=this.project.library.filter(t=>t.id!==e),this.base.bins.delete(e),this.changed.emit(this.project),!0)}importProject(e,t){this.flush();let n;try{n=ed(this.kv,e,t)}catch(n){console.warn(`The import could not be saved:`,n),this.setFailed(!0);let r=Tu(this.project.library,e,t);return{id:null,name:r.project.name,added:r.added,renamed:r.renamed,existing:!1,open:()=>this.show(bl(`p`),r.project,pu(va(),!1))}}return this.takeBins(n.changed),this.changed.emit(this.project),{id:n.id,name:n.project.name,added:n.added,renamed:n.renamed,existing:n.existing,open:()=>void this.open(n.id)}}external(e){let t=!1,n=!1;if(e===null||e===`sortimo-planner/p/`+this.id){let e=this.id;if(t=this.reload(),this.id!==e)return}let r=e===null?new Set([...this.project.library.map(e=>e.id),...xl(this.kv,_l).map(e=>e.slice(_l.length))]):e.startsWith(`sortimo-planner/b/`)?[e.slice(_l.length)]:[];for(let e of r)n=this.takeBin(e)||n;let i=t||n;(i||e===null||e.startsWith(`sortimo-planner/p/`)&&e!==`sortimo-planner/p/`+this.id)&&(i&&this.pruning.emit(t),this.changed.emit(this.project),this.remote.emit(i))}reload(){if(!this.base.stored)return!1;let e=this.get(gl+this.id);if(e===null)return this.gone(),!1;if(fu(this.project)!==this.base.core)return!1;let t=au(e,this.project.library);if(!t||fu(t.project)===this.base.core)return!1;try{vu(this.kv,t.project,t.restored);for(let e of t.project.library)t.restored.includes(e.id)&&this.base.bins.set(e.id,du(e))}catch{}return this.project=t.project,this.base.core=fu(t.project),!0}takeBin(e){let t=this.project.library.findIndex(t=>t.id===e),n=this.project.library[t];if(n&&du(n)!==this.base.bins.get(e))return!1;let r=this.get(_l+e);if(r===null){if(!n)return!1;if(Sl(this.project).has(e)){try{this.kv.setItem(_l+e,du(n))}catch{this.setFailed(!0)}return!1}return this.project.library.splice(t,1),this.base.bins.delete(e),!0}let i=El(e,r);if(!i||n&&du(i)===du(n))return!1;let a=Cl(this.project),o=!1;for(let t of n?.versions??[])a.has(`${e}@${t.n}`)&&(o=iu(i,t)||o);if(o)try{this.kv.setItem(_l+e,du(i))}catch{this.setFailed(!0)}return this.takeBins([i]),!0}gone(){clearTimeout(this.saveTimer);let{name:e,settings:t}=this.project;this.keepBins(),this.openOther(t),this.deleted.emit(e)}takeBins(e){for(let t of e){let e=this.project.library.findIndex(e=>e.id===t.id);e<0?this.project.library.push(t):this.project.library[e]=t,this.base.bins.set(t.id,du(t))}tu(this.project.library)}keepBins(){try{gu(this.kv,{...this.project,cases:[]},this.base)}catch(e){console.warn(`A saved bin could not be saved:`,e),this.setFailed(!0)}}read(e){let t=au(this.get(gl+e),nu(this.kv));if(!t)return null;try{vu(this.kv,t.project,t.restored)}catch{}return t.project}names(){return this.projects().flatMap(e=>e.broken?[]:[e.name])}openFresh(e){let t={...va(),name:uu(`Untitled`,this.names()),library:nu(this.kv)};e&&(t.settings={...e}),this.show(bl(`p`),t,pu(t,!1))}openOther(e){let t=cu(this.kv),n=t?this.read(t):null;t&&n?this.show(t,n,pu(n,!0)):this.openFresh(e)}show(e,t,n){clearTimeout(this.saveTimer);let r=!this.project;this.id=e,this.project=t,this.base=n,n.stored?this.remember():this.setWanted(null),r||(this.switched.emit(),this.changed.emit(t))}setFailed(e){e!==this.failed&&(this.failed=e,this.failure.emit(e))}remember(){this.setWanted(this.id);try{this.kv.setItem(vl,this.id)}catch{}}get(e){try{return this.kv.getItem(e)}catch{return null}}wanted(){try{return this.session.getItem(ad)}catch{return null}}setWanted(e){try{e===null?this.session.removeItem(ad):this.session.setItem(ad,e)}catch{}}},ld={length:0,key:()=>null,getItem:()=>null,removeItem:()=>{},setItem:()=>{throw Error(`storage is blocked`)}};function ud(e){try{let t=window[e];return t.getItem(``),t}catch{return ld}}var dd=ud(`localStorage`),W=new cd(dd,ud(`sessionStorage`));addEventListener(`pagehide`,()=>W.flush()),window.addEventListener(`storage`,e=>{e.storageArea===dd&&W.external(e.key)});var fd=51.75,pd=.4,md=1.5,hd=2.75,gd={low:{dx:1,dy:2,a:.14},tall:{dx:1.6,dy:3.2,a:.2}},_d=90,vd={low:4.5,tall:7},yd=1.5,bd=5.5,xd=4,Sd=[`blue`,`orange`,`green`,`purple`,`yellow`,`gray`],Cd={blue:{bg:`#DCE8FF`,bd:`#5B7FD6`,dk:`#B7CBF5`,fr:`#9DB5EA`},orange:{bg:`#FFE4C7`,bd:`#D08A3C`,dk:`#F5C893`,fr:`#E8B57C`},green:{bg:`#D8F0E0`,bd:`#4F9A6B`,dk:`#AEDDBE`,fr:`#93CBA6`},purple:{bg:`#EEDDF6`,bd:`#9563B0`,dk:`#D6B7E8`,fr:`#C29DD8`},yellow:{bg:`#FFF1B3`,bd:`#B9962A`,dk:`#F2DC7A`,fr:`#E0C766`},gray:{bg:`#E6E9EE`,bd:`#7D8796`,dk:`#CBD1DA`,fr:`#B4BCC8`}},wd=/^#[0-9a-f]{6}$/i,Td=e=>wd.test(e),Ed=e=>{let t=typeof e.tint==`string`?e.tint:``;return wd.test(t)?t.toLowerCase():Sd.includes(t)?t:ef(e.name)},ef=e=>{let t=0;for(let n of e)t=t*31+n.charCodeAt(0)>>>0;return Sd[t%Sd.length]},tf=`#18202E`,nf=`#FFFFFF`,rf=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),af=e=>{let[t,n,r]=rf(e).map(e=>e/255<=.04045?e/255/12.92:((e/255+.055)/1.055)**2.4);return .2126*t+.7152*n+.0722*r},of=(e,t)=>{let[n,r]=[af(e),af(t)].sort((e,t)=>e-t);return(r+.05)/(n+.05)},sf=e=>of(e,nf)>of(e,tf)?nf:tf,cf=(e,t,n)=>{let r=rf(t);return`#`+rf(e).map((e,t)=>Math.round(e+(r[t]-e)*n).toString(16).padStart(2,`0`)).join(``)};function lf(e){if(!Td(e))return{...Cd[e],ink:tf,frInk:`#2A3140`};let t=af(e)<.06?nf:`#000000`,n=cf(e,t,.28);return{bg:e,bd:cf(e,t,.45),dk:cf(e,t,.16),fr:n,ink:sf(e),frInk:sf(n)}}var uf=`#2E7D4F`,df=`#E3F3E9`,ff=`#B42318`,pf=`#FDE7E4`,G=e=>String(+e.toFixed(2)),mf=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`);function hf(e,t,n,r,i=7){return i=Math.min(i,n/2,r/2),`M${G(e+i)} ${G(t)}H${G(e+n-i)}L${G(e+n)} ${G(t+i)}V${G(t+r-i)}L${G(e+n-i)} ${G(t+r)}H${G(e+i)}L${G(e)} ${G(t+r-i)}V${G(t+i)}Z`}function gf(e){let t=e.w/52*fd,n=e.h/52*fd;return{x:e.x+(e.w-t)/2+pd,y:e.y+(e.h-n)/2+pd,w:t-2*pd,h:n-2*pd}}function _f(e,t,n,r,i){switch(i){case 90:return[t,n-e];case 180:return[n-e,r-t];case 270:return[r-t,e];default:return[e,t]}}function vf(e,t,n){let r=t.footprintX*52,i=t.footprintY*52,a=[];for(let t of e[1])for(let o of e[0]){let[e,s]=_f(o*52,i-t*52,r,i,n);a.push({x:+e.toFixed(3),y:+s.toFixed(3)})}return a.sort((e,t)=>e.y-t.y||e.x-t.x)}var yf=(e,t,n,r=yd)=>{let i=22.5;return`<rect x="${G(e-i/2)}" y="${G(t-i/2)}" width="${i}" height="${i}" rx="${bd-yd/2}" fill="none" stroke="${n}" stroke-width="${G(r)}"/>`},bf=(e,t,n,r,i,a,o)=>{let s=``;for(let i=xd;i<n+r;i+=xd){let a=Math.min(i,n),o=i-a,c=Math.min(i,r),l=i-c;s+=`M${G(e+a)} ${G(t+o)}L${G(e+l)} ${G(t+c)}`}return`<path d="${s}" fill="none" stroke="${i}" stroke-opacity="${a}" stroke-width="${G(o)}"/>`};function xf(e,t,n){let r=e=>{let t=et(e).values.map(e=>Math.max(1,e)),n=t.reduce((e,t)=>e+t,0);return t.slice(0,-1).map((e,r)=>t.slice(0,r+1).reduce((e,t)=>e+t,0)/n)};return[...r(e.zonesX).map(e=>[e,0,e,1]),...r(e.zonesY).map(e=>[0,1-e,1,1-e])].map(([e,r,i,a])=>{let[o,s]=_f(e,r,1,1,t),[c,l]=_f(i,a,1,1,t);return[n.x+o*n.w,n.y+s*n.h,n.x+c*n.w,n.y+l*n.h]})}function Sf(e,t,n){switch(t){case`back`:return{x:e.x,y:e.y,w:e.w,h:n};case`front`:return{x:e.x,y:e.y+e.h-n,w:e.w,h:n};case`left`:return{x:e.x,y:e.y,w:n,h:e.h};case`right`:return{x:e.x+e.w-n,y:e.y,w:n,h:e.h}}}var Cf=(e,t)=>({x:e.x+t,y:e.y+t,w:e.w-2*t,h:e.h-2*t});function wf(e,t,n){if(e.labels!==void 0){let r=I(e)[0];return r?wf({label:!0,labelEdge:r.face,labelHeight:e.labelHeight},t,n):null}if(!e.label)return null;let r=Cf(gf(t),md);return Sf(r,to(e.labelEdge,n),Math.max(4,Math.min(e.labelHeight,Math.min(r.w,r.h)/2)))}function Tf(e,t,n,r){let i=r.pxPerMm,a=e=>e/i,o=lf(r.tint??ef(r.name)),s=pe(e.height),c=s>=_d,l=gf(t),u=`${r.id??`bin`}-${Math.round(t.x*10)}-${Math.round(t.y*10)}`,d=hf(l.x,l.y,l.w,l.h),f=c?gd.tall:gd.low,p=`<g class="bin-draw">`;if(p+=`<path d="${hf(l.x+f.dx,l.y+f.dy,l.w,l.h)}" fill="#18202E" fill-opacity="${f.a}"/>`,p+=`<path d="${d}" fill="${o.bg}" stroke="${o.bd}" stroke-width="${G(a(1.5))}"/>`,i>=.9||r.lines){let f=Cf(l,md),m=Cf(l,hd),h=hf(f.x,f.y,f.w,f.h,6.4),g=hf(m.x,m.y,m.w,m.h,5.8);p+=`<path d="${h}" fill="${o.dk}" fill-opacity="0.55" stroke="${o.bd}" stroke-opacity="0.45" stroke-width="${G(a(1))}"/>`,p+=`<clipPath id="${u}-f"><path d="${g}"/></clipPath><path d="${g}" fill="${o.bg}"/>`;let _=c?vd.tall:vd.low;p+=`<g clip-path="url(#${u}-f)"><rect x="${G(l.x)}" y="${G(l.y)}" width="${G(l.w)}" height="${_}" fill="#18202E" fill-opacity="0.08"/>`,p+=`<rect x="${G(l.x)}" y="${G(l.y)}" width="${_}" height="${G(l.h)}" fill="#18202E" fill-opacity="0.06"/></g>`;let v=co(e,n);if(v.length){let e=.5*fd;p+=`<clipPath id="${u}-o"><path d="${d}"/></clipPath><g clip-path="url(#${u}-o)">`;for(let t of v){let n=Sf(l,t,e);p+=bf(n.x,n.y,n.w,n.h,o.bd,.35,a(1));let[r,i,s,c]=t===`back`?[l.x+3,n.y+e,l.x+l.w-3,n.y+e]:t===`front`?[l.x+3,n.y,l.x+l.w-3,n.y]:t===`left`?[n.x+e,l.y+3,n.x+e,l.y+l.h-3]:[n.x,l.y+3,n.x,l.y+l.h-3];p+=`<line x1="${G(r)}" y1="${G(i)}" x2="${G(s)}" y2="${G(c)}" stroke="${o.bd}" stroke-width="${G(a(1))}" stroke-dasharray="${G(a(3))} ${G(a(3))}"/>`}p+=`</g>`}for(let[t,r,i,s]of xf(e,n,m))p+=`<line x1="${G(t)}" y1="${G(r)}" x2="${G(i)}" y2="${G(s)}" stroke="${o.bd}" stroke-width="${G(a(1.5))}"/>`;let y=to(I(e)[0]?.face??e.labelEdge,n),b=wf(e,t,n),x=I(e).slice(1).map(r=>wf({label:!0,labelEdge:r.face,labelHeight:e.labelHeight},t,n));for(let e of x)p+=`<rect x="${G(e.x)}" y="${G(e.y)}" width="${G(e.w)}" height="${G(e.h)}" fill="${o.fr}" stroke="${o.bd}" stroke-width="${G(a(1))}"/>`;b&&(p+=`<clipPath id="${u}-r"><path d="${h}"/></clipPath>`,p+=`<rect clip-path="url(#${u}-r)" x="${G(b.x)}" y="${G(b.y)}" width="${G(b.w)}" height="${G(b.h)}" fill="${o.fr}" stroke="${o.bd}" stroke-width="${G(a(1))}"/>`);let S=(r.size===void 0?r.name:r.labelText??``).toUpperCase();if(i<.9)return p+(r.selected?ep(t,i):``)+`</g>`;let C=!!b&&(y===`left`||y===`right`?b.w:b.h)*i>=10;if(b&&C&&S){let e=b.x+b.w/2,t=b.y+b.h/2,n=y===`left`||y===`right`,r=(n?b.h:b.w)*i,s=Math.max(1,Math.floor(r/6.5)),c=S.length>s?S.slice(0,Math.max(1,s-1))+`…`:S;p+=`<text x="${G(e)}" y="${G(t)}" font-size="${G(a(9))}" font-weight="600" fill="${o.frInk}" text-anchor="middle" dominant-baseline="central"${n?` transform="rotate(-90 ${G(e)} ${G(t)})"`:``}>${mf(c)}</text>`}let w=!0;if(r.size){let e=l.x,t=l.y,n=l.w,s=l.h;b&&(y===`left`?(e=b.x+b.w,n=l.x+l.w-e):y===`right`?n=b.x-l.x:y===`back`?(t=b.y+b.h,s=l.y+l.h-t):s=b.y-l.y);let c=(e,t)=>Math.min(16,(n*i-6)/((e.length+.6*(e.split(`½`).length-1))*.62),t*i*.7),u=[r.size,r.size.replace(/ /g,``),r.size.replace(/(\d*)\.5/g,(e,t)=>(t===`0`?``:t)+`½`).replace(/ /g,``)],d=e=>{for(let t of u){let n=c(t,e);if(n>=11||t===u[2])return{str:t,fs:n}}return{str:u[2],fs:c(u[2],e)}},f=s*i<64,m=f?s-a(22):s,h=d(m),g=m;if(f&&h.fs<8){let e=d(s);e.fs>=8&&(h=e,g=s,w=!1)}h.fs>=8&&(p+=`<text class="bin-size" x="${G(e+n/2)}" y="${G(t+g/2)}" font-size="${G(a(h.fs))}" font-weight="700" fill="${o.ink}" text-anchor="middle" dominant-baseline="central">${mf(h.str)}</text>`)}else if(r.name&&!C&&Math.min(t.w,t.h)>=52&&l.w*i>70){let e=Math.max(1,Math.floor((l.w*i-16)/7)),t=r.name.length>e?r.name.slice(0,Math.max(1,e-1))+`…`:r.name;p+=`<text x="${G(l.x+l.w/2)}" y="${G(l.y+l.h/2)}" font-size="${G(a(12))}" font-weight="600" fill="${o.ink}" text-anchor="middle" dominant-baseline="central">${mf(t)}</text>`}if(w){let e=a(r.tooTall?36:26),t=a(15),n=a(5),i=b&&y===`front`?b.h:0,c=b&&y===`right`?b.w:0,u=l.x+l.w-e-n-c,d=l.y+l.h-t-n-i,f=`${r.tooTall?`⚠ `:``}${Math.floor(s)}`;p+=`<rect x="${G(u)}" y="${G(d)}" width="${G(e)}" height="${G(t)}" rx="${G(t/2)}" fill="${r.tooTall?ff:`#fff`}" fill-opacity="${r.tooTall?1:.85}" stroke="${r.tooTall?ff:o.bd}" stroke-width="${G(a(1))}"/>`,p+=`<text x="${G(u+e/2)}" y="${G(d+t/2)}" font-size="${G(a(10))}" font-weight="600" fill="${r.tooTall?`#fff`:`#18202E`}" text-anchor="middle" dominant-baseline="central">${mf(f)}</text>`}}return r.selected&&(p+=ep(t,i)),p+`</g>`}function Ef(e,t,n,r,i=1.6,a=[[],[]]){let o=e=>e/i,s=gf(t),c=hf(s.x,s.y,s.w,s.h),l=r?uf:ff,u=`<g class="bin-ghost ${r?`valid`:`blocked`}">`;u+=`<path d="${c}" fill="${r?df:pf}" fill-opacity="0.75" stroke="${l}" stroke-width="${G(o(2))}" stroke-dasharray="${G(o(6))} ${G(o(4))}"/>`;let d=`ghost-${Math.round(t.x*10)}-${Math.round(t.y*10)}`;if(r){u+=`<clipPath id="${d}"><path d="${c}"/></clipPath><g clip-path="url(#${d})" opacity="0.4">`;for(let r of vf(a,e,n))u+=yf(t.x+r.x,t.y+r.y,uf,o(1.5));u+=`</g>`}else u+=`<clipPath id="${d}"><path d="${c}"/></clipPath><g clip-path="url(#${d})">${bf(s.x,s.y,s.w,s.h,ff,.45,o(1.5))}</g>`;return u+`</g>`}function ep(e,t){let n=e=>e/t,r=gf(e),i=1.6,a=hf(r.x-i,r.y-i,r.w+2*i,r.h+2*i,7.640000000000001);return`<g class="bin-selection"><path class="sel-halo" d="${a}" style="fill:none;stroke:var(--sel-halo)" stroke-width="${G(n(6.5))}"/><path d="${a}" style="fill:none;stroke:var(--sel)" stroke-width="${G(n(2.5))}"/></g>`}var tp=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`);function np(e,t=72){let n=Ts(e).bin.spec,r=n.footprintX*52,i=n.footprintY*52,a=t/Math.max(r,i);return`<svg class="thumb" viewBox="-2 -2 ${r+4} ${i+4}" width="${Math.round((r+4)*a)}" height="${Math.round((i+4)*a)}" aria-hidden="true">`+Tf(n,{x:0,y:0,w:r,h:i},0,{name:``,pxPerMm:.85,lines:!0,id:`th-${e.id}`,tint:Ed(H(e))})+`</svg>`}var rp=`all`,ip=e=>`<label class="used-in">Used in <select id="${e}"></select></label>`;function ap(e,t){let n=W.projects().flatMap(e=>e.broken||e.id===W.id?[]:[e]);rp===W.id&&(rp=`this`);let r=n.find(e=>e.id===rp);!r&&rp!==`this`&&rp!==`none`&&(rp=`all`),e.innerHTML=[[`all`,`All bins`],[`this`,`This project`],...n.map(e=>[e.id,e.name]),[`none`,`Not used`]].map(([e,t])=>`<option value="${tp(e)}">${tp(t)}</option>`).join(``),e.value=rp;let i=new Set(t.cases.flatMap(e=>e.placements.flatMap(e=>e.ref?[e.ref.id]:[])));return r?{only:r.uses,empty:`No saved bins are used in ${r.name}.`}:rp===`this`?{only:i,empty:`This project uses no saved bins yet.`}:rp===`none`?{only:new Set(t.library.map(e=>e.id).filter(e=>!i.has(e)&&!n.some(t=>t.uses.has(e)))),empty:`Every saved bin is used in a project.`}:{only:null,empty:``}}function op(e,t){e.onchange=()=>{rp=e.value,t()}}function sp(e,t){if(e.library.length===0)return`<li class="lib-empty muted"><svg class="art" width="170" height="112" viewBox="0 0 170 112" fill="none" stroke-width="1.5" style="stroke:var(--accent)" aria-hidden="true"><path d="M45 38 95 14l40 22-50 25zM45 38v36l40 23V61M85 97l50-26V36"/><path d="M62 30l40 22v36" stroke-dasharray="4 3"/><path d="M28 40v36M23 40h10M23 76h10M94 104l46-24M91 99l5 9M137 75l5 9" stroke-width="1"/></svg><b>No saved bins yet.</b><br>Bins on the plan don't need one. To reuse a bin, open it in the Workshop and choose Save to library.</li>`;let n=t.shown?.only,r=n?e.library.filter(e=>n.has(e.id)):e.library;return r.length?r.map(n=>{let r=Ts(n),i=r.bin.spec,a=H(n).name,o=t.inst?ns(t.inst.kind,i):null,s=t.inst&&!o?es(e.library,t.inst,i):null,c=t.inst?o?`<span class="chip bad tall" title="${tp(`${a} ${o}`)}">too tall</span>`:s?`<span class="chip fit">fits here</span>`:`<span class="chip nospot">no spot</span>`:``,l=t.actions?`<span class="row">
        <button class="ghost" data-place="${n.id}"${t.inst?``:` disabled`}>Place</button>
        <button class="ghost" data-edit="${n.id}">Edit</button>${t.removable?.(n)?`<button class="x" title="Remove from library" data-del-bin="${n.id}">×</button>`:``}</span>`:``;return`<li class="lib-card${n.id===t.activeId?` on`:``}${t.inst&&!s?` nofit`:``}"${t.actions?` draggable="true"`:``} data-bin="${n.id}" data-name="${tp(a.toLowerCase())}">
      ${np(n)}
      <div class="lib-body">
        <div class="lib-name">${tp(a)} <span class="chip ver">v${r.n}</span> ${c}</div>
        <div class="muted lib-sub">${i.footprintX} × ${i.footprintY} · H${Math.floor(pe(i.height))} · ${function(e,t){let n=e.cases.reduce((e,n)=>e+n.placements.filter(e=>e.ref?.id===t).length,0);return n?`${n} linked`:`not placed`}(e,n.id)}</div>
        ${l}
      </div></li>`}).join(``):`<li class="lib-empty muted">${tp(t.shown.empty)}</li>`}function cp(e,t){e.addEventListener(`input`,()=>{let n=e.value.trim().toLowerCase();for(let e of t.querySelectorAll(`li.lib-card`))e.hidden=n!==``&&!(e.dataset.name??``).includes(n)})}var lp=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),up=e=>e.length<3?e.join(` and `):`${e[0]}, ${e[1]} and ${e.length-2} more`,dp=e=>uc(e,W.project.library.map(e=>H(e).name));function fp(e,t,n,r,i=!1){if(n===`all`)return e.library.find(e=>e.id===t);let a=dc(e,t,r);return tc(a,Ed(H(a))),i||ec(a,uc(H(a).name,e.library.filter(e=>e!==a).map(e=>H(e).name))),a}var pp=null;function mp(e,t){if(!e.others.length)return t(`all`);let n=W.id,r=r=>t(W.id===n&&W.project.library.some(t=>t.id===e.binId)?r:null),i=document.getElementById(`scope-ask`);if(i?.open){pp=r;return}i||(i=document.createElement(`dialog`),i.id=`scope-ask`,i.className=`gl-save`,i.setAttribute(`aria-labelledby`,`scope-title`),document.body.append(i));let a=W.project.library.find(t=>t.id===e.binId),o=e.others.length;i.innerHTML=`<h3 id="scope-title">${lp(e.title)}</h3>
    <p class="muted small">${lp(H(a).name)} is also used in ${lp(up(e.others.map(e=>e.name)))}. Where should the change go?</p>
    <div class="gl-save-choices">
      <button type="button" data-scope="here"><b>This project only</b><span class="muted small">${lp(e.here)}</span></button>
      <button type="button" data-scope="all"><b>Everywhere</b><span class="muted small">The saved bin changes, so ${o===1?`the other project changes`:`the other projects change`} too.</span></button>
    </div>
    <div class="gl-save-foot"><button type="button" data-scope="cancel">Cancel</button></div>`;let s=i;pp=r;let c=e=>{let t=pp;pp=null,t?.(e)};s.onclick=e=>{let t=e.target.closest(`[data-scope]`)?.dataset.scope;t&&(s.close(),c(t===`cancel`?null:t))},s.onclose=()=>{s.open||c(null)},s.showModal()}var hp=.38,gp=.0083,_p=.0085;function vp(e){let t=e.footprintX*e.footprintY,n=et(e.zonesX).values.length*et(e.zonesY).values.length;return 1e3*(hp+gp*t+_p*(n-1))}function yp(e,t){let n=0;for(let r of e)r.status===`queued`?n+=vp(r.spec):r.status===`rendering`&&(n+=Math.max(0,vp(r.spec)-(t-(r.started??t))));return n}function bp(e){let t=Math.max(1,Math.round(e/1e3));return t<60?`≈ ${t} s`:`≈ ${Math.round(t/60)} min`}var xp={grid:`<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>`,cube:`<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>`,down:`<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>`,save:`<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3"/><path d="M8 21v-7h8v7"/>`,gear:`<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>`,link:`<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>`,plus:`<path d="M12 5v14M5 12h14"/>`,x:`<path d="M18 6 6 18M6 6l12 12"/>`,check:`<path d="M20 6 9 17l-5-5"/>`,warn:`<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4"/><path d="M12 17h.01"/>`,rot:`<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>`,retry:`<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/>`,pause:`<path d="M8 5v14M16 5v14"/>`,pencil:`<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>`,copy:`<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>`,trash:`<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>`},Sp=(e,t=16)=>`<svg class="ico" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${xp[e]}</svg>`;function Cp(e,t){e&&!e.querySelector(`:scope > svg.ico`)&&e.insertAdjacentHTML(`afterbegin`,Sp(t))}var wp=120,Tp=0;function Ep(e,t){let n=performance.now(),r=Math.max(n,Tp);Tp=r+wp;let i=()=>{let n=document.createElement(`a`);n.href=URL.createObjectURL(e),n.download=t,n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),6e4)};r<=n?i():setTimeout(i,r-n)}var em=50,tm=1e3;function nm(e,t){e.addEventListener(`change`,e=>{let n=e.target;if(!n.dataset?.bed)return;e.stopPropagation();let r=n.dataset.bed===`x`?`bedX`:`bedY`,i=Math.round(Number(n.value));i>=em&&i<=tm?(W.update(e=>{e.settings[r]=i}),t?.()):n.value=String(W.project.settings[r])},!0)}var rm=(e,t)=>`<button type="button" class="ghost" id="${e}-pause" aria-pressed="${t.paused}" ${t.running?``:`disabled`}>${t.paused?`Resume`:`Pause`}</button>`,im=e=>`
      <span class="seg" role="group" aria-label="Order">
        <button type="button" data-order="case" aria-pressed="${e.order===`case`}">By case</button>
        <button type="button" data-order="small" aria-pressed="${e.order===`small`}">Small first</button>
      </span>`;function am(e,t,n){let r=t.filter(e=>e.status===`done`&&e.stl).length,i=t.length>0&&r===t.length;return`
      <div class="file-row"><button type="button" class="primary" id="${e}-zip" ${r?``:`disabled`}>STL per bin (.zip)</button><span class="muted" id="${e}-zip-note">${r} ready</span></div>
      <div class="file-row"><button type="button" class="primary" id="${e}-3mf" ${i?``:`disabled`}>One 3MF per case</button><span class="muted" id="${e}-3mf-note">${i?`ready`:t.length?`unlocks when all are done · ${r} of ${t.length}`:`no bins`}</span></div>
      <label class="sub"><input type="checkbox" id="${e}-copies" ${n.copies?`checked`:``}> In the 3MF, one copy per placed bin</label>`}function om(e,t){let{bedX:n,bedY:r}=W.project.settings;return t?`${function(e){let{bedX:t,bedY:n}=W.project.settings;return`<span class="bed-field" id="${e}">Print bed
    <input type="number" data-bed="x" min="${em}" max="${tm}" step="1" value="${t}" aria-label="Print bed X (mm)"> ×
    <input type="number" data-bed="y" min="${em}" max="${tm}" step="1" value="${n}" aria-label="Print bed Y (mm)"> mm</span>`}(`${e}-bed-field`)} <button type="button" class="ghost" id="${e}-bed-ok">Done</button>`:`Print bed ${n} × ${r} · <button type="button" class="ghost" id="${e}-bed-edit">Edit</button>`}function sm(e){let t=e.filter(e=>e.item.kind!==`card`);if(!t.length)return`Magnet holes: on`;let n=t.filter(e=>e.item.spec.magnets).length;return n===t.length?`Magnet holes: on`:n===0?`Magnet holes: off`:`Magnet holes: on for ${n} of ${t.length} bins`}function cm(e){let t=0,n=0,r=!1;for(let i of e){if(i.item.kind===`card`)continue;let e=ei(i.item.spec);if(!e){r=!0,mi(i.item.spec);continue}if(!e.plan)continue;let a=Math.max(1,i.item.placed);(e.plan.slot||e.plan.vslot)&&(t+=a),n+=(i.item.spec.labels?i.item.spec.labels.filter((t,n)=>t.col!==void 0&&e.plan.labels[n]?.ok).length:cn(i.item.spec,e.plan).filter(e=>e.ok).length)*a}return{slots:t,dividers:n,checking:r}}async function lm(e,t,n){n(`Packing…`);try{let r=await e(t);if(!r){n(`Nothing is ready yet.`);return}Ep(r.blob,r.name),n(`${r.name}: ${r.note}`)}catch(e){n(`Could not build the file: ${e.message}`)}}var um=(()=>{let e=new Uint32Array(256);for(let t=0;t<256;t++){let n=t;for(let e=0;e<8;e++)n=n&1?0xedb88320^n>>>1:n>>>1;e[t]=n>>>0}return e})();function dm(e){let t=0xffffffff;for(let n=0;n<e.length;n++)t=um[(t^e[n])&255]^t>>>8;return(t^0xffffffff)>>>0}async function fm(e){if(typeof CompressionStream>`u`)return null;try{let t=new Blob([e]).stream().pipeThrough(new CompressionStream(`deflate-raw`));return new Uint8Array(await new Response(t).arrayBuffer())}catch{return null}}var pm=0,mm=23585;async function hm(e,t={}){let n=new TextEncoder,r=[],i=[],a=0;for(let o of e){let e=n.encode(o.name),s=dm(o.data),c=t.compress===!1?null:await fm(o.data),l=c!==null&&c.length<o.data.length,u=l?c:o.data,d=l?8:0;if(a+u.length>0xffffffff)throw Error(`Zip over 4 GB is not supported.`);let f=new DataView(new ArrayBuffer(30));f.setUint32(0,67324752,!0),f.setUint16(4,20,!0),f.setUint16(6,2048,!0),f.setUint16(8,d,!0),f.setUint16(10,pm,!0),f.setUint16(12,mm,!0),f.setUint32(14,s,!0),f.setUint32(18,u.length,!0),f.setUint32(22,o.data.length,!0),f.setUint16(26,e.length,!0),f.setUint16(28,0,!0),r.push(f.buffer,e,u);let p=new DataView(new ArrayBuffer(46));p.setUint32(0,33639248,!0),p.setUint16(4,20,!0),p.setUint16(6,20,!0),p.setUint16(8,2048,!0),p.setUint16(10,d,!0),p.setUint16(12,pm,!0),p.setUint16(14,mm,!0),p.setUint32(16,s,!0),p.setUint32(20,u.length,!0),p.setUint32(24,o.data.length,!0),p.setUint16(28,e.length,!0),p.setUint32(42,a,!0);let m=new Uint8Array(46+e.length);m.set(new Uint8Array(p.buffer),0),m.set(e,46),i.push(m),a+=30+e.length+u.length}let o=i.reduce((e,t)=>e+t.length,0),s=new DataView(new ArrayBuffer(22));return s.setUint32(0,0x6054b50,!0),s.setUint16(8,e.length,!0),s.setUint16(10,e.length,!0),s.setUint32(12,o,!0),s.setUint32(16,a,!0),new Blob([...r,...i,s.buffer],{type:`application/zip`})}function gm(e){let t=new Set;return e.map(e=>{let n=e,r=2,i=e.lastIndexOf(`.`),[a,o]=i>0?[e.slice(0,i),e.slice(i)]:[e,``];for(;t.has(n.toLowerCase());)n=`${a}_${r++}${o}`;return t.add(n.toLowerCase()),n})}var _m=e=>e.trim().replace(/[^\w-]+/g,`_`).replace(/^_+|_+$/g,``)||`bin`,vm=(e,t)=>JSON.stringify(_e(e))===JSON.stringify(_e(t));function ym(e,t,n){return`${n.ref?`${n.ref.id}@${n.ref.version}`:`loose|${t?JSON.stringify(_e(t)):n.id}`}${t&&uo(e,t,n.rot)?`@turn${n.rot}`:``}`}function bm(e,t=()=>void 0,n){let r=new Map,i=new Map,a=new Map;for(let t of e.cases)for(let n of t.placements){let o=ym(t.kind,_a(e,n)?.spec,n);r.set(o,(r.get(o)??0)+1);let s=i.get(o)??[];s.includes(t.id)||i.set(o,[...s,t.id]);let l=a.has(o)?void 0:wo(e.library,n);l&&a.set(o,`${U(e,t)}, ${c(t.kind,l)}`)}let o=[],s=new Map,l=(n,r,c,l,u,d=!1)=>{let f=i.get(r)??[],p=t(l);if(l.cardsInExport)for(let e of p?.plan?un(l,p.plan):[]){let t=`card|${e.text}|${e.length}|${e.size}|${l.cardDepth}|${l.cardThickness}`,n=e.count*Math.max(1,u),r=o.find(e=>e.key===t);r?r.placed+=n:o.push({kind:`card`,defines:ye(e.text,e.length,e.size,l),key:t,name:`Card “${e.text}” ${e.length} mm`,file:`card_${e.length}mm_${_m(e.text)}`,spec:R,placed:n,cases:[],blocked:null,bedWarn:null})}let m=o.find(e=>e.kind!==`card`&&vm(e.spec,l));if(m){let t=s.get(m),r=t.get(n)??[];r.includes(c)||t.set(n,[...r,c]),m.name=[...t].map(([e,t])=>{let n=t.filter(e=>e>0).map(e=>`v${e}`).join(`, `);return n?`${e} ${n}`:e}).join(`, `),m.placed+=u,m.cases=e.cases.map(e=>e.id).filter(e=>m.cases.includes(e)||f.includes(e));return}let h=_n(l,e.settings,p),g=h??rt(l,e.settings,[]),_=g.find(e=>e.level===`block`),v=g.find(e=>e.code===`bed`),y={key:r,name:`${n}${c>0?` v${c}`:``}${d?` (turned to fit)`:``}`,file:`${_m(n.replace(/ × /g,`x`))}${c>0?`_v${c}`:``}${d?`_turned`:``}`,spec:l,placed:u,cases:f,blocked:_?.message??null,bedWarn:v?.message??null,...h?{}:{checking:!0},...a.has(r)?{place:a.get(r)}:{}};o.push(y),s.set(y,new Map([[n,[c]]]))};for(let t of e.library)for(let e of t.versions){let n=`${t.id}@${e.n}`;r.has(n)&&l(H(t).name,n,e.n,e.bin.spec,r.get(n));for(let i of[90,180,270])r.has(`${n}@turn${i}`)&&l(H(t).name,`${n}@turn${i}`,e.n,fo(`120`,e.bin.spec,i),r.get(`${n}@turn${i}`),!0)}let u=new Set;for(let t of e.cases)for(let n of t.placements){if(!n.bin)continue;let i=ym(t.kind,n.bin.spec,n),a=So(e,n);if(u.has(i))continue;u.add(i);let o=i.includes(`@turn`);l(a.name,i,0,o?fo(`120`,n.bin.spec,n.rot):n.bin.spec,r.get(i),o)}for(let t of e.library){let e=t.versions[t.versions.length-1];e&&!r.has(`${t.id}@${e.n}`)&&![...r.keys()].some(e=>e.startsWith(t.id+`@`))&&l(H(t).name,`${t.id}@${e.n}`,e.n,e.bin.spec,0)}n&&!o.some(e=>e.kind!==`card`&&vm(e.spec,n.spec))&&l(n.name,`this|workshop`,0,n.spec,0);let d=new Map;for(let e of o){let t=(d.get(e.file.toLowerCase())??0)+1;d.set(e.file.toLowerCase(),t),t>1&&(e.file=`${e.file}_${t}`)}return o}var xm=(e,t,n)=>`${e}|${t}|${JSON.stringify(n)}`,Sm={320:{gx:14,gy:23},330:{gx:14,gy:23},120:{gx:11.5,gy:48.5}},Cm=1.5,wm=5.5,Tm=28,Em=5.5,eh=26,th=3.5,nh=1.5,rh={shell:`var(--case-shell)`,shellEdge:`var(--case-edge)`,handle:`var(--case-edge)`,grip:`var(--case-grip)`,well:`var(--case-well)`,shadow:`#000000`,lattice:`var(--case-lattice)`,emboss:`var(--case-emboss)`,cell:`var(--case-lattice)`,hatch:`var(--case-hatch)`,tick:`var(--case-edge)`,text:`var(--case-text)`,lidSpot:`var(--case-text)`},ih=e=>e.replace(/<[^<>]+>/g,e=>{let t=[],n=e.replace(/ (fill|stroke)="(var\([^"]*\))"/g,(e,n,r)=>(t.push(`${n}:${r}`),``));return t.length?n.replace(/\s*(\/?>)$/,` style="${t.join(`;`)}"$1`):e}),ah=e=>e>=1.6?`full`:e>=.9?`mid`:`plain`;function oh(e){let{x:t,y:r}=n[e];return{W:t,H:r,...Sm[e]}}var sh=e=>({gw:t[e].cellsX*52,gh:t[e].cellsY*52}),ch=e=>String(+e.toFixed(2)),lh=(e,t,n,r,i,a=0)=>`<rect x="${ch(e)}" y="${ch(t)}" width="${ch(n)}" height="${ch(r)}"${a?` rx="${ch(a)}"`:``} ${i}/>`;function uh(n,r,i){let{xs:a,ys:o}=function(t){let{gh:n}=sh(t),r=e(t);return{xs:r.xs.map(e=>e*52),ys:r.ys.map(e=>n-e*52).sort((e,t)=>e-t)}}(n),s=22.5,c=`<g fill="none" stroke="${r}" stroke-width="${Cm}">`;for(let e of a)for(let t of o)c+=lh(e-s/2,t-s/2,s,s,``,wm-Cm/2);if(c+=`</g>`,!i)return c;let l=``,u=(e,t,n,r)=>l+=`M${ch(e)} ${ch(t)}h${ch(n)}v${ch(r)}h${ch(-n)}z`,d=Em,f=Cm;for(let e of o){for(let t=0;t<a.length-1;t++)for(let n of[-5.5,d])u(a[t]+12,e+n-f/2,Tm,f);if(t[n].halfColumn===`left`)for(let t of[-5.5,d])u(0,e+t-f/2,a[0]-12,f)}for(let e of a)for(let t=0;t<o.length-1;t++)for(let n of[-5.5,d])u(e+n-f/2,o[t]+12,f,Tm);return c+`<path d="${l}" fill="${r}"/>`}function dh(e,n){let{W:r,H:i,gx:a,gy:c}=oh(e),{gw:l,gh:u}=sh(e),d=t[e],f=ah(n),p=e=>ch(e/n),m=`cd-${e}`,h=d.halfColumn===`left`,g=``;if(g+=`<g class="cd-shell">${lh(0,0,r,i,`class="case" fill="${rh.shell}" stroke="${rh.shellEdge}" stroke-width="${p(1.25)}"`,18)}`,d.handleEdge){let e=i-c/2;g+=`<g class="handle"><title>Handle</title>${lh(r/2-90,e-4.5,180,9,`fill="${rh.handle}"`,4.5)}`+lh(r/2-82,e-1,164,2,`fill="${rh.grip}" fill-opacity="0.6"`,1)+`</g>`}g+=`</g>`;let _=a-1,v=c-1,y=l+2,b=u+2;if(g+=`<defs><clipPath id="${m}-well">${lh(_,v,y,b,``,4)}</clipPath><pattern id="${m}-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">${lh(0,0,1,4,`fill="${rh.hatch}" fill-opacity="0.22"`)}</pattern></defs>`,g+=`<g class="cd-well">${lh(_,v,y,b,`fill="${rh.well}" stroke="${rh.shellEdge}" stroke-width="${p(1)}"`,4)}<g clip-path="url(#${m}-well)">${lh(_,v,y,3,`fill="${rh.shadow}" fill-opacity="0.07"`)}${lh(_,v,3,b,`fill="${rh.shadow}" fill-opacity="0.05"`)}</g></g>`,g+=`<g class="cd-lattice" data-lod="${f}" clip-path="url(#${m}-well)"><g transform="translate(${ch(a)} ${ch(c)})">`,f===`plain`){let e=`stroke="${rh.cell}" stroke-width="${p(1)}"`;for(let t=h?26:52;t<l-.01;t+=52)g+=`<line x1="${ch(t)}" y1="0" x2="${ch(t)}" y2="${ch(u)}" ${e}/>`;for(let t=52;t<u-.01;t+=52)g+=`<line x1="0" y1="${ch(t)}" x2="${ch(l)}" y2="${ch(t)}" ${e}/>`}else{let t=f===`full`;g+=`<g class="cd-emboss" transform="translate(-0.5 -0.5)">${uh(e,rh.emboss,t)}</g>`,g+=`<g class="cd-rings${t?` cd-ribs`:``}">${uh(e,rh.lattice,t)}</g>`}if(g+=`</g></g>`,h&&(g+=`<g class="cd-half"><rect x="${ch(a)}" y="${ch(c)}" width="26" height="${ch(u)}" fill="url(#${m}-hatch)" clip-path="url(#${m}-well)"/><line x1="${ch(a+26)}" y1="${ch(c)}" x2="${ch(a+26)}" y2="${ch(c+u)}" stroke="${rh.hatch}" stroke-width="${p(1)}" stroke-dasharray="${p(4)} ${p(3)}"/></g>`),f!==`plain`){let e=h?26:0,t=(e,t,n,r)=>`<line x1="${ch(e)}" y1="${ch(t)}" x2="${ch(n)}" y2="${ch(r)}"/>`,n=``;for(let r=0;r<=l+.01;r+=eh){let i=r===0||Math.abs((r-e)/52%1)<.01;n+=t(a+r,c-nh,a+r,c-(i?6:th))}for(let e=0;e<=u+.01;e+=eh){let r=Math.abs(e/52%1)<.01;n+=t(a-nh,c+e,a-(r?6:th),c+e)}g+=`<g class="cd-ticks" stroke="${rh.tick}" stroke-opacity="0.55" stroke-width="${p(1)}">${n}</g>`}if(f===`full`){let t=``;o(e).forEach((e,n)=>{let r=h?n===0?0:26+(n-1)*52:n*52,i=h&&n===0?26:52;t+=`<text x="${ch(a+r+i/2)}" y="${ch(c-9)}">${e===`1/2`?`½`:e}</text>`}),s(e).forEach((e,n)=>{t+=`<text x="${ch(a-9)}" y="${ch(c+n*52+26)}" dominant-baseline="central">${e}</text>`}),g+=`<g class="cd-coords" font-family="system-ui, sans-serif" font-size="${p(10)}" fill="${rh.text}" text-anchor="middle">${t}</g>`}return ih(g)}function fh(e,t,n=`320`){let{W:i,H:a}=oh(n),o=e=>ch(e/t),s=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),c=`<g class="cd-lid">${lh(0,0,i,a,`fill="${rh.shell}" stroke="${rh.shellEdge}" stroke-width="${o(1.25)}"`,18)}`,l=n===`120`;return r(n).forEach((t,n)=>{let r=i/2+t.cx-t.sx/2,u=a/2+t.cy-t.sy/2,d=e[n];c+=`<g class="cd-spot${d?` filled`:``}" data-spot="${n}">`+lh(r,u,t.sx,t.sy,d?`fill="var(--lid-fill)" stroke="${rh.shellEdge}" stroke-width="${o(1.5)}"`:`fill="none" stroke="${rh.lidSpot}" stroke-width="${o(1.5)}" stroke-dasharray="${o(6)} ${o(4)}"`,12)+`<text x="${ch(r+t.sx/2)}" y="${ch(u+t.sy/2)}" font-family="system-ui, sans-serif" font-size="${o(12)}" font-weight="600" fill="${rh.lidSpot}" text-anchor="middle" dominant-baseline="central">${d?s(d):l?`Top spot`:n?`Right spot`:`Left spot`}</text></g>`}),ih(c+`</g>`)}var ph=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),mh=e=>String(+e.toFixed(2)),hh=e=>typeof e.height==`number`?`H${mh(e.height)}`:e.height;function gh(e){let t=new Map,n=0;for(let r of e.cases)for(let i of r.placements){let r=bo(e.library,i);if(!r)continue;let a=`${r.footprintX} × ${r.footprintY}`,o=hh(r),s=`${a}|${o}`,c=t.get(s)??{size:a,height:o,count:0};c.count++,n++,t.set(s,c)}let r=[...t.values()].sort((e,t)=>t.count-e.count||e.size.localeCompare(t.size,void 0,{numeric:!0})||e.height.localeCompare(t.height,void 0,{numeric:!0})),i=bm(e,ei).filter(e=>e.placed>0);for(let e of i)e.checking&&mi(e.spec);return{rows:r,total:n,files:i.length,ms:i.reduce((e,t)=>e+vp(t.spec),0)}}function _h(e,n,r,i){let{W:a,H:o,gx:s,gy:c}=oh(n.kind),l=t[n.kind],u=r/a,d=``;return n.placements.forEach((t,r)=>{let a=wo(e.library,t),o=bo(e.library,t);if(!a||!o)return;let s={x:a.x*52,y:(l.cellsY-a.y-a.h)*52,w:a.w*52,h:a.h*52},c=So(e,t);d+=`<g class="ap-bin${r===i?` sel`:``}" data-ap="${r}" style="cursor:pointer">`+Tf(fo(n.kind,o,t.rot),s,t.rot,{name:(o.labels?oe(o):o.labelText)||c?.name||``,pxPerMm:u,tint:c?Ed(c):void 0,tooTall:pe(o.height)>l.maxBinHeightMm+1e-6,id:`ap${r}`,lines:!0,selected:r===i})+`</g>`}),`<svg class="p3-plan-svg" viewBox="0 0 ${a} ${o}" width="${r}" role="img" aria-label="Plan of ${ph(U(e,n))}: ${n.placements.length} bins">${dh(n.kind,u)}<g class="bins" transform="translate(${s} ${c})">${d}</g></svg>`}function vh(e,n,r=300,i){let a=t[n.kind],o=n.placements.length,s=gh(e),l=i===void 0?void 0:n.placements[i],u=l&&bo(e.library,l),d=l&&wo(e.library,l),f=l&&u&&d?`<p class="hint" id="p3-picked"><b>${ph(So(e,l)?.name??`Bin`)}</b>${l.ref?` v${l.ref.version}`:` · not linked`} · ${mh(d.w)} × ${mh(d.h)} · ${hh(u)} · ${c(n.kind,d)}</p>`:o?`<p class="muted hint" id="p3-picked">Click a bin in the plan to select it.</p>`:``,p=s.rows.map(e=>`<li data-print-row="${ph(e.size)}|${e.height}"><span>${e.size} · ${e.height}</span><b>× ${e.count}</b></li>`).join(``);return`<h2>${ph(a.name)} · plan</h2>`+_h(e,n,r,l?i:void 0)+f+`<h3>Project print list</h3>`+(s.total?`<ul class="p3-print" id="p3-print">${p}</ul><div class="p3-total"><b id="p3-total">${s.total} bin${s.total===1?``:`s`}</b><span class="muted" id="p3-est" title="${s.files} STL file${s.files===1?``:`s`}; a bin used twice is rendered once">STL export ${bp(s.ms)}</span></div>`:`<p class="muted" id="p3-print-empty">No bins are placed yet. Place bins in the Planner.</p>`)+`<button type="button" class="primary" id="p3-export"${s.total?``:` disabled`}>Export project · ${s.total} bin${s.total===1?``:`s`}</button>`}var yh=`sortimo-planner-stl`,bh=`stl`,xh=null;function Sh(){return xh??=new Promise(e=>{try{let t=indexedDB.open(yh,1);t.onupgradeneeded=()=>t.result.createObjectStore(bh),t.onsuccess=()=>e(t.result),t.onerror=()=>e(null),t.onblocked=()=>e(null)}catch{e(null)}})}function Ch(e,t){return Sh().then(n=>new Promise(r=>{if(!n)return r(void 0);try{let i=n.transaction(bh,e),a=t(i.objectStore(bh));i.oncomplete=()=>r(a.result),i.onerror=i.onabort=()=>r(void 0)}catch{r(void 0)}}))}var wh=e=>Ch(`readonly`,t=>t.get(e)),Th=(e,t)=>Ch(`readwrite`,n=>n.put(t,e)).then(()=>void 0);async function Eh(e){let t=(await Ch(`readonly`,e=>e.getAllKeys())??[]).filter(t=>typeof t!=`string`||!t.startsWith(e+`|`));return t.length&&await Ch(`readwrite`,e=>{let n;for(let r of t)n=e.delete(r);return n}),t.length}var eg=`sortimo_bin_v1.3.scad`;function tg(e,t,n){let r=[];for(let i of t.placements){let a=bo(e.library,i),o=a&&fo(t.kind,a,i.rot),s=n.find(e=>e.item.key===ym(t.kind,a,i))??(o&&n.find(e=>e.item.kind!==`card`&&vm(e.item.spec,o)));if(!s)continue;let c=r.find(e=>e.row===s);c?c.n++:r.push({row:s,n:1})}return r}var K={rows:[],copies:!0,running:!1,paused:!1,order:`case`,starting:!1},ng=null,rg=new Set,ig=()=>{ng?.();for(let e of rg)e()},ag=new Set([`done`,`failed`,`cancelled`]),og=()=>K.rows.filter(e=>e.picked&&!e.item.blocked),sg=e=>e.picked&&!e.item.blocked&&(e.status===`idle`||e.status===`queued`||e.status===`rendering`)?vp(e.item.spec):0;function cg(){let e=og(),t=e.filter(e=>ag.has(e.status)).length,n=K.running?yp(e.map(e=>({spec:e.item.spec,status:e.status,started:e.started})),performance.now()):e.filter(e=>e.status!==`done`).reduce((e,t)=>e+vp(t.item.spec),0);return{running:K.running&&!vg,paused:K.paused,starting:K.starting&&!vg,finished:t,total:e.length,n:Math.min(e.length,t+1),etaMs:n}}var lg=()=>{let e=cg();return e.etaMs>0||e.running?`${bp(e.etaMs)} ${e.running?`left`:`to render`}`:``},ug=null,dg=null;function fg(){if(K.running)return;let e=K.rows,t=bm(W.project,ei,dg??void 0);for(let e of t)e.checking&&mi(e.spec);K.rows=t.map(t=>{let n=e.find(e=>e.item.key===t.key&&vm(e.item.spec,t.spec)),r={item:t,picked:n?n.picked:t.placed>0&&!t.blocked,status:`idle`};return n?.status===`done`&&n.stl&&Object.assign(r,{status:`done`,stl:n.stl,ms:n.ms,cached:n.cached}),t.blocked&&(r.picked=!1),r})}var pg=e=>new Promise((t,n)=>{let r=setInterval(()=>{e.generator?(clearInterval(r),t(e.generator)):e.setupError&&(clearInterval(r),n(Error(e.setupError)))},100)});function mg(e){if(K.order===`small`)return e.item.spec.footprintX*e.item.spec.footprintY;let t=W.project.cases.findIndex(t=>t.placements.some(n=>ym(t.kind,bo(W.project.library,n),n)===e.item.key));return t<0?1/0:t}var hg=null,gg=()=>{let e=hg;hg=null,e?.()},_g=null,vg=!1,yg=!1;async function bg(e,t){let n=(t??K.rows).filter(e=>e.picked&&e.item.checking);if(n.length&&!K.running){if(yg)return;yg=!0;try{await Promise.all(n.map(e=>vi(e.item.spec)))}finally{yg=!1}let e=t?.map(e=>e.item.key);fg(),e&&(t=K.rows.filter(t=>e.includes(t.item.key))),ig()}let r=(t??K.rows).filter(e=>e.picked&&!e.item.blocked);if(!r.length||K.running)return;K.running=!0,_g=e,K.paused=!1,K.starting=!0;for(let e of r)e.status===`done`&&e.stl||Object.assign(e,{status:`queued`,jobId:void 0,error:void 0,ms:void 0,cached:!1,started:void 0});ig();let i=e.onChange((e,t)=>{let n=K.rows.find(t=>t.jobId===e);n&&t===`rendering`&&n.status!==`rendering`&&(n.status=`rendering`,n.started=performance.now(),ig())});try{e.setupError&&e.restart();let t=await pg(e);K.starting=!1,Eh(t);let n=()=>K.rows.filter(e=>e.picked&&!e.item.blocked&&e.status===`queued`);for(;;){for(;K.paused&&n().length;)await new Promise(e=>hg=e);let r=n().sort((e,t)=>mg(e)-mg(t))[0];if(!r)break;await xg(e,t,r)}}catch(e){for(let t of K.rows)(t.status===`queued`||t.status===`rendering`)&&Object.assign(t,{status:`failed`,error:e.message})}finally{i(),K.running=!1,K.paused=!1,K.starting=!1,_g=null}vg&&(vg=!1,fg()),ig()}async function xg(e,t,n){let r=n.item.defines??_e(n.item.spec),i=xm(t,eg,r),a=await wh(i);if(n.status!==`queued`)return;if(a){Object.assign(n,{status:`done`,stl:a,cached:!0}),ig();return}let o=e.render(eg,r);n.jobId=o.id,o.status===`rendering`&&n.status===`queued`&&(n.status=`rendering`,n.started=performance.now(),ig());let s=await o.result;s.ok&&s.stl?(Object.assign(n,{status:`done`,stl:s.stl,ms:s.ms}),Th(i,s.stl)):s.exitCode===`cancelled`?n.status=`cancelled`:Object.assign(n,{status:`failed`,error:String(s.exitCode)}),ig()}function Sg(e,t){let n=[...t.filter(e=>e.status===`queued`),...t.filter(e=>e.status===`rendering`)];for(let t of n)t.jobId===void 0?t.status=`cancelled`:e.cancel(t.jobId);gg(),ig()}W.onSwitch(()=>{_g&&(vg=!0,Sg(_g,K.rows)),K.rows=[],dg=ug=null,ig()});async function Cg(e){let t=K.rows.filter(e=>e.picked&&e.status===`done`&&e.stl),n=K.rows.filter(e=>e.picked&&!(e.status===`done`&&e.stl)).map(e=>e.item.name),r=K.rows.filter(e=>e.item.blocked&&e.item.placed>0).map(e=>e.item.name);if(!t.length)return null;let i=`${_m(W.project.name)}_bins`,a,o;if(e===`zip`){let e=gm(t.map(e=>`${e.item.file}${e.item.placed>1?`_x${e.item.placed}`:``}.stl`));a=await hm(t.map((t,n)=>({name:e[n],data:new Uint8Array(t.stl)}))),o=i+`.zip`}else{let{parseStl:e,threeMf:n}=await w(async()=>{let{parseStl:e,threeMf:t}=await import(`./threemf-DGYHcTGZ.js`);return{parseStl:e,threeMf:t}},[]),r=W.project,s=r.cases.map(e=>({title:U(r,e),objs:tg(r,e,t)})).filter(e=>e.objs.length),c=t.filter(e=>!s.some(t=>t.objs.some(t=>t.row===e)));c.length&&s.push({title:`not placed`,objs:c.map(e=>({row:e,n:Math.max(1,e.item.placed)}))});let l=(t,r)=>n(t.map(t=>({name:t.row.item.name,mesh:e(t.row.stl),copies:K.copies?t.n:1})),r);if(s.length===1)a=await l(s[0].objs,r.name),o=i+`.3mf`;else{let e=gm(s.map(e=>`${_m(r.name)}_${_m(e.title)}.3mf`));a=await hm(await Promise.all(s.map(async(t,n)=>({name:e[n],data:new Uint8Array(await(await l(t.objs,`${r.name} · ${t.title}`)).arrayBuffer())})))),o=`${i}_3mf.zip`;let n=[`${s.length} 3MF files (${s.map(e=>e.title).join(`, `)})`,`${t.length} bin${t.length>1?`s`:``}`,`${(a.size/1024).toFixed(0)} KB`];return{blob:a,name:o,note:n.join(`, `)+`.`}}}let s=[`${t.length} bin${t.length>1?`s`:``}`,`${(a.size/1024).toFixed(0)} KB`].join(`, `)+`.`+(n.length?` Missing (not rendered): ${n.join(`, `)}.`:``)+(r.length?` Skipped (can't render): ${r.join(`, `)}.`:``);return{blob:a,name:o,note:s}}var wg=e=>e.replace(/[<>&"]/g,e=>`&#${e.charCodeAt(0)};`),Tg=e=>{let t=e.split(`@`)[0],n=W.project,r;if(e.startsWith(`loose|`))for(let t of n.cases){let i=t.placements.find(n=>n.bin&&ym(t.kind,n.bin.spec,n)===e);if(i){r=So(n,i);break}}let i=n.library.find(e=>e.id===t),a=r?{name:r.name,tint:r.tint}:i&&H(i),o=a&&lf(Ed(a));return o?`<span class="swatch" style="background:${o.bg};border-color:${o.bd}"></span>`:``};function Eg(){let e=W.project,n=[];for(let r of e.cases){let i=K.rows.filter(e=>e.item.cases.includes(r.id));i.length&&n.push({id:r.id,title:`${U(e,r)} · ${t[r.kind].name}`,count:i.length,rows:i.filter(e=>e.item.cases[0]===r.id),shared:i.filter(e=>e.item.cases[0]!==r.id)})}let r=K.rows.filter(e=>!e.item.cases.length);return r.length&&n.push({id:`unplaced`,title:`Not placed in a case`,count:r.length,rows:r,shared:[]}),n}var e_=e=>e.rows.reduce((e,t)=>e+sg(t),0),t_=e=>{let t=W.project.cases.find(t=>t.id===e);return t?U(W.project,t):e};function n_(e){if(e.item.blocked)return``;let t=`${e.item.name}: ${h_(e)||`not started`}`;return e.status===`rendering`?`<progress class="row-progress" aria-label="${wg(t)}"></progress>`:`<progress class="row-progress" max="1" value="${+(e.status===`done`)}" aria-label="${wg(t)}"></progress>`}var r_=e=>e.item.kind===`card`?`card`:`${e.item.spec.footprintX} × ${e.item.spec.footprintY} · ${hh(e.item.spec)}${i_(e)?` <span class="chip rot-chip" title="Turned to fit the 120's half column">rotated</span>`:``}`,i_=e=>/@turn\d+$/.test(e.item.key),a_=e=>e.item.name.replace(/ \(turned to fit\)$/,``),o_=(e,t,n)=>`<td class="nm" title="${wg(e.item.name)}">${Tg(e.item.key)}<span class="nm-text"><span class="nm-line">${wg(a_(e))}${t>1?` × ${t}`:``}</span>${n?`<span class="muted also">${wg(n)}</span>`:``}</span></td>`;function s_(e){let t=e.item.cases.slice(1),n=e.item.placed?[e.item.place,t.length?`also in ${t.map(t_).join(`, `)}`:``].filter(Boolean).join(` · `):`not placed`;return`
        <tr data-row="${wg(e.item.key)}" data-status="${e.item.blocked?`blocked`:e.status}">
          <td class="pick"><input type="checkbox" data-pick="${wg(e.item.key)}" ${e.picked?`checked`:``} ${e.item.blocked||K.running?`disabled`:``} aria-label="Export ${wg(e.item.name)}"></td>
          ${o_(e,e.item.placed,n)}
          <td class="sz muted">${r_(e)}</td>
          <td class="pg">${n_(e)}</td>
          <td class="est muted">${sg(e)?bp(sg(e)):``}</td>
          <td class="stc">${l_(e)}</td>
          <td class="acts">${e.status===`queued`||e.status===`rendering`?`<button type="button" class="ghost ico-btn" data-cancel="${wg(e.item.key)}" aria-label="Cancel ${wg(e.item.file)}" title="Cancel">${Sp(`x`)}</button>`:``}${e.status===`failed`?`<button type="button" class="ghost ico-btn" data-retry="${wg(e.item.key)}" aria-label="Retry ${wg(e.item.file)}" title="Retry">${Sp(`retry`)}</button>`:``}${u_(e)}</td>${e.item.bedWarn?`
          <td class="bw bed-warn warn">${wg(e.item.bedWarn)}</td>`:``}
        </tr>`}var c_=(e,t)=>`
        <tr class="shared" data-shared="${wg(e.item.key)}" data-in="${wg(t)}" data-status="${e.item.blocked?`blocked`:e.status}">
          <td class="pick"></td>
          ${o_(e,1,`rendered once, under ${t_(e.item.cases[0])}`)}
          <td class="sz muted">${r_(e)}</td>
          <td class="pg">${n_(e)}</td>
          <td class="est muted"></td>
          <td class="stc">${l_(e)}</td>
          <td class="acts">${u_(e)}</td>
        </tr>`,l_=e=>`<span class="st rchip ${e.status}${e.item.blocked?` block`:``}">${wg(e.picked||e.item.blocked?h_(e):`Not exported`)}</span>`,u_=e=>e.status===`done`&&e.stl?`<button type="button" class="ghost ico-btn" data-dl="${wg(e.item.key)}" aria-label="Download ${wg(e.item.file)}.stl" title="Download">${Sp(`down`)}</button>`:``;function d_(){let e=K.rows.filter(e=>e.status===`failed`&&!e.item.blocked);return e.length?`<div class="banner bad" id="export-banner" role="alert">${e.map(e=>`<p data-banner="${wg(e.item.key)}"><strong>${wg(e.item.name)} did not render.</strong> Retry it, or carry on.${K.running?` The rest of the queue keeps going.`:``} <span class="muted">(${wg(String(e.error))})</span></p>`).join(``)}</div>`:``}function f_(e){e.stl&&Ep(new Blob([e.stl],{type:`model/stl`}),`${e.item.file}.stl`)}function p_(e,t){let n=K.rows.find(e=>e.item.key===t);n&&n.status===`failed`&&!n.item.blocked&&(K.running?(Object.assign(n,{status:`queued`,error:void 0,jobId:void 0}),gg(),ig()):bg(e,[n]))}var m_=()=>!1;function h_(e){if(e.item.blocked)return`Can't render: ${e.item.blocked}`;if(e.item.checking&&e.status===`idle`)return`Checking…`;switch(e.status){case`idle`:return`Not started`;case`queued`:return`Waiting`;case`rendering`:return m_()?`Rendering… page may pause`:`Rendering ${Math.round((performance.now()-(e.started??performance.now()))/1e3)} s`;case`done`:return e.cached?`Done (cached)`:`Done in ${((e.ms??0)/1e3).toFixed(1)} s`;case`failed`:return`Failed (${e.error})`;case`cancelled`:return`Cancelled`}}function g_(e,t){if(m_=()=>t.onPage,dg=ug,ug=null,fg(),dg){let e=K.rows.find(e=>e.item.kind!==`card`&&vm(e.item.spec,dg.spec));for(let t of K.rows)t.picked=t===e&&!t.item.blocked}let n=e.appendChild(document.createElement(`section`));n.className=`export`;let r=!1,i=``,a=e=>{i=e;let t=n.querySelector(`#export-note`);t&&(t.textContent=e)},o=()=>{if(!n.isConnected)return;let e=K.rows.filter(e=>e.picked&&!e.item.blocked),t=e.filter(e=>e.status===`done`||e.status===`failed`||e.status===`cancelled`).length,a=__.flags(),o=!K.running&&e.length>0&&e.every(e=>e.status===`done`),s=o?`All done`:lg();n.innerHTML=`
      ${K.rows.length?`
      <h2 class="sr-only">Export</h2>
      <div class="export-grid">
        <div class="queue-col">
          <div class="queue-head">
            <h3>Queue · one bin at a time in this tab</h3>
            <div class="actions">
              <button class="primary" id="export-start" ${K.running||!e.length?`disabled`:``}${o?` hidden`:``}>Render and export ${e.length} bin${e.length===1?``:`s`}</button>
              ${rm(`export`,a)}
              ${K.running?`<button class="ghost" id="export-cancel">Cancel all</button>`:``}
            </div>
          </div>
          <div class="export-scroll"><table class="export-table">
            ${Eg().map(e=>`
            <tr class="case-group" data-group="${wg(e.id)}"><th colspan="7" scope="colgroup">${wg(e.title)} <span class="muted group-count">${e.count} bin${e.count===1?``:`s`}</span>${e_(e)?` <span class="muted group-est">· ${bp(e_(e))}</span>`:``}</th></tr>
            ${e.rows.map(s_).join(``)}
            ${e.shared.map(t=>c_(t,e.id)).join(``)}`).join(``)}
          </table></div>
        </div>
        <div class="side-col">
          <div class="side-card" id="export-time">
            <span id="export-eta" class="time-big">${s}</span>
            <progress id="export-progress" max="${e.length||1}" value="${t}" aria-label="Export progress"></progress>
            <span id="export-count" class="muted" role="status">${K.paused?`Paused · `:``}${t} of ${e.length} finished</span>
          </div>
          ${d_()}
          <div class="side-card"><h3>Order</h3>${im(a)}</div>
          <aside class="files panel side-card" aria-label="Files">
            <h3>Files</h3>
            <div id="export-files">${am(`export`,e,a)}</div>
            <p class="muted" id="export-note" role="status">${wg(i)}</p>
            <p class="bed-line" id="export-bed">${om(`export`,r)}</p>
            <p class="muted" id="export-magnets">${sm(e)}</p>
          </aside>
        </div>
      </div>
      `:`<h2>Export</h2><p class="muted" id="export-empty">No bins yet. Make bins in the Bin workshop or the Planner first.</p>`}`};nm(n),n.addEventListener(`change`,e=>{let t=e.target;if(t.dataset.pick){let e=K.rows.find(e=>e.item.key===t.dataset.pick);e&&(e.picked=t.checked)}else t.id===`export-copies`&&(K.copies=t.checked);o()}),n.addEventListener(`click`,e=>{let i=e.target.closest(`button`);if(i){if(i.id===`export-start`)bg(t);else if(i.id===`export-pause`)__.setPaused(!K.paused);else if(i.dataset.order)__.setOrder(i.dataset.order);else if(i.id===`export-zip`)lm(Cg,`zip`,a);else if(i.id===`export-3mf`)lm(Cg,`3mf`,a);else if(i.id===`export-bed-edit`)r=!0,o(),n.querySelector(`[data-bed=x]`)?.focus();else if(i.id===`export-bed-ok`)r=!1,o();else if(i.id===`export-cancel`)Sg(t,K.rows);else if(i.dataset.retry)p_(t,i.dataset.retry);else if(i.dataset.dl){let e=K.rows.find(e=>e.item.key===i.dataset.dl);e&&f_(e)}else i.dataset.cancel&&Sg(t,K.rows.filter(e=>e.item.key===i.dataset.cancel))}}),ng=o;let s=W.subscribe(()=>{fg(),i=``,o()}),c=br(()=>{n.isConnected&&!K.running&&K.rows.some(e=>e.item.checking)&&(fg(),o())}),l=setInterval(()=>{if(!n.isConnected)return;for(let e of K.rows)if(e.status===`rendering`){let t=CSS.escape(e.item.key);for(let r of n.querySelectorAll(`tr[data-row="${t}"] .st, tr[data-shared="${t}"] .st`))r.textContent=h_(e)}let e=n.querySelector(`#export-eta`);e&&K.running&&(e.textContent=lg())},500);new MutationObserver((e,t)=>{n.isConnected||(t.disconnect(),clearInterval(l),s(),c(),ng===o&&(ng=null))}).observe(e,{childList:!0}),o()}var __={sync:fg,rows:()=>K.rows,flags:()=>({running:K.running,paused:K.paused,order:K.order,copies:K.copies}),statusText:e=>h_(e),dot:e=>Tg(e),bar:n_,chip:l_,downloadButton:u_,download:e=>{let t=K.rows.find(t=>t.item.key===e);t&&f_(t)},rowMs:sg,etaText:lg,progress:cg,subscribe(e){return rg.add(e),()=>{rg.delete(e)}},bind(e){return ng=e,()=>{ng===e&&(ng=null)}},start(e){return m_=()=>e.onPage,bg(e)},retry(e,t){let n=K.rows.find(e=>e.item.key===t);!n||n.status!==`failed`&&n.status!==`cancelled`||(K.running?(Object.assign(n,{status:`queued`,error:void 0,jobId:void 0}),gg(),ig()):bg(e,[n]))},cancelAll(e){Sg(e,K.rows)},setPaused(e){K.paused=e&&K.running,e||gg(),ig()},setOrder(e){K.order=e,ig()},copies(e){K.copies=e,ig()},pack:Cg},v_=1e-6,y_={left:`right`,right:`left`,front:`back`,back:`front`},b_=(e,t,n,r=t.labelEdge)=>uo(e,t,n)?r:to(r,n),x_=(e,t,n,r)=>uo(e,t,n)?r:to(r,(360-n)%360),S_=e=>e.split(`,`).map(e=>e.trim()).reverse().join(`,`);function C_(e){let t=e.zonesX.split(`,`).length,n=e.zonesY.split(`,`).length,r=e=>{let[r,i,a]=e.split(`,`).map(e=>e.trim());return`${t-1-Number(r)},${n-1-Number(i)},${y_[a]}`},i=e.labels?.map(e=>e.col===void 0?e:{...e,col:t-1-e.col,row:n-1-e.row,face:y_[e.face]});return{...e,...i?{labels:i}:{},zonesX:S_(e.zonesX),zonesY:S_(e.zonesY),dividerLabels:e.dividerLabels.trim()?e.dividerLabels.split(`;`).map(e=>e.trim()).filter(Boolean).map(r).join(`; `):``,holderTexts:e.holderTexts.map(([e,t])=>[r(e),t]).sort((e,t)=>e[0]<t[0]?-1:1),scoopFront:e.scoopBack,scoopBack:e.scoopFront,scoopLeft:e.scoopRight,scoopRight:e.scoopLeft}}function w_(e,n,r,i,a,o=!1){let s=t[e],c=uo(e,n,r),l=e=>Math.abs(e-Math.round(e))<v_,u=!!s.halfColumn&&Math.abs(i.x)<v_,d=io(n,r),f=(e,t,n)=>Math.abs(e-t)<v_||e>=.499999&&(o||n||l(e)||l(e-t));if(!f(i.w,d.w,u)||!f(i.h,d.h,!1)||Math.max(i.w,i.h)>8.000001||Math.min(i.w,i.h)>6.000001||!Eo(i,e)||a.some(e=>To(i,e)))return null;let p=(r+180)%360,m=c&&l(i.w)?[p,r]:[r,p];for(let t of m){let a=t%180?{footprintX:i.h,footprintY:i.w}:{footprintX:i.w,footprintY:i.h};if(!mo(e,a,t,i.x,i.y))continue;let o=b_(e,n,r),s=n.labelTextFacing===`auto`?null:b_(e,n,r,n.labelTextFacing),c={...t===r?n:C_(n),...a};return c.labelEdge=x_(e,c,t,o),s&&(c.labelTextFacing=x_(e,c,t,s)),n.labels&&(c.labels=c.labels.map((i,a)=>i.col===void 0?{...i,face:x_(e,c,t,b_(e,n,r,n.labels[a].face))}:i)),{spec:c,x:i.x,y:i.y,rot:t}}return null}var T_=e=>({x:e.x,y:e.y,...io(e.spec,e.rot)}),E_=(e,t)=>({left:e.x,right:e.x+e.w,front:e.y,back:e.y+e.h})[t],e1=(e,t,n)=>({left:{...e,x:n,w:e.x+e.w-n},right:{...e,w:n-e.x},front:{...e,y:n,h:e.y+e.h-n},back:{...e,h:n-e.y}})[t];function t1(e,n,r,i,a){let o=T_(n),s=r===`left`||r===`right`,c=E_(o,r),l={...n},u=Math.abs(i-c),d=s?t[e].cellsX:t[e].cellsY;for(let t=-.5;t<=d+.5+v_;t+=.5){if(Math.abs(i-t)>=u-v_)continue;let s=w_(e,n.spec,n.rot,e1(o,r,t),a,!0);s&&(l=s,u=Math.abs(i-t))}return l}function n1(e,t,n,r){let i=T_(t),a=n===`left`||n===`front`?-.5:.5;for(let t of[2*a,a]){let a=e1(i,n,E_(i,n)+t);if(!Eo(a,e))continue;let o=r.findIndex(e=>To(a,e));if(o>=0)return o}return Eo(e1(i,n,E_(i,n)+a),e)?null:`wall`}function r1(e,t,n,r,i,a=!0){let o=T_(t),s=o.x+o.w,c=o.y+o.h,l=[[o.x,c-r],[s-n,c-r],[o.x,o.y],[s-n,o.y]];for(let[o,s]of l){if(o<-1e-6||s<-1e-6)continue;let c=w_(e,t.spec,t.rot,{x:o,y:s,w:n,h:r},i,a);if(c)return c}return null}function i1(e,t,n,r,i){let a=T_(t),o=n===`x`?a.w:a.h,s=Math.abs(o-Math.round(o))<v_,c=e=>n===`x`?[e,a.h]:[a.w,e],l=r>0?[[s?o+1:Math.ceil(o),!1],[o+.5,!0]]:[[s?o-1:Math.floor(o),!1],[o-.5,!1]];for(let[n,r]of l){if(n<.499999)continue;let a=r1(e,t,...c(n),i,r);if(a)return a}return null}function a1(e,t,n){let r=t.map(T_),i=new Map;for(let{i:a,spec:o}of n){let n=t[a],s=io(o,n.rot),c=r1(e,n,s.w,s.h,r.filter((e,t)=>t!==a));i.set(a,c&&{x:c.x,y:c.y,rot:c.rot}),c&&(r[a]=T_(c))}return i}var o1=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`);function s1(e,t,n,r,i){let a=W.project,o=a.cases.find(t=>t.id===e)?.placements.find(e=>e.id===t),s=o?.ref?a.library.find(e=>e.id===o.ref.id):void 0;if(!o?.ref||!s)return i(null);let c=o.ref.version,l=a.cases.reduce((e,t)=>e+t.placements.filter(e=>e.ref?.id===s.id&&e.ref.version===c).length,0),u=H(s).name,d=document.getElementById(`gl-save`);d||(d=document.createElement(`dialog`),d.id=`gl-save`,d.className=`gl-save`,d.setAttribute(`aria-labelledby`,`gl-save-title`),document.body.append(d)),d.innerHTML=`<h3 id="gl-save-title">${o1(r)} of ${o1(u)}</h3>
    <p class="muted small">This bin is linked to ${o1(u)} v${c}. Where should the change go?</p>
    <div class="gl-save-choices">
      <button type="button" data-ch="new" id="gl-ch-new"><b>New version v${Ts(s).n+1}</b><span class="muted small">This bin moves to it. The other bins stay on their version.</span></button>
      <button type="button" data-ch="update" id="gl-ch-update"><b>${l===1?`Update v${c} (1 bin)`:`Update v${c} for all ${l} bins`}</b><span class="muted small">Every bin on v${c} changes.</span></button>
      <button type="button" data-ch="this" id="gl-ch-this"><b>Only this bin</b><span class="muted small">Only this bin changes; it is no longer linked to v${c}.</span></button>
    </div>
    <div class="gl-save-foot"><button type="button" data-ch="cancel" id="gl-ch-cancel">Cancel</button></div>`;let f=d,p=W.id,m=!1;f.onclick=r=>{let a=r.target.closest(`[data-ch]`)?.dataset.ch;if(a){if(m=!0,f.close(),a===`cancel`||W.id!==p)return i(null);if(a===`update`){let e=bl(`bin`);return mp({binId:s.id,title:`Update v${c} of ${u}`,here:`This project gets its own copy, "${dp(u)}", with the change.`,others:W.otherUses(s.id,c)},t=>{if(!t)return i(null);let r=``;W.update(i=>{let a=fp(i,s.id,t,e),o=a.versions.find(e=>e.n===c);o&&(o.bin.spec=structuredClone(n)),r=H(a).name}),i(`update`,t===`here`?{id:e,name:r}:void 0)})}W.update(r=>{let i=r.cases.find(t=>t.id===e),o=i?.placements.find(e=>e.id===t),c=r.library.find(e=>e.id===s.id),l=o&&bo(r.library,o);if(i&&o&&c&&l){if(a===`new`)o.ref={id:c.id,version:pc(r,c.id,n,lc(l,n).join(`, `))};else{let e=So(r,o);i.placements[i.placements.indexOf(o)]={id:t,bin:{spec:structuredClone(n),name:e.name,...e.tint===void 0?{}:{tint:e.tint}},x:o.x,y:o.y,rot:o.rot}}}}),i(a)}},f.onclose=()=>{m||(m=!0,i(null))},f.showModal()}var c1=2.6,l1=1.9,u1=`http://www.w3.org/2000/svg`,d1=null,q=null,f1=null,p1=!1,m1=null;function h1(){if(p1=!1,q=null,m1)m1();else{let e=document.getElementById(`lib-drawer`);e&&(e.hidden=!1)}}var g1=()=>d1!==null&&q!==null?{caseId:d1,index:q}:null,_1=new Set,v1=e=>(_1.add(e),()=>{_1.delete(e)}),y1=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),b1=[[1,1],[1,2],[2,1],[2,2],[2,3],[3,2],[3,3],[4,3],[1.5,3],[1.5,5]],x1=e=>{let t=W.otherUses(e).length;return t?`, also in ${t} other project${t===1?``:`s`}`:``},S1=e=>{let t=document.getElementById(`place-note`);t&&(t.textContent=e)};W.onSwitch(()=>{T1=f1=q=d1=null}),W.onPrune(e=>{e&&(f1=q=null)});var C1=0;W.subscribe(()=>{C1++});function w1(e,t){let n=document.getElementById(`place-note`);if(!n)return;let r=C1;n.innerHTML=`${y1(e)} <button type="button" class="ghost link-btn" id="trim-undo">Undo</button>`,n.querySelector(`#trim-undo`).onclick=()=>{if(C1!==r)return S1(`Can't undo the trim: the layout changed since.`);W.update(e=>{e.cases=t}),S1(`Trim undone.`)}}var T1=null,E1=(e,t)=>JSON.stringify({l:e.library,c:e.cases.map(e=>({id:e.id,k:e.kind,l:e.lidSpots,q:e.placements.map(e=>e.id===t?{id:t,n:e.bin?.name,t:e.bin?.tint,sl:e.bin&&{...e.bin.spec,footprintX:0,footprintY:0,labelEdge:0,labelTextFacing:0,labels:0,zonesX:0,zonesY:0,dividerLabels:0,holderTexts:0,scoopFront:0,scoopBack:0,scoopLeft:0,scoopRight:0}}:e)}))});function e0(e,t,n){if(T1&&T1.id===n&&T1.caseId===t&&T1.sig===E1(e,n))return{at:T1.at,snap:T1.snap};let r=e.cases.find(e=>e.id===t),i=r?r.placements.findIndex(e=>e.id===n):-1;return{at:i,snap:i>=0?structuredClone(r.placements[i]):null}}function t0(e,t,n,r){T1={text:e,caseId:t,id:n,...r,sig:``},T1.sig=E1(W.project,n)}function n0(e,t,n,r,i){t0(e,t,n,r),i&&(T1.before=i),m1?.()}function r0(){let e=T1;if(T1=null,e?.before){let t=e.before;W.update(e=>vc(e,t));for(let e of t.added??[])W.deleteBin(e)}else e?.snap&&W.update(t=>{let n=t.cases.find(t=>t.id===e.caseId);if(!n)return;let r=n.placements.findIndex(t=>t.id===e.id);r>=0?n.placements[r]=e.snap:n.placements.splice(Math.min(e.at,n.placements.length),0,e.snap)})}var i0=`<svg class="bar-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 17H7a5 5 0 0 1 0-10h2M15 7h2a5 5 0 0 1 4 8M8 12h3M2 2l20 20"/></svg>`;function a0(e,t,n,r){let i=`x`in t?So(e,t):(()=>{let n=e.library.find(e=>e.id===t.binId);return n&&{spec:Ts(n).bin.spec,name:H(n).name,tint:Ed(H(n))}})();return i?{bin:{spec:{...structuredClone(i.spec),footprintX:n,footprintY:r},name:i.name,tint:i.tint??Ed({name:i.name})}}:null}var o0=(e,t)=>({bin:{spec:Cs(e,t),name:``,tint:ef(`${e}x${t}`)}});function s0(e,t,n){ws(n,r=>W.update(i=>{let a=i.cases.find(t=>t.id===e)?.placements.find(e=>e.id===t);a?.bin&&JSON.stringify(a.bin.spec)===JSON.stringify(n)&&(a.bin.spec=r)}))}function c0(e,t=()=>!0){let n=typeof R.height==`string`?R.height:`${pe(R.height)} mm`,r=[];return b1.map(([i,a])=>{let o=i*52,s=a*52,c=o<=e.bedX&&s<=e.bedY||s<=e.bedX&&o<=e.bedY,l=t(i,a);return c||r.push(`<small class="bed-flag${l?``:` nospot`}">${i} × ${a} is ${o} × ${s} mm: bigger than your print bed</small>`),`<li${l?``:` class="nospot"`}><button type="button" draggable="true" class="size${c?``:` too-big`}" data-size="${i}x${a}" title="${l?`New ${i} × ${a} bin, placed in the first free spot`:`No free ${i} × ${a} spot in this case`}"><span class="sz">${i} × ${a}</span>${c?`<span class="chip h">${n}</span>`:`<span class="chip h warn" title="${n}, bigger than your print bed">${Sp(`warn`,14)}</span>`}</button></li>`}).join(``)+(r.length?`<li class="bed-flags">${r.join(``)}</li>`:``)}function l0(e){let n=e.appendChild(document.createElement(`div`));n.innerHTML=`
  <section class="panel planner">
    <h2>Plan</h2>
    <div class="planner-cols">
      <aside class="cases">
        <h3>Cases</h3>
        <ul id="case-list"></ul>
        <div class="add-case">Add:
          ${Object.keys(t).map(e=>`<button class="ghost" data-add-case="${e}">${e}</button>`).join(``)}
        </div>
        <div id="lid"></div>
        <section class="new-bin" aria-label="New bin">
        <h3>New bin</h3>
        <ul id="size-palette" class="size-palette" aria-label="Preset sizes: click to make and place a bin"></ul>
        <form id="quick-add" class="quick-add">
          <label>X<input name="x" type="number" min="0.5" max="8" step="0.5" value="1"></label>
          <label>Y<input name="y" type="number" min="0.5" max="8" step="0.5" value="1"></label>
          <button class="ghost" type="submit">New bin</button>
        </form>
        <p id="place-note" class="place-note" role="status"></p>
        </section>
      </aside>
      <div class="board">
        <div id="board-title" class="muted"></div>
        <div class="side-cap" id="cap-hinge">Hinge side</div>
        <svg id="grid" xmlns="${u1}" tabindex="0" aria-label="Case grid"></svg>
        <div class="side-cap" id="cap-handle" hidden>Handle side</div>
        <div class="board-foot" id="board-foot"></div>
        <p id="grid-empty" class="grid-empty" hidden>Add a case to start.</p>
        <!-- K-04: the drag and keys hint lives in How it works -->
      </div>
      <aside class="library">
        <section id="lib-drawer" class="lib-drawer" aria-label="Library"${p1?` hidden`:``}>
          <div class="lib-head"><h3 id="lib-title">Library</h3><button type="button" class="x" id="lib-close" aria-label="Close library">×</button></div>
          <input id="lib-search" type="search" placeholder="Search bins" aria-label="Search bins">
          ${ip(`lib-used`)}
          <ul id="lib-list" class="lib-cards"></ul>
          <button class="ghost" id="lib-new">New bin in Workshop</button>
          <p class="muted lib-foot">Linked bins keep their version. A new version asks which bins move up.</p>
        </section>
        <div id="sel"></div>
        <h3>Checks</h3>
        <ul class="issues" id="layout-issues"></ul>
      </aside>
    </div>
  </section>`,e.closest(`.step-layout`)&&n.querySelector(`.library`).prepend(n.querySelector(`.new-bin`));let r=e=>{let[t,n]=e.split(`, `);return n?`rows ${t}, columns ${n}`:e},a=e=>n.querySelector(`#`+e),o=a(`grid`);cp(a(`lib-search`),a(`lib-list`)),op(a(`lib-used`),()=>h()),a(`lib-new`).addEventListener(`click`,()=>{fF(),location.hash=`#workshop`}),a(`lib-close`).addEventListener(`click`,()=>{p1=!0,a(`lib-drawer`).hidden=!0,document.getElementById(`lib-btn`)?.focus()});let s=e=>e.cases.find(e=>e.id===d1),d=!1,f=!1,m=e=>{let t=Td(e),n=lf(e);return`<label class="tint tint-custom${t?` on`:``}" title="Custom color"${t?` style="background:${n.bg};border-color:${n.bd}"`:``}><input type="color" id="tint-custom" value="${(t?e:n.bg).toLowerCase()}" aria-label="Custom color"></label>`},h=()=>{m1=()=>{n.isConnected&&h()};let e=W.project;s(e)||(d1=e.cases[0]?.id??null,q=null);let i=s(e);i&&q!==null&&!i.placements[q]&&(q=null);let o=function(e){return[...e.cases.flatMap(t=>rs(e,t)),...is(e)]}(e);a(`case-list`).innerHTML=e.cases.map(n=>{let r=o.filter(e=>e.caseId===n.id&&e.level===`block`).length;return`<li><button class="case-item${n.id===d1?` on`:``}" data-case="${n.id}">
        ${y1(U(e,n))} <span class="muted">${t[n.kind].cellsX} × ${t[n.kind].cellsY} · H${Math.floor(t[n.kind].maxBinHeightMm)} · ${n.placements.length} bin${n.placements.length===1?``:`s`}</span>${r?` <span class="bad">${r}!</span>`:``}</button>
        <button class="x" title="Remove case" data-del-case="${n.id}">×</button></li>`}).join(``)||`<li class="muted">No cases yet. Add one below.</li>`;let g=a(`lid`);if(i&&l(i.kind)){let t=i.kind===`120`,{W:n,H:r}=oh(i.kind),a=e.cases.filter(t=>t.kind===`120`&&p(e,t.id,i.id)),o=u(i),s=o.map(t=>{let n=t&&e.cases.find(e=>e.id===t);return n?U(e,n):null});f1!==null&&o[f1]&&(f1=null);let c=t?`top`:f1===0?`left`:`right`;g.innerHTML=`<h3>${t?`On top`:`Lid spots`}</h3><svg class="lidmap pick" viewBox="0 0 ${n} ${r}" role="img" aria-label="${t?`Top of this 120: click the spot to pick or clear the 120 on it`:`Lid with two 120 spots: click a spot to pick or clear its 120`}">${fh(s,.5,i.kind)}</svg>`+(f1===null?`<p class="muted small">Click a spot to hook a 120 on it, click a filled spot to clear it.</p>`:a.length?`<div class="lid-pick" role="menu" aria-label="120 for the ${c} spot"><span>Hook on the ${c} spot:</span>${a.map(t=>`<button type="button" role="menuitem" data-lid-set="${t.id}">${y1(U(e,t))}</button>`).join(``)}<button type="button" class="ghost" data-lid-cancel>Cancel</button></div>`:`<p class="muted">Add ${t?`another`:`a`} 120 to hook it ${t?`on top`:`onto this lid`}.</p>`)}else g.innerHTML=``;a(`size-palette`).innerHTML=c0(e.settings,(t,n)=>!i||!!es(e.library,i,{footprintX:t,footprintY:n})),a(`lib-title`).textContent=e.library.length?`Library · ${e.library.length} saved bin${e.library.length===1?``:`s`}`:`Library`,a(`lib-search`).hidden=e.library.length===0;let _=a(`lib-used`),v=!!_.closest(`#gl-planner`);_.parentElement.hidden=v||e.library.length===0;let y=v?void 0:ap(_,e),b=new Set(W.projects().flatMap(e=>e.broken||e.id===W.id?[]:[...e.uses]));a(`lib-list`).innerHTML=sp(e,{inst:i,actions:!0,shown:y,removable:t=>gc(e,t.id)===0&&!b.has(t.id)})+(e.library.length?`<li class="lib-none-fit muted">No saved bin fits the free cells.</li>`:``),a(`lib-search`).dispatchEvent(new Event(`input`)),S(e,i,o);let x=a(`sel`),C=i&&q!==null?i.placements[q]:void 0;if(i&&C&&!d){let o=e.library.find(e=>e.id===C.ref?.id),s=bo(e.library,C),l=So(e,C),u=o?H(o):C.bin&&l?{name:C.bin.name,tint:C.bin.tint}:void 0,p=o?Ts(o):void 0,g=!!p&&p.n>(C.ref?.version??0),_=t[i.kind].maxBinHeightMm,v=g&&pe(p.bin.spec.height)>_+1e-6,y=t=>e.cases.flatMap(n=>n.placements.filter(e=>e.ref?.id===C.ref?.id&&e.ref?.version===t).map(()=>U(e,n))),b=e=>{let t=y(e);return t.length===0?`not placed`:[...new Set(t)].map(e=>`${t.filter(t=>t===e).length}× ${e}`).join(`, `)},S=e=>{let t=new Date(e);return isNaN(+t)?``:t.toLocaleDateString(void 0,{month:`short`,day:`numeric`})},w=t=>e.cases.flatMap(n=>n.placements.filter(e=>e!==C&&e.ref?.id===C.ref?.id&&e.ref?.version===t).map(()=>U(e,n))),T=e=>{let t=w(e);return(e===C.ref?.version?`<span class="chip use this">this bin</span>`:``)+[...new Set(t)].map(e=>{let n=t.filter(t=>t===e).length;return`<span class="chip use">${n>1?`${n}× `:``}in ${y1(e)}</span>`}).join(``)},k=o?[...o.versions].reverse().map(e=>`<li${e.n===C.ref?.version?` class="cur"`:``}><span class="hv"><b>v${e.n}</b> ${e.note?y1(e.note):`<span class="muted">No note</span>`}<br><span class="muted">${y1(S(e.createdAt))} · ${pe(e.bin.spec.height)} mm${b(e.n)===`not placed`?` · not placed`:``}</span></span><span class="uses">${T(e.n)}</span></li>`).join(``):``,A=[],j=s?i.placements.flatMap((t,n)=>{let r=n!==q&&wo(e.library,t);return r&&A.push(n),r?[r]:[]}):[],M=s?{spec:s,x:C.x,y:C.y,rot:C.rot}:null,N=M?[`x`,`y`].map(e=>({a:e,minus:i1(i.kind,M,e,-1,j),plus:i1(i.kind,M,e,1,j)})):[],ee=t=>{let n=[t===`x`?`right`:`back`,t===`x`?`left`:`front`].map(e=>n1(i.kind,M,e,j)),r=n.find(e=>typeof e==`number`),a=r===void 0?void 0:i.placements[A[r]],o=t===`x`?`across`:`front to back`;return a?`No room ${o}: ${So(e,a)?.name??`a bin`} is next to it.`:n.every(e=>e===`wall`)?`No room ${o}: it reaches the case wall.`:`No room ${o}: 8 × 6 is the largest bin.`},te=M?`<div class="sel-size" id="sel-size">${N.map(({a:e,minus:t,plus:n})=>{let r=io(s,C.rot),i=e===`x`?r.w:r.h,a=e===`x`?`Across`:`Front to back`;return`<div class="sz-axis"><span class="lbl" id="sz-name-${e}">${a}</span><div class="step-row"><button type="button" class="ghost" data-sz="${e}" data-d="-1" aria-label="${a}: smaller"${t?``:` disabled`}>−</button><output id="sz-${e}" aria-labelledby="sz-name-${e}">${i}</output><button type="button" class="ghost" data-sz="${e}" data-d="1" aria-label="${a}: bigger"${n?``:` disabled`}>+</button></div></div>`}).join(``)}${N.filter(e=>!e.plus).map(e=>`<p class="muted sz-why" id="sz-why-${e.a}">${y1(ee(e.a))}</p>`).join(``)}${C.ref?.id?`<p class="muted sz-loose" id="sz-loose">A new size unlinks this bin from its saved bin.</p>`:``}</div>`:``;x.innerHTML=`<div class="lib-head"><h3>Selected</h3><button type="button" class="x" id="sel-close" aria-label="Back to the library">×</button></div><p class="sel-name"><b>${y1(l?.name??C.ref?.id??``)}</b> ${C.bin?.spec?`<span class="chip ver loose" id="ver-chip">not linked</span>`:`<span class="chip ver${g?` old`:``}" id="ver-chip">linked · v${C.ref?.version}${g?` · v${p.n} available`:``}</span>`}${s&&i.kind===`120`&&co(s,C.rot).includes(`left`)?` <span class="chip" id="sel-rotated" title="Turned so its half strip lies in the 120's half column; the label stays on the edge you chose">rotated to fit</span>`:``}</p>
        ${s?`<p class="sel-meta" id="sel-meta">${io(s,C.rot).w} × ${io(s,C.rot).h} · ${typeof s.height==`number`?`${s.height} mm`:s.height} · <span id="sel-place">${r(c(i.kind,{x:C.x,y:C.y,...io(s,C.rot)}))}</span>${C.rot?` · turned ${C.rot}°`:``}</p>`:``}
        ${te}
        ${v?`<p class="warn" id="ver-tall">v${p.n} is ${pe(p.bin.spec.height)} mm tall; the ${y1(t[i.kind].name)} takes ${_} mm.</p>`:``}
        ${u?`<div class="sel-look"><label>Name <input id="sel-name" value="${y1(u.name)}" aria-label="Bin name"></label>
          <span class="tints" role="radiogroup" aria-label="Tint">${Sd.map(e=>`<button type="button" class="tint${Ed(u)===e?` on`:``}" data-tint="${e}" role="radio" aria-checked="${Ed(u)===e}" title="${e}" style="background:${Cd[e].bg};border-color:${Cd[e].bd}"></button>`).join(``)}${m(Ed(u))}</span>${o?`<p class="muted sel-type-note" id="sel-type-note">Changes the saved bin and its ${gc(e,o.id)} linked bin${gc(e,o.id)===1?``:`s`}${x1(o.id)}.</p>`:``}</div>`:``}
        ${o&&o.versions.length>1?`<details id="ver-hist" open><summary>Versions · ${o.versions.length}</summary><ul class="hist">${k}</ul></details>`:``}
        <div class="row sel-actions">${g?`<button class="${v?`ghost`:`primary`}" id="upd">Update to v${p.n}</button>`:``}
        ${C.bin?.spec?`<button class="ghost" id="edit-loose">Edit in Workshop</button>`:`<button class="ghost" id="edit" aria-label="Open v${C.ref?.version} in Workshop" title="Open v${C.ref?.version} in Workshop">Edit v${C.ref?.version}</button>`}<button class="ghost" id="rot">Rotate</button><button class="ghost" id="dup">Duplicate</button><button class="ghost" id="del">Remove</button></div>`,a(`sel-close`).addEventListener(`click`,()=>{q=null,h()}),a(`rot`).addEventListener(`click`,()=>D());let ne=(e,t,n,r)=>{let i=C.ref.id,a=bl(`bin`);mp({binId:i,title:e,here:t,others:W.otherUses(i)},e=>{if(!e)return h();W.update(t=>r(fp(t,i,e,a,n)))})};n.querySelector(`#sel-name`)?.addEventListener(`change`,e=>{let t=e.target,n=t.value.trim();if(t.defaultValue=t.value,!n||n===u?.name)return void(f&&h());if(o)return ne(`Rename ${u.name}`,`This project gets its own copy of the bin, with the new name.`,!0,e=>{tc(e,Ed(H(e))),ec(e,n)});W.update(e=>{let t=e.cases.flatMap(e=>e.placements).find(e=>e.id===C.id);t?.bin&&(t.bin.tint=Ed({name:So(e,t).name,tint:t.bin.tint}),t.bin.name=n)})});let P=e=>ne(`New color for ${u.name}`,`This project gets its own copy, "${dp(u.name)}", in the new color.`,!1,t=>tc(t,e));for(let e of n.querySelectorAll(`#sel [data-tint]`))e.addEventListener(`click`,()=>{if(o)return Ed(u)===e.dataset.tint?void 0:P(e.dataset.tint);W.update(t=>{let n=t.cases.flatMap(e=>e.placements).find(e=>e.id===C.id);n?.bin&&(n.bin.tint=e.dataset.tint)})});let F=n.querySelector(`#tint-custom`),re=e=>{if(!F)return;let t=W.project.cases.flatMap(e=>e.placements),r=t.find(e=>e===C)??t.find(e=>e.id===C.id),i=r?.bin?void 0:W.project.library.find(e=>e.id===C.ref?.id);if(!(r?.bin||i)||(r?.bin?r.bin.tint:Es(i))===F.value)return;if(i&&W.otherUses(i.id).length){e.type===`change`&&P(F.value);return}d=!0;try{W.update(()=>{r?.bin?r.bin.tint=F.value:tc(i,F.value)})}finally{d=!1}for(let e of n.querySelectorAll(`#sel .tint`)){let t=e===F.parentElement;e.classList.toggle(`on`,t),e.dataset.tint&&e.setAttribute(`aria-checked`,String(t))}let a=lf(F.value);Object.assign(F.parentElement.style,{background:a.bg,borderColor:a.bd})};F?.addEventListener(`input`,re),F?.addEventListener(`change`,re),n.querySelector(`#edit-loose`)?.addEventListener(`click`,()=>{hF(i.id,C.id),location.hash=`#workshop`}),n.querySelector(`#edit`)?.addEventListener(`click`,()=>{C.ref?.id&&dF(C.ref?.id,C.ref?.version,{caseId:i.id,id:C.id}),location.hash=`#workshop`}),n.querySelector(`#upd`)?.addEventListener(`click`,()=>E((e,t)=>{let n=e.placements[q],r=t.library.find(e=>e.id===n?.ref?.id);n?.ref&&r&&(n.ref.version=Ts(r).n)}));for(let e of n.querySelectorAll(`#sel [data-sz]`))e.addEventListener(`click`,()=>{let t=N.find(t=>t.a===e.dataset.sz),n=e.dataset.d===`1`?t?.plus:t?.minus;n&&q!==null&&(ae(q,n),document.querySelector(`#sel [data-sz="${e.dataset.sz}"][data-d="${e.dataset.d}"]:not([disabled])`)?.focus())});a(`dup`).addEventListener(`click`,()=>(E((e,t)=>{let n=e.placements[q],r=n&&bo(t.library,n),i=r&&ts(t.library,e,r,n.rot);n&&i?(e.placements.push({...structuredClone(n),...i,id:ba()}),q=e.placements.length-1):S1(`No free spot for a copy in this case.`)}),void 0)),a(`del`).addEventListener(`click`,()=>O())}else C||(x.innerHTML=``);x.hidden=!C,a(`lib-drawer`).hidden=!!C||p1;let w=o.filter(t=>!i||t.caseId===i.id||!e.cases.some(e=>e.id===t.caseId));a(`layout-issues`).innerHTML=w.map(e=>`<li class="${e.level}">${y1(e.message)}</li>`).join(``)||(i?`<li class="ok">No problems in ${y1(U(e,i))}.</li>`:``);for(let e of _1)e()},v=0,y=null,b=(e,t,n)=>{let r=y?.id===e&&t===y.n+1;if(y={id:e,n:t},!r||matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let i=o.querySelector(`g.bin[data-i="${t-1}"] .bin-draw > path:nth-of-type(2)`);if(!i)return;let a=`${i.getTotalLength()*n}`;i.animate([{strokeDasharray:a,strokeDashoffset:a},{strokeDasharray:a,strokeDashoffset:`0`}],200)},x=e=>o.getBoundingClientRect().width>0?o.getBoundingClientRect().width/e:l1;function S(e,r,s){if(!r){o.setAttribute(`viewBox`,`0 0 300 80`),o.style.removeProperty(`max-width`),o.innerHTML=``,o.style.display=`none`,a(`grid-empty`).hidden=!1,a(`board-title`).textContent=``,a(`board-foot`).textContent=``,n.querySelector(`.board`).classList.add(`empty`),v=0;return}o.style.display=``,a(`grid-empty`).hidden=!0,n.querySelector(`.board`).classList.remove(`empty`);let c=t[r.kind],{W:l,H:u,gx:d,gy:f}=oh(r.kind);o.setAttribute(`viewBox`,`0 0 ${l} ${u}`),o.style.maxWidth=`${Math.round(l*c1)}px`;let p=v=x(l);o.dataset.lod=ah(p);let m=i(c.kind),h=r.placements.reduce((t,n)=>{let r=wo(e.library,n);return t+(r?r.w*r.h:0)},0),g=c.cellsX*c.cellsY,_=r.placements.length;a(`cap-handle`).hidden=!c.handleEdge;let y=C(e,r),S=n.querySelector(`#case-name:focus`),T=document.createElement(`template`);T.innerHTML=`<span class="bt-left"><input id="case-name" class="case-name" maxlength="80" aria-label="Case name" title="Click to rename this case" spellcheck="false" autocomplete="off"><b> · ${y1(c.name)}</b> · ${c.cellsX} × ${c.cellsY} · ${m}${y?`<span class="bt-note">${y1(y)}</span>`:``}</span><span id="fill">${+h.toFixed(2)} of ${g} cells filled</span>`;let E=a(`board-title`);if(S&&S.dataset.for===r.id){let e=S.parentElement,t=T.content.querySelector(`.bt-left`);for(;S.nextSibling;)S.nextSibling.remove();for(let n of[...t.childNodes].slice(1))e.append(n);E.querySelector(`#fill`)?.replaceWith(T.content.querySelector(`#fill`))}else{E.replaceChildren(...T.content.childNodes);let t=a(`case-name`);t.value=U(e,r),t.dataset.for=r.id,le(t)}let D=[...new Map(r.placements.map(e=>[`${e.ref?.id}@${e.ref?.version}`,e])).values()].reduce((t,n)=>{let r=bo(e.library,n);return t+(r?vp(r):0)},0);T1&&T1.sig!==E1(e,T1.id)&&(T1=null);let O=T1?`<div class="undo-bar" id="undo-bar" role="status">${T1.text.startsWith(`Unlinked`)?i0:``}<span>${y1(T1.text)}</span>${T1.snap||T1.before?`<button type="button" class="ghost link-btn" id="bar-undo">Undo</button>`:``}<button type="button" class="x" id="bar-x" aria-label="Dismiss">×</button></div>`:``;a(`board-foot`).innerHTML=(O||`<div class="legend" id="legend"><span class="lg-label"></span> label bar <span class="lg-div"></span> dividers <span class="lg-link"></span> linked to a saved bin · no mark: not linked</div>`)+`<span class="bf-right" id="board-est">${_} bin${_===1?``:`s`}${_?` · export ${bp(D)}`:``}</span>`;let k=new Set(s.filter(e=>e.caseId===r.id&&e.placement!==void 0&&e.level===`block`).map(e=>e.placement)),A=new Set(s.filter(e=>e.caseId===r.id&&e.placement!==void 0&&e.level===`warn`).map(e=>e.placement));o.innerHTML=dh(r.kind,p)+`<g class="bins" transform="translate(${d} ${f})">${w(e,r,k,A,p)}</g>`,b(r.id,_,p)}function C(e,t){let n=t.placements.filter(t=>{let n=e.library.find(e=>e.id===t.ref?.id);return n&&Ts(n).n>(t.ref?.version??0)}).length;return n===0?``:` · ${n} bin${n===1?` has`:`s have`} a newer version`}function w(e,n,r,i,a){let o=t[n.kind],s=``,c=``,l=``;return n.placements.forEach((t,u)=>{let d=wo(e.library,t),f=bo(e.library,t);if(!d||!f)return;let p={x:d.x*52,y:(o.cellsY-d.y-d.h)*52,w:d.w*52,h:d.h*52},m=gf(p),h=So(e,t),g=(f.labels?oe(f):f.labelText)||h?.name||``,_=fo(n.kind,f,t.rot),v=[`bin`,u===q?`sel`:``,r.has(u)?`bad`:i.has(u)?`warn`:``].join(` `);s+=`<g class="${v}" data-i="${u}"><rect class="hit" x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" fill="transparent"/>`+Tf(_,p,t.rot,{name:g,size:xo(f),labelText:oe(f),pxPerMm:a,tint:h?Ed({name:h.name,tint:h.tint}):void 0,tooTall:pe(f.height)>o.maxBinHeightMm+1e-6,id:`b${u}`});let y=wf(_,p,t.rot),b=to(I(_)[0]?.face??_.labelEdge,t.rot),x=15/a,S=4/a,C=y&&b===`left`?y.x+y.w+S:m.x+S,w=(y&&b===`front`?y.y:m.y+m.h)-x-S,E=!0;if(o.halfColumn&&co(f,t.rot).includes(`left`)&&a>=.9&&m.w*a>=60&&m.h*a>=50){let e=52/a;s+=`<g class="rotated-tag"><rect x="${C}" y="${w}" width="${e}" height="${x}" rx="${x/2}" style="fill:var(--tag-bg)"/><text x="${C+e/2}" y="${w+x/2}" font-size="${10/a}" font-weight="600" style="fill:var(--tag-ink)" text-anchor="middle" dominant-baseline="central">rotated</text></g>`,w-=x+3/a,E=!1}let D=e.library.find(e=>e.id===t.ref?.id);if(D&&Ts(D).n>(t.ref?.version??0)&&a>=.9){let e=`v${t.ref?.version} · v${Ts(D).n} available`,n=`v${t.ref?.version} → v${Ts(D).n}`,r=y&&(b===`left`||b===`right`)?y.w*a:0,i=m.w*a-8-r,c=i-(E?(pe(f.height)>o.maxBinHeightMm+1e-6?36:26)+9:0),l=c>=22,u=l?c:i,d=u>=92?e:u>=46?n:`v${Ts(D).n}`,p=Math.min(d===e?92:d===n?46:22,u)/a;l||(w-=x+3/a),s+=`<g class="outdated"><title>${e}</title><rect x="${C}" y="${w}" width="${p}" height="${x}" rx="${x/2}" style="fill:var(--tag-bg)"/><text x="${C+p/2}" y="${w+x/2}" font-size="${10/a}" font-weight="600" style="fill:var(--tag-ink)" text-anchor="middle" dominant-baseline="central">${d}</text></g>`}else if(D&&a>=.9){let e=16/a,n=1/a,r=C+e/2,i=w+x-e/2;s+=`<g class="link-mark"><title>Linked to ${y1(H(D).name)} v${t.ref?.version}</title><circle cx="${r}" cy="${i}" r="${e/2}" fill="#fff" stroke="rgba(24,32,46,.25)" stroke-width="${n}"/><g transform="translate(${r-5*n} ${i-5*n}) scale(${n})" fill="none" stroke="#18202E" stroke-width="1.4" stroke-linecap="round"><path d="M4.2 5.8 5.8 4.2M3.6 4.6 2.4 5.8a1.8 1.8 0 0 0 2.5 2.5l1.2-1.2M6.4 5.4 7.6 4.2a1.8 1.8 0 0 0-2.5-2.5L3.9 2.9"/></g></g>`}s+=`</g>`,u===q&&(c=ep(p,a)+(P?``:T(p,a))),L?.moved&&L.i===u&&(l=Ef(f,p,t.rot,!r.has(u),a,ei(f)?.plan?.baseRings))}),s+l+c}function T(e,t){let n=22/t,r=8/t,i=gf(e),a=[[`left`,i.x-r/2,i.y+i.h/2-n/2,r,n],[`right`,i.x+i.w-r/2,i.y+i.h/2-n/2,r,n],[`back`,i.x+i.w/2-n/2,i.y-r/2,n,r],[`front`,i.x+i.w/2-n/2,i.y+i.h-r/2,n,r]],o=``;if(matchMedia(`(max-width: 900px), (pointer: coarse)`).matches){let e=44/t,n=t=>Math.min(e,t/2);o=a.map(([t])=>{let r=t===`left`||t===`right`,a=n(r?i.h:i.w),o=t===`left`?i.x:t===`right`?i.x+i.w:i.x+i.w/2,s=t===`back`?i.y:t===`front`?i.y+i.h:i.y+i.h/2,c=Math.min(e,(r?i.w:i.h)/2),l=r?c:a,u=r?a:c;return`<rect class="rz rz-hit" data-edge="${t}" x="${o-l/2}" y="${s-u/2}" width="${l}" height="${u}" fill="transparent"/>`}).join(``)}let s=5/t,c=[[`left`,`back`,i.x,i.y],[`right`,`back`,i.x+i.w,i.y],[`left`,`front`,i.x,i.y+i.h],[`right`,`front`,i.x+i.w,i.y+i.h]],l=matchMedia(`(max-width: 900px), (pointer: coarse)`).matches?c.map(([e,n,r,a])=>{let o=Math.min(44/t,Math.min(i.w,i.h)/2.5);return`<rect class="rzc rzc-hit" data-edge="${e}" data-edge2="${n}" x="${r-o/2}" y="${a-o/2}" width="${o}" height="${o}" fill="transparent"/>`}).join(``):``;return`<g class="rz-handles" aria-hidden="true">${c.map(([e,n,r,i])=>`<circle class="rzc rzc-dot" data-edge="${e}" data-edge2="${n}" cx="${r}" cy="${i}" r="${s}" stroke-width="${1.5/t}" style="fill:var(--handle-fill);stroke:var(--sel);cursor:${e===`left`==(n===`back`)?`nwse`:`nesw`}-resize"/>`).join(``)}${l}${o}${a.map(([e,n,i,a,o])=>`<rect class="rz" data-edge="${e}" x="${n}" y="${i}" width="${a}" height="${o}" rx="${r/2}" stroke-width="${1.5/t}" style="fill:var(--handle-fill);stroke:var(--sel);cursor:${e===`left`||e===`right`?`ew`:`ns`}-resize"/>`).join(``)}</g>`}let E=e=>W.update(t=>{let n=s(t);n&&e(n,t)});function D(){E((e,n)=>{let r=e.placements[q],i=r&&bo(n.library,r);if(!r||!i)return;r.rot=function(e,n,r){return(r+(t[e].halfColumn&&lo(n,r)?180:90))%360}(e.kind,i,r.rot);let a=wo(n.library,r);if(!mo(e.kind,i,r.rot,r.x,r.y)||!Eo(a,e.kind)){let t=ho(e.kind,i,r.rot,r.x,r.y);t&&Object.assign(r,t)}})}function O(){let e=s(W.project),t=e?.placements[q];if(!e||!t)return;let n=t.bin?.spec?e0(W.project,e.id,t.id):null,r=t.bin?.spec&&io(t.bin?.spec,t.rot);E(e=>{e.placements.splice(q,1),q=null}),n&&r&&(t0(`Removed ${r.w} × ${r.h}.`,e.id,t.id,n),h())}function k(e){S1(``),E((t,n)=>{let r=n.library.find(t=>t.id===e),i=r.versions[r.versions.length-1],a=ns(t.kind,i.bin.spec);if(a)return S1(`${H(r).name} ${a}`);let o=es(n.library,t,i.bin.spec);o?(t.placements.push({id:ba(),ref:{id:e,version:i.n},...o}),q=t.placements.length-1):S1(`${H(r).name} does not fit in the free space of this case.`)})}n.addEventListener(`click`,e=>{let t=e.target.closest(`.lidmap .cd-spot`),n=e.target.closest(`[data-lid-set],[data-lid-cancel]`);if(t||n){let e=t?Number(t.dataset.spot):f1;if(t&&t.classList.contains(`filled`))f1=null,E(t=>{let n=u(t);n[e]=null,t.lidSpots=n});else if(t)f1=f1===e?null:e,h();else if(n.dataset.lidSet&&e!==null){let t=n.dataset.lidSet;f1=null,E((n,r)=>{g(r,t,n.id,e)})}else f1=null,h();return}let r=e.target.closest(`[data-add-case],[data-case],[data-del-case],[data-place],[data-edit],[data-del-bin]`);if(!r)return;let i=r.dataset;if(i.addCase){let e=bl(`case`);W.update(t=>{t.cases.push({id:e,kind:i.addCase,placements:[]})}),d1=e,q=null,h()}else if(i.case)d1=i.case,f1=q=null,h();else if(i.delCase){let e=W.project,t=e.cases.find(e=>e.id===i.delCase);t&&(!t.placements.length||confirm(`Remove ${U(e,t)} and its ${t.placements.length} bins?`))&&W.update(e=>{_(e,i.delCase)})}else i.place?k(i.place):i.edit?(dF(i.edit),location.hash=`#workshop`):i.delBin&&!W.deleteBin(i.delBin)&&h()}),a(`quick-add`).addEventListener(`submit`,e=>{e.preventDefault();let t=new FormData(e.target),n=ro(Number(t.get(`x`))),r=ro(Number(t.get(`y`)));if(!(n>=.5&&n<=8&&r>=.5&&r<=8))return S1(`Footprint must be 0.5 to 8 cells.`);A(n,r)}),a(`size-palette`).addEventListener(`click`,e=>{let t=e.target.closest(`[data-size]`);if(!t)return;let[n,r]=t.dataset.size.split(`x`).map(Number);A(n,r)});function A(e,t){S1(``),s(W.project)&&E((n,r)=>{let i=o0(e,t),a=ns(n.kind,i.bin.spec);if(a)return S1(`${e} × ${t} ${a}`);let o=es(r.library,n,i.bin.spec);if(o){let e=ba();n.placements.push({id:e,...i,...o}),q=n.placements.length-1,s0(n.id,e,i.bin.spec)}else S1(`A ${e} × ${t} bin does not fit in the free space of this case.`)})}let j=null,M=null;e.addEventListener(`dragstart`,e=>{let t=e.target,n=t.closest(`[data-size]`),r=t.closest(`li.lib-card[data-bin]`);if(!n&&!r)return;j=n?{size:n.dataset.size.split(`x`).map(Number)}:{bin:r.dataset.bin},e.dataTransfer?.setData(`text/plain`,n?`size:${n.dataset.size}`:`bin:${r.dataset.bin}`),e.dataTransfer&&(e.dataTransfer.effectAllowed=`copy`),(n??r).classList.add(`dragging`);let i=N(),a=j.bin?W.project.library.find(e=>e.id===j.bin):void 0;if(i&&e.dataTransfer?.setDragImage){let t=a?Ed(H(a)):`gray`,n=lf(t),r=document.createElement(`div`);r.className=`drag-img`,r.style.cssText=`background:${n.bg};border-color:${n.bd};color:${n.ink}`,r.innerHTML=`<b>${y1(a?H(a).name:`New bin`)}</b><span${Td(t)?` style="color:inherit"`:``}>${i.footprintX} × ${i.footprintY}</span>`,document.body.append(r),e.dataTransfer.setDragImage(r,24,18),setTimeout(()=>r.remove(),0)}}),e.addEventListener(`dragend`,e=>{e.target.closest?.(`.dragging`)?.classList.remove(`dragging`),j=null,ee()});let N=()=>{if(!j)return null;if(j.size)return{footprintX:j.size[0],footprintY:j.size[1]};let e=W.project.library.find(e=>e.id===j.bin);return e?e.versions[e.versions.length-1].bin.spec:null};function ee(){M=null,o.querySelector(`#drop-ghost`)?.remove()}function te(e,n){let r=W.project,i=s(r),a=t[i.kind],o=se(e),c=i.placements.map(e=>wo(r.library,e)).filter(e=>!!e),l=null,u=vo(i.kind,n,[0,180,90,270]),d=ss(i.kind,n,c,o,u.flat());if(d)return{x:d.x,y:d.y,rot:d.rot,valid:!0,trim:[d.footprintX,d.footprintY]};for(let e of u){for(let t of e){let{w:e,h:r}=io(n,t),s=o.x-e/2,u=o.y-r/2;for(let o=0;o+r<=a.cellsY+1e-6;o+=.5)for(let d=0;d+e<=a.cellsX+1e-6;d+=.5){let a=Math.hypot(d-s,o-u)+(t%180?.3:t?.05:0);if(a>1.5||l&&a>=l.d)continue;let f={x:d,y:o,w:e,h:r};mo(i.kind,n,t,d,o)&&!c.some(e=>To(f,e))&&(l={x:d,y:o,rot:t,d:a})}}if(l)break}if(l)return{x:l.x,y:l.y,rot:l.rot,valid:!0};let{w:f,h:p}=io(n,0);return{x:Math.min(Math.max(ro(o.x-f/2),0),a.cellsX-f),y:Math.min(Math.max(ro(o.y-p/2),0),a.cellsY-p),rot:0,valid:!1}}o.addEventListener(`dragover`,e=>{let t=N(),n=s(W.project);if(!t||!n)return;e.preventDefault(),e.dataTransfer&&(e.dataTransfer.dropEffect=`copy`);let r=`height`in t&&ns(n.kind,t)?{...te(e,t),valid:!1,trim:void 0,tall:!0}:te(e,t);M&&M.x===r.x&&M.y===r.y&&M.rot===r.rot&&M.valid===r.valid&&String(M.trim)===String(r.trim)||(M=r,ne(r.trim?{...t,footprintX:r.trim[0],footprintY:r.trim[1]}:t,r))});function ne(e,n){let r=s(W.project);if(!r)return;let i=io(e,n.rot),a=t[r.kind],c={x:n.x*52,y:(a.cellsY-n.y-i.h)*52,w:i.w*52,h:i.h*52},l=gf(c),u=v,d=n.tall?`Too tall for this case`:n.valid?n.trim?`Trims to ${i.w} × ${i.h}`:`Fits · drop here`:`No room here`,f=`<text x="${l.x+l.w/2}" y="${l.y+14/u}" font-size="${12/u}" font-weight="700" fill="${n.valid?`#1d6b45`:`#b42318`}" stroke="#fff" stroke-width="${3/u}" paint-order="stroke" text-anchor="middle" dominant-baseline="central">${d}</text>`,p={...`height`in e?e:Cs(e.footprintX,e.footprintY),footprintX:e.footprintX,footprintY:e.footprintY},m=ei(p)?.plan?.baseRings;!m&&n.valid&&mi(p).then(()=>{M===n&&ne(e,n)}),o.querySelector(`#drop-ghost`)?.remove(),o.querySelector(`g.bins`)?.insertAdjacentHTML(`beforeend`,`<g id="drop-ghost" class="${n.valid?`valid`:`blocked`}${n.trim?` trim`:``}" data-size="${i.w}x${i.h}">${Ef(e,c,n.rot,n.valid,u,m)}${f}</g>`)}o.addEventListener(`dragleave`,e=>{o.contains(e.relatedTarget)||ee()}),o.addEventListener(`drop`,e=>{e.preventDefault();let t=j,n=M;if(j=null,ee(),t&&n){if(n.tall&&t.bin){let e=W.project.library.find(e=>e.id===t.bin);return S1(`${e?H(e).name:`This bin`} ${ns(s(W.project).kind,Ts(e).bin.spec)}`)}if(!n.valid)return S1(`No room there: drop on a green spot.`);if(S1(``),n.trim&&t.bin){let e=structuredClone(W.project.cases),r=``;E((e,i)=>{let a=a0(i,{binId:t.bin},n.trim[0],n.trim[1]);a&&(r=a.bin.name,e.placements.push({id:ba(),...a,rot:n.rot,x:n.x,y:n.y}),q=e.placements.length-1)}),r&&w1(`Trimmed to ${n.trim[0]} × ${n.trim[1]} to fill the half space: this ${r} is no longer linked; the saved bin did not change.`,e)}else E((e,r)=>{if(!t.bin){let r=ba(),i=o0(...n.trim??t.size);e.placements.push({id:r,...i,rot:n.rot,x:n.x,y:n.y}),q=e.placements.length-1,s0(e.id,r,i.bin.spec);return}let i=r.library.find(e=>e.id===t.bin);i&&(e.placements.push({id:ba(),ref:{id:i.id,version:i.versions[i.versions.length-1].n},rot:n.rot,x:n.x,y:n.y}),q=e.placements.length-1)})}});let P=null,F=e=>({x:e.x,y:e.y,...io(e.spec,e.rot)}),re=e=>{o.querySelector(`#rz-ghost`)?.remove();let n=W.project,r=s(n);if(!P||!r)return;let i=t[r.kind],a=v,c=e=>gf({x:e.x*52,y:(i.cellsY-e.y-e.h)*52,w:e.w*52,h:e.h*52}),l=(e,t,n=``)=>`<rect class="rz-halo" x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" style="fill:none;stroke:var(--sel-halo)" stroke-width="${t/a}"${n&&` stroke-dasharray="${n}"`}/>`,u=c(F(P.q0)),d=c(F(P.res)),f=io(P.res.spec,P.res.rot),p=e?n1(r.kind,P.res,P.edge,P.others):null,m=typeof p==`number`?r.placements[P.idx[p]]:void 0,h=`${f.w} × ${f.h} · ${Math.round(f.w*52)} × ${Math.round(f.h*52)} mm`,g=``;if(m){h+=` · stops at ${So(n,m)?.name??`a bin`}`;let e=c(P.others[p]);g=`<rect class="rz-stop" x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" style="fill:none;stroke:var(--on-bin-warn)" stroke-width="${2/a}"/>`,g=l(e,6)+g}let _=P.res.spec.footprintX*52,y=P.res.spec.footprintY*52,b=n.settings;_<=b.bedX&&y<=b.bedY||_<=b.bedY&&y<=b.bedX||(h+=` · bigger than your print bed`);let x=16/a,S=(h.length*6.4+14)/a;o.querySelector(`g.bins`)?.insertAdjacentHTML(`beforeend`,`<g id="rz-ghost" data-size="${f.w}x${f.h}">`+l(u,3.25,`${4/a} ${3/a}`)+`<rect x="${u.x}" y="${u.y}" width="${u.w}" height="${u.h}" style="fill:none;stroke:var(--on-bin-muted)" stroke-width="${1.25/a}" stroke-dasharray="${4/a} ${3/a}"/>`+l(d,6)+`<rect class="rz-new" x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" style="fill:var(--sel);stroke:var(--sel)" fill-opacity=".12" stroke-width="${2/a}"/>${g}<g class="rz-tag"><rect x="${d.x+d.w/2-S/2}" y="${d.y+d.h/2-x/2}" width="${S}" height="${x}" rx="${x/2}" style="fill:var(--tag-bg)"/><text x="${d.x+d.w/2}" y="${d.y+d.h/2}" font-size="${11/a}" style="fill:var(--tag-ink)" text-anchor="middle" dominant-baseline="central">${y1(h)}</text></g></g>`)},ie=e=>{let t=P;if(P=null,!t)return;let n=t.res.x===t.q0.x&&t.res.y===t.q0.y&&t.res.rot===t.q0.rot&&JSON.stringify(t.res.spec)===JSON.stringify(t.q0.spec);!e||n?h():ae(t.i,t.res)},ae=(e,t)=>{let n=s(W.project),r=n?.placements[e],i=r?.id;if(!n||!r||!i)return;let a=e0(W.project,n.id,i),o=T1&&T1.id===i&&T1.sig===E1(W.project,i)?T1.text:``;if(r.ref&&JSON.stringify(t.spec)!==JSON.stringify(bo(W.project.library,r))){let e=_c(W.project,[r.ref.id]),o=So(W.project,r)?.name??``,s=r.ref.version;s1(n.id,i,t.spec,`Resize`,(r,c)=>{r?(c&&(e.added=[c.id]),E(e=>{let n=e.placements.find(e=>e.id===i);n&&Object.assign(n,{x:t.x,y:t.y,rot:t.rot}),q=e.placements.findIndex(e=>e.id===i)}),n0(r===`this`?`Unlinked from ${o} v${s}. Only this bin changed; the saved bin did not.`:r===`new`?`Resized ${o}: a new version, this bin moved to it.`:c?`Resized ${o}: this project now uses its own copy, "${c.name}".`:`Resized ${o}: v${s} updated for every bin on it.`,n.id,i,a,e)):h()})}else E(n=>{let r=n.placements[e];r&&(r.bin&&(r.bin.spec=t.spec),Object.assign(r,{x:t.x,y:t.y,rot:t.rot}),q=e)}),o?(t0(o,n.id,i,a),h()):T1=null},L=null,se=e=>{let n=new DOMPoint(e.clientX,e.clientY).matrixTransform(o.getScreenCTM().inverse()),r=s(W.project).kind,i=t[r],{gx:a,gy:c}=oh(r);return{x:(n.x-a)/52,y:i.cellsY-(n.y-c)/52}};a(`board-foot`).addEventListener(`click`,e=>{let t=e.target.closest(`button`);t?.id===`bar-undo`?r0():t?.id===`bar-x`&&(T1=null,h())}),o.addEventListener(`pointerdown`,e=>{let t=e.target.closest(`.rz, .rzc`),n=s(W.project);if(t&&n&&q!==null){let r=W.project,i=n.placements[q],a=i&&bo(r.library,i);if(!i||!a)return;let s=[],c=n.placements.flatMap((e,t)=>{let n=t!==q&&wo(r.library,e);return n&&s.push(t),n?[n]:[]}),l={spec:a,x:i.x,y:i.y,rot:i.rot};P={i:q,edge:t.dataset.edge,edge2:t.dataset.edge2,q0:l,others:c,idx:s,res:l},e.preventDefault(),e.stopPropagation(),o.setPointerCapture(e.pointerId),o.focus({preventScroll:!0}),o.querySelector(`.rz-handles`)?.remove(),re(!1);return}let r=e.target.closest(`g.bin`),i=s(W.project);if(!r||!i){q!==null&&(q=null,h());return}let a=Number(r.dataset.i),c=i.placements[a],l=se(e);L={i:a,dx:l.x-c.x,dy:l.y-c.y,moved:!1,from:{x:c.x,y:c.y,rot:c.rot}},q=a,e.preventDefault(),o.setPointerCapture(e.pointerId),o.focus({preventScroll:!0}),h()}),o.addEventListener(`pointermove`,e=>{if(P){let t=s(W.project),n=se(e),r=P.edge===`left`||P.edge===`right`?n.x:n.y;if(!t)return;P.res=t1(t.kind,P.q0,P.edge,r,P.others),P.edge2&&(P.res=t1(t.kind,P.res,P.edge2,P.edge2===`left`||P.edge2===`right`?n.x:n.y,P.others));let i=F(P.res),a={left:i.x,right:i.x+i.w,front:i.y,back:i.y+i.h}[P.edge],o=P.edge===`left`||P.edge===`front`?-1:1;re((r-a)*o>.4);return}if(!L)return;let t=se(e),n=ro(t.x-L.dx),r=ro(t.y-L.dy),i=s(W.project),a=i?.placements[L.i];if(!i||!a)return;let c=bo(W.project.library,a),l=i.placements.flatMap((e,t)=>{let n=t!==L.i&&wo(W.project.library,e);return n?[n]:[]}),u=c&&ss(i.kind,c,l,t,[a.rot,(a.rot+180)%360,(a.rot+90)%360,(a.rot+270)%360]);if(u){let e=L.trim;if(L.trim={x:u.x,y:u.y,rot:u.rot,size:[u.footprintX,u.footprintY]},L.moved=!0,a.x!==L.from.x||a.y!==L.from.y||a.rot!==L.from.rot)E(e=>{Object.assign(e.placements[L.i],L.from)});else if(e&&e.x===u.x&&e.y===u.y&&e.rot===u.rot&&o.querySelector(`#drop-ghost`))return;ne({footprintX:u.footprintX,footprintY:u.footprintY},{x:u.x,y:u.y,rot:u.rot,valid:!0,trim:[u.footprintX,u.footprintY]})}else L.trim&&(L.trim=void 0,o.querySelector(`#drop-ghost`)?.remove()),(a.x!==n||a.y!==r)&&(L.moved=!0,E((e,t)=>{let i=e.placements[L.i],a=bo(t.library,i),o=a&&_o(e.kind,a,i.rot,n,r);o&&(i.x=o.x,i.y=o.y,i.rot=o.rot)}))});let ce=e=>{if(P){ie(e.type===`pointerup`);return}let t=L;if(L=null,!t?.moved)return;if(t.trim){o.querySelector(`#drop-ghost`)?.remove();let e=t.trim,n=structuredClone(W.project.cases),r=``;E((n,i)=>{let a=n.placements[t.i],o=a&&a0(i,a,e.size[0],e.size[1]);a&&o&&(n.placements[t.i]={id:a.id,...o,x:e.x,y:e.y,rot:e.rot},r=o.bin.name)}),r&&w1(`Trimmed to ${io({footprintX:e.size[0],footprintY:e.size[1]},e.rot).w} × ${io({footprintX:e.size[0],footprintY:e.size[1]},e.rot).h} to fill the half space: this ${r} is no longer linked; the saved bin did not change.`,n);return}let n=W.project,r=s(n),i=r?.placements[t.i],a=i&&wo(n.library,i);r&&a&&r.placements.some((e,r)=>{let i=r!==t.i&&wo(n.library,e);return!!i&&To(a,i)})?E(e=>{let n=e.placements[t.i];n&&Object.assign(n,t.from),S1(`That spot is taken: the bin went back.`)}):h()};function le(e){e.size=Math.max(5,Math.min(28,e.value.length+1))}n.addEventListener(`input`,e=>{let t=e.target;t.id===`case-name`&&le(t)});let ue=()=>n.querySelector(`#case-name`),R=e=>{let t=e.dataset.for,n=W.project,r=n.cases.find(e=>e.id===t);if(!r)return;let i=U(n,r),a=e.value.trim().slice(0,80)||i;a!==i&&W.update(e=>{let n=e.cases.find(e=>e.id===t);n&&(a===as(e,n)?delete n.name:n.name=a)}),e.value=U(W.project,W.project.cases.find(e=>e.id===t)??r),le(e)};n.addEventListener(`mousedown`,e=>{let t=e.target.closest(`#case-name`);t&&e.button===0&&document.activeElement!==t&&(e.preventDefault(),t.focus())}),n.addEventListener(`focusin`,e=>{let t=e.target;t.id===`case-name`&&(t.select(),t.dataset.was=t.value)}),n.addEventListener(`focusout`,e=>{let t=e.target;t.id===`case-name`&&R(t)}),n.addEventListener(`keydown`,e=>{let t=e.target;t.id===`case-name`&&(e.stopPropagation(),e.key!==`Enter`&&e.key!==`Escape`||e.isComposing||(e.preventDefault(),e.key===`Escape`&&(t.value=t.dataset.was??t.value),t.blur()))}),addEventListener(`pagehide`,()=>{let e=ue();e&&n.isConnected&&(R(e),W.flush())}),o.addEventListener(`pointerup`,ce),o.addEventListener(`pointercancel`,ce),o.addEventListener(`keydown`,e=>{if(P){e.key===`Escape`&&(e.preventDefault(),ie(!1));return}if(q===null)return;let t=oo(),n={ArrowLeft:[-t,0],ArrowRight:[t,0],ArrowUp:[0,t],ArrowDown:[0,-t]};if(n[e.key]){e.preventDefault();let[t,r]=n[e.key];E((e,n)=>{let i=e.placements[q],a=i&&bo(n.library,i);if(!i||!a)return;let o=i.x+t,s=i.y+r;if(Eo({x:o,y:s,...io(a,i.rot)},e.kind)&&mo(e.kind,a,i.rot,o,s))i.x=o,i.y=s;else{let t=go(e.kind,a,i.rot,o,s);t&&!mo(e.kind,a,i.rot,i.x,i.y)&&Object.assign(i,t)}})}else e.key===`r`||e.key===`R`?D():(e.key===`Delete`||e.key===`Backspace`)&&(e.preventDefault(),O())});let de=new ResizeObserver(()=>{let e=s(W.project);if(!e||!o.isConnected)return;let t=x(oh(e.kind).W);(Math.abs(t-v)>.02*v||ah(t)!==o.dataset.lod)&&h()});de.observe(o);let fe=W.id,z=W.subscribe(()=>{if(!n.isConnected||!o.isConnected)return de.disconnect(),z();let e=document.activeElement;if(e instanceof HTMLInputElement&&e.id===`sel-name`&&e.value!==e.defaultValue&&W.id===fe)return void(f=!0);f=!1,h()});h()}var u0={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},d0={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},f0=1e3,p0=1001,m0=1002,h0=1003,g0=1004,_0=1005,v0=1006,y0=1007,b0=1008,x0=1009,S0=1010,C0=1011,w0=1012,T0=1013,E0=1014,ev=1015,tv=1016,nv=1017,rv=1018,iv=1020,av=35902,ov=1021,sv=1022,cv=1023,lv=1024,uv=1025,dv=1026,fv=1027,pv=1028,mv=1029,hv=1030,gv=1031,_v=1033,vv=33776,yv=33777,bv=33778,xv=33779,Sv=35840,Cv=35841,wv=35842,Tv=35843,Ev=36196,ey=37492,ty=37496,ny=37808,ry=37809,iy=37810,ay=37811,oy=37812,sy=37813,cy=37814,ly=37815,uy=37816,dy=37817,fy=37818,py=37819,my=37820,hy=37821,gy=36492,_y=36494,vy=36495,yy=36283,by=36284,xy=36285,Sy=36286,Cy=2300,wy=2301,Ty=2302,Ey=2400,e2=2401,t2=2402,n2=3200,r2=3201,i2=`srgb`,a2=`srgb-linear`,o2=`linear`,s2=`srgb`,c2=7680,l2=35044,u2=2e3,d2=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let n=this._listeners[e];if(n!==void 0){let e=n.indexOf(t);e!==-1&&n.splice(e,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let n=t.slice(0);for(let t=0,r=n.length;t<r;t++)n[t].call(this,e);e.target=null}}},f2=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),p2=1234567,m2=Math.PI/180,h2=180/Math.PI;function g2(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(f2[e&255]+f2[e>>8&255]+f2[e>>16&255]+f2[e>>24&255]+`-`+f2[t&255]+f2[t>>8&255]+`-`+f2[t>>16&15|64]+f2[t>>24&255]+`-`+f2[n&63|128]+f2[n>>8&255]+`-`+f2[n>>16&255]+f2[n>>24&255]+f2[r&255]+f2[r>>8&255]+f2[r>>16&255]+f2[r>>24&255]).toLowerCase()}function J(e,t,n){return Math.max(t,Math.min(n,e))}function _2(e,t){return(e%t+t)%t}function v2(e,t,n){return(1-n)*e+n*t}function y2(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/0xffffffff;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/0x7fffffff,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`Invalid component type.`)}}function b2(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*0xffffffff);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*0x7fffffff);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`Invalid component type.`)}}var x2={DEG2RAD:m2,RAD2DEG:h2,generateUUID:g2,clamp:J,euclideanModulo:_2,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:v2,damp:function(e,t,n,r){return v2(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(_2(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(p2=e);let t=p2+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*m2},radToDeg:function(e){return e*h2},isPowerOfTwo:function(e){return!(e&e-1)&&e!==0},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log(e)/Math.LN2)},floorPowerOfTwo:function(e){return 2**Math.floor(Math.log(e)/Math.LN2)},setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:console.warn(`THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:b2,denormalize:y2},Y=class e{constructor(t=0,n=0){e.prototype.isVector2=!0,this.x=t,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=J(this.x,e.x,t.x),this.y=J(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=J(this.x,e,t),this.y=J(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(J(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(J(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},S2=class e{constructor(t,n,r,i,a,o,s,c,l){e.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(C2.makeScale(e,t)),this}rotate(e){return this.premultiply(C2.makeRotation(-e)),this}translate(e,t){return this.premultiply(C2.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},C2=new S2;function w2(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function T2(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function E2(){let e=T2(`canvas`);return e.style.display=`block`,e}var e4={};function t4(e){e in e4||(e4[e]=!0,console.warn(e))}function n4(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}function r4(e){let t=e.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function i4(e){let t=e.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var a4=new S2().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),o4=new S2().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),s4=function(){let e={enabled:!0,workingColorSpace:a2,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=c4(e.r),e.g=c4(e.g),e.b=c4(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=l4(e.r),e.g=l4(e.g),e.b=l4(e.b))),e},fromWorkingColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},toWorkingColorSpace:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?o2:this.spaces[e].transfer},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[a2]:{primaries:t,whitePoint:r,transfer:o2,toXYZ:a4,fromXYZ:o4,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:i2},outputColorSpaceConfig:{drawingBufferColorSpace:i2}},[i2]:{primaries:t,whitePoint:r,transfer:s2,toXYZ:a4,fromXYZ:o4,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:i2}}}),e}();function c4(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function l4(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var u4,d4=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{u4===void 0&&(u4=T2(`canvas`)),u4.width=e.width,u4.height=e.height;let n=u4.getContext(`2d`);e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=u4}return t.width>2048||t.height>2048?(console.warn(`THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons`,e),t.toDataURL(`image/jpeg`,.6)):t.toDataURL(`image/png`)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=T2(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=c4(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(c4(t[e]/255)*255):t[e]=c4(t[e]);return{data:t,width:e.width,height:e.height}}return console.warn(`THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},f4=0,p4=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:f4++}),this.uuid=g2(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(m4(r[t].image)):e.push(m4(r[t]))}else e=m4(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function m4(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?d4.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(console.warn(`THREE.Texture: Unable to serialize Texture.`),{})}var h4=0,g4=class e extends d2{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=p0,i=p0,a=v0,o=b0,s=cv,c=x0,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:h4++}),this.uuid=g2(),this.name=``,this.source=new p4(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new Y(0,0),this.repeat=new Y(1,1),this.center=new Y(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new S2,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case f0:e.x-=Math.floor(e.x);break;case p0:e.x=e.x<0?0:1;break;case m0:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case f0:e.y-=Math.floor(e.y);break;case p0:e.y=e.y<0?0:1;break;case m0:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};g4.DEFAULT_IMAGE=null,g4.DEFAULT_MAPPING=300,g4.DEFAULT_ANISOTROPY=1;var _4=class e{constructor(t=0,n=0,r=0,i=1){e.prototype.isVector4=!0,this.x=t,this.y=n,this.z=r,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=J(this.x,e.x,t.x),this.y=J(this.y,e.y,t.y),this.z=J(this.z,e.z,t.z),this.w=J(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=J(this.x,e,t),this.y=J(this.y,e,t),this.z=J(this.z,e,t),this.w=J(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(J(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},v4=class extends d2{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new _4(0,0,e,t),this.scissorTest=!1,this.viewport=new _4(0,0,e,t);let r={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:v0,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let i=new g4(r,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);i.flipY=!1,i.generateMipmaps=n.generateMipmaps,i.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let e=0;e<a;e++)this.textures[e]=i.clone(),this.textures[e].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++)this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new p4(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:`dispose`})}},y4=class extends v4{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},b4=class extends g4{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=h0,this.minFilter=h0,this.wrapR=p0,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},x4=class extends g4{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=h0,this.minFilter=h0,this.wrapR=p0,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},S4=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(o===0)e[t+0]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u;else if(o===1)e[t+0]=d,e[t+1]=f,e[t+2]=p,e[t+3]=m;else{if(u!==m||s!==d||c!==f||l!==p){let e=1-o,t=s*d+c*f+l*p+u*m,n=t>=0?1:-1,r=1-t*t;if(r>2**-52){let i=Math.sqrt(r),a=Math.atan2(i,t*n);e=Math.sin(e*a)/i,o=Math.sin(o*a)/i}let i=o*n;if(s=s*e+d*i,c=c*e+f*i,l=l*e+p*i,u=u*e+m*i,e===1-o){let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:console.warn(`THREE.Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<2**-52?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(J(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,i=this._z,a=this._w,o=a*e._w+n*e._x+r*e._y+i*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=r,this._z=i,this;let s=1-o*o;if(s<=2**-52){let e=1-t;return this._w=e*a+t*this._w,this._x=e*n+t*this._x,this._y=e*r+t*this._y,this._z=e*i+t*this._z,this.normalize(),this}let c=Math.sqrt(s),l=Math.atan2(c,o),u=Math.sin((1-t)*l)/c,d=Math.sin(t*l)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=r*u+this._y*d,this._z=i*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},X=class e{constructor(t=0,n=0,r=0){e.prototype.isVector3=!0,this.x=t,this.y=n,this.z=r}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(w4.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(w4.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=J(this.x,e.x,t.x),this.y=J(this.y,e.y,t.y),this.z=J(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=J(this.x,e,t),this.y=J(this.y,e,t),this.z=J(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(J(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return C4.copy(this).projectOnVector(e),this.sub(C4)}reflect(e){return this.sub(C4.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(J(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},C4=new X,w4=new S4,T4=class{constructor(e=new X(1/0,1/0,1/0),t=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(e3.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(e3.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=e3.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,e3):e3.fromBufferAttribute(r,t),e3.applyMatrix4(e.matrixWorld),this.expandByPoint(e3);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),t3.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),t3.copy(e.boundingBox)),t3.applyMatrix4(e.matrixWorld),this.union(t3)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,e3),e3.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(c3),l3.subVectors(this.max,c3),n3.subVectors(e.a,c3),r3.subVectors(e.b,c3),i3.subVectors(e.c,c3),a3.subVectors(r3,n3),o3.subVectors(i3,r3),s3.subVectors(n3,i3);let t=[0,-a3.z,a3.y,0,-o3.z,o3.y,0,-s3.z,s3.y,a3.z,0,-a3.x,o3.z,0,-o3.x,s3.z,0,-s3.x,-a3.y,a3.x,0,-o3.y,o3.x,0,-s3.y,s3.x,0];return!f3(t,n3,r3,i3,l3)||(t=[1,0,0,0,1,0,0,0,1],!f3(t,n3,r3,i3,l3))?!1:(u3.crossVectors(a3,o3),t=[u3.x,u3.y,u3.z],f3(t,n3,r3,i3,l3))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,e3).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(e3).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(E4[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),E4[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),E4[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),E4[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),E4[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),E4[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),E4[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),E4[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(E4)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},E4=[new X,new X,new X,new X,new X,new X,new X,new X],e3=new X,t3=new T4,n3=new X,r3=new X,i3=new X,a3=new X,o3=new X,s3=new X,c3=new X,l3=new X,u3=new X,d3=new X;function f3(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){d3.fromArray(e,a);let o=i.x*Math.abs(d3.x)+i.y*Math.abs(d3.y)+i.z*Math.abs(d3.z),s=t.dot(d3),c=n.dot(d3),l=r.dot(d3);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var p3=new T4,m3=new X,h3=new X,g3=class{constructor(e=new X,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?p3.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;m3.subVectors(e,this.center);let t=m3.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(m3,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(h3.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(m3.copy(e.center).add(h3)),this.expandByPoint(m3.copy(e.center).sub(h3))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},_3=new X,v3=new X,y3=new X,b3=new X,x3=new X,S3=new X,C3=new X,w3=class{constructor(e=new X,t=new X(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,_3)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=_3.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(_3.copy(this.origin).addScaledVector(this.direction,t),_3.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){v3.copy(e).add(t).multiplyScalar(.5),y3.copy(t).sub(e).normalize(),b3.copy(this.origin).sub(v3);let i=e.distanceTo(t)*.5,a=-this.direction.dot(y3),o=b3.dot(this.direction),s=-b3.dot(y3),c=b3.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(v3).addScaledVector(y3,d),f}intersectSphere(e,t){_3.subVectors(e.center,this.origin);let n=_3.dot(this.direction),r=_3.dot(_3)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,_3)!==null}intersectTriangle(e,t,n,r,i){x3.subVectors(t,e),S3.subVectors(n,e),C3.crossVectors(x3,S3);let a=this.direction.dot(C3),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;b3.subVectors(this.origin,e);let s=o*this.direction.dot(S3.crossVectors(b3,S3));if(s<0)return null;let c=o*this.direction.dot(x3.cross(b3));if(c<0||s+c>a)return null;let l=-o*b3.dot(C3);return l<0?null:this.at(l/a,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},T3=class e{constructor(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g){e.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/E3.setFromMatrixColumn(e,0).length(),i=1/E3.setFromMatrixColumn(e,1).length(),a=1/E3.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(t6,e,n6)}lookAt(e,t,n){let r=this.elements;return a6.subVectors(e,t),a6.lengthSq()===0&&(a6.z=1),a6.normalize(),r6.crossVectors(n,a6),r6.lengthSq()===0&&(Math.abs(n.z)===1?a6.x+=1e-4:a6.z+=1e-4,a6.normalize(),r6.crossVectors(n,a6)),r6.normalize(),i6.crossVectors(a6,r6),r[0]=r6.x,r[4]=i6.x,r[8]=a6.x,r[1]=r6.y,r[5]=i6.y,r[9]=a6.y,r[2]=r6.z,r[6]=i6.z,r[10]=a6.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],ee=r[7],te=r[11],ne=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*ee,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*M+c*ne,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*ee,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*M+f*ne,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*ee,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*M+g*ne,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*ee,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*M+b*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15];return p*(+i*s*u-r*c*u-i*o*d+n*c*d+r*o*f-n*s*f)+m*(+t*s*f-t*c*d+i*a*d-r*a*f+r*c*l-i*s*l)+h*(+t*c*u-t*o*f-i*a*u+n*a*f+i*o*l-n*c*l)+g*(-r*o*l-t*s*u+t*o*d+r*a*u-n*a*d+n*s*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=u*h*c-m*d*c+m*s*f-o*h*f-u*s*g+o*d*g,v=p*d*c-l*h*c-p*s*f+a*h*f+l*s*g-a*d*g,y=l*m*c-p*u*c+p*o*f-a*m*f-l*o*g+a*u*g,b=p*u*s-l*m*s-p*o*d+a*m*d+l*o*h-a*u*h,x=t*_+n*v+r*y+i*b;if(x===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/x;return e[0]=_*S,e[1]=(m*d*i-u*h*i-m*r*f+n*h*f+u*r*g-n*d*g)*S,e[2]=(o*h*i-m*s*i+m*r*c-n*h*c-o*r*g+n*s*g)*S,e[3]=(u*s*i-o*d*i-u*r*c+n*d*c+o*r*f-n*s*f)*S,e[4]=v*S,e[5]=(l*h*i-p*d*i+p*r*f-t*h*f-l*r*g+t*d*g)*S,e[6]=(p*s*i-a*h*i-p*r*c+t*h*c+a*r*g-t*s*g)*S,e[7]=(a*d*i-l*s*i+l*r*c-t*d*c-a*r*f+t*s*f)*S,e[8]=y*S,e[9]=(p*u*i-l*m*i-p*n*f+t*m*f+l*n*g-t*u*g)*S,e[10]=(a*m*i-p*o*i+p*n*c-t*m*c-a*n*g+t*o*g)*S,e[11]=(l*o*i-a*u*i-l*n*c+t*u*c+a*n*f-t*o*f)*S,e[12]=b*S,e[13]=(l*m*r-p*u*r+p*n*d-t*m*d-l*n*h+t*u*h)*S,e[14]=(p*o*r-a*m*r-p*n*s+t*m*s+a*n*h-t*o*h)*S,e[15]=(a*u*r-l*o*r+l*n*s-t*u*s-a*n*d+t*o*d)*S,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,i=E3.set(r[0],r[1],r[2]).length(),a=E3.set(r[4],r[5],r[6]).length(),o=E3.set(r[8],r[9],r[10]).length();this.determinant()<0&&(i=-i),e.x=r[12],e.y=r[13],e.z=r[14],e6.copy(this);let s=1/i,c=1/a,l=1/o;return e6.elements[0]*=s,e6.elements[1]*=s,e6.elements[2]*=s,e6.elements[4]*=c,e6.elements[5]*=c,e6.elements[6]*=c,e6.elements[8]*=l,e6.elements[9]*=l,e6.elements[10]*=l,t.setFromRotationMatrix(e6),n.x=i,n.y=a,n.z=o,this}makePerspective(e,t,n,r,i,a,o=u2){let s=this.elements,c=2*i/(t-e),l=2*i/(n-r),u=(t+e)/(t-e),d=(n+r)/(n-r),f,p;if(o===2e3)f=-(a+i)/(a-i),p=-2*a*i/(a-i);else if(o===2001)f=-a/(a-i),p=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return s[0]=c,s[4]=0,s[8]=u,s[12]=0,s[1]=0,s[5]=l,s[9]=d,s[13]=0,s[2]=0,s[6]=0,s[10]=f,s[14]=p,s[3]=0,s[7]=0,s[11]=-1,s[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=u2){let s=this.elements,c=1/(t-e),l=1/(n-r),u=1/(a-i),d=(t+e)*c,f=(n+r)*l,p,m;if(o===2e3)p=(a+i)*u,m=-2*u;else if(o===2001)p=i*u,m=-1*u;else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return s[0]=2*c,s[4]=0,s[8]=0,s[12]=-d,s[1]=0,s[5]=2*l,s[9]=0,s[13]=-f,s[2]=0,s[6]=0,s[10]=m,s[14]=-p,s[3]=0,s[7]=0,s[11]=0,s[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},E3=new X,e6=new T3,t6=new X(0,0,0),n6=new X(1,1,1),r6=new X,i6=new X,a6=new X,o6=new T3,s6=new S4,c6=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(J(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-J(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(J(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-J(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(J(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-J(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:console.warn(`THREE.Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return o6.makeRotationFromQuaternion(e),this.setFromRotationMatrix(o6,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return s6.setFromEuler(this),this.setFromQuaternion(s6,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};c6.DEFAULT_ORDER=`XYZ`;var l6=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},u6=0,d6=new X,f6=new S4,p6=new T3,m6=new X,h6=new X,g6=new X,_6=new S4,v6=new X(1,0,0),y6=new X(0,1,0),b6=new X(0,0,1),x6={type:`added`},S6={type:`removed`},C6={type:`childadded`,child:null},w6={type:`childremoved`,child:null},T6=class e extends d2{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:u6++}),this.uuid=g2(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new X,n=new c6,r=new S4,i=new X(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new T3},normalMatrix:{value:new S2}}),this.matrix=new T3,this.matrixWorld=new T3,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new l6,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return f6.setFromAxisAngle(e,t),this.quaternion.multiply(f6),this}rotateOnWorldAxis(e,t){return f6.setFromAxisAngle(e,t),this.quaternion.premultiply(f6),this}rotateX(e){return this.rotateOnAxis(v6,e)}rotateY(e){return this.rotateOnAxis(y6,e)}rotateZ(e){return this.rotateOnAxis(b6,e)}translateOnAxis(e,t){return d6.copy(e).applyQuaternion(this.quaternion),this.position.add(d6.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(v6,e)}translateY(e){return this.translateOnAxis(y6,e)}translateZ(e){return this.translateOnAxis(b6,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(p6.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?m6.copy(e):m6.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),h6.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?p6.lookAt(h6,m6,this.up):p6.lookAt(m6,h6,this.up),this.quaternion.setFromRotationMatrix(p6),r&&(p6.extractRotation(r.matrixWorld),f6.setFromRotationMatrix(p6),this.quaternion.premultiply(f6.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(console.error(`THREE.Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(x6),C6.child=e,this.dispatchEvent(C6),C6.child=null):console.error(`THREE.Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(S6),w6.child=e,this.dispatchEvent(w6),w6.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),p6.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),p6.multiply(e.parent.matrixWorld)),e.applyMatrix4(p6),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(x6),C6.child=e,this.dispatchEvent(C6),C6.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(h6,e,g6),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(h6,_6,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let e=this.children;for(let t=0,n=e.length;t<n;t++)e[t].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==``&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(e=>({boxInitialized:e.boxInitialized,boxMin:e.box.min.toArray(),boxMax:e.box.max.toArray(),sphereInitialized:e.sphereInitialized,sphereRadius:e.sphere.radius,sphereCenter:e.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}};T6.DEFAULT_UP=new X(0,1,0),T6.DEFAULT_MATRIX_AUTO_UPDATE=!0,T6.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var E6=new X,eb=new X,tb=new X,nb=new X,rb=new X,ib=new X,ab=new X,ob=new X,sb=new X,cb=new X,lb=new _4,ub=new _4,db=new _4,fb=class e{constructor(e=new X,t=new X,n=new X){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),E6.subVectors(e,t),r.cross(E6);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){E6.subVectors(r,t),eb.subVectors(n,t),tb.subVectors(e,t);let a=E6.dot(E6),o=E6.dot(eb),s=E6.dot(tb),c=eb.dot(eb),l=eb.dot(tb),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,nb)!==null&&nb.x>=0&&nb.y>=0&&nb.x+nb.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,nb)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,nb.x),s.addScaledVector(a,nb.y),s.addScaledVector(o,nb.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return lb.setScalar(0),ub.setScalar(0),db.setScalar(0),lb.fromBufferAttribute(e,t),ub.fromBufferAttribute(e,n),db.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(lb,i.x),a.addScaledVector(ub,i.y),a.addScaledVector(db,i.z),a}static isFrontFacing(e,t,n,r){return E6.subVectors(n,t),eb.subVectors(e,t),E6.cross(eb).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return E6.subVectors(this.c,this.b),eb.subVectors(this.a,this.b),E6.cross(eb).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;rb.subVectors(r,n),ib.subVectors(i,n),ob.subVectors(e,n);let s=rb.dot(ob),c=ib.dot(ob);if(s<=0&&c<=0)return t.copy(n);sb.subVectors(e,r);let l=rb.dot(sb),u=ib.dot(sb);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(rb,a);cb.subVectors(e,i);let f=rb.dot(cb),p=ib.dot(cb);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(ib,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return ab.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(ab,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(rb,a).addScaledVector(ib,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},pb={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},mb={h:0,s:0,l:0},hb={h:0,s:0,l:0};function gb(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var _b=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=i2){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,s4.toWorkingColorSpace(this,t),this}setRGB(e,t,n,r=s4.workingColorSpace){return this.r=e,this.g=t,this.b=n,s4.toWorkingColorSpace(this,r),this}setHSL(e,t,n,r=s4.workingColorSpace){if(e=_2(e,1),t=J(t,0,1),n=J(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=gb(i,r,e+1/3),this.g=gb(i,r,e),this.b=gb(i,r,e-1/3)}return s4.toWorkingColorSpace(this,r),this}setStyle(e,t=i2){function n(t){t!==void 0&&parseFloat(t)<1&&console.warn(`THREE.Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:console.warn(`THREE.Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);console.warn(`THREE.Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=i2){let n=pb[e.toLowerCase()];return n===void 0?console.warn(`THREE.Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=c4(e.r),this.g=c4(e.g),this.b=c4(e.b),this}copyLinearToSRGB(e){return this.r=l4(e.r),this.g=l4(e.g),this.b=l4(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=i2){return s4.fromWorkingColorSpace(vb.copy(this),e),Math.round(J(vb.r*255,0,255))*65536+Math.round(J(vb.g*255,0,255))*256+Math.round(J(vb.b*255,0,255))}getHexString(e=i2){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=s4.workingColorSpace){s4.fromWorkingColorSpace(vb.copy(this),t);let n=vb.r,r=vb.g,i=vb.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=s4.workingColorSpace){return s4.fromWorkingColorSpace(vb.copy(this),t),e.r=vb.r,e.g=vb.g,e.b=vb.b,e}getStyle(e=i2){s4.fromWorkingColorSpace(vb.copy(this),e);let t=vb.r,n=vb.g,r=vb.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(mb),this.setHSL(mb.h+e,mb.s+t,mb.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(mb),e.getHSL(hb);let n=v2(mb.h,hb.h,t),r=v2(mb.s,hb.s,t),i=v2(mb.l,hb.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},vb=new _b;_b.NAMES=pb;var yb=0,bb=class extends d2{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:yb++}),this.uuid=g2(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new _b(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=c2,this.stencilZFail=c2,this.stencilZPass=c2,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,this.name!==``&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==`round`&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==`round`&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn(`Material: onBuild() has been removed.`)}},xb=class extends bb{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new _b(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new c6,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Sb=new X,Cb=new Y,wb=class{constructor(e,t,n=!1){if(Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=l2,this.updateRanges=[],this.gpuType=ev,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Cb.fromBufferAttribute(this,t),Cb.applyMatrix3(e),this.setXY(t,Cb.x,Cb.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Sb.fromBufferAttribute(this,t),Sb.applyMatrix3(e),this.setXYZ(t,Sb.x,Sb.y,Sb.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Sb.fromBufferAttribute(this,t),Sb.applyMatrix4(e),this.setXYZ(t,Sb.x,Sb.y,Sb.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Sb.fromBufferAttribute(this,t),Sb.applyNormalMatrix(e),this.setXYZ(t,Sb.x,Sb.y,Sb.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Sb.fromBufferAttribute(this,t),Sb.transformDirection(e),this.setXYZ(t,Sb.x,Sb.y,Sb.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=y2(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=b2(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=y2(t,this.array)),t}setX(e,t){return this.normalized&&(t=b2(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=y2(t,this.array)),t}setY(e,t){return this.normalized&&(t=b2(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=y2(t,this.array)),t}setZ(e,t){return this.normalized&&(t=b2(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=y2(t,this.array)),t}setW(e,t){return this.normalized&&(t=b2(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=b2(t,this.array),n=b2(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=b2(t,this.array),n=b2(n,this.array),r=b2(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=b2(t,this.array),n=b2(n,this.array),r=b2(r,this.array),i=b2(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==``&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}},Tb=class extends wb{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Eb=class extends wb{constructor(e,t,n){super(new Uint32Array(e),t,n)}},e8=class extends wb{constructor(e,t,n){super(new Float32Array(e),t,n)}},t8=0,n8=new T3,r8=new T6,i8=new X,a8=new T4,o8=new T4,s8=new X,c8=class e extends d2{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:t8++}),this.uuid=g2(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(w2(e)?Eb:Tb)(e,1):e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new S2().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return n8.makeRotationFromQuaternion(e),this.applyMatrix4(n8),this}rotateX(e){return n8.makeRotationX(e),this.applyMatrix4(n8),this}rotateY(e){return n8.makeRotationY(e),this.applyMatrix4(n8),this}rotateZ(e){return n8.makeRotationZ(e),this.applyMatrix4(n8),this}translate(e,t,n){return n8.makeTranslation(e,t,n),this.applyMatrix4(n8),this}scale(e,t,n){return n8.makeScale(e,t,n),this.applyMatrix4(n8),this}lookAt(e){return r8.lookAt(e),r8.updateMatrix(),this.applyMatrix4(r8.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(i8).negate(),this.translate(i8.x,i8.y,i8.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new e8(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&console.warn(`THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new T4);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];a8.setFromBufferAttribute(n),this.morphTargetsRelative?(s8.addVectors(this.boundingBox.min,a8.min),this.boundingBox.expandByPoint(s8),s8.addVectors(this.boundingBox.max,a8.max),this.boundingBox.expandByPoint(s8)):(this.boundingBox.expandByPoint(a8.min),this.boundingBox.expandByPoint(a8.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error(`THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new g3);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new X,1/0);else if(e){let n=this.boundingSphere.center;if(a8.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];o8.setFromBufferAttribute(n),this.morphTargetsRelative?(s8.addVectors(a8.min,o8.min),a8.expandByPoint(s8),s8.addVectors(a8.max,o8.max),a8.expandByPoint(s8)):(a8.expandByPoint(o8.min),a8.expandByPoint(o8.max))}a8.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)s8.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(s8));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)s8.fromBufferAttribute(a,t),o&&(i8.fromBufferAttribute(e,t),s8.add(i8)),r=Math.max(r,n.distanceToSquared(s8))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error(`THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv;this.hasAttribute(`tangent`)===!1&&this.setAttribute(`tangent`,new wb(new Float32Array(4*n.count),4));let a=this.getAttribute(`tangent`),o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new X,s[e]=new X;let c=new X,l=new X,u=new X,d=new Y,f=new Y,p=new Y,m=new X,h=new X;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new X,y=new X,b=new X,x=new X;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0)n=new wb(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new X,i=new X,a=new X,o=new X,s=new X,c=new X,l=new X,u=new X;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)s8.fromBufferAttribute(e,t),s8.normalize(),e.setXYZ(t,s8.x,s8.y,s8.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new wb(a,r,i)}if(this.index===null)return console.warn(`THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.6,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.type,this.name!==``&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:`dispose`})}},l8=new T3,u8=new w3,d8=new g3,f8=new X,p8=new X,m8=new X,h8=new X,g8=new X,_8=new X,v8=new X,y8=new X,b8=class extends T6{constructor(e=new c8,t=new xb){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){_8.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(g8.fromBufferAttribute(s,e),a?_8.addScaledVector(g8,r):_8.addScaledVector(g8.sub(t),r))}t.add(_8)}return t}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),d8.copy(n.boundingSphere),d8.applyMatrix4(i),u8.copy(e.ray).recast(e.near),d8.containsPoint(u8.origin)===!1&&(u8.intersectSphere(d8,f8)===null||u8.origin.distanceToSquared(f8)>(e.far-e.near)**2)||(l8.copy(i).invert(),u8.copy(e.ray).applyMatrix4(l8),(n.boundingBox===null||u8.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,u8)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=S8(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=S8(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=S8(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=S8(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function x8(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;y8.copy(s),y8.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(y8);return c<n.near||c>n.far?null:{distance:c,point:y8.clone(),object:e}}function S8(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,p8),e.getVertexPosition(c,m8),e.getVertexPosition(l,h8);let u=x8(e,t,n,r,p8,m8,h8,v8);if(u){let e=new X;fb.getBarycoord(v8,p8,m8,h8,e),i&&(u.uv=fb.getInterpolatedAttribute(i,s,c,l,e,new Y)),a&&(u.uv1=fb.getInterpolatedAttribute(a,s,c,l,e,new Y)),o&&(u.normal=fb.getInterpolatedAttribute(o,s,c,l,e,new X),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new X,materialIndex:0};fb.getNormal(p8,m8,h8,t.normal),u.face=t,u.barycoord=e}return u}var C8=class e extends c8{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new e8(c,3)),this.setAttribute(`normal`,new e8(l,3)),this.setAttribute(`uv`,new e8(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new X;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function w8(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone():Array.isArray(i)?t[n][r]=i.slice():t[n][r]=i}}return t}function T8(e){let t={};for(let n=0;n<e.length;n++){let r=w8(e[n]);for(let e in r)t[e]=r[e]}return t}function E8(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function ex(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:s4.workingColorSpace}var tx={clone:w8,merge:T8},nx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,rx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ix=class extends bb{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=nx,this.fragmentShader=rx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=w8(e.uniforms),this.uniformsGroups=E8(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},ax=class extends T6{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new T3,this.projectionMatrix=new T3,this.projectionMatrixInverse=new T3,this.coordinateSystem=u2}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ox=new X,sx=new Y,cx=new Y,lx=class extends ax{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=h2*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(m2*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return h2*2*Math.atan(Math.tan(m2*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ox.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ox.x,ox.y).multiplyScalar(-e/ox.z),ox.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ox.x,ox.y).multiplyScalar(-e/ox.z)}getViewSize(e,t){return this.getViewBounds(e,sx,cx),t.subVectors(cx,sx)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(m2*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ux=-90,dx=1,fx=class extends T6{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new lx(ux,dx,e,t);r.layers=this.layers,this.add(r);let i=new lx(ux,dx,e,t);i.layers=this.layers,this.add(i);let a=new lx(ux,dx,e,t);a.layers=this.layers,this.add(a);let o=new lx(ux,dx,e,t);o.layers=this.layers,this.add(o);let s=new lx(ux,dx,e,t);s.layers=this.layers,this.add(s);let c=new lx(ux,dx,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,i),e.setRenderTarget(n,1,r),e.render(t,a),e.setRenderTarget(n,2,r),e.render(t,o),e.setRenderTarget(n,3,r),e.render(t,s),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},px=class extends g4{constructor(e,t,n,r,i,a,o,s,c,l){e=e===void 0?[]:e,t=t===void 0?301:t,super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},mx=class extends y4{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new px(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0&&t.generateMipmaps,this.texture.minFilter=t.minFilter===void 0?v0:t.minFilter}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new C8(5,5,5),i=new ix({name:`CubemapFromEquirect`,uniforms:w8(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new b8(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=v0),new fx(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,r){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},hx=class extends T6{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new c6,this.environmentIntensity=1,this.environmentRotation=new c6,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},gx=new X,_x=new X,vx=new S2,yx=class{constructor(e=new X(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=gx.subVectors(n,t).cross(_x.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(gx),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let i=-(e.start.dot(this.normal)+this.constant)/r;return i<0||i>1?null:t.copy(e.start).addScaledVector(n,i)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||vx.getNormalMatrix(e),r=this.coplanarPoint(gx).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},bx=new g3,xx=new X,Sx=class{constructor(e=new yx,t=new yx,n=new yx,r=new yx,i=new yx,a=new yx){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=u2){let n=this.planes,r=e.elements,i=r[0],a=r[1],o=r[2],s=r[3],c=r[4],l=r[5],u=r[6],d=r[7],f=r[8],p=r[9],m=r[10],h=r[11],g=r[12],_=r[13],v=r[14],y=r[15];if(n[0].setComponents(s-i,d-c,h-f,y-g).normalize(),n[1].setComponents(s+i,d+c,h+f,y+g).normalize(),n[2].setComponents(s+a,d+l,h+p,y+_).normalize(),n[3].setComponents(s-a,d-l,h-p,y-_).normalize(),n[4].setComponents(s-o,d-u,h-m,y-v).normalize(),t===2e3)n[5].setComponents(s+o,d+u,h+m,y+v).normalize();else if(t===2001)n[5].setComponents(o,u,m,v).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),bx.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),bx.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(bx)}intersectsSprite(e){return bx.center.set(0,0,0),bx.radius=.7071067811865476,bx.applyMatrix4(e.matrixWorld),this.intersectsSphere(bx)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(xx.x=r.normal.x>0?e.max.x:e.min.x,xx.y=r.normal.y>0?e.max.y:e.min.y,xx.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(xx)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Cx=class extends bb{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new _b(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},wx=new X,Tx=new X,Ex=new T3,e5=new w3,t5=new g3,n5=new X,r5=new X,i5=class extends T6{constructor(e=new c8,t=new Cx){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)wx.fromBufferAttribute(t,e-1),Tx.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=wx.distanceTo(Tx);e.setAttribute(`lineDistance`,new e8(n,1))}else console.warn(`THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),t5.copy(n.boundingSphere),t5.applyMatrix4(r),t5.radius+=i,e.ray.intersectsSphere(t5)===!1)return;Ex.copy(r).invert(),e5.copy(e.ray).applyMatrix4(Ex);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=a5(this,e,e5,s,n,r);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=a5(this,e,e5,s,i,a);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=a5(this,e,e5,s,i,i+1);n&&t.push(n)}if(this.isLineLoop){let i=a5(this,e,e5,s,r-1,n);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function a5(e,t,n,r,i,a){let o=e.geometry.attributes.position;if(wx.fromBufferAttribute(o,i),Tx.fromBufferAttribute(o,a),n.distanceSqToSegment(wx,Tx,n5,r5)>r)return;n5.applyMatrix4(e.matrixWorld);let s=t.ray.origin.distanceTo(n5);if(!(s<t.near||s>t.far))return{distance:s,point:r5.clone().applyMatrix4(e.matrixWorld),index:i,face:null,faceIndex:null,barycoord:null,object:e}}var o5=new X,s5=new X,c5=class extends i5{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)o5.fromBufferAttribute(t,e),s5.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+o5.distanceTo(s5);e.setAttribute(`lineDistance`,new e8(n,1))}else console.warn(`THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},l5=class extends T6{constructor(){super(),this.isGroup=!0,this.type=`Group`}},u5=class extends g4{constructor(e,t,n,r,i,a,o,s,c,l=dv){if(l!==1026&&l!==1027)throw Error(`DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);n===void 0&&l===1026&&(n=E0),n===void 0&&l===1027&&(n=iv),super(null,r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o===void 0?h0:o,this.minFilter=s===void 0?h0:s,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},d5=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200}getPoint(){return console.warn(`THREE.Curve: .getPoint() not implemented.`),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new Y:new X);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new X,r=[],i=[],a=[],o=new X,s=new T3;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new X)}i[0]=new X,a[0]=new X;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(J(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(J(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},f5=class extends d5{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new Y){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},p5=class extends f5{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function m5(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var h5=new X,g5=new m5,_5=new m5,v5=new m5,y5=class extends d5{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new X){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o,c,l;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1),this.closed||o>0?c=r[(o-1)%i]:(h5.subVectors(r[0],r[1]).add(r[0]),c=h5);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(h5.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=h5),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),g5.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),_5.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),v5.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(g5.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),_5.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),v5.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(g5.calc(s),_5.calc(s),v5.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new X().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function b5(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function x5(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+function(e,t){return 2*(1-e)*e*t}(e,n)+function(e,t){return e*e*t}(e,r)}function S5(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+function(e,t){return 3*(1-e)*e*e*t}(e,r)+function(e,t){return e*e*e*t}(e,i)}var C5=class extends d5{constructor(e=new Y,t=new Y,n=new Y,r=new Y){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new Y){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(S5(e,r.x,i.x,a.x,o.x),S5(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},w5=class extends d5{constructor(e=new X,t=new X,n=new X,r=new X){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new X){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(S5(e,r.x,i.x,a.x,o.x),S5(e,r.y,i.y,a.y,o.y),S5(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},T5=class extends d5{constructor(e=new Y,t=new Y){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new Y){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Y){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},E5=class extends d5{constructor(e=new X,t=new X){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new X){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new X){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},e7=class extends d5{constructor(e=new Y,t=new Y,n=new Y){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Y){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(x5(e,r.x,i.x,a.x),x5(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},t7=class extends d5{constructor(e=new X,t=new X,n=new X){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new X){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(x5(e,r.x,i.x,a.x),x5(e,r.y,i.y,a.y),x5(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},n7=class extends d5{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new Y){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(b5(o,s.x,c.x,l.x,u.x),b5(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new Y().fromArray(n))}return this}},r7=Object.freeze({__proto__:null,ArcCurve:p5,CatmullRomCurve3:y5,CubicBezierCurve:C5,CubicBezierCurve3:w5,EllipseCurve:f5,LineCurve:T5,LineCurve3:E5,QuadraticBezierCurve:e7,QuadraticBezierCurve3:t7,SplineCurve:n7}),i7=class extends d5{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new r7[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new r7[n.type]().fromJSON(n))}return this}},a7=class extends i7{constructor(e){super(),this.type=`Path`,this.currentPoint=new Y,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new T5(this.currentPoint.clone(),new Y(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new e7(this.currentPoint.clone(),new Y(e,t),new Y(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new C5(this.currentPoint.clone(),new Y(e,t),new Y(n,r),new Y(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new n7([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new f5(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},o7=new X,s7=new X,c7=new X,l7=new fb,u7=class extends c8{constructor(e=null,t=1){if(super(),this.type=`EdgesGeometry`,this.parameters={geometry:e,thresholdAngle:t},e!==null){let n=1e4,r=Math.cos(m2*t),i=e.getIndex(),a=e.getAttribute(`position`),o=i?i.count:a.count,s=[0,0,0],c=[`a`,`b`,`c`],l=[,,,],u={},d=[];for(let e=0;e<o;e+=3){i?(s[0]=i.getX(e),s[1]=i.getX(e+1),s[2]=i.getX(e+2)):(s[0]=e,s[1]=e+1,s[2]=e+2);let{a:t,b:o,c:f}=l7;if(t.fromBufferAttribute(a,s[0]),o.fromBufferAttribute(a,s[1]),f.fromBufferAttribute(a,s[2]),l7.getNormal(c7),l[0]=`${Math.round(t.x*n)},${Math.round(t.y*n)},${Math.round(t.z*n)}`,l[1]=`${Math.round(o.x*n)},${Math.round(o.y*n)},${Math.round(o.z*n)}`,l[2]=`${Math.round(f.x*n)},${Math.round(f.y*n)},${Math.round(f.z*n)}`,l[0]!==l[1]&&l[1]!==l[2]&&l[2]!==l[0])for(let e=0;e<3;e++){let t=(e+1)%3,n=l[e],i=l[t],a=l7[c[e]],o=l7[c[t]],f=`${n}_${i}`,p=`${i}_${n}`;p in u&&u[p]?(c7.dot(u[p].normal)<=r&&(d.push(a.x,a.y,a.z),d.push(o.x,o.y,o.z)),u[p]=null):f in u||(u[f]={index0:s[e],index1:s[t],normal:c7.clone()})}}for(let e in u)if(u[e]){let{index0:t,index1:n}=u[e];o7.fromBufferAttribute(a,t),s7.fromBufferAttribute(a,n),d.push(o7.x,o7.y,o7.z),d.push(s7.x,s7.y,s7.z)}this.setAttribute(`position`,new e8(d,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},d7=class extends a7{constructor(e){super(e),this.uuid=g2(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new a7().fromJSON(n))}return this}},f7={triangulate:function(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=p7(e,0,i,n,!0),o=[],s,c,l,u,d,f,p;if(!a||a.next===a.prev)return o;if(r&&(a=b7(e,t,a,n)),e.length>80*n){s=l=e[0],c=u=e[1];for(let t=n;t<i;t+=n)d=e[t],f=e[t+1],d<s&&(s=d),f<c&&(c=f),d>l&&(l=d),f>u&&(u=f);p=Math.max(l-s,u-c),p=p===0?0:32767/p}return h7(a,o,n,s,c,p,0),o}};function p7(e,t,n,r,i){let a,o;if(i===g9(e,t,n,r)>0)for(a=t;a<n;a+=r)o=p9(a,e[a],e[a+1],o);else for(a=n-r;a>=t;a-=r)o=p9(a,e[a],e[a+1],o);return o&&a9(o,o.next)&&(m9(o),o=o.next),o}function m7(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(a9(n,n.next)||i9(n.prev,n,n.next)===0)){if(m9(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function h7(e,t,n,r,i,a,o){if(!e)return;!o&&a&&T7(e,r,i,a);let s=e,c,l;for(;e.prev!==e.next;)if(c=e.prev,l=e.next,a?_7(e,r,i,a):g7(e))t.push(c.i/n|0),t.push(e.i/n|0),t.push(l.i/n|0),m9(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=v7(m7(e),t,n),h7(e,t,n,r,i,a,2)):o===2&&y7(e,t,n,r,i,a):h7(m7(e),t,n,r,i,a,1);break}}function g7(e){let t=e.prev,n=e,r=e.next;if(i9(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=i<a?i<o?i:o:a<o?a:o,d=s<c?s<l?s:l:c<l?c:l,f=i>a?i>o?i:o:a>o?a:o,p=s>c?s>l?s:l:c>l?c:l,m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&n9(i,s,a,c,o,l,m.x,m.y)&&i9(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function _7(e,t,n,r){let i=e.prev,a=e,o=e.next;if(i9(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=s<c?s<l?s:l:c<l?c:l,m=u<d?u<f?u:f:d<f?d:f,h=s>c?s>l?s:l:c>l?c:l,g=u>d?u>f?u:f:d>f?d:f,_=e9(p,m,t,n,r),v=e9(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&n9(s,u,c,d,l,f,y.x,y.y)&&i9(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&n9(s,u,c,d,l,f,b.x,b.y)&&i9(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&n9(s,u,c,d,l,f,y.x,y.y)&&i9(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&n9(s,u,c,d,l,f,b.x,b.y)&&i9(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function v7(e,t,n){let r=e;do{let i=r.prev,a=r.next.next;!a9(i,a)&&o9(i,r,r.next,a)&&u9(i,a)&&u9(a,i)&&(t.push(i.i/n|0),t.push(r.i/n|0),t.push(a.i/n|0),m9(r),m9(r.next),r=e=a),r=r.next}while(r!==e);return m7(r)}function y7(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&r9(o,e)){let s=f9(o,e);o=m7(o,o.next),s=m7(s,s.next),h7(o,t,n,r,i,a,0),h7(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function b7(e,t,n,r){let i=[],a,o,s,c,l;for(a=0,o=t.length;a<o;a++)s=t[a]*r,c=a<o-1?t[a+1]*r:e.length,(l=p7(e,s,c,r,!1))===l.next&&(l.steiner=!0),i.push(t9(l));for(i.sort(x7),a=0;a<i.length;a++)n=S7(i[a],n);return n}function x7(e,t){return e.x-t.x}function S7(e,t){let n=C7(e,t);if(!n)return t;let r=f9(n,e);return m7(r,r.next),m7(n,n.next)}function C7(e,t){let n=t,r=-1/0,i,a=e.x,o=e.y;do{if(o<=n.y&&o>=n.next.y&&n.next.y!==n.y){let e=n.x+(o-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=a&&e>r&&(r=e,i=n.x<n.next.x?n:n.next,e===a))return i}n=n.next}while(n!==t);if(!i)return null;let s=i,c=i.x,l=i.y,u=1/0,d;n=i;do a>=n.x&&n.x>=c&&a!==n.x&&n9(o<l?a:r,o,c,l,o<l?r:a,o,n.x,n.y)&&(d=Math.abs(o-n.y)/(a-n.x),u9(n,e)&&(d<u||d===u&&(n.x>i.x||n.x===i.x&&w7(i,n)))&&(i=n,u=d)),n=n.next;while(n!==s);return i}function w7(e,t){return i9(e.prev,e,t.prev)<0&&i9(t.next,e,e.next)<0}function T7(e,t,n,r){let i=e;do i.z===0&&(i.z=e9(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,E7(i)}function E7(e){let t,n,r,i,a,o,s,c,l=1;do{for(n=e,a=e=null,o=0;n;){for(o++,r=n,t=s=0;t<l&&(s++,r=r.nextZ);t++);for(c=l;s>0||c>0&&r;)s!==0&&(c===0||!r||n.z<=r.z)?(i=n,n=n.nextZ,s--):(i=r,r=r.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;n=r}a.nextZ=null,l*=2}while(o>1);return e}function e9(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function t9(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function n9(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function r9(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!l9(e,t)&&(u9(e,t)&&u9(t,e)&&d9(e,t)&&(i9(e.prev,e,t.prev)||i9(e,t.prev,t))||a9(e,t)&&i9(e.prev,e,e.next)>0&&i9(t.prev,t,t.next)>0)}function i9(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function a9(e,t){return e.x===t.x&&e.y===t.y}function o9(e,t,n,r){let i=c9(i9(e,t,n)),a=c9(i9(e,t,r)),o=c9(i9(n,r,e)),s=c9(i9(n,r,t));return!!(i!==a&&o!==s||i===0&&s9(e,n,t)||a===0&&s9(e,r,t)||o===0&&s9(n,e,r)||s===0&&s9(n,t,r))}function s9(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function c9(e){return e>0?1:e<0?-1:0}function l9(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&o9(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function u9(e,t){return i9(e.prev,e,e.next)<0?i9(e,t,e.next)>=0&&i9(e,e.prev,t)>=0:i9(e,t,e.prev)<0||i9(e,e.next,t)<0}function d9(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function f9(e,t){let n=new h9(e.i,e.x,e.y),r=new h9(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function p9(e,t,n,r){let i=new h9(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function m9(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function h9(e,t,n){this.i=e,this.x=t,this.y=n,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function g9(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var _9=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];v9(e),y9(n,e);let a=e.length;t.forEach(v9);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,y9(n,t[e]);let o=f7.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function v9(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function y9(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var b9=class e extends c8{constructor(e=new d7([new Y(.5,.5),new Y(-.5,.5),new Y(-.5,-.5),new Y(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new e8(r,3)),this.setAttribute(`uv`,new e8(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?x9:t.UVGenerator,g,_=!1,v,y,b,x;m&&(g=m.getSpacedPoints(s),_=!0,l=!1,v=m.computeFrenetFrames(s,!1),y=new X,b=new X,x=new X),l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!_9.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];_9.isClockWise(t)&&(w[e]=t.reverse())}}let T=_9.triangulateShape(C,w),E=C;for(let e=0,t=w.length;e<t;e++){let t=w[e];C=C.concat(t)}function D(e,t,n){return t||console.error(`THREE.ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let O=C.length,k=T.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new Y(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new Y(r/a,i/a)}let j=[];for(let e=0,t=E.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(E[e],E[n],E[r]);let M=[],N,ee=j.concat();for(let e=0,t=w.length;e<t;e++){let t=w[e];N=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),N[e]=A(t[e],t[r],t[i]);M.push(N),ee=ee.concat(N)}for(let e=0;e<p;e++){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=E.length;e<t;e++){let t=D(E[e],j[e],r);P(t.x,t.y,-n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];N=M[e];for(let e=0,i=t.length;e<i;e++){let i=D(t[e],N[e],r);P(i.x,i.y,-n)}}}let te=d+f;for(let e=0;e<O;e++){let t=l?D(C[e],ee[e],te):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),P(x.x,x.y,x.z)):P(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<O;t++){let n=l?D(C[t],ee[t],te):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),P(x.x,x.y,x.z)):P(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=E.length;e<t;e++){let t=D(E[e],j[e],r);P(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];N=M[e];for(let e=0,i=t.length;e<i;e++){let i=D(t[e],N[e],r);_?P(i.x,i.y+g[s-1].y,g[s-1].x+n):P(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=O*e;for(let e=0;e<k;e++){let n=T[e];F(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=O*e;for(let e=0;e<k;e++){let n=T[e];F(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<k;e++){let t=T[e];F(t[2],t[1],t[0])}for(let e=0;e<k;e++){let t=T[e];F(t[0]+O*s,t[1]+O*s,t[2]+O*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;ne(E,t),t+=E.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];ne(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function ne(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=O*e,a=O*(e+1);re(t+r+n,t+i+n,t+i+a,t+r+a)}}}function P(e,t,n){a.push(e),a.push(t),a.push(n)}function F(e,t,i){I(e),I(t),I(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);ie(o[0]),ie(o[1]),ie(o[2])}function re(e,t,i,a){I(e),I(t),I(a),I(t),I(i),I(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);ie(s[0]),ie(s[1]),ie(s[3]),ie(s[1]),ie(s[2]),ie(s[3])}function I(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function ie(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return S9(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new r7[i.type]().fromJSON(i)),new e(r,t.options)}},x9={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new Y(a,o),new Y(s,c),new Y(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new Y(o,1-c),new Y(l,1-d),new Y(f,1-m),new Y(h,1-_)]:[new Y(s,1-c),new Y(u,1-d),new Y(p,1-m),new Y(g,1-_)]}};function S9(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var C9=class e extends c8{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new e8(p,3)),this.setAttribute(`normal`,new e8(m,3)),this.setAttribute(`uv`,new e8(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},w9=class extends bb{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new _b(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new _b(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Y(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new c6,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},T9=class extends bb{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=n2,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},E9=class extends bb{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},eS=class extends Cx{constructor(e){super(),this.isLineDashedMaterial=!0,this.type=`LineDashedMaterial`,this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function tS(e,t,n){return!e||!n&&e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function nS(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}var rS=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`call to abstract method`)}intervalChanged_(){}},iS=class extends rS{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ey,endingEnd:Ey}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case e2:i=e,o=2*t-n;break;case t2:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case e2:a=e,s=2*n-t;break;case t2:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},aS=class extends rS{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},oS=class extends rS{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},sS=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=tS(t,this.TimeBufferType),this.values=tS(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:tS(e.times,Array),values:tS(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new oS(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new aS(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new iS(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Cy:t=this.InterpolantFactoryMethodDiscrete;break;case wy:t=this.InterpolantFactoryMethodLinear;break;case Ty:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return console.warn(`THREE.KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Cy;case this.InterpolantFactoryMethodLinear:return wy;case this.InterpolantFactoryMethodSmooth:return Ty}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error(`THREE.KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(console.error(`THREE.KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){console.error(`THREE.KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){console.error(`THREE.KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&nS(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){console.error(`THREE.KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Ty,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,n}};sS.prototype.TimeBufferType=Float32Array,sS.prototype.ValueBufferType=Float32Array,sS.prototype.DefaultInterpolation=wy;var cS=class extends sS{constructor(e,t,n){super(e,t,n)}};cS.prototype.ValueTypeName=`bool`,cS.prototype.ValueBufferType=Array,cS.prototype.DefaultInterpolation=Cy,cS.prototype.InterpolantFactoryMethodLinear=void 0,cS.prototype.InterpolantFactoryMethodSmooth=void 0;var lS=class extends sS{};lS.prototype.ValueTypeName=`color`;var uS=class extends sS{};uS.prototype.ValueTypeName=`number`;var dS=class extends rS{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)S4.slerpFlat(i,0,a,c-o,a,c,s);return i}},fS=class extends sS{InterpolantFactoryMethodLinear(e){return new dS(this.times,this.values,this.getValueSize(),e)}};fS.prototype.ValueTypeName=`quaternion`,fS.prototype.InterpolantFactoryMethodSmooth=void 0;var pS=class extends sS{constructor(e,t,n){super(e,t,n)}};pS.prototype.ValueTypeName=`string`,pS.prototype.ValueBufferType=Array,pS.prototype.DefaultInterpolation=Cy,pS.prototype.InterpolantFactoryMethodLinear=void 0,pS.prototype.InterpolantFactoryMethodSmooth=void 0;var mS=class extends sS{};mS.prototype.ValueTypeName=`vector`;var hS={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(this.files[e]=t)},get:function(e){if(this.enabled!==!1)return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}},gS=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null}}},_S=class{constructor(e){this.manager=e===void 0?gS:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};_S.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var vS={},yS=class extends Error{constructor(e,t){super(e),this.response=t}},bS=class extends _S{constructor(e){super(e)}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=hS.get(e);if(i!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(i),this.manager.itemEnd(e)},0),i;if(vS[e]!==void 0){vS[e].push({onLoad:t,onProgress:n,onError:r});return}vS[e]=[],vS[e].push({onLoad:t,onProgress:n,onError:r});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?`include`:`same-origin`}),o=this.mimeType,s=this.responseType;fetch(a).then(t=>{if(t.status===200||t.status===0){if(t.status===0&&console.warn(`THREE.FileLoader: HTTP Status 0 received.`),typeof ReadableStream>`u`||t.body===void 0||t.body.getReader===void 0)return t;let n=vS[e],r=t.body.getReader(),i=t.headers.get(`X-File-Size`)||t.headers.get(`Content-Length`),a=i?parseInt(i):0,o=a!==0,s=0,c=new ReadableStream({start(e){t();function t(){r.read().then(({done:r,value:i})=>{if(r)e.close();else{s+=i.byteLength;let r=new ProgressEvent(`progress`,{lengthComputable:o,loaded:s,total:a});for(let e=0,t=n.length;e<t;e++){let t=n[e];t.onProgress&&t.onProgress(r)}e.enqueue(i),t()}},t=>{e.error(t)})}}});return new Response(c)}throw new yS(`fetch for "${t.url}" responded with ${t.status}: ${t.statusText}`,t)}).then(e=>{switch(s){case`arraybuffer`:return e.arrayBuffer();case`blob`:return e.blob();case`document`:return e.text().then(e=>new DOMParser().parseFromString(e,o));case`json`:return e.json();default:if(o===void 0)return e.text();{let t=/charset="?([^;"\s]*)"?/i.exec(o),n=t&&t[1]?t[1].toLowerCase():void 0,r=new TextDecoder(n);return e.arrayBuffer().then(e=>r.decode(e))}}}).then(t=>{hS.add(e,t);let n=vS[e];delete vS[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onLoad&&r.onLoad(t)}}).catch(t=>{let n=vS[e];if(n===void 0)throw this.manager.itemError(e),t;delete vS[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onError&&r.onError(t)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}},xS=class extends T6{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new _b(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},SS=class extends xS{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(T6.DEFAULT_UP),this.updateMatrix(),this.groundColor=new _b(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},CS=new T3,wS=new X,TS=new X,ES=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Y(512,512),this.map=null,this.mapPass=null,this.matrix=new T3,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Sx,this._frameExtents=new Y(1,1),this._viewportCount=1,this._viewports=[new _4(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;wS.setFromMatrixPosition(e.matrixWorld),t.position.copy(wS),TS.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(TS),t.updateMatrixWorld(),CS.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(CS),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(CS)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},eC=class extends ax{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},tC=class extends ES{constructor(){super(new eC(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},nC=class extends xS{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(T6.DEFAULT_UP),this.updateMatrix(),this.target=new T6,this.shadow=new tC}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},rC=class extends lx{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},iC=RegExp(`[\\[\\]\\.:\\/]`,`g`),aC=`[^\\[\\]\\.:\\/]`,oC=`((?:WC+[\\/:])*)`.replace(`WC`,aC),sC=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,aC),cC=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,aC),lC=RegExp(`^`+oC+`([^\\[\\]:\\/]+)?`+sC+cC+`$`),uC=[`material`,`materials`,`bones`,`map`],dC=class{constructor(e,t,n){let r=n||fC.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},fC=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(iC,``)}static parseTrackName(e){let t=lC.exec(e);if(t===null)throw Error(`PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);uC.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn(`THREE.PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){console.error(`THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){console.error(`THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){console.error(`THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){console.error(`THREE.PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){console.error(`THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;console.error(`THREE.PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.needsUpdate===void 0?t.matrixWorldNeedsUpdate!==void 0&&(s=this.Versioning.MatrixWorldNeedsUpdate):s=this.Versioning.NeedsUpdate;let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};fC.Composite=dC,fC.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},fC.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},fC.prototype.GetterByBindingType=[fC.prototype._getValue_direct,fC.prototype._getValue_array,fC.prototype._getValue_arrayElement,fC.prototype._getValue_toArray],fC.prototype.SetterByBindingTypeAndVersioning=[[fC.prototype._setValue_direct,fC.prototype._setValue_direct_setNeedsUpdate,fC.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[fC.prototype._setValue_array,fC.prototype._setValue_array_setNeedsUpdate,fC.prototype._setValue_array_setMatrixWorldNeedsUpdate],[fC.prototype._setValue_arrayElement,fC.prototype._setValue_arrayElement_setNeedsUpdate,fC.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[fC.prototype._setValue_fromArray,fC.prototype._setValue_fromArray_setNeedsUpdate,fC.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var pC=new T3,mC=class{constructor(e,t,n=0,r=1/0){this.ray=new w3(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new l6,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error(`THREE.Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return pC.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(pC),this}intersectObject(e,t=!0,n=[]){return gC(e,this,n,t),n.sort(hC),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)gC(e[r],this,n,t);return n.sort(hC),n}};function hC(e,t){return e.distance-t.distance}function gC(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)gC(r[e],t,n,!0)}}var _C=class{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){let e=1e-6;return this.phi=J(this.phi,e,Math.PI-e),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(J(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}},vC=class extends c5{constructor(e,t=0xffff00){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),r=[1,1,1,-1,1,1,-1,-1,1,1,-1,1,1,1,-1,-1,1,-1,-1,-1,-1,1,-1,-1],i=new c8;i.setIndex(new wb(n,1)),i.setAttribute(`position`,new e8(r,3)),super(i,new Cx({color:t,toneMapped:!1})),this.box=e,this.type=`Box3Helper`,this.geometry.computeBoundingSphere()}updateMatrixWorld(e){let t=this.box;t.isEmpty()||(t.getCenter(this.position),t.getSize(this.scale),this.scale.multiplyScalar(.5),super.updateMatrixWorld(e))}dispose(){this.geometry.dispose(),this.material.dispose()}},yC=class extends d2{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}};function bC(e,t,n,r){let i=xC(r);switch(n){case ov:case lv:return e*t;case uv:return e*t*2;case pv:case mv:return e*t/i.components*i.byteLength;case hv:case gv:return e*t*2/i.components*i.byteLength;case sv:return e*t*3/i.components*i.byteLength;case cv:case _v:return e*t*4/i.components*i.byteLength;case vv:case yv:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case bv:case xv:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Cv:case Tv:return Math.max(e,16)*Math.max(t,8)/4;case Sv:case wv:return Math.max(e,8)*Math.max(t,8)/2;case Ev:case ey:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ty:case ny:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ry:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case iy:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case ay:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case oy:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case sy:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case cy:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case ly:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case uy:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case dy:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case fy:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case py:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case my:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case hy:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case gy:case _y:case vy:return Math.ceil(e/4)*Math.ceil(t/4)*16;case yy:case by:return Math.ceil(e/4)*Math.ceil(t/4)*8;case xy:case Sy:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function xC(e){switch(e){case x0:case S0:return{byteLength:1,components:1};case w0:case C0:case tv:return{byteLength:2,components:1};case nv:case rv:return{byteLength:2,components:4};case E0:case T0:case ev:return{byteLength:4,components:1};case av:return{byteLength:4,components:3}}throw Error(`Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`171`}})),typeof window<`u`&&(window.__THREE__?console.warn(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`171`);function SC(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function CC(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var wC={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distanceRGBA_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Z={common:{diffuse:{value:new _b(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new S2},alphaMap:{value:null},alphaMapTransform:{value:new S2},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new S2}},envmap:{envMap:{value:null},envMapRotation:{value:new S2},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new S2}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new S2}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new S2},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new S2},normalScale:{value:new Y(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new S2},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new S2}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new S2}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new S2}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new _b(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new _b(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new S2},alphaTest:{value:0},uvTransform:{value:new S2}},sprite:{diffuse:{value:new _b(0xffffff)},opacity:{value:1},center:{value:new Y(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new S2},alphaMap:{value:null},alphaMapTransform:{value:new S2},alphaTest:{value:0}}},TC={basic:{uniforms:T8([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:wC.meshbasic_vert,fragmentShader:wC.meshbasic_frag},lambert:{uniforms:T8([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new _b(0)}}]),vertexShader:wC.meshlambert_vert,fragmentShader:wC.meshlambert_frag},phong:{uniforms:T8([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new _b(0)},specular:{value:new _b(1118481)},shininess:{value:30}}]),vertexShader:wC.meshphong_vert,fragmentShader:wC.meshphong_frag},standard:{uniforms:T8([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new _b(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:wC.meshphysical_vert,fragmentShader:wC.meshphysical_frag},toon:{uniforms:T8([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new _b(0)}}]),vertexShader:wC.meshtoon_vert,fragmentShader:wC.meshtoon_frag},matcap:{uniforms:T8([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:wC.meshmatcap_vert,fragmentShader:wC.meshmatcap_frag},points:{uniforms:T8([Z.points,Z.fog]),vertexShader:wC.points_vert,fragmentShader:wC.points_frag},dashed:{uniforms:T8([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:wC.linedashed_vert,fragmentShader:wC.linedashed_frag},depth:{uniforms:T8([Z.common,Z.displacementmap]),vertexShader:wC.depth_vert,fragmentShader:wC.depth_frag},normal:{uniforms:T8([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:wC.meshnormal_vert,fragmentShader:wC.meshnormal_frag},sprite:{uniforms:T8([Z.sprite,Z.fog]),vertexShader:wC.sprite_vert,fragmentShader:wC.sprite_frag},background:{uniforms:{uvTransform:{value:new S2},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:wC.background_vert,fragmentShader:wC.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new S2}},vertexShader:wC.backgroundCube_vert,fragmentShader:wC.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:wC.cube_vert,fragmentShader:wC.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:wC.equirect_vert,fragmentShader:wC.equirect_frag},distanceRGBA:{uniforms:T8([Z.common,Z.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:wC.distanceRGBA_vert,fragmentShader:wC.distanceRGBA_frag},shadow:{uniforms:T8([Z.lights,Z.fog,{color:{value:new _b(0)},opacity:{value:1}}]),vertexShader:wC.shadow_vert,fragmentShader:wC.shadow_frag}};TC.physical={uniforms:T8([TC.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new S2},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new S2},clearcoatNormalScale:{value:new Y(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new S2},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new S2},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new S2},sheen:{value:0},sheenColor:{value:new _b(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new S2},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new S2},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new S2},transmissionSamplerSize:{value:new Y},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new S2},attenuationDistance:{value:0},attenuationColor:{value:new _b(0)},specularColor:{value:new _b(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new S2},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new S2},anisotropyVector:{value:new Y},anisotropyMap:{value:null},anisotropyMapTransform:{value:new S2}}]),vertexShader:wC.meshphysical_vert,fragmentShader:wC.meshphysical_frag};var EC={r:0,b:0,g:0},ew=new c6,tw=new T3;function nw(e,t,n,r,i,a,o){let s=new _b(0),c=a===!0?0:1,l,u,d=null,f=0,p=null;function m(e){let r=e.isScene===!0?e.background:null;return r&&r.isTexture&&(r=(e.backgroundBlurriness>0?n:t).get(r)),r}function h(t,n){t.getRGB(EC,ex(e)),r.buffers.color.setClear(EC.r,EC.g,EC.b,n,o)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,h(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,h(s,c)},render:function(t){let n=!1,i=m(t);i===null?h(s,c):i&&i.isColor&&(h(i,1),n=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?r.buffers.color.setClear(0,0,0,1,o):a===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||n)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let r=m(n);r&&(r.isCubeTexture||r.mapping===306)?(u===void 0&&(u=new b8(new C8(1,1,1),new ix({name:`BackgroundCubeMaterial`,uniforms:w8(TC.backgroundCube.uniforms),vertexShader:TC.backgroundCube.vertexShader,fragmentShader:TC.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),ew.copy(n.backgroundRotation),ew.x*=-1,ew.y*=-1,ew.z*=-1,r.isCubeTexture&&r.isRenderTargetTexture===!1&&(ew.y*=-1,ew.z*=-1),u.material.uniforms.envMap.value=r,u.material.uniforms.flipEnvMap.value=r.isCubeTexture&&r.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(tw.makeRotationFromEuler(ew)),u.material.toneMapped=s4.getTransfer(r.colorSpace)!==s2,(d!==r||f!==r.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null)):r&&r.isTexture&&(l===void 0&&(l=new b8(new C9(2,2),new ix({name:`BackgroundMaterial`,uniforms:w8(TC.background.uniforms),vertexShader:TC.background.vertexShader,fragmentShader:TC.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=r,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.toneMapped=s4.getTransfer(r.colorSpace)!==s2,r.matrixAutoUpdate===!0&&r.updateMatrix(),l.material.uniforms.uvTransform.value.copy(r.matrix),(d!==r||f!==r.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null))},dispose:function(){u!==void 0&&(u.geometry.dispose(),u.material.dispose()),l!==void 0&&(l.geometry.dispose(),l.material.dispose())}}}function rw(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=o[n.id];s===void 0&&(s={},o[n.id]=s);let c=s[a];return c===void 0&&(c=u(e.createVertexArray()),s[a]=c),c}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e.id]},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];if(n[e.id]===void 0)continue;let i=n[e.id];for(let e in i)c(i[e].object),delete i[e];delete n[e.id]}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function iw(e,t,n){let r;function i(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=i,this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)},this.renderMultiDrawInstances=function(e,a,o,s){if(o===0)return;let c=t.get(`WEBGL_multi_draw`);if(c===null)for(let t=0;t<e.length;t++)i(e[t],a[t],s[t]);else{c.multiDrawArraysInstancedWEBGL(r,e,0,a,0,s,0,o);let t=0;for(let e=0;e<o;e++)t+=a[e]*s[e];n.update(t,r,1)}}}function aw(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(console.warn(`THREE.WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.logarithmicDepthBuffer===!0,l=n.reverseDepthBuffer===!0&&t.has(`EXT_clip_control`),u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=d>0,y=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&n!==1015&&!i)},precision:o,logarithmicDepthBuffer:c,reverseDepthBuffer:l,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,vertexTextures:v,maxSamples:y}}function ow(e){let t=this,n=null,r=0,i=!1,a=!1,o=new yx,s=new S2,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function sw(e){let t=new WeakMap;function n(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function r(e){let n=e.target;n.removeEventListener(`dispose`,r);let i=t.get(n);i!==void 0&&(t.delete(n),i.dispose())}return{get:function(i){if(i&&i.isTexture){let a=i.mapping;if(a===303||a===304){if(t.has(i))return n(t.get(i).texture,i.mapping);{let a=i.image;if(a&&a.height>0){let o=new mx(a.height);return o.fromEquirectangularTexture(e,i),t.set(i,o),i.addEventListener(`dispose`,r),n(o.texture,i.mapping)}return null}}}return i},dispose:function(){t=new WeakMap}}}var cw=4,lw=[.125,.215,.35,.446,.526,.582],uw=20,dw=new eC,fw=new _b,pw=null,mw=0,hw=0,gw=!1,_w=(1+Math.sqrt(5))/2,vw=1/_w,yw=[new X(-_w,vw,0),new X(_w,vw,0),new X(-vw,0,_w),new X(vw,0,_w),new X(0,_w,-vw),new X(0,_w,vw),new X(-1,1,-1),new X(1,1,-1),new X(-1,1,1),new X(1,1,1)],bw=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100){pw=this._renderer.getRenderTarget(),mw=this._renderer.getActiveCubeFace(),hw=this._renderer.getActiveMipmapLevel(),gw=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let i=this._allocateTargets();return i.depthBuffer=!0,this._sceneToCubeUV(e,n,r,i),t>0&&this._blur(i,0,0,t),this._applyPMREM(i),this._cleanup(i),i}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ew(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Tw(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(pw,mw,hw),this._renderer.xr.enabled=gw,e.scissorTest=!1,Cw(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),pw=this._renderer.getRenderTarget(),mw=this._renderer.getActiveCubeFace(),hw=this._renderer.getActiveMipmapLevel(),gw=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:v0,minFilter:v0,generateMipmaps:!1,type:tv,format:cv,colorSpace:a2,depthBuffer:!1},r=Sw(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Sw(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=xw(r)),this._blurMaterial=ww(r,e,t)}return r}_compileMaterial(e){let t=new b8(this._lodPlanes[0],e);this._renderer.compile(t,dw)}_sceneToCubeUV(e,t,n,r){let i=new lx(90,1,t,n),a=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],s=this._renderer,c=s.autoClear,l=s.toneMapping;s.getClearColor(fw),s.toneMapping=0,s.autoClear=!1;let u=new xb({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),d=new b8(new C8,u),f=!1,p=e.background;p?p.isColor&&(u.color.copy(p),e.background=null,f=!0):(u.color.copy(fw),f=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(i.up.set(0,a[t],0),i.lookAt(o[t],0,0)):n===1?(i.up.set(0,0,a[t]),i.lookAt(0,o[t],0)):(i.up.set(0,a[t],0),i.lookAt(0,0,o[t]));let c=this._cubeSize;Cw(r,n*c,t>2?c:0,c,c),s.setRenderTarget(r),f&&s.render(d,i),s.render(e,i)}d.geometry.dispose(),d.material.dispose(),s.toneMapping=l,s.autoClear=c,e.background=p}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ew()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Tw());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new b8(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;Cw(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,dw)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let t=1;t<r;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),i=yw[(r-t-1)%yw.length];this._blur(e,t-1,t,n,i)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new b8(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):uw;m>uw&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${uw}`);let h=[],g=0;for(let e=0;e<uw;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];Cw(t,3*v*(r>_-cw?r-_+cw:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,dw)}};function xw(e){let t=[],n=[],r=[],i=e,a=e-cw+1+lw.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-cw?s=lw[o-e+cw-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new c8;h.setAttribute(`position`,new wb(f,3)),h.setAttribute(`uv`,new wb(p,2)),h.setAttribute(`faceIndex`,new wb(m,1)),t.push(h),i>cw&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}function Sw(e,t,n){let r=new y4(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function Cw(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function ww(e,t,n){let r=new Float32Array(uw),i=new X(0,1,0);return new ix({name:`SphericalGaussianBlur`,defines:{n:uw,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:eT(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Tw(){return new ix({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:eT(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Ew(){return new ix({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:eT(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function eT(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function tT(e){let t=new WeakMap,n=null;function r(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function i(e){let n=e.target;n.removeEventListener(`dispose`,i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}return{get:function(a){if(a&&a.isTexture){let o=a.mapping,s=o===303||o===304,c=o===301||o===302;if(s||c){let o=t.get(a),l=o===void 0?0:o.texture.pmremVersion;if(a.isRenderTargetTexture&&a.pmremVersion!==l)return n===null&&(n=new bw(e)),o=s?n.fromEquirectangular(a,o):n.fromCubemap(a,o),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),o.texture;if(o!==void 0)return o.texture;{let l=a.image;return s&&l&&l.height>0||c&&l&&r(l)?(n===null&&(n=new bw(e)),o=s?n.fromEquirectangular(a):n.fromCubemap(a),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),a.addEventListener(`dispose`,i),o.texture):null}}}return a},dispose:function(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}}}function nT(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&t4(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function rT(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let s=new(w2(n)?Eb:Tb)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}return{get:function(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&s(e)}else s(e);return a.get(e)}}}function iT(e,t,n){let r,i,a;function o(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))}this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=o,this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)},this.renderMultiDrawInstances=function(e,s,c,l){if(c===0)return;let u=t.get(`WEBGL_multi_draw`);if(u===null)for(let t=0;t<e.length;t++)o(e[t]/a,s[t],l[t]);else{u.multiDrawElementsInstancedWEBGL(r,s,0,i,e,0,l,0,c);let t=0;for(let e=0;e<c;e++)t+=s[e]*l[e];n.update(t,r,1)}}}function aT(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}}}function oT(e,t,n){let r=new WeakMap,i=new _4;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new b4(h,p,m,u);g.type=ev,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new Y(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function sT(e,t,n,r){let i=new WeakMap;function a(e){let t=e.target;t.removeEventListener(`dispose`,a),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(o){let s=r.render.frame,c=o.geometry,l=t.get(o,c);if(i.get(l)!==s&&(t.update(l),i.set(l,s)),o.isInstancedMesh&&(o.hasEventListener(`dispose`,a)===!1&&o.addEventListener(`dispose`,a),i.get(o)!==s&&(n.update(o.instanceMatrix,e.ARRAY_BUFFER),o.instanceColor!==null&&n.update(o.instanceColor,e.ARRAY_BUFFER),i.set(o,s))),o.isSkinnedMesh){let e=o.skeleton;i.get(e)!==s&&(e.update(),i.set(e,s))}return l},dispose:function(){i=new WeakMap}}}var cT=new g4,lT=new u5(1,1),uT=new b4,dT=new x4,fT=new px,pT=[],mT=[],hT=new Float32Array(16),gT=new Float32Array(9),_T=new Float32Array(4);function vT(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=pT[i];if(a===void 0&&(a=new Float32Array(i),pT[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function yT(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function bT(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function xT(e,t){let n=mT[t];n===void 0&&(n=new Int32Array(t),mT[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ST(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function CT(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(yT(n,t))return;e.uniform2fv(this.addr,t),bT(n,t)}}function wT(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(yT(n,t))return;e.uniform3fv(this.addr,t),bT(n,t)}}function TT(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(yT(n,t))return;e.uniform4fv(this.addr,t),bT(n,t)}}function ET(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(yT(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),bT(n,t)}else{if(yT(n,r))return;_T.set(r),e.uniformMatrix2fv(this.addr,!1,_T),bT(n,r)}}function eE(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(yT(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),bT(n,t)}else{if(yT(n,r))return;gT.set(r),e.uniformMatrix3fv(this.addr,!1,gT),bT(n,r)}}function tE(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(yT(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),bT(n,t)}else{if(yT(n,r))return;hT.set(r),e.uniformMatrix4fv(this.addr,!1,hT),bT(n,r)}}function nE(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function rE(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(yT(n,t))return;e.uniform2iv(this.addr,t),bT(n,t)}}function iE(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(yT(n,t))return;e.uniform3iv(this.addr,t),bT(n,t)}}function aE(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(yT(n,t))return;e.uniform4iv(this.addr,t),bT(n,t)}}function oE(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function sE(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(yT(n,t))return;e.uniform2uiv(this.addr,t),bT(n,t)}}function cE(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(yT(n,t))return;e.uniform3uiv(this.addr,t),bT(n,t)}}function lE(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(yT(n,t))return;e.uniform4uiv(this.addr,t),bT(n,t)}}function uE(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),this.type===e.SAMPLER_2D_SHADOW?(lT.compareFunction=515,a=lT):a=cT,n.setTexture2D(t||a,i)}function dE(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||dT,i)}function fE(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||fT,i)}function pE(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||uT,i)}function mE(e){switch(e){case 5126:return ST;case 35664:return CT;case 35665:return wT;case 35666:return TT;case 35674:return ET;case 35675:return eE;case 35676:return tE;case 5124:case 35670:return nE;case 35667:case 35671:return rE;case 35668:case 35672:return iE;case 35669:case 35673:return aE;case 5125:return oE;case 36294:return sE;case 36295:return cE;case 36296:return lE;case 35678:case 36198:case 36298:case 36306:case 35682:return uE;case 35679:case 36299:case 36307:return dE;case 35680:case 36300:case 36308:case 36293:return fE;case 36289:case 36303:case 36311:case 36292:return pE}}function hE(e,t){e.uniform1fv(this.addr,t)}function gE(e,t){let n=vT(t,this.size,2);e.uniform2fv(this.addr,n)}function _E(e,t){let n=vT(t,this.size,3);e.uniform3fv(this.addr,n)}function vE(e,t){let n=vT(t,this.size,4);e.uniform4fv(this.addr,n)}function yE(e,t){let n=vT(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function bE(e,t){let n=vT(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function xE(e,t){let n=vT(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function SE(e,t){e.uniform1iv(this.addr,t)}function CE(e,t){e.uniform2iv(this.addr,t)}function wE(e,t){e.uniform3iv(this.addr,t)}function TE(e,t){e.uniform4iv(this.addr,t)}function EE(e,t){e.uniform1uiv(this.addr,t)}function eD(e,t){e.uniform2uiv(this.addr,t)}function tD(e,t){e.uniform3uiv(this.addr,t)}function nD(e,t){e.uniform4uiv(this.addr,t)}function rD(e,t,n){let r=this.cache,i=t.length,a=xT(n,i);yT(r,a)||(e.uniform1iv(this.addr,a),bT(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||cT,a[e])}function iD(e,t,n){let r=this.cache,i=t.length,a=xT(n,i);yT(r,a)||(e.uniform1iv(this.addr,a),bT(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||dT,a[e])}function aD(e,t,n){let r=this.cache,i=t.length,a=xT(n,i);yT(r,a)||(e.uniform1iv(this.addr,a),bT(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||fT,a[e])}function oD(e,t,n){let r=this.cache,i=t.length,a=xT(n,i);yT(r,a)||(e.uniform1iv(this.addr,a),bT(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||uT,a[e])}function sD(e){switch(e){case 5126:return hE;case 35664:return gE;case 35665:return _E;case 35666:return vE;case 35674:return yE;case 35675:return bE;case 35676:return xE;case 5124:case 35670:return SE;case 35667:case 35671:return CE;case 35668:case 35672:return wE;case 35669:case 35673:return TE;case 5125:return EE;case 36294:return eD;case 36295:return tD;case 36296:return nD;case 35678:case 36198:case 36298:case 36306:case 35682:return rD;case 35679:case 36299:case 36307:return iD;case 35680:case 36300:case 36308:case 36293:return aD;case 36289:case 36303:case 36311:case 36292:return oD}}var cD=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=mE(t.type)}},lD=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=sD(t.type)}},uD=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},dD=/(\w+)(\])?(\[|\.)?/g;function fD(e,t){e.seq.push(t),e.map[t.id]=t}function pD(e,t,n){let r=e.name,i=r.length;for(dD.lastIndex=0;;){let a=dD.exec(r),o=dD.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){fD(n,l===void 0?new cD(s,e,t):new lD(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new uD(s),fD(n,e)),n=e}}}var mD=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);pD(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function hD(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var gD=37297,_D=0;function vD(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var yD=new S2;function bD(e){s4._getMatrix(yD,s4.workingColorSpace,e);let t=`mat3( ${yD.elements.map(e=>e.toFixed(4))} )`;switch(s4.getTransfer(e)){case o2:return[t,`LinearTransferOETF`];case s2:return[t,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function xD(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=e.getShaderInfoLog(t).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+vD(e.getShaderSource(t),r)}return i}function SD(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`Cineon`;break;case 4:n=`ACESFilmic`;break;case 6:n=`AgX`;break;case 7:n=`Neutral`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var CD=new X;function wD(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function TD(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function ED(e){return e!==``}function eO(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function tO(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var nO=/^[ \t]*#include +<([\w\d./]+)>/gm;function rO(e){return e.replace(nO,aO)}var iO=new Map;function aO(e,t){let n=wC[t];if(n===void 0){let e=iO.get(t);if(e!==void 0)n=wC[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return rO(n)}var oO=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function sO(e){return e.replace(oO,cO)}function cO(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function lO(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}function uO(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}function dO(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}function fO(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}function pO(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function mO(e,t,n,r){var i;let a=e.getContext(),o=n.defines,s=n.vertexShader,c=n.fragmentShader,l=(i=`SHADOWMAP_TYPE_BASIC`,n.shadowMapType===1?i=`SHADOWMAP_TYPE_PCF`:n.shadowMapType===2?i=`SHADOWMAP_TYPE_PCF_SOFT`:n.shadowMapType===3&&(i=`SHADOWMAP_TYPE_VSM`),i),u=uO(n),d=dO(n),f=fO(n),p=pO(n),m=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(ED).join(`
`),h=wD(o),g=a.createProgram(),_,v,y=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(ED).join(`
`)).length>0&&(_+=`
`),(v=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(ED).join(`
`)).length>0&&(v+=`
`)):(_=[lO(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.reverseDepthBuffer?`#define USE_REVERSEDEPTHBUF`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(ED).join(`
`),v=[lO(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,p?`#define CUBEUV_TEXEL_WIDTH `+p.texelWidth:``,p?`#define CUBEUV_TEXEL_HEIGHT `+p.texelHeight:``,p?`#define CUBEUV_MAX_MIP `+p.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor||n.batchingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.reverseDepthBuffer?`#define USE_REVERSEDEPTHBUF`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:wC.tonemapping_pars_fragment,n.toneMapping===0?``:SD(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,wC.colorspace_pars_fragment,function(e,t){let n=bD(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(s4.getLuminanceCoefficients(CD),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${CD.x.toFixed(4)}, ${CD.y.toFixed(4)}, ${CD.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(ED).join(`
`)),s=rO(s),s=eO(s,n),s=tO(s,n),c=rO(c),c=eO(c,n),c=tO(c,n),s=sO(s),c=sO(c),n.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,_=[m,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+_,v=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+v);let b=y+_+s,x=y+v+c,S=hD(a,a.VERTEX_SHADER,b),C=hD(a,a.FRAGMENT_SHADER,x);a.attachShader(g,S),a.attachShader(g,C),n.index0AttributeName===void 0?n.morphTargets===!0&&a.bindAttribLocation(g,0,`position`):a.bindAttribLocation(g,0,n.index0AttributeName),a.linkProgram(g);function w(t){if(e.debug.checkShaderErrors){let n=a.getProgramInfoLog(g).trim(),r=a.getShaderInfoLog(S).trim(),i=a.getShaderInfoLog(C).trim(),o=!0,s=!0;if(a.getProgramParameter(g,a.LINK_STATUS)===!1){if(o=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(a,g,S,C);else{let e=xD(a,S,`vertex`),r=xD(a,C,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+a.getError()+` - VALIDATE_STATUS `+a.getProgramParameter(g,a.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+n+`
`+e+`
`+r)}}else n===``?(r===``||i===``)&&(s=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,n);s&&(t.diagnostics={runnable:o,programLog:n,vertexShader:{log:r,prefix:_},fragmentShader:{log:i,prefix:v}})}a.deleteShader(S),a.deleteShader(C),T=new mD(a,g),E=TD(a,g)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=a.getProgramParameter(g,gD)),D},this.destroy=function(){r.releaseStatesOfProgram(this),a.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=_D++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=C,this}var hO=0,gO=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new _O(e),t.set(e,n)),n}},_O=class{constructor(e){this.id=hO++,this.code=e,this.usedTimes=0}};function vO(e,t,n,r,i,a,o){let s=new l6,c=new gO,l=new Set,u=[],d=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return l.add(e),e===0?`uv`:`uv${e}`}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){s.disableAll(),t.supportsVertexTextures&&s.enable(0),t.instancing&&s.enable(1),t.instancingColor&&s.enable(2),t.instancingMorph&&s.enable(3),t.matcap&&s.enable(4),t.envMap&&s.enable(5),t.normalMapObjectSpace&&s.enable(6),t.normalMapTangentSpace&&s.enable(7),t.clearcoat&&s.enable(8),t.iridescence&&s.enable(9),t.alphaTest&&s.enable(10),t.vertexColors&&s.enable(11),t.vertexAlphas&&s.enable(12),t.vertexUv1s&&s.enable(13),t.vertexUv2s&&s.enable(14),t.vertexUv3s&&s.enable(15),t.vertexTangents&&s.enable(16),t.anisotropy&&s.enable(17),t.alphaHash&&s.enable(18),t.batching&&s.enable(19),t.dispersion&&s.enable(20),t.batchingColor&&s.enable(21),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reverseDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),e.push(s.mask)}return{getParameters:function(a,s,u,g,_){let v=g.fog,y=_.geometry,b=a.isMeshStandardMaterial?g.environment:null,x=(a.isMeshStandardMaterial?n:t).get(a.envMap||b),S=x&&x.mapping===306?x.image.height:null,C=m[a.type];a.precision!==null&&(p=i.getMaxPrecision(a.precision))!==a.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,a.precision,`not supported, using`,p,`instead.`);let w=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(y.morphAttributes.position!==void 0&&(E=1),y.morphAttributes.normal!==void 0&&(E=2),y.morphAttributes.color!==void 0&&(E=3),C){let e=TC[C];D=e.vertexShader,O=e.fragmentShader}else D=a.vertexShader,O=a.fragmentShader,c.update(a),k=c.getVertexShaderID(a),A=c.getFragmentShaderID(a);let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=_.isInstancedMesh===!0,ee=_.isBatchedMesh===!0,te=!!a.map,ne=!!a.matcap,P=!!x,F=!!a.aoMap,re=!!a.lightMap,I=!!a.bumpMap,ie=!!a.normalMap,ae=!!a.displacementMap,L=!!a.emissiveMap,oe=!!a.metalnessMap,se=!!a.roughnessMap,ce=a.anisotropy>0,le=a.clearcoat>0,ue=a.dispersion>0,R=a.iridescence>0,de=a.sheen>0,fe=a.transmission>0,pe=ce&&!!a.anisotropyMap,z=le&&!!a.clearcoatMap,me=le&&!!a.clearcoatNormalMap,B=le&&!!a.clearcoatRoughnessMap,V=R&&!!a.iridescenceMap,he=R&&!!a.iridescenceThicknessMap,ge=de&&!!a.sheenColorMap,_e=de&&!!a.sheenRoughnessMap,ve=!!a.specularMap,ye=!!a.specularColorMap,be=!!a.specularIntensityMap,xe=fe&&!!a.transmissionMap,Se=fe&&!!a.thicknessMap,Ce=!!a.gradientMap,we=!!a.alphaMap,Te=a.alphaTest>0,Ee=!!a.alphaHash,et=!!a.extensions,tt=0;a.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(tt=e.toneMapping);let nt={shaderID:C,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:O,defines:a.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:p,batching:ee,batchingColor:ee&&_._colorsTexture!==null,instancing:N,instancingColor:N&&_.instanceColor!==null,instancingMorph:N&&_.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:a2,alphaToCoverage:!!a.alphaToCoverage,map:te,matcap:ne,envMap:P,envMapMode:P&&x.mapping,envMapCubeUVHeight:S,aoMap:F,lightMap:re,bumpMap:I,normalMap:ie,displacementMap:f&&ae,emissiveMap:L,normalMapObjectSpace:ie&&a.normalMapType===1,normalMapTangentSpace:ie&&a.normalMapType===0,metalnessMap:oe,roughnessMap:se,anisotropy:ce,anisotropyMap:pe,clearcoat:le,clearcoatMap:z,clearcoatNormalMap:me,clearcoatRoughnessMap:B,dispersion:ue,iridescence:R,iridescenceMap:V,iridescenceThicknessMap:he,sheen:de,sheenColorMap:ge,sheenRoughnessMap:_e,specularMap:ve,specularColorMap:ye,specularIntensityMap:be,transmission:fe,transmissionMap:xe,thicknessMap:Se,gradientMap:Ce,opaque:a.transparent===!1&&a.blending===1&&a.alphaToCoverage===!1,alphaMap:we,alphaTest:Te,alphaHash:Ee,combine:a.combine,mapUv:te&&h(a.map.channel),aoMapUv:F&&h(a.aoMap.channel),lightMapUv:re&&h(a.lightMap.channel),bumpMapUv:I&&h(a.bumpMap.channel),normalMapUv:ie&&h(a.normalMap.channel),displacementMapUv:ae&&h(a.displacementMap.channel),emissiveMapUv:L&&h(a.emissiveMap.channel),metalnessMapUv:oe&&h(a.metalnessMap.channel),roughnessMapUv:se&&h(a.roughnessMap.channel),anisotropyMapUv:pe&&h(a.anisotropyMap.channel),clearcoatMapUv:z&&h(a.clearcoatMap.channel),clearcoatNormalMapUv:me&&h(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:B&&h(a.clearcoatRoughnessMap.channel),iridescenceMapUv:V&&h(a.iridescenceMap.channel),iridescenceThicknessMapUv:he&&h(a.iridescenceThicknessMap.channel),sheenColorMapUv:ge&&h(a.sheenColorMap.channel),sheenRoughnessMapUv:_e&&h(a.sheenRoughnessMap.channel),specularMapUv:ve&&h(a.specularMap.channel),specularColorMapUv:ye&&h(a.specularColorMap.channel),specularIntensityMapUv:be&&h(a.specularIntensityMap.channel),transmissionMapUv:xe&&h(a.transmissionMap.channel),thicknessMapUv:Se&&h(a.thicknessMap.channel),alphaMapUv:we&&h(a.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(ie||ce),vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:_.isPoints===!0&&!!y.attributes.uv&&(te||we),fog:!!v,useFog:a.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:a.flatShading===!0,sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:M,skinning:_.isSkinnedMesh===!0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&u.length>0,shadowMapType:e.shadowMap.type,toneMapping:tt,decodeVideoTexture:te&&a.map.isVideoTexture===!0&&s4.getTransfer(a.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:L&&a.emissiveMap.isVideoTexture===!0&&s4.getTransfer(a.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionClipCullDistance:et&&a.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(et&&a.extensions.multiDraw===!0||ee)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()};return nt.vertexUv1s=l.has(1),nt.vertexUv2s=l.has(2),nt.vertexUv3s=l.has(3),l.clear(),nt},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=m[e.type],n;if(t){let e=TC[t];n=tx.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r;for(let e=0,t=u.length;e<t;e++){let t=u[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new mO(e,n,t,a),u.push(r)),r},releaseProgram:function(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:u,dispose:function(){c.dispose()}}}function yO(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function bO(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function xO(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function SO(){let e=[],t=0,n=[],r=[],i=[];function a(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.push(u):o.transparent===!0?i.push(u):n.push(u)},unshift:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.unshift(u):o.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||bO),r.length>1&&r.sort(t||xO),i.length>1&&i.sort(t||xO)}}}function CO(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new SO,e.set(t,[i])):n>=r.length?(i=new SO,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function wO(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new X,color:new _b};break;case`SpotLight`:n={position:new X,direction:new X,color:new _b,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new X,color:new _b,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new X,skyColor:new _b,groundColor:new _b};break;case`RectAreaLight`:n={color:new _b,position:new X,halfWidth:new X,halfHeight:new X}}return e[t.id]=n,n}}}function TO(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Y};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Y,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var EO=0;function ek(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function tk(e){let t=new wO,n=TO(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new X);let i=new X,a=new T3,o=new T3;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0;i.sort(ek);for(let e=0,y=i.length;e<y;e++){let y=i[e],b=y.color,x=y.intensity,S=y.distance,C=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)a+=b.r*x,o+=b.g*x,s+=b.b*x;else if(y.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(y.sh.coefficients[e],x);v++}else if(y.isDirectionalLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[c]=t,r.directionalShadowMap[c]=C,r.directionalShadowMatrix[c]=y.shadow.matrix,p++}r.directional[c]=e,c++}else if(y.isSpotLight){let e=t.get(y);e.position.setFromMatrixPosition(y.matrixWorld),e.color.copy(b).multiplyScalar(x),e.distance=S,e.coneCos=Math.cos(y.angle),e.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),e.decay=y.decay,r.spot[u]=e;let i=y.shadow;if(y.map&&(r.spotLightMap[g]=y.map,g++,i.updateMatrices(y),y.castShadow&&_++),r.spotLightMatrix[u]=i.matrix,y.castShadow){let e=n.get(y);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[u]=e,r.spotShadowMap[u]=C,h++}u++}else if(y.isRectAreaLight){let e=t.get(y);e.color.copy(b).multiplyScalar(x),e.halfWidth.set(y.width*.5,0,0),e.halfHeight.set(0,y.height*.5,0),r.rectArea[d]=e,d++}else if(y.isPointLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),e.distance=y.distance,e.decay=y.decay,y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[l]=t,r.pointShadowMap[l]=C,r.pointShadowMatrix[l]=y.shadow.matrix,m++}r.point[l]=e,l++}else if(y.isHemisphereLight){let e=t.get(y);e.skyColor.copy(y.color).multiplyScalar(x),e.groundColor.copy(y.groundColor).multiplyScalar(x),r.hemi[f]=e,f++}}d>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Z.LTC_FLOAT_1,r.rectAreaLTC2=Z.LTC_FLOAT_2):(r.rectAreaLTC1=Z.LTC_HALF_1,r.rectAreaLTC2=Z.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let y=r.hash;(y.directionalLength!==c||y.pointLength!==l||y.spotLength!==u||y.rectAreaLength!==d||y.hemiLength!==f||y.numDirectionalShadows!==p||y.numPointShadows!==m||y.numSpotShadows!==h||y.numSpotMaps!==g||y.numLightProbes!==v)&&(r.directional.length=c,r.spot.length=u,r.rectArea.length=d,r.point.length=l,r.hemi.length=f,r.directionalShadow.length=p,r.directionalShadowMap.length=p,r.pointShadow.length=m,r.pointShadowMap.length=m,r.spotShadow.length=h,r.spotShadowMap.length=h,r.directionalShadowMatrix.length=p,r.pointShadowMatrix.length=m,r.spotLightMatrix.length=h+g-_,r.spotLightMap.length=g,r.numSpotLightShadowsWithMaps=_,r.numLightProbes=v,y.directionalLength=c,y.pointLength=l,y.spotLength=u,y.rectAreaLength=d,y.hemiLength=f,y.numDirectionalShadows=p,y.numPointShadows=m,y.numSpotShadows=h,y.numSpotMaps=g,y.numLightProbes=v,r.version=EO++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=r.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=r.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=r.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),o.identity(),a.copy(f.matrixWorld),a.premultiply(d),o.extractRotation(a),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),l++}else if(f.isPointLight){let e=r.point[s];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s++}else if(f.isHemisphereLight){let e=r.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}},state:r}}function nk(e){let t=new tk(e),n=[],r=[],i={lightsArray:n,shadowsArray:r,camera:null,lights:t,transmissionRenderTarget:{}};return{init:function(e){i.camera=e,n.length=0,r.length=0},state:i,setupLights:function(){t.setup(n)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){n.push(e)},pushShadow:function(e){r.push(e)}}}function rk(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new nk(e),t.set(n,[a])):r>=i.length?(a=new nk(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var ik=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ak=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function ok(e,t,n){let r=new Sx,i=new Y,a=new Y,o=new _4,s=new T9({depthPacking:r2}),c=new E9,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new ix({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Y},radius:{value:4}},vertexShader:ik,fragmentShader:ak}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new c8;m.setAttribute(`position`,new wb(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new b8(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==3&&this.type===3,m=_===3&&this.type!==3;for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){console.warn(`THREE.WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let h=d.getFrameExtents();if(i.multiply(h),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/h.x),i.x=a.x*h.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/h.y),i.y=a.y*h.y,d.mapSize.y=a.y)),d.map===null||p===!0||m===!0){let e=this.type===3?{}:{minFilter:h0,magFilter:h0};d.map!==null&&d.map.dispose(),d.map=new y4(i.x,i.y,e),d.map.texture.name=l.name+`.shadowMap`,d.camera.updateProjectionMatrix()}e.setRenderTarget(d.map),e.clear();let g=d.getViewportCount();for(let e=0;e<g;e++){let t=d.getViewport(e);o.set(a.x*t.x,a.y*t.y,a.x*t.z,a.y*t.w),f.viewport(o),d.updateMatrices(l,e),r=d.getFrustum(),b(n,s,d.camera,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new y4(i.x,i.y)),f.uniforms.shadow_pass.value=n.map.texture,f.uniforms.resolution.value=n.mapSize,f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value=n.mapSize,p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=y(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)b(c[e],i,a,o,s)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}var sk={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function ck(e,t){let n=new function(){let t=!1,n=new _4,r=null,i=new _4(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let e=t.get(`EXT_clip_control`);r?e.clipControlEXT(e.LOWER_LEFT_EXT,e.ZERO_TO_ONE_EXT):e.clipControlEXT(e.LOWER_LEFT_EXT,e.NEGATIVE_ONE_TO_ONE_EXT);let n=o;o=null,this.setClear(n)}r=e},getReversed:function(){return r},setTest:function(t){t?I(e.DEPTH_TEST):ie(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=sk[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(r&&(t=1-t),e.clearDepth(t),o=t)},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?I(e.STENCIL_TEST):ie(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a=new WeakMap,o=new WeakMap,s={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new _b(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,O=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,A=0,j=e.getParameter(e.VERSION);j.indexOf(`WebGL`)===-1?j.indexOf(`OpenGL ES`)!==-1&&(A=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),k=A>=2):(A=parseFloat(/^WebGL (\d)/.exec(j)[1]),k=A>=1);let M=null,N={},ee=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),ne=new _4().fromArray(ee),P=new _4().fromArray(te);function F(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let re={};re[e.TEXTURE_2D]=F(e.TEXTURE_2D,e.TEXTURE_2D,1),re[e.TEXTURE_CUBE_MAP]=F(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),re[e.TEXTURE_2D_ARRAY]=F(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),re[e.TEXTURE_3D]=F(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),I(e.DEPTH_TEST),r.setFunc(3),se(!1),ce(1),I(e.CULL_FACE),oe(0);function I(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function ie(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ae={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ae[103]=e.MIN,ae[104]=e.MAX;let L={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function oe(t,n,r,i,a,o,s,c,l,u){if(t===0)f===!0&&(ie(e.BLEND),f=!1);else if(f===!1&&(I(e.BLEND),f=!0),t!==5){if(t!==p||u!==S){if((m!==100||_!==100)&&(e.blendEquation(e.FUNC_ADD),m=100,_=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.SRC_ALPHA);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.SRC_ALPHA,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFunc(e.ZERO,e.SRC_COLOR);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}h=null,g=null,v=null,y=null,b.set(0,0,0),x=0,p=t,S=u}}else a||=n,o||=r,s||=i,(n!==m||a!==_)&&(e.blendEquationSeparate(ae[n],ae[a]),m=n,_=a),(r!==h||i!==g||o!==v||s!==y)&&(e.blendFuncSeparate(L[r],L[i],L[o],L[s]),h=r,g=i,v=o,y=s),(c.equals(b)===!1||l!==x)&&(e.blendColor(c.r,c.g,c.b,l),b.copy(c),x=l),p=t,S=!1}function se(t){C!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),C=t)}function ce(t){t===0?ie(e.CULL_FACE):(I(e.CULL_FACE),t!==w&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),w=t}function le(t,n,r){t?(I(e.POLYGON_OFFSET_FILL),(E!==n||D!==r)&&(e.polygonOffset(n,r),E=n,D=r)):ie(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:I,disable:ie,bindFramebuffer:function(t,n){return c[t]!==n&&(e.bindFramebuffer(t,n),c[t]=n,t===e.DRAW_FRAMEBUFFER&&(c[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(c[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=u,i=!1;if(t){(r=l.get(n))===void 0&&(r=[],l.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return d!==t&&(e.useProgram(t),d=t,!0)},setBlending:oe,setMaterial:function(t,a){t.side===2?ie(e.CULL_FACE):I(e.CULL_FACE);let o=t.side===1;a&&(o=!o),se(o),t.blending===1&&t.transparent===!1?oe(0):oe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),le(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?I(e.SAMPLE_ALPHA_TO_COVERAGE):ie(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:se,setCullFace:ce,setLineWidth:function(t){t!==T&&(k&&e.lineWidth(t),T=t)},setPolygonOffset:le,setScissorTest:function(t){t?I(e.SCISSOR_TEST):ie(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+O-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+O-1:M);let i=N[r];i===void 0&&(i={type:void 0,texture:void 0},N[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||re[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=N[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))},uniformBlockBinding:function(t,n){let r=o.get(n).get(t);a.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),a.set(n,r))},texStorage2D:function(){try{e.texStorage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},scissor:function(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))},viewport:function(t){P.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),P.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),s={},M=null,N={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new _b(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,ne.set(0,0,e.canvas.width,e.canvas.height),P.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function lk(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Y,u=new WeakMap,d,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function m(e,t){return p?new OffscreenCanvas(e,t):T2(`canvas`)}function h(e,t,n){let r=1,i=ce(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);d===void 0&&(d=m(n,a));let o=t?m(n,a):d;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function g(e){return e.generateMipmaps}function _(t){e.generateMipmap(t)}function v(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function y(n,r,i,a,o=!1){if(n!==null){if(e[n]!==void 0)return e[n];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let s=r;if(r===e.RED&&(i===e.FLOAT&&(s=e.R32F),i===e.HALF_FLOAT&&(s=e.R16F),i===e.UNSIGNED_BYTE&&(s=e.R8)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.R8UI),i===e.UNSIGNED_SHORT&&(s=e.R16UI),i===e.UNSIGNED_INT&&(s=e.R32UI),i===e.BYTE&&(s=e.R8I),i===e.SHORT&&(s=e.R16I),i===e.INT&&(s=e.R32I)),r===e.RG&&(i===e.FLOAT&&(s=e.RG32F),i===e.HALF_FLOAT&&(s=e.RG16F),i===e.UNSIGNED_BYTE&&(s=e.RG8)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RG8UI),i===e.UNSIGNED_SHORT&&(s=e.RG16UI),i===e.UNSIGNED_INT&&(s=e.RG32UI),i===e.BYTE&&(s=e.RG8I),i===e.SHORT&&(s=e.RG16I),i===e.INT&&(s=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGB8UI),i===e.UNSIGNED_SHORT&&(s=e.RGB16UI),i===e.UNSIGNED_INT&&(s=e.RGB32UI),i===e.BYTE&&(s=e.RGB8I),i===e.SHORT&&(s=e.RGB16I),i===e.INT&&(s=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(s=e.RGBA16UI),i===e.UNSIGNED_INT&&(s=e.RGBA32UI),i===e.BYTE&&(s=e.RGBA8I),i===e.SHORT&&(s=e.RGBA16I),i===e.INT&&(s=e.RGBA32I)),r===e.RGB&&i===e.UNSIGNED_INT_5_9_9_9_REV&&(s=e.RGB9_E5),r===e.RGBA){let t=o?o2:s4.getTransfer(a);i===e.FLOAT&&(s=e.RGBA32F),i===e.HALF_FLOAT&&(s=e.RGBA16F),i===e.UNSIGNED_BYTE&&(s=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT_4_4_4_4&&(s=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(s=e.RGB5_A1)}return(s===e.R16F||s===e.R32F||s===e.RG16F||s===e.RG32F||s===e.RGBA16F||s===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),s}function b(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,console.warn(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function x(e,t){return g(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function S(e){let t=e.target;t.removeEventListener(`dispose`,S),w(t),t.isVideoTexture&&u.delete(t)}function C(e){let t=e.target;t.removeEventListener(`dispose`,C),E(t)}function w(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=f.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&T(e),Object.keys(i).length===0&&f.delete(n)}r.remove(e)}function T(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=f.get(i);delete a[n.__cacheKey],o.memory.textures--}function E(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let D=0;function O(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function k(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{te(a,t,i);return}}n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}let A={[f0]:e.REPEAT,[p0]:e.CLAMP_TO_EDGE,[m0]:e.MIRRORED_REPEAT},j={[h0]:e.NEAREST,[g0]:e.NEAREST_MIPMAP_NEAREST,[_0]:e.NEAREST_MIPMAP_LINEAR,[v0]:e.LINEAR,[y0]:e.LINEAR_MIPMAP_NEAREST,[b0]:e.LINEAR_MIPMAP_LINEAR},M={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function N(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&console.warn(`THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,A[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,A[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,A[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,j[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,j[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,M[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ee(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,S));let i=n.source,a=f.get(i);a===void 0&&(a={},f.set(i,a));let s=O(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&T(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function te(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ee(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){n.activeTexture(e.TEXTURE0+s);let t=s4.getPrimaries(s4.workingColorSpace),r=o.colorSpace===``?null:s4.getPrimaries(o.colorSpace),f=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=h(o.image,!1,i.maxTextureSize);p=se(o,p);let m=a.convert(o.format,o.colorSpace),v=a.convert(o.type),S=y(o.internalFormat,m,v,o.colorSpace,o.isVideoTexture);N(c,o);let C,w=o.mipmaps,T=o.isVideoTexture!==!0,E=d.__version===void 0||l===!0,D=u.dataReady,O=x(o,p);if(o.isDepthTexture)S=b(o.format===fv,o.type),E&&(T?n.texStorage2D(e.TEXTURE_2D,1,S,p.width,p.height):n.texImage2D(e.TEXTURE_2D,0,S,p.width,p.height,0,m,v,null));else if(o.isDataTexture){if(w.length>0){T&&E&&n.texStorage2D(e.TEXTURE_2D,O,S,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,v,C.data):n.texImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,m,v,C.data);o.generateMipmaps=!1}else T?(E&&n.texStorage2D(e.TEXTURE_2D,O,S,p.width,p.height),D&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p.width,p.height,m,v,p.data)):n.texImage2D(e.TEXTURE_2D,0,S,p.width,p.height,0,m,v,p.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){T&&E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,S,w[0].width,w[0].height,p.depth);for(let t=0,r=w.length;t<r;t++)if(C=w[t],o.format!==1023){if(m!==null){if(T){if(D){if(o.layerUpdates.size>0){let r=bC(C.width,C.height,o.format,o.type);for(let i of o.layerUpdates){let a=C.data.subarray(i*r/C.data.BYTES_PER_ELEMENT,(i+1)*r/C.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,C.width,C.height,1,m,a)}o.clearLayerUpdates()}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,C.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,S,C.width,C.height,p.depth,0,C.data,0,0)}else console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else T?D&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,v,C.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,S,C.width,C.height,p.depth,0,m,v,C.data)}else{T&&E&&n.texStorage2D(e.TEXTURE_2D,O,S,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,v,C.data):n.texImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,m,v,C.data):m===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,C.data):n.compressedTexImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,C.data)}}else if(o.isDataArrayTexture){if(T){if(E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,S,p.width,p.height,p.depth),D){if(o.layerUpdates.size>0){let t=bC(p.width,p.height,o.format,o.type);for(let r of o.layerUpdates){let i=p.data.subarray(r*t/p.data.BYTES_PER_ELEMENT,(r+1)*t/p.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,r,p.width,p.height,1,m,v,i)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,m,v,p.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,S,p.width,p.height,p.depth,0,m,v,p.data)}else if(o.isData3DTexture)T?(E&&n.texStorage3D(e.TEXTURE_3D,O,S,p.width,p.height,p.depth),D&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,m,v,p.data)):n.texImage3D(e.TEXTURE_3D,0,S,p.width,p.height,p.depth,0,m,v,p.data);else if(o.isFramebufferTexture){if(E){if(T)n.texStorage2D(e.TEXTURE_2D,O,S,p.width,p.height);else{let t=p.width,r=p.height;for(let i=0;i<O;i++)n.texImage2D(e.TEXTURE_2D,i,S,t,r,0,m,v,null),t>>=1,r>>=1}}}else if(w.length>0){if(T&&E){let t=ce(w[0]);n.texStorage2D(e.TEXTURE_2D,O,S,t.width,t.height)}for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m,v,C):n.texImage2D(e.TEXTURE_2D,t,S,m,v,C);o.generateMipmaps=!1}else if(T){if(E){let t=ce(p);n.texStorage2D(e.TEXTURE_2D,O,S,t.width,t.height)}D&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,m,v,p)}else n.texImage2D(e.TEXTURE_2D,0,S,m,v,p);g(o)&&_(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ne(t,o,s){if(o.image.length!==6)return;let c=ee(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=s4.getPrimaries(s4.workingColorSpace),r=o.colorSpace===``?null:s4.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=h(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=se(o,m[e]);let v=m[0],b=a.convert(o.format,o.colorSpace),S=a.convert(o.type),C=y(o.internalFormat,b,S,o.colorSpace),w=o.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=x(o,v),O;if(N(e.TEXTURE_CUBE_MAP,o),f){w&&T&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,v.width,v.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];o.format===1023?w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,b,S,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,b,S,i.data):b===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,b,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,i.data)}}}else{if(O=o.mipmaps,w&&T){O.length>0&&D++;let t=ce(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,t.width,t.height)}for(let t=0;t<6;t++)if(p){w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,b,S,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,m[t].width,m[t].height,0,b,S,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,b,S,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,i.width,i.height,0,b,S,i.data)}}else{w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,b,S,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,b,S,m[t]);for(let r=0;r<O.length;r++){let i=O[r];w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,b,S,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,b,S,i.image[t])}}}g(o)&&_(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function P(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=y(o.internalFormat,d,f,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),oe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,L(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function F(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=b(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=L(n);oe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,l,o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,l,o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=y(o.internalFormat,c,l,o.colorSpace),d=L(n);r&&oe(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,d,u,n.width,n.height):oe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,d,u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function re(t,i){if(i&&i.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);let a=r.get(i.depthTexture);a.__renderTarget=i,a.__webglTexture&&i.depthTexture.image.width===i.width&&i.depthTexture.image.height===i.height||(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),k(i.depthTexture,0);let o=a.__webglTexture,c=L(i);if(i.depthTexture.format===1026)oe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0);else if(i.depthTexture.format===1027)oe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0);else throw Error(`Unknown depthTexture format`)}function I(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)throw Error(`target.depthTexture not supported in Cube render targets`);re(i.__webglFramebuffer,t)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),F(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),F(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ie=[],ae=[];function L(e){return Math.min(i.maxSamples,e.samples)}function oe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function se(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(s4.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,n)),t}function ce(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=D;return e>=i.maxTextures&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+i.maxTextures),D+=1,e},this.resetTextureUnits=function(){D=0},this.setTexture2D=k,this.setTexture2DArray=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?te(a,t,i):n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i)},this.setTexture3D=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?te(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ne(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)},this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&P(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&I(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,C);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&oe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=y(r.internalFormat,i,o,r.colorSpace,t.isXRRenderTarget===!0),u=L(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),F(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),N(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)P(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else P(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);g(i)&&_(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a);n.bindTexture(e.TEXTURE_2D,o.__webglTexture),N(e.TEXTURE_2D,a),P(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,e.TEXTURE_2D,0),g(a)&&_(e.TEXTURE_2D)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),N(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)P(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else P(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);g(i)&&_(r),n.unbindTexture()}t.depthBuffer&&I(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(g(a)){let t=v(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),_(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(oe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ie.length=0,ae.length=0,ie.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.resolveDepthBuffer===!1&&(ie.push(l),ae.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,ae)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ie))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.resolveDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=I,this.setupFrameBufferTexture=P,this.useMultisampledRTT=oe}function uk(e,t){return{convert:function(n,r=``){let i,a=s4.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1024)return e.LUMINANCE;if(n===1025)return e.LUMINANCE_ALPHA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36492)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var dk={type:`move`},fk=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new l5,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new l5,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new l5,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1);o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(dk)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new l5;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},pk=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,mk=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,hk=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let r=new g4,i=e.properties.get(r);i.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ix({vertexShader:pk,fragmentShader:mk,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new b8(new C9(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},gk=class extends d2{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=new hk,h=t.getContextAttributes(),g=null,_=null,v=[],y=[],b=new Y,x=null,S=new lx;S.viewport=new _4;let C=new lx;C.viewport=new _4;let w=[S,C],T=new rC,E=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=v[e];return t===void 0&&(t=new fk,v[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=v[e];return t===void 0&&(t=new fk,v[e]=t),t.getGripSpace()},this.getHand=function(e){let t=v[e];return t===void 0&&(t=new fk,v[e]=t),t.getHandSpace()};function O(e){let t=y.indexOf(e.inputSource);if(t===-1)return;let n=v[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function k(){r.removeEventListener(`select`,O),r.removeEventListener(`selectstart`,O),r.removeEventListener(`selectend`,O),r.removeEventListener(`squeeze`,O),r.removeEventListener(`squeezestart`,O),r.removeEventListener(`squeezeend`,O),r.removeEventListener(`end`,k),r.removeEventListener(`inputsourceschange`,A);for(let e=0;e<v.length;e++){let t=y[e];t!==null&&(y[e]=null,v[e].disconnect(t))}E=null,D=null,m.reset(),e.setRenderTarget(g),f=null,d=null,u=null,r=null,_=null,P.stop(),n.isPresenting=!1,e.setPixelRatio(x),e.setSize(b.width,b.height,!1),n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(g=e.getRenderTarget(),r.addEventListener(`select`,O),r.addEventListener(`selectstart`,O),r.addEventListener(`selectend`,O),r.addEventListener(`squeeze`,O),r.addEventListener(`squeezestart`,O),r.addEventListener(`squeezeend`,O),r.addEventListener(`end`,k),r.addEventListener(`inputsourceschange`,A),h.xrCompatible!==!0&&await t.makeXRCompatible(),x=e.getPixelRatio(),e.getSize(b),r.renderState.layers===void 0){let n={antialias:h.antialias,alpha:!0,depth:h.depth,stencil:h.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new y4(f.framebufferWidth,f.framebufferHeight,{format:cv,type:x0,colorSpace:e.outputColorSpace,stencilBuffer:h.stencil})}else{let n=null,a=null,o=null;h.depth&&(o=h.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=h.stencil?fv:dv,a=h.stencil?iv:E0);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=new XRWebGLBinding(r,t),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),_=new y4(d.textureWidth,d.textureHeight,{format:cv,type:x0,depthTexture:new u5(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:h.stencil,colorSpace:e.outputColorSpace,samples:h.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),P.setContext(r),P.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function A(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=y.indexOf(n);r>=0&&(y[r]=null,v[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=y.indexOf(n);if(r===-1){for(let e=0;e<v.length;e++)if(e>=y.length){y.push(n),r=e;break}else if(y[e]===null){y[e]=n,r=e;break}if(r===-1)break}let i=v[r];i&&i.connect(n)}}let j=new X,M=new X;function N(e,t,n){j.setFromMatrixPosition(t.matrixWorld),M.setFromMatrixPosition(n.matrixWorld);let r=j.distanceTo(M),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function ee(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;m.texture!==null&&(m.depthNear>0&&(t=m.depthNear),m.depthFar>0&&(n=m.depthFar)),T.near=C.near=S.near=t,T.far=C.far=S.far=n,(E!==T.near||D!==T.far)&&(r.updateRenderState({depthNear:T.near,depthFar:T.far}),E=T.near,D=T.far),S.layers.mask=e.layers.mask|2,C.layers.mask=e.layers.mask|4,T.layers.mask=S.layers.mask|C.layers.mask;let i=e.parent,a=T.cameras;ee(T,i);for(let e=0;e<a.length;e++)ee(a[e],i);a.length===2?N(T,S,C):T.projectionMatrix.copy(S.projectionMatrix),te(e,T,i)};function te(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=h2*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return T},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(T)};let ne=null,P=new SC;P.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(_,f.framebuffer),e.setRenderTarget(_));let n=!1;t.length!==T.cameras.length&&(T.cameras.length=0,n=!0);for(let r=0;r<t.length;r++){let i=t[r],a=null;if(f!==null)a=f.getViewport(i);else{let t=u.getViewSubImage(d,i);a=t.viewport,r===0&&(e.setRenderTargetTextures(_,t.colorTexture,d.ignoreDepthValues?void 0:t.depthStencilTexture),e.setRenderTarget(_))}let o=w[r];o===void 0&&(o=new lx,o.layers.enable(r),o.viewport=new _4,w[r]=o),o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(i.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),r===0&&(T.matrix.copy(o.matrix),T.matrix.decompose(T.position,T.quaternion,T.scale)),n===!0&&T.cameras.push(o)}let i=r.enabledFeatures;if(i&&i.includes(`depth-sensing`)){let n=u.getDepthInformation(t[0]);n&&n.isValid&&n.texture&&m.init(e,n,r.renderState)}}for(let e=0;e<v.length;e++){let t=y[e],n=v[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ne&&ne(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){ne=e},this.dispose=function(){}}},_k=new c6,vk=new T3;function yk(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,_k.copy(o),_k.x*=-1,_k.y*=-1,_k.z*=-1,a.isCubeTexture&&a.isRenderTargetTexture===!1&&(_k.y*=-1,_k.z*=-1),e.envMapRotation.value.setFromMatrix4(vk.makeRotationFromEuler(_k)),e.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,ex(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isMeshBasicMaterial||c.isMeshLambertMaterial?r(e,c):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function bk(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(t){let n=l();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function l(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function u(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(d(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=p(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function d(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function f(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=p(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function p(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function m(t){let n=t.target;n.removeEventListener(`dispose`,m);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n)},update:function(e,n){let o=i[e.id];o===void 0&&(f(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,m));let s=n.program;r.updateUBOMapping(e,s);let l=t.render.frame;a[e.id]!==l&&(u(e),a[e.id]=l)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}}}var xk=class{constructor(e={}){let{canvas:t=E2(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);f=n.getContextAttributes().alpha}else f=a;let p=new Uint32Array(4),m=new Int32Array(4),h=null,g=null,_=[],v=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=i2,this.toneMapping=0,this.toneMappingExposure=1;let y=this,b=!1,x=0,S=0,C=null,w=-1,T=null,E=new _4,D=new _4,O=null,k=new _b(0),A=0,j=t.width,M=t.height,N=1,ee=null,te=null,ne=new _4(0,0,j,M),P=new _4(0,0,j,M),F=!1,re=new Sx,I=!1,ie=!1,ae=new T3,L=new T3,oe=new X,se=new _4,ce={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},le=!1;function ue(){return C===null?N:1}let R=n;function de(e,n){return t.getContext(e,n)}try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r171`),t.addEventListener(`webglcontextlost`,ct,!1),t.addEventListener(`webglcontextrestored`,lt,!1),t.addEventListener(`webglcontextcreationerror`,ut,!1),R===null){let t=`webgl2`;if((R=de(t,e))===null)throw de(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let fe,pe,z,me,B,V,he,ge,_e,ve,ye,be,xe,Se,Ce,we,Te,Ee,et,tt,nt,rt,it,at;function ot(){fe=new nT(R),fe.init(),rt=new uk(R,fe),pe=new aw(R,fe,e,rt),z=new ck(R,fe),pe.reverseDepthBuffer&&d&&z.buffers.depth.setReversed(!0),me=new aT(R),B=new yO,V=new lk(R,fe,z,B,pe,rt,me),he=new sw(y),ge=new tT(y),_e=new CC(R),it=new rw(R,_e),ve=new rT(R,_e,me,it),ye=new sT(R,ve,_e,me),et=new oT(R,pe,V),we=new ow(B),be=new vO(y,he,ge,fe,pe,it,we),xe=new yk(y,B),Se=new CO,Ce=new rk(fe),Ee=new nw(y,he,ge,z,ye,f,s),Te=new ok(y,ye,pe),at=new bk(R,me,pe,z),tt=new iw(R,fe,me),nt=new iT(R,fe,me),me.programs=be.programs,y.capabilities=pe,y.extensions=fe,y.properties=B,y.renderLists=Se,y.shadowMap=Te,y.state=z,y.info=me}ot();let st=new gk(y,R);this.xr=st,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let e=fe.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=fe.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return N},this.setPixelRatio=function(e){e!==void 0&&(N=e,this.setSize(j,M,!1))},this.getSize=function(e){return e.set(j,M)},this.setSize=function(e,n,r=!0){st.isPresenting?console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`):(j=e,M=n,t.width=Math.floor(e*N),t.height=Math.floor(n*N),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(j*N,M*N).floor()},this.setDrawingBufferSize=function(e,n,r){j=e,M=n,N=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.getCurrentViewport=function(e){return e.copy(E)},this.getViewport=function(e){return e.copy(ne)},this.setViewport=function(e,t,n,r){e.isVector4?ne.set(e.x,e.y,e.z,e.w):ne.set(e,t,n,r),z.viewport(E.copy(ne).multiplyScalar(N).round())},this.getScissor=function(e){return e.copy(P)},this.setScissor=function(e,t,n,r){e.isVector4?P.set(e.x,e.y,e.z,e.w):P.set(e,t,n,r),z.scissor(D.copy(P).multiplyScalar(N).round())},this.getScissorTest=function(){return F},this.setScissorTest=function(e){z.setScissorTest(F=e)},this.setOpaqueSort=function(e){ee=e},this.setTransparentSort=function(e){te=e},this.getClearColor=function(e){return e.copy(Ee.getClearColor())},this.setClearColor=function(){Ee.setClearColor.apply(Ee,arguments)},this.getClearAlpha=function(){return Ee.getClearAlpha()},this.setClearAlpha=function(){Ee.setClearAlpha.apply(Ee,arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(C!==null){let t=C.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=C.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=Ee.getClearColor(),r=Ee.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(p[0]=i,p[1]=a,p[2]=o,p[3]=r,R.clearBufferuiv(R.COLOR,0,p)):(m[0]=i,m[1]=a,m[2]=o,m[3]=r,R.clearBufferiv(R.COLOR,0,m))}else r|=R.COLOR_BUFFER_BIT}t&&(r|=R.DEPTH_BUFFER_BIT),n&&(r|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),R.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ct,!1),t.removeEventListener(`webglcontextrestored`,lt,!1),t.removeEventListener(`webglcontextcreationerror`,ut,!1),Ee.dispose(),Se.dispose(),Ce.dispose(),B.dispose(),he.dispose(),ge.dispose(),ye.dispose(),it.dispose(),at.dispose(),be.dispose(),st.dispose(),st.removeEventListener(`sessionstart`,mt),st.removeEventListener(`sessionend`,ht),gt.stop()};function ct(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),b=!0}function lt(){console.log(`THREE.WebGLRenderer: Context Restored.`),b=!1;let e=me.autoReset,t=Te.enabled,n=Te.autoUpdate,r=Te.needsUpdate,i=Te.type;ot(),me.autoReset=e,Te.enabled=t,Te.autoUpdate=n,Te.needsUpdate=r,Te.type=i}function ut(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function dt(e){let t=e.target;t.removeEventListener(`dispose`,dt),function(e){(function(e){let t=B.get(e).programs;t!==void 0&&(t.forEach(function(e){be.releaseProgram(e)}),e.isShaderMaterial&&be.releaseShaderCache(e))})(e),B.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ce);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=Tt(e,t,n,r,i);z.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=ve.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;it.setup(i,r,s,n,c);let h,g=tt;if(c!==null&&(h=_e.get(c),(g=nt).setIndex(h)),i.isMesh)r.wireframe===!0?(z.setLineWidth(r.wireframeLinewidth*ue()),g.setMode(R.LINES)):g.setMode(R.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),z.setLineWidth(e*ue()),i.isLineSegments?g.setMode(R.LINES):i.isLineLoop?g.setMode(R.LINE_LOOP):g.setMode(R.LINE_STRIP)}else i.isPoints?g.setMode(R.POINTS):i.isSprite&&g.setMode(R.TRIANGLES);if(i.isBatchedMesh){if(i._multiDrawInstances!==null)g.renderMultiDrawInstances(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount,i._multiDrawInstances);else if(fe.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?_e.get(c).bytesPerElement:1,o=B.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(R,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function ft(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,St(e,t,n),e.side=0,e.needsUpdate=!0,St(e,t,n),e.side=2):St(e,t,n)}this.compile=function(e,t,n=null){n===null&&(n=e),g=Ce.get(n),g.init(t),v.push(g),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(g.pushLight(e),e.castShadow&&g.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(g.pushLight(e),e.castShadow&&g.pushShadow(e))}),g.setupLights();let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];ft(a,n,e),r.add(a)}else ft(t,n,e),r.add(t)}}),v.pop(),g=null,r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){B.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}fe.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let pt=null;function mt(){gt.stop()}function ht(){gt.start()}let gt=new SC;gt.setAnimationLoop(function(e){pt&&pt(e)}),typeof self<`u`&&gt.setContext(self),this.setAnimationLoop=function(e){pt=e,st.setAnimationLoop(e),e===null?gt.stop():gt.start()},st.addEventListener(`sessionstart`,mt),st.addEventListener(`sessionend`,ht),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(b===!0)return;if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),st.enabled===!0&&st.isPresenting===!0&&(st.cameraAutoUpdate===!0&&st.updateCamera(t),t=st.getCamera()),e.isScene===!0&&e.onBeforeRender(y,e,t,C),g=Ce.get(e,v.length),g.init(t),v.push(g),L.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),re.setFromProjectionMatrix(L),ie=this.localClippingEnabled,I=we.init(this.clippingPlanes,ie),h=Se.get(e,_.length),h.init(),_.push(h),st.enabled===!0&&st.isPresenting===!0){let e=y.xr.getDepthSensingMesh();e!==null&&_t(e,t,-1/0,y.sortObjects)}_t(e,t,0,y.sortObjects),h.finish(),y.sortObjects===!0&&h.sort(ee,te),(le=st.enabled===!1||st.isPresenting===!1||st.hasDepthSensing()===!1)&&Ee.addToRenderList(h,e),this.info.render.frame++,I===!0&&we.beginShadows();let n=g.state.shadowsArray;Te.render(n,e,t),I===!0&&we.endShadows(),this.info.autoReset===!0&&this.info.reset();let r=h.opaque,i=h.transmissive;if(g.setupLights(),t.isArrayCamera){let n=t.cameras;if(i.length>0)for(let t=0,a=n.length;t<a;t++)yt(r,i,e,n[t]);le&&Ee.render(e);for(let t=0,r=n.length;t<r;t++){let r=n[t];vt(h,e,r,r.viewport)}}else i.length>0&&yt(r,i,e,t),le&&Ee.render(e),vt(h,e,t);C!==null&&(V.updateMultisampleRenderTarget(C),V.updateRenderTargetMipmap(C)),e.isScene===!0&&e.onAfterRender(y,e,t),it.resetDefaultState(),w=-1,T=null,v.pop(),v.length>0?(g=v[v.length-1],I===!0&&we.setGlobalState(y.clippingPlanes,g.state.camera)):g=null,_.pop(),h=_.length>0?_[_.length-1]:null};function _t(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)g.pushLight(e),e.castShadow&&g.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||re.intersectsSprite(e)){r&&se.setFromMatrixPosition(e.matrixWorld).applyMatrix4(L);let t=ye.update(e),i=e.material;i.visible&&h.push(e,t,i,n,se.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||re.intersectsObject(e))){let t=ye.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),se.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),se.copy(e.boundingSphere.center)),se.applyMatrix4(e.matrixWorld).applyMatrix4(L)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&h.push(e,t,s,n,se.z,o)}}else i.visible&&h.push(e,t,i,n,se.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)_t(i[e],t,n,r)}function vt(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;g.setupLightsView(n),I===!0&&we.setGlobalState(y.clippingPlanes,n),r&&z.viewport(E.copy(r)),i.length>0&&bt(i,t,n),a.length>0&&bt(a,t,n),o.length>0&&bt(o,t,n),z.buffers.depth.setTest(!0),z.buffers.depth.setMask(!0),z.buffers.color.setMask(!0),z.setPolygonOffset(!1)}function yt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;g.state.transmissionRenderTarget[r.id]===void 0&&(g.state.transmissionRenderTarget[r.id]=new y4(1,1,{generateMipmaps:!0,type:fe.has(`EXT_color_buffer_half_float`)||fe.has(`EXT_color_buffer_float`)?tv:x0,minFilter:b0,samples:4,stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:s4.workingColorSpace}));let a=g.state.transmissionRenderTarget[r.id],o=r.viewport||E;a.setSize(o.z,o.w);let s=y.getRenderTarget();y.setRenderTarget(a),y.getClearColor(k),(A=y.getClearAlpha())<1&&y.setClearColor(0xffffff,.5),y.clear(),le&&Ee.render(n);let c=y.toneMapping;y.toneMapping=0;let l=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),g.setupLightsView(r),I===!0&&we.setGlobalState(y.clippingPlanes,r),bt(e,n,r),V.updateMultisampleRenderTarget(a),V.updateRenderTargetMipmap(a),fe.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=a.object,s=a.geometry,c=a.material,l=a.group;if(c.side===2&&o.layers.test(r.layers)){let t=c.side;c.side=1,c.needsUpdate=!0,xt(o,n,r,s,c,l),c.side=t,c.needsUpdate=!0,e=!0}}e===!0&&(V.updateMultisampleRenderTarget(a),V.updateRenderTargetMipmap(a))}y.setRenderTarget(s),y.setClearColor(k,A),l!==void 0&&(r.viewport=l),y.toneMapping=c}function bt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=r===null?a.material:r,l=a.group;o.layers.test(n.layers)&&xt(o,t,n,s,c,l)}}function xt(e,t,n,r,i,a){e.onBeforeRender(y,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(y,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,y.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,y.renderBufferDirect(n,t,r,i,e,a),i.side=2):y.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(y,t,n,r,i,a)}function St(e,t,n){t.isScene!==!0&&(t=ce);let r=B.get(e),i=g.state.lights,a=g.state.shadowsArray,o=i.state.version,s=be.getParameters(e,i.state,a,t,n),c=be.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?ge:he).get(e.envMap||r.environment),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,dt),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return wt(e,s),u}else s.uniforms=be.getUniforms(e),e.onBeforeCompile(s,y),u=be.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=we.uniform),wt(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function Ct(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=mD.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function wt(e,t){let n=B.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Tt(e,t,n,r,i){t.isScene!==!0&&(t=ce),V.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial?t.environment:null,s=C===null?y.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:a2,c=(r.isMeshStandardMaterial?ge:he).get(r.envMap||o),l=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,u=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),d=!!n.morphAttributes.position,f=!!n.morphAttributes.normal,p=!!n.morphAttributes.color,m=0;r.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(m=y.toneMapping);let h=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=h===void 0?0:h.length,v=B.get(r),b=g.state.lights;if(I===!0&&(ie===!0||e!==T)){let t=e===T&&r.id===w;we.setState(r,e,t)}let x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version?x=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i.colorTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i.colorTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?x=!0:v.envMap===c?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==we.numPlanes||v.numIntersection!==we.numIntersection)?x=!0:v.vertexAlphas===l&&v.vertexTangents===u&&v.morphTargets===d&&v.morphNormals===f&&v.morphColors===p&&v.toneMapping===m?v.morphTargetsCount!==_&&(x=!0):x=!0:x=!0:x=!0:(x=!0,v.__version=r.version);let S=v.currentProgram;x===!0&&(S=St(r,t,i));let E=!1,D=!1,O=!1,k=S.getUniforms(),A=v.uniforms;if(z.useProgram(S.program)&&(O=D=E=!0),r.id!==w&&(w=r.id,D=!0),E||T!==e){z.buffers.depth.getReversed()?(ae.copy(e.projectionMatrix),r4(ae),i4(ae),k.setValue(R,`projectionMatrix`,ae)):k.setValue(R,`projectionMatrix`,e.projectionMatrix),k.setValue(R,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(R,oe.setFromMatrixPosition(e.matrixWorld)),pe.logarithmicDepthBuffer&&k.setValue(R,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(R,`isOrthographic`,e.isOrthographicCamera===!0),T!==e&&(T=e,O=D=!0)}if(i.isSkinnedMesh){k.setOptional(R,i,`bindMatrix`),k.setOptional(R,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(R,`boneTexture`,e.boneTexture,V))}i.isBatchedMesh&&(k.setOptional(R,i,`batchingTexture`),k.setValue(R,`batchingTexture`,i._matricesTexture,V),k.setOptional(R,i,`batchingIdTexture`),k.setValue(R,`batchingIdTexture`,i._indirectTexture,V),k.setOptional(R,i,`batchingColorTexture`),i._colorsTexture!==null&&k.setValue(R,`batchingColorTexture`,i._colorsTexture,V));let j=n.morphAttributes;if((j.position!==void 0||j.normal!==void 0||j.color!==void 0)&&et.update(i,n,S),(D||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,k.setValue(R,`receiveShadow`,i.receiveShadow)),r.isMeshGouraudMaterial&&r.envMap!==null&&(A.envMap.value=c,A.flipEnvMap.value=c.isCubeTexture&&c.isRenderTargetTexture===!1?-1:1),r.isMeshStandardMaterial&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),D&&(k.setValue(R,`toneMappingExposure`,y.toneMappingExposure),v.needsLights&&Et(A,O),a&&r.fog===!0&&xe.refreshFogUniforms(A,a),xe.refreshMaterialUniforms(A,r,N,M,g.state.transmissionRenderTarget[e.id]),mD.upload(R,Ct(v),A,V)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(mD.upload(R,Ct(v),A,V),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(R,`center`,i.center),k.setValue(R,`modelViewMatrix`,i.modelViewMatrix),k.setValue(R,`normalMatrix`,i.normalMatrix),k.setValue(R,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];at.update(n,S),at.bind(n,S)}}return S}function Et(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return x},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(e,t,n){B.get(e.texture).__webglTexture=t,B.get(e.depthTexture).__webglTexture=n;let r=B.get(e);r.__hasExternalTextures=!0,r.__autoAllocateDepthBuffer=n===void 0,r.__autoAllocateDepthBuffer||fe.has(`WEBGL_multisampled_render_to_texture`)===!0&&(console.warn(`THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided`),r.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(e,t){let n=B.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){C=e,x=t,S=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=B.get(e);if(s.__useDefaultFramebuffer!==void 0)z.bindFramebuffer(R.FRAMEBUFFER,null),r=!1;else if(s.__webglFramebuffer===void 0)V.setupRenderTarget(e);else if(s.__hasExternalTextures)V.rebindTextures(e,B.get(e.texture).__webglTexture,B.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(s.__boundDepthTexture!==t){if(t!==null&&B.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.`);V.setupDepthRenderbuffer(e)}}let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=B.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=e.samples>0&&V.useMultisampledRTT(e)===!1?B.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,E.copy(e.viewport),D.copy(e.scissor),O=e.scissorTest}else E.copy(ne).multiplyScalar(N).floor(),D.copy(P).multiplyScalar(N).floor(),O=F;if(z.bindFramebuffer(R.FRAMEBUFFER,i)&&r&&z.drawBuffers(e,i),z.viewport(E),z.scissor(D),z.setScissorTest(O),a){let r=B.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=B.get(e.texture),i=t||0;R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,r.__webglTexture,n||0,i)}w=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let s=B.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(s=s[o]),s){z.bindFramebuffer(R.FRAMEBUFFER,s);try{let o=e.texture,s=o.format,c=o.type;if(!pe.textureFormatReadable(s)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(!pe.textureTypeReadable(c)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&R.readPixels(t,n,r,i,rt.convert(s),rt.convert(c),a)}finally{let e=C===null?null:B.get(C).__webglFramebuffer;z.bindFramebuffer(R.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let s=B.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(s=s[o]),s){let o=e.texture,c=o.format,l=o.type;if(!pe.textureFormatReadable(c))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(!pe.textureTypeReadable(l))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){z.bindFramebuffer(R.FRAMEBUFFER,s);let e=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,e),R.bufferData(R.PIXEL_PACK_BUFFER,a.byteLength,R.STREAM_READ),R.readPixels(t,n,r,i,rt.convert(c),rt.convert(l),0);let o=C===null?null:B.get(C).__webglFramebuffer;z.bindFramebuffer(R.FRAMEBUFFER,o);let u=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await n4(R,u,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,e),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,a),R.deleteBuffer(e),R.deleteSync(u),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){e.isTexture!==!0&&(t4(`WebGLRenderer: copyFramebufferToTexture function signature has changed.`),t=arguments[0]||null,e=arguments[1]);let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;V.setTexture2D(e,0),R.copyTexSubImage2D(R.TEXTURE_2D,n,0,0,o,s,i,a),z.unbindTexture()};let en=R.createFramebuffer(),tn=R.createFramebuffer();this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=null){e.isTexture!==!0&&(t4(`WebGLRenderer: copyTextureToTexture function signature has changed.`),r=arguments[0]||null,e=arguments[1],t=arguments[2],a=arguments[3]||0,n=null),a===null&&(i===0?a=0:(t4(`WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels.`),a=i,i=0));let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=rt.convert(t.format),_=rt.convert(t.type),v;t.isData3DTexture?(V.setTexture3D(t,0),v=R.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(V.setTexture2DArray(t,0),v=R.TEXTURE_2D_ARRAY):(V.setTexture2D(t,0),v=R.TEXTURE_2D),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,t.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,t.unpackAlignment);let y=R.getParameter(R.UNPACK_ROW_LENGTH),b=R.getParameter(R.UNPACK_IMAGE_HEIGHT),x=R.getParameter(R.UNPACK_SKIP_PIXELS),S=R.getParameter(R.UNPACK_SKIP_ROWS),C=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,h.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,h.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,l),R.pixelStorei(R.UNPACK_SKIP_ROWS,u),R.pixelStorei(R.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=B.get(e),r=B.get(t),h=B.get(n.__renderTarget),g=B.get(r.__renderTarget);z.bindFramebuffer(R.READ_FRAMEBUFFER,h.__webglFramebuffer),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,B.get(e).__webglTexture,i,d+n),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,B.get(t).__webglTexture,a,m+n)),R.blitFramebuffer(l,u,o,s,f,p,o,s,R.DEPTH_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||B.has(e)){let n=B.get(e),r=B.get(t);z.bindFramebuffer(R.READ_FRAMEBUFFER,en),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,tn);for(let e=0;e<c;e++)w?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,n.__webglTexture,i),T?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,r.__webglTexture,a),i===0?T?R.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):R.copyTexSubImage2D(v,a,f,p,l,u,o,s):R.blitFramebuffer(l,u,o,s,f,p,o,s,R.COLOR_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?R.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h);R.pixelStorei(R.UNPACK_ROW_LENGTH,y),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,b),R.pixelStorei(R.UNPACK_SKIP_PIXELS,x),R.pixelStorei(R.UNPACK_SKIP_ROWS,S),R.pixelStorei(R.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&R.generateMipmap(v),z.unbindTexture()},this.copyTextureToTexture3D=function(e,t,n=null,r=null,i=0){return e.isTexture!==!0&&(t4(`WebGLRenderer: copyTextureToTexture3D function signature has changed.`),n=arguments[0]||null,r=arguments[1]||null,e=arguments[2],t=arguments[3],i=arguments[4]||0),t4(`WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.`),this.copyTextureToTexture(e,t,n,r,i)},this.initRenderTarget=function(e){B.get(e).__webglFramebuffer===void 0&&V.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?V.setTextureCube(e,0):e.isData3DTexture?V.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?V.setTexture2DArray(e,0):V.setTexture2D(e,0),z.unbindTexture()},this.resetState=function(){x=0,S=0,C=null,z.reset(),it.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return u2}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=s4._getDrawingBufferColorSpace(e),t.unpackColorSpace=s4._getUnpackColorSpace()}},Sk={type:`change`},Ck={type:`start`},wk={type:`end`},Tk=new w3,Ek=new yx,eA=Math.cos(70*x2.DEG2RAD),tA=new X,nA=2*Math.PI,rA={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},iA=1e-6,aA=class extends yC{constructor(e,t=null){super(e,t),this.state=rA.NONE,this.enabled=!0,this.target=new X,this.cursor=new X,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:`ArrowLeft`,UP:`ArrowUp`,RIGHT:`ArrowRight`,BOTTOM:`ArrowDown`},this.mouseButtons={LEFT:u0.ROTATE,MIDDLE:u0.DOLLY,RIGHT:u0.PAN},this.touches={ONE:d0.ROTATE,TWO:d0.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new X,this._lastQuaternion=new S4,this._lastTargetPosition=new X,this._quat=new S4().setFromUnitVectors(e.up,new X(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new _C,this._sphericalDelta=new _C,this._scale=1,this._panOffset=new X,this._rotateStart=new Y,this._rotateEnd=new Y,this._rotateDelta=new Y,this._panStart=new Y,this._panEnd=new Y,this._panDelta=new Y,this._dollyStart=new Y,this._dollyEnd=new Y,this._dollyDelta=new Y,this._dollyDirection=new X,this._mouse=new Y,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=sA.bind(this),this._onPointerDown=oA.bind(this),this._onPointerUp=cA.bind(this),this._onContextMenu=hA.bind(this),this._onMouseWheel=dA.bind(this),this._onKeyDown=fA.bind(this),this._onTouchStart=pA.bind(this),this._onTouchMove=mA.bind(this),this._onMouseDown=lA.bind(this),this._onMouseMove=uA.bind(this),this._interceptControlDown=gA.bind(this),this._interceptControlUp=_A.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener(`pointerdown`,this._onPointerDown),this.domElement.addEventListener(`pointercancel`,this._onPointerUp),this.domElement.addEventListener(`contextmenu`,this._onContextMenu),this.domElement.addEventListener(`wheel`,this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener(`keydown`,this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction=`none`}disconnect(){this.domElement.removeEventListener(`pointerdown`,this._onPointerDown),this.domElement.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.removeEventListener(`pointerup`,this._onPointerUp),this.domElement.removeEventListener(`pointercancel`,this._onPointerUp),this.domElement.removeEventListener(`wheel`,this._onMouseWheel),this.domElement.removeEventListener(`contextmenu`,this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener(`keydown`,this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction=`auto`}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Sk),this.update(),this.state=rA.NONE}update(e=null){let t=this.object.position;tA.copy(t).sub(this.target),tA.applyQuaternion(this._quat),this._spherical.setFromVector3(tA),this.autoRotate&&this.state===rA.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,r=this.maxAzimuthAngle;isFinite(n)&&isFinite(r)&&(n<-Math.PI?n+=nA:n>Math.PI&&(n-=nA),r<-Math.PI?r+=nA:r>Math.PI&&(r-=nA),n<=r?this._spherical.theta=Math.max(n,Math.min(r,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+r)/2?Math.max(n,this._spherical.theta):Math.min(r,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let i=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let e=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),i=e!=this._spherical.radius}if(tA.setFromSpherical(this._spherical),tA.applyQuaternion(this._quatInverse),t.copy(this.target).add(tA),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let e=null;if(this.object.isPerspectiveCamera){let t=tA.length();e=this._clampDistance(t*this._scale);let n=t-e;this.object.position.addScaledVector(this._dollyDirection,n),this.object.updateMatrixWorld(),i=!!n}else if(this.object.isOrthographicCamera){let t=new X(this._mouse.x,this._mouse.y,0);t.unproject(this.object);let n=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),i=n!==this.object.zoom;let r=new X(this._mouse.x,this._mouse.y,0);r.unproject(this.object),this.object.position.sub(r).add(t),this.object.updateMatrixWorld(),e=tA.length()}else console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled.`),this.zoomToCursor=!1;e!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(e).add(this.object.position):(Tk.origin.copy(this.object.position),Tk.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Tk.direction))<eA?this.object.lookAt(this.target):(Ek.setFromNormalAndCoplanarPoint(this.object.up,this.target),Tk.intersectPlane(Ek,this.target))))}else if(this.object.isOrthographicCamera){let e=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),e!==this.object.zoom&&(this.object.updateProjectionMatrix(),i=!0)}return this._scale=1,this._performCursorZoom=!1,i||this._lastPosition.distanceToSquared(this.object.position)>iA||8*(1-this._lastQuaternion.dot(this.object.quaternion))>iA||this._lastTargetPosition.distanceToSquared(this.target)>iA?(this.dispatchEvent(Sk),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e===null?nA/60/60*this.autoRotateSpeed:nA/60*this.autoRotateSpeed*e}_getZoomScale(e){let t=Math.abs(e*.01);return .95**(this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){tA.setFromMatrixColumn(t,0),tA.multiplyScalar(-e),this._panOffset.add(tA)}_panUp(e,t){this.screenSpacePanning===!0?tA.setFromMatrixColumn(t,1):(tA.setFromMatrixColumn(t,0),tA.crossVectors(this.object.up,tA)),tA.multiplyScalar(e),this._panOffset.add(tA)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;tA.copy(r).sub(this.target);let i=tA.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/n.clientHeight,this.object.matrix),this._panUp(2*t*i/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.`),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),r=e-n.left,i=t-n.top,a=n.width,o=n.height;this._mouse.x=r/a*2-1,this._mouse.y=-(i/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(nA*this._rotateDelta.x/t.clientHeight),this._rotateUp(nA*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(nA*this.rotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-nA*this.rotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(nA*this.rotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-nA*this.rotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateStart.set(n,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panStart.set(n,r)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(nA*this._rotateDelta.x/t.clientHeight),this._rotateUp(nA*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panEnd.set(n,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyEnd.set(0,i),this._dollyDelta.set(0,(this._dollyEnd.y/this._dollyStart.y)**+this.zoomSpeed),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new Y,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function oA(e){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(e.pointerId),this.domElement.addEventListener(`pointermove`,this._onPointerMove),this.domElement.addEventListener(`pointerup`,this._onPointerUp)),this._isTrackingPointer(e)||(this._addPointer(e),e.pointerType===`touch`?this._onTouchStart(e):this._onMouseDown(e)))}function sA(e){this.enabled!==!1&&(e.pointerType===`touch`?this._onTouchMove(e):this._onMouseMove(e))}function cA(e){switch(this._removePointer(e),this._pointers.length){case 0:this.domElement.releasePointerCapture(e.pointerId),this.domElement.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.removeEventListener(`pointerup`,this._onPointerUp),this.dispatchEvent(wk),this.state=rA.NONE;break;case 1:let t=this._pointers[0],n=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:n.x,pageY:n.y})}}function lA(e){let t;switch(e.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case u0.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(e),this.state=rA.DOLLY;break;case u0.ROTATE:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=rA.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=rA.ROTATE}break;case u0.PAN:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=rA.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=rA.PAN}break;default:this.state=rA.NONE}this.state!==rA.NONE&&this.dispatchEvent(Ck)}function uA(e){switch(this.state){case rA.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(e);break;case rA.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(e);break;case rA.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(e)}}function dA(e){this.enabled!==!1&&this.enableZoom!==!1&&this.state===rA.NONE&&(e.preventDefault(),this.dispatchEvent(Ck),this._handleMouseWheel(this._customWheelEvent(e)),this.dispatchEvent(wk))}function fA(e){this.enabled!==!1&&this._handleKeyDown(e)}function pA(e){switch(this._trackPointer(e),this._pointers.length){case 1:switch(this.touches.ONE){case d0.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(e),this.state=rA.TOUCH_ROTATE;break;case d0.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(e),this.state=rA.TOUCH_PAN;break;default:this.state=rA.NONE}break;case 2:switch(this.touches.TWO){case d0.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(e),this.state=rA.TOUCH_DOLLY_PAN;break;case d0.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(e),this.state=rA.TOUCH_DOLLY_ROTATE;break;default:this.state=rA.NONE}break;default:this.state=rA.NONE}this.state!==rA.NONE&&this.dispatchEvent(Ck)}function mA(e){switch(this._trackPointer(e),this.state){case rA.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(e),this.update();break;case rA.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(e),this.update();break;case rA.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(e),this.update();break;case rA.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(e),this.update();break;default:this.state=rA.NONE}}function hA(e){this.enabled!==!1&&e.preventDefault()}function gA(e){e.key===`Control`&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}function _A(e){e.key===`Control`&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}var vA=class extends _S{constructor(e){super(e)}load(e,t,n,r){let i=this,a=new bS(this.manager);a.setPath(this.path),a.setResponseType(`arraybuffer`),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(e,function(n){try{t(i.parse(n))}catch(t){r?r(t):console.error(t),i.manager.itemError(e)}},n,r)}parse(e){function t(e,t,n){for(let r=0,i=e.length;r<i;r++)if(e[r]!==t.getUint8(n+r))return!1;return!0}let n=function(e){if(typeof e==`string`){let t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n)&255;return t.buffer||t}return e}(e);return function(e){let n=new DataView(e);if(84+n.getUint32(80,!0)*50===n.byteLength)return!0;let r=[115,111,108,105,100];for(let e=0;e<5;e++)if(t(r,n,e))return!1;return!0}(n)?function(e){let t=new DataView(e),n=t.getUint32(80,!0),r,i,a,o=!1,s,c,l,u,d;for(let e=0;e<70;e++)t.getUint32(e,!1)==0x434f4c4f&&t.getUint8(e+4)==82&&t.getUint8(e+5)==61&&(o=!0,s=new Float32Array(n*3*3),c=t.getUint8(e+6)/255,l=t.getUint8(e+7)/255,u=t.getUint8(e+8)/255,d=t.getUint8(e+9)/255);let f=new c8,p=new Float32Array(n*3*3),m=new Float32Array(n*3*3),h=new _b;for(let e=0;e<n;e++){let n=84+e*50,d=t.getFloat32(n,!0),f=t.getFloat32(n+4,!0),g=t.getFloat32(n+8,!0);if(o){let e=t.getUint16(n+48,!0);e&32768?(r=c,i=l,a=u):(r=(e&31)/31,i=(e>>5&31)/31,a=(e>>10&31)/31)}for(let c=1;c<=3;c++){let l=n+c*12,u=e*3*3+(c-1)*3;p[u]=t.getFloat32(l,!0),p[u+1]=t.getFloat32(l+4,!0),p[u+2]=t.getFloat32(l+8,!0),m[u]=d,m[u+1]=f,m[u+2]=g,o&&(h.setRGB(r,i,a,i2),s[u]=h.r,s[u+1]=h.g,s[u+2]=h.b)}}return f.setAttribute(`position`,new wb(p,3)),f.setAttribute(`normal`,new wb(m,3)),o&&(f.setAttribute(`color`,new wb(s,3)),f.hasColors=!0,f.alpha=d),f}(n):function(e){let t=new c8,n=/solid([\s\S]*?)endsolid/g,r=/facet([\s\S]*?)endfacet/g,i=/solid\s(.+)/,a=0,o=`[\\s]+([+-]?(?:\\d*)(?:\\.\\d*)?(?:[eE][+-]?\\d+)?)`,s=RegExp(`vertex`+o+o+o,`g`),c=RegExp(`normal`+o+o+o,`g`),l=[],u=[],d=[],f=new X,p,m=0,h=0,g=0;for(;(p=n.exec(e))!==null;){h=g;let e=p[0],n=(p=i.exec(e))===null?``:p[1];for(d.push(n);(p=r.exec(e))!==null;){let e=0,t=0,n=p[0];for(;(p=c.exec(n))!==null;)f.x=parseFloat(p[1]),f.y=parseFloat(p[2]),f.z=parseFloat(p[3]),t++;for(;(p=s.exec(n))!==null;)l.push(parseFloat(p[1]),parseFloat(p[2]),parseFloat(p[3])),u.push(f.x,f.y,f.z),e++,g++;t!==1&&console.error(`THREE.STLLoader: Something isn't right with the normal of face number `+a),e!==3&&console.error(`THREE.STLLoader: Something isn't right with the vertices of face number `+a),a++}let o=h,_=g-h;t.userData.groupNames=d,t.addGroup(o,_,m),m++}return t.setAttribute(`position`,new e8(l,3)),t.setAttribute(`normal`,new e8(u,3)),t}(typeof e==`string`?e:new TextDecoder().decode(e))}},yA={Shell:0,Divider:1,Shelf:2,Text:3},bA={"255 0 0":yA.Divider,"0 255 0":yA.Shelf,"0 0 255":yA.Text};function xA(e){let t=(typeof e==`string`?e:new TextDecoder().decode(e)).split(`
`),n=0,r=()=>{for(;n<t.length;){let e=t[n++].replace(/#.*/,``).trim();if(e)return e.split(/\s+/)}throw Error(`OFF: file ends early`)},i=r();if(!/^C?OFF$/.test(i[0]))throw Error(`OFF: no OFF header (${i[0]})`);i=i.length>1?i.slice(1):r();let a=Number(i[0]),o=Number(i[1]);if(!(a>=0&&o>=0))throw Error(`OFF: bad counts`);let s=new Float64Array(a*3);for(let e=0;e<a;e++){let t=r();s[e*3]=Number(t[0]),s[e*3+1]=Number(t[1]),s[e*3+2]=Number(t[2])}let c=[],l=[],u=!1;for(let e=0;e<o;e++){let e=r(),t=Number(e[0]),n=e.length>=t+4?bA[`${e[t+1]} ${e[t+2]} ${e[t+3]}`]??yA.Shell:yA.Shell;n!==yA.Shell&&(u=!0);let i=Number(e[1]);for(let r=2;r<t;r++){for(let t of[i,Number(e[r]),Number(e[r+1])])c.push(s[t*3],s[t*3+1],s[t*3+2]);l.push(n)}}return{positions:new Float32Array(c),parts:new Uint8Array(l),colored:u}}var SA=.65,CA=.85,wA=1581102,TA=.45,EA=`linear-gradient(var(--grid-view) 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, var(--grid-view) 1px, transparent 1px) 0 0 / 24px 24px, var(--view-bg)`,ej=e=>_e(e).join(`
`);function tj(e){let t=new xk({antialias:!0,alpha:!0});t.setPixelRatio(Math.min(devicePixelRatio,2)),t.setClearColor(0,0),e.style.background=EA,e.appendChild(t.domElement),t.domElement.style.transition=`opacity 0.15s`;let n=new hx;n.add(new SS(0xffffff,8947848,1.6));let r=new nC(0xffffff,1.8);r.position.set(1,-1.5,2),n.add(r);let i=new eC(-1,1,1,-1,.1,5e3);i.up.set(0,0,1);let a=new aA(i,t.domElement),o=(e,t={})=>{let n=new _b(e);return new w9({color:n,emissive:n.clone().multiplyScalar(.257),roughness:.7,side:2,...t})},s=o(lf(`gray`).fr),c={[yA.Divider]:o(0xffffff,{transparent:!0,opacity:.5,depthWrite:!1}),[yA.Shelf]:o(0xffffff),[yA.Text]:o(wA)},l=new Cx({color:wA}),u=()=>{let t=document.documentElement.dataset.theme===`dark`&&of(lf(h).fr,fa(`--view-bg`))<3;l.color.set(fa(t?`--case-text`:`--v3d-bin-edge`)),e.dataset.edge=`#${l.color.getHexString()}`},d=t=>{let n=lf(t).fr;s.color.set(n),s.emissive.set(n).multiplyScalar(.257),e.dataset.tint=t,u()},f=null,p=``,m=``,h=`gray`,g=``,_=new T4(new X(-1,-1,0),new X(1,1,1)),v=`3d`,y={w:1,h:1},b=()=>t.render(n,i);a.addEventListener(`change`,b);let x=()=>{let t=(e.clientWidth||1)/(e.clientHeight||1),n=Math.max(y.h/2/SA,y.w/2/CA/t);i.left=-n*t,i.right=n*t,i.top=n,i.bottom=-n,i.updateProjectionMatrix(),e.dataset.fill=(y.h/2/n).toFixed(3)},S=()=>{let n=e.clientWidth||1,r=e.clientHeight||1;t.setSize(n,r,!1),t.domElement.style.width=`100%`,t.domElement.style.height=`100%`,x(),b()},C=new ResizeObserver(S);C.observe(e);let w=new yx(new X(0,1,0),0),T={"3d":new X(1,-1,1).normalize(),top:new X(0,-1e-4,1).normalize(),section:new X(0,-1,.15).normalize()},E=(e=T[v])=>{let n=_.getCenter(new X),r=_.getSize(new X).length()/2,o=r*4;w.constant=-n.y,t.clippingPlanes=v===`section`?[w]:[],i.zoom=1,i.position.copy(n).addScaledVector(e,o),i.lookAt(n),i.updateMatrixWorld();let s=new X(1/0,1/0,0),c=new X(-1/0,-1/0,0),l=new X;for(let e of[_.min.x,_.max.x])for(let t of[_.min.y,_.max.y])for(let n of[_.min.z,_.max.z])l.set(e,t,n).applyMatrix4(i.matrixWorldInverse),s.min(l),c.max(l);y={w:c.x-s.x,h:c.y-s.y};let u=new X((s.x+c.x)/2,(s.y+c.y)/2,-o).applyMatrix4(i.matrixWorld);a.target.copy(u),i.position.copy(u).addScaledVector(e,o),i.near=.1,i.far=o*2+r*2,x(),a.update()},D=()=>{let e=_.getSize(new X),t=`${e.x.toFixed(2)}x${e.y.toFixed(2)}x${e.z.toFixed(2)}`;g?t!==g&&(g=t,E(i.position.clone().sub(a.target).normalize())):(g=t,S(),E())},O=()=>!f||f.kind===`box`||f.key!==p,k=()=>{let n=O();e.dataset.dim=n?`1`:`0`,t.domElement.style.opacity=n?String(TA):`1`},A=()=>{f&&=(n.remove(f.group),f.group.traverse(e=>e.geometry?.dispose()),null)},j=(t,r,i)=>{A(),f={kind:r,key:i,group:t},n.add(t),_=new T4().setFromObject(t),e.dataset.source=r,D(),k(),b()},M=(e,t,n)=>{e.add(new b8(t,n)),e.add(new c5(new u7(t,30),l))},N=e=>{let t=V(e),n=we*t.footprintX,r=we*t.footprintY,i=nt(t).total,a=`${n}x${r}x${i}`;if(f?.kind===`box`&&a===m)return;m=a;let o=new l5;M(o,new C8(n,r,i).translate(0,0,i/2),s),j(o,`box`,``)};e.style.position=`relative`,e.dataset.view=v,e.dataset.camera=`ortho`,e.dataset.source=`box`,e.dataset.dim=`1`;let ee=pa(()=>{u(),b()});return{source:()=>f?.kind===`render`?`render`:`box`,dimmed:O,showRender(t,n,r=`stl`){let i=new l5,a=``;if(r===`off`){let e=xA(t),n={};for(let t=0;t<e.parts.length;t++)(n[e.colored?e.parts[t]:yA.Shell]??=[]).push(...e.positions.subarray(t*9,t*9+9));for(let[e,t]of Object.entries(n)){let n=new c8;n.setAttribute(`position`,new e8(t,3)),n.computeVertexNormals(),M(i,n,Number(e)===yA.Shell?s:c[Number(e)])}a=e.colored?Object.keys(n).map(e=>[`shell`,`divider`,`shelf`,`text`][Number(e)]).join(` `):``}else M(i,new vA().parse(t),s);e.dataset.renderParts=a,j(i,`render`,ej(n))},setView(t){t!==v&&(v=t,e.dataset.view=v,E(),b())},update(t,n=`gray`){h=n,d(h),p=ej(t);let r=V(t);e.dataset.w=(we*r.footprintX).toFixed(2),e.dataset.d=(we*r.footprintY).toFixed(2),e.dataset.h=String(nt(r).total),f?.kind!==`render`&&N(t),e.dataset.draws=String(Number(e.dataset.draws??0)+1),k(),b()},dispose(){C.disconnect(),a.dispose(),A(),s.dispose();for(let e of Object.values(c))e.dispose();l.dispose(),ee(),t.dispose(),t.forceContextLoss(),t.domElement.remove(),e.style.background=``}}}var nj=new WeakMap;function rj(e,t){nj.get(e)===t&&e.firstChild||(e.innerHTML=t,nj.set(e,t))}function ij(e,t){e.textContent!==t&&(e.textContent=t)}var aj=[`back`,`front`,`left`,`right`],oj=[{kind:`shelf`,name:`Shelf`},{kind:`slot`,name:`Horizontal slot`},{kind:`vslot`,name:`Vertical slot`},{kind:`cullenect`,name:`Cullenect`}],sj=e=>`/sortimo-planner/label-types/${e}.svg`,cj=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),lj=e=>e.charAt(0).toUpperCase()+e.slice(1),uj=e=>e.col===void 0,dj=(e,t,n=``)=>({...uj(e)?{}:{col:e.col,row:e.row},face:e.face,kind:t,...n.trim()?{text:n}:{}});function fj(e){let t=e.split(`,`);return t.length===3?{col:Number(t[0]),row:Number(t[1]),face:t[2]}:{face:e}}var pj=(e,t)=>t.face===`left`&&t.col===0||t.face===`right`&&t.col===e.nx-1||t.face===`front`&&t.row===0||t.face===`back`&&t.row===e.ny-1,mj=e=>ft(e).cells.flatMap(e=>dt.map(t=>({col:e.i,row:e.j,face:t}))),hj=(e,t)=>xt(e,t),gj=(e,t)=>{let n=ft(e);return uj(t)||t.col<n.nx&&t.row<n.ny};function _j(e,t,n,r=null){let i=ft(e),a=k(dj(n,`shelf`)),o=e=>e!==r,s=t.findIndex((e,t)=>o(t)&&k(e)===a);return s<0&&!uj(n)&&pj(i,n)&&(s=t.findIndex((e,t)=>o(t)&&e.col===void 0&&e.face===n.face)),s>=0?{state:`held`,reason:``,code:``,index:s}:null}function vj(e,t,n){let{code:r,reason:i}=e,a=()=>/(?:needs|label_height >=) (?:a )?([\d.]+)/.exec(i)?.[1];switch(r){case`face_taken`:return`A label is already on this side`;case`notch`:return`A vertical slot is behind this divider`;case`too_low`:{let e=a();return e?`Too low: needs ${e} mm`:sM(i)}case`span`:{let e=/has ([\d.]+) mm clear;.*needs ([\d.]+) mm/.exec(i);return e?n===`cullenect`?`No Cullenect label fits: ${e[1]} mm clear, needs ${e[2]}`:n===`shelf`?`Too narrow for a shelf: ${e[1]} mm, needs ${e[2]}`:`Too narrow for a card: ${e[1]} mm, needs ${e[2]}`:sM(i)}case`depth`:return`The shelf would cover this compartment`;case`card_depth`:{let e=a();return e?`Label height too low for this card depth: needs ${e} mm`:sM(i)}case`side_card`:return n===`cullenect`?`No Cullenect label fits this side`:`No card fits this side`;case`no_compartment`:return`No such compartment`;case`bad_kind`:case`unreadable`:return`Can't read this label`;case`scoop`:return`A finger scoop is in the way`;default:return lj(sM(i).replace(/\[\d+, \d+\]/g,``).replace(/\s+/g,` `).trim())||(uj(t)?`This side takes no label`:`This face takes no label`)}}function yj(e,t,n,r,i){let a={...e,...r,labels:t.filter((e,t)=>t!==n)},o=i.labels(a),s=o?.plan?.labelProbes??[];return(r,c)=>{let l=_j(e,t,r,n);if(l)return l;if(o?.error!==void 0)return{state:`bad`,code:``,reason:sM(`The generator refused this bin: ${o.error}`)};let u=function(e,t,n){return e.find(e=>{let r=te(e.entry);return!!r&&r.kind===n&&k(r)===k(t)})}(s,r,c);if(!u)return{state:`checking`,reason:``,code:``};if(u.ok)return{state:`free`,reason:``,code:``};if(uj(r)&&u.minTotalHeight>pe(V(e).height)){let e=i.plan(yt(a,{entry:dj(r,c)},null));if(!e)return{state:`checking`,reason:``,code:``};let t=e.plan?.labels[a.labels.length];if(t)return t.ok?{state:`free`,reason:``,code:``}:{state:`bad`,code:t.code,reason:vj(t,r,c)}}return{state:`bad`,code:u.code,reason:vj(u,r,c)}}}function bj(e,t,n=``){let r=le[e].toUpperCase();return`<button type="button" class="lb-bar ${t}" data-side="${e}" ${n}><span class="lb-long">WHOLE ${r} SIDE</span><span class="lb-short">${r}</span></button>`}var xj=[`shelf`,`slot`,`vslot`,`cullenect`],Sj=[`vslot`,`cullenect`,`shelf`,`slot`],Cj=[36,78,120,162],wj={back:`front`,front:`back`,left:`right`,right:`left`},Tj=e=>k(dj(e,`shelf`)),Ej=null,eM=null,tM=null;function nM(e,t={},n){let r=V(e.spec()),i=()=>yi.plan(r)?.plan,a=()=>P(r,i()),o=null,s=`shelf`,c,l=``,u={},d=!1,f=t.edit??null,p,m=``;function h(e){let t=a()?.[e];return t?(o=e,s=t.kind,l=t.text??``,c={col:t.col,row:t.row,face:t.face},d=!0,f=null,!0):!1}t.place&&(c=t.place),f!==null&&h(f);let g=Ej??=document.body.appendChild(Object.assign(document.createElement(`dialog`),{id:`label-dialog`,className:`upd label-dialog`}));g.innerHTML=`<form method="dialog" id="ld-form" novalidate>
    <h3 id="ld-title"></h3>
    <div class="ld-body"><div class="ld-types" role="radiogroup" aria-label="Label type" data-part="tiles"></div>
      <div class="ld-place"><div class="lb-stage" role="group" aria-label="Where it goes" data-part="plan"></div>
        <p class="ld-where" data-part="where"></p><p class="ld-why" role="status" data-part="why"></p>
        <ul class="lb-legend" aria-label="Legend"><li class="free">Free</li><li class="chosen">Chosen</li><li class="held">Has a label</li><li class="bad">Refused</li></ul></div></div>
    <div class="ld-fields" data-part="fields"></div>
    <ul class="ld-notes" role="status" data-part="notes"></ul>
    <div class="ld-foot"><button type="button" id="ld-remove" class="ghost" hidden>Remove</button><span class="ld-gap"></span>
      <button type="button" id="ld-cancel">Cancel</button><button type="button" id="ld-go" class="primary"></button></div></form>`;let _=e=>g.querySelector(`[data-part="${e}"]`),v=g.querySelector(`#ld-go`),y=g.querySelector(`#ld-remove`),b=()=>[...aj.map(e=>({face:e})),...mj(r)],x=()=>({entry:dj(c,s,l),fields:u}),S=()=>yj(r,a()??[],o,u,yi),C=(e,t)=>{let n=b().map(n=>t(n,e));if(n.some(e=>e.state===`free`||e.state===`checking`))return{ok:!0,why:``};let r=n.filter(e=>e.state===`bad`);return r.some(e=>e.code===`card_depth`)?{ok:!0,why:``}:{ok:!1,why:r[0]?.reason??`Every place has a label`}};function w(e){if(d)return;let t=e=>e.state===`free`||e.state===`checking`;s=c?(uj(c)?xj:Sj).find(n=>t(e(c,n)))??(uj(c)?`shelf`:`vslot`):oj.find(n=>b().some(r=>t(e(r,n.kind))))?.kind??`shelf`}function T(e){let t={ok:!1,checking:!1,reason:``,code:``,notes:[]};if(!c||!a())return{...t,checking:!a()};let n=_j(r,a(),c,o);if(n)return{...t,reason:n.reason||`A label is already on this side`,code:n.code};if(!gj(r,c))return{...t,reason:`No such compartment`,code:`no_compartment`};let i=St(r,x(),o,yi),l=i.notes.map(e=>/lip ledge/.test(e)?`The lip is cut over the card so it drops in.`:sM(e));if(i.checking)return{...t,checking:!0,notes:l};if(i.ok&&s===`vslot`&&r.stackingLip&&!uj(c)&&pj(ft(r),c)&&!l.some(e=>e.startsWith(`The lip is cut`))&&l.push(`The lip is cut over the card so it drops in.`),i.ok)return{ok:!0,checking:!1,reason:``,code:``,notes:l};let u=i.code===`face_taken`?i.reason:i.code?vj(i,c,s):sM(i.reason);return{ok:!1,checking:!1,code:i.code,notes:l,reason:u}}function E(e,t){let n=ft(r),i=c?Tj(c):``,a=n=>{let r=Tj(n)===i,a=e(n,s);r&&!t.checking&&a.state!==`held`&&(a={...a,state:t.ok?`free`:`bad`,reason:t.reason,code:t.code});let o=a.state===`held`?`Has a label: click to edit it`:a.state===`bad`?a.reason:a.state===`checking`?`Checking with the generator…`:``;return{...a,cls:`ld-spot ${a.state}${r?` chosen`:``}`,said:o}},o=(e,t)=>cj(`${hj(r,e)}${t.said?`: ${t.said}`:``}`),l=aj.map(e=>{let t={face:e},n=a(t);return bj(e,n.cls,`aria-label="${o(t,n)}" title="${o(t,n)}" aria-pressed="${Tj(t)===i}"`)}).join(``),u=Math.min(5,n.w/n.nx/4,n.h/n.ny/4),d=.6,f=mj(r).map(e=>{let t=n.cells.find(t=>t.i===e.col&&t.j===e.row),r=a(e),s=e.face,[c,l,f,p]=s===`left`?[t.x0,t.y0+u+d,u,t.y1-t.y0-2*(u+d)]:s===`right`?[t.x1-u,t.y0+u+d,u,t.y1-t.y0-2*(u+d)]:s===`front`?[t.x0+u+d,t.y0,t.x1-t.x0-2*(u+d),u]:[t.x0+u+d,t.y1-u,t.x1-t.x0-2*(u+d),u],m=i===s&&pj(n,e);return`<rect class="${r.cls}${m?` along`:``}" role="button" tabindex="0" data-face="${Tj(e)}"${pj(n,e)?` data-wall="${s}"`:``} x="${c}" y="${-l-p}" width="${Math.max(0,f)}" height="${Math.max(0,p)}" rx="1" aria-label="${o(e,r)}" aria-pressed="${Tj(e)===i}"><title>${o(e,r)}</title></rect>`}).join(``),p=`<rect class="ld-box" x="${-n.w/2-1}" y="${-n.h/2-1}" width="${n.w+2}" height="${n.h+2}" rx="2"/>`+n.dividers.map(e=>`<rect class="ld-div" x="${e.x0}" y="${-e.y1}" width="${e.x1-e.x0}" height="${e.y1-e.y0}"/>`).join(``),m=_(`plan`);m.style.setProperty(`--ar`,String((n.w+4)/(n.h+4))),rj(m,`${l}<svg class="ld-plan" viewBox="${-n.w/2-2} ${-n.h/2-2} ${n.w+4} ${n.h+4}">${p}${f}</svg>`)}function D(e,t){let n=p??c;ij(_(`where`),n?hj(r,n):`Choose a place on the drawing.`);let i=!!n&&!!c&&Tj(n)===Tj(c),a=n?i?t.checking?`Checking with the generator…`:t.reason:e(n,s).reason:``,o=new Set(b().map(t=>e(t,s)).filter(e=>e.state===`bad`).map(e=>e.reason));o.delete(a),ij(_(`why`),[a&&`${a}.`,o.size?`Hatched: ${[...o].join(`. `)}.`:``].filter(Boolean).join(` `))}let O=e=>e in u?u[e]:r[e];function k(){let e=c&&uj(c)?c.face:void 0,t=`${s},${e??``},${o}`;if(t===m)return;m=t;let n=e=>`<small class="muted">${e}</small>`,i=(e,t,r,i)=>`<label>${t}<input data-f="${e}" type="number" ${r} value="${O(e)}">${n(i)}</label>`,a=(e,t,n)=>`<label>${e}<input data-f="text" maxlength="${t}" value="${cj(l)}" placeholder="${cj(n)}"></label>`,u=``;if(s===`shelf`){if(u=a(`Shelf text`,40,`Nothing printed`)+i(`textSize`,`Text size`,`min="3" max="15" step="0.5"`,`Used by every shelf on this bin.`),e){let t=[`auto`,e,wj[e]],r=t.includes(O(`labelTextFacing`))?O(`labelTextFacing`):`auto`;u+=`<label>Text faces<select data-f="labelTextFacing">${t.map(e=>`<option value="${e}"${e===r?` selected`:``}>${e===`auto`?`Auto`:le[e]}</option>`).join(``)}</select>${n(`Used by every whole-side shelf on this bin.`)}</label>`}}else s!==`cullenect`&&(u=a(`Card text`,30,r.cardText||`Label`));if((s===`shelf`||s===`slot`)&&(u+=i(`labelHeight`,`Label height (mm)`,`min="7" max="15"`,`Used by every shelf and slot on this bin.`)),(s===`slot`||s===`vslot`)&&(u+=i(`cardDepth`,`Card depth (mm)`,`min="6" max="10" step="0.5"`,`Used by every card on this bin.`)+i(`cardThickness`,`Card thickness (mm)`,`min="0.3" max="1" step="0.1"`,`Used by every card on this bin.`)),s===`cullenect`){let t=O(`cullenectWidth`),r=t===void 0?`auto`:Cj.includes(t)?String(t):`custom`;u=`<p class="ld-cul">Not printed here. Make the click label with Cullenect's tools.${e?` On a whole side the shelf is at least 14 mm deep (15 mm with a stacking lip).`:``}</p>
        <label>Cullenect width<select data-f="cullenectWidth">${[`auto`,...Cj.map(String),`custom`].map(e=>`<option value="${e}"${e===r?` selected`:``}>${e===`auto`?`Auto`:e===`custom`?`Custom`:`${e} mm`}</option>`).join(``)}</select>${n(`Used by every Cullenect label on this bin.`)}</label>
        <label class="ld-custom"${r===`custom`?``:` hidden`}>Width (mm)<input data-f="cullenectCustom" type="number" min="1" step="0.5" value="${t??36}"></label>`}rj(_(`fields`),u)}function A(){if(!a()){ij(g.querySelector(`#ld-title`),t.edit===void 0?`Add label`:`Edit label`),ij(_(`why`),`Checking with the generator…`),v.disabled=!0;return}f!==null&&h(f);let e=S();w(e);let n=T(e);ij(g.querySelector(`#ld-title`),o===null?`Add label`:`Edit label`),ij(v,o===null?`Add label`:`Save`),y.hidden=o===null,rj(_(`tiles`),oj.map(({kind:t,name:n})=>{let r=C(t,e),i=t===s;return`<button type="button" class="ld-tile${i?` on`:``}" role="radio" aria-checked="${i}" data-kind="${t}"${!r.ok&&!i?` disabled`:``}>
        <img src="${sj(t)}" alt="" width="60" height="42"><span><b>${n}</b>${r.ok?``:`<small>${cj(r.why)}</small>`}</span></button>`}).join(``)),E(e,n),D(e,n),k(),rj(_(`notes`),n.notes.map(e=>`<li>${cj(e)}</li>`).join(``)),v.disabled=!(c&&n.ok)}function j(){let e=document.activeElement,t=e&&g.contains(e)&&!e.dataset.f?[`face`,`side`,`kind`].map(t=>e.dataset[t]?`[data-${t}="${e.dataset[t]}"]`:``).find(Boolean):``;A(),t&&g.querySelector(t)?.focus({preventScroll:!0})}function M(e){let t=fj(e.dataset.side??e.dataset.face),n=a()&&_j(r,a(),t,o);n&&n.state===`held`?(h(n.index),u={},m=``):(c=t,d=!0),j()}g.onclick=t=>{let n=t.target,a=n.closest(`[data-kind]`),c=n.closest(`.ld-spot`);a&&!a.disabled?(s=a.dataset.kind,d=!0,j()):c?M(c):n.id===`ld-cancel`?g.close():n.id===`ld-remove`&&o!==null?(e.apply(bt(r,o,i())),g.close()):n.id===`ld-go`&&!v.disabled&&(e.apply(yt(r,x(),o,i())),g.close())},g.onkeydown=e=>{let t=e.target.closest?.(`rect.ld-spot`);t&&(e.key===`Enter`||e.key===` `)?(e.preventDefault(),M(t)):e.key===`Enter`&&e.target.tagName===`INPUT`&&e.preventDefault()};let N=e=>{let t=e.target.closest?.(`.ld-spot`),n=t?fj(t.dataset.side??t.dataset.face):void 0;if((n&&Tj(n))===(p&&Tj(p))||!a())return;p=n;let r=S();D(r,T(r))};g.onpointerover=N,tM?.abort(),tM=new AbortController,g.addEventListener(`focusin`,N,{signal:tM.signal}),g.oninput=e=>{let t=e.target,n=t.dataset.f;if(n){if(n===`text`)l=t.value;else if(n===`cullenectWidth`){let e=g.querySelector(`.ld-custom`);e.hidden=t.value!==`custom`,u={...u,cullenectWidth:t.value===`auto`?void 0:t.value===`custom`?Number(e.querySelector(`input`).value):Number(t.value)}}else if(n===`cullenectCustom`){if(!(Number(t.value)>0))return;u={...u,cullenectWidth:Number(t.value)}}else if(t.tagName===`SELECT`)u={...u,[n]:t.value};else{if(t.value===``||!t.validity.valid)return;u={...u,[n]:Number(t.value)}}j()}},g.onclose=()=>{eM?.(),eM=null,n?.focus?.()},eM?.(),eM=br(()=>{g.open&&j()}),A(),g.showModal()}var rM=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),iM=e=>String(Math.round(e*100)/100),aM=e=>e.replace(/^./,e=>e.toUpperCase()),oM=0,sM=e=>e.replace(/\bback\b/g,`hinge`).replace(/\bfront\b(?! of\b)/g,`handle`),cM=(e,t,n,r)=>r===`left`&&t===0||r===`right`&&t===e.nx-1||r===`front`&&n===0||r===`back`&&n===e.ny-1,lM=(e,t,n,r)=>`${aM(le[r]??r)} ${cM(e,t,n,r)?`wall`:`divider`}`;function uM(e,t,n){let{nx:r,ny:i}=e,a=r===1?``:t===0?`Left column`:t===r-1?`Right column`:r===3?`Middle column`:`Column ${t+1}`,o=i===1?``:n===0?`handle row`:n===i-1?`hinge row`:i===3?`middle row`:`row ${n+1}`;return aM(a&&o?`${a}, ${o}`:a||o||`the compartment`)}function dM(e,t){let n=/^Divider label "(-?\d+),(-?\d+),(\w+)" (.*)$/.exec(t);if(!n)return sM(t);let r=ft(e),i=Number(n[1]),a=Number(n[2]);return sM(`Holder at ${uM(r,i,a)}, ${lM(r,i,a,n[3]).toLowerCase()} ${n[4]}`)}function fM(e,t={}){let n=`lp-hatch-${++oM}`;return`<div class="lp-grid">
    <div class="lp-left">
      <div class="lp-main">
        <ol class="lp-steps"><li><span>1</span>Click Add label, or click a side or a face in the drawing</li></ol>
        <div class="lp-card-box"><div class="lp-stage lb-stage" role="group" aria-label="Labels on the bin">${aj.map(e=>bj(e,`lp-band`)).join(``)}
          <svg class="lp-plan" role="group" aria-label="Plan view of the compartments" data-hatch="${n}"></svg></div></div>
        <div class="lp-why" role="status"></div>
      </div>
      <ul class="lp-legend lb-legend" aria-label="Legend"><li class="held">Has a label</li><li class="free">Free face (click to add)</li><li class="bad">Refused</li></ul>
    </div>
    <div class="lp-side">
      <button type="button" class="primary lp-add" id="lp-add">Add label</button>
      <section class="lp-sec" aria-label="Labels">
        <h4 class="lp-list-h">Labels · <span class="lp-count">0</span></h4>
        <ul class="lp-list" aria-label="Labels" data-rotated="${rM(t.rotated??``)}"></ul>
        <p class="muted lp-help">The handle row is at the bottom of the drawing, the hinge row at the top.</p>
      </section>
      <section class="lp-picked" aria-label="Picked compartment" hidden><h4 class="lp-list-h">Picked compartment · <span class="lp-picked-name"></span></h4><ul class="lp-faces" aria-label="Faces of the picked compartment"></ul></section>
      <p class="lp-status" aria-live="polite"></p>
      <section class="lp-sec" id="card-form" data-needs="cards" aria-label="Label cards">
        <h4 class="lp-list-h">Label cards</h4>
        <input name="cardText" form="bin-form" maxlength="30" hidden>
        <label>Card text size<input name="cardTextSize" form="bin-form" type="number" min="2" max="6" step="0.5" value="${e.cardTextSize}"></label>
        <label class="check cards-toggle"><input name="cardsInExport" type="checkbox" form="bin-form"${e.cardsInExport?` checked`:``}> <span id="cards-n">0 cards</span> <span>· Add to export</span></label>
        <small id="card-text-help">A card with no text of its own shows "Label". Cards are rendered with the export; the toggle is saved with the bin.</small>
        <p class="muted cards-list" id="cards-list"></p>
      </section>
    </div>
  </div>`}var pM=(e,t,n)=>t.kind===`cullenect`?`Cullenect ${n?.ok&&n.size?n.size:e.cullenectWidth??`Auto`}${n?.ok||e.cullenectWidth?` mm`:``}`:t.text?.trim()||(t.kind===`shelf`?``:e.cardText.trim()||`Label`);function mM(e,t){e.classList.add(`label-picker`);let n=t=>e.querySelector(t),r=n(`.lp-plan`),i=r.dataset.hatch,a=n(`.lp-stage`),o=n(`.lp-why`),s=n(`.lp-status`),c=n(`.lp-list`),l=n(`.lp-picked`),u=n(`.lp-faces`),d=n(`.lp-count`),f=aj.map(e=>n(`.lp-band[data-side="${e}"]`)),p=()=>matchMedia(`(pointer: coarse)`).matches,m=null,h=null,g=!1,_=``,v=``,y=!1,b=null,x=e=>yi.plan(e)?.plan,S=e=>{let t=x(e);return t?F(e,t).filter(e=>e.row&&!e.row.ok).length:null},C=e=>{b=S(m),_=``,t.apply(e),ee()};function w(e,t){m&&(_=``,nM({spec:()=>m,apply:C},e,t??document.activeElement))}function T(e,t,n,r){w(t===`held`&&n!==void 0?{edit:Number(n)}:{place:e},r)}n(`#lp-add`).addEventListener(`click`,e=>w({},e.currentTarget));for(let e of f)e.addEventListener(`click`,()=>T({face:e.dataset.side},e.dataset.state,e.dataset.index,e));function E(e,t){let n=t&&yj(e,t,null,{},yi);return new Map([...aj.map(e=>({face:e})),...mj(e)].map(e=>{let t=k(dj(e,`shelf`));if(!n)return[t,{p:e,state:`checking`,reason:``,code:``}];let r=oj.map(t=>n(e,t.kind));return[t,{p:e,...r.find(e=>e.state===`held`)??r.find(e=>e.state===`free`)??r.find(e=>e.state===`checking`)??r[oj.findIndex(t=>t.kind===(uj(e)?`shelf`:`vslot`))]}]}))}let D=e=>e.state===`held`?`has a label`:e.state===`free`?`free: add a label`:e.state===`checking`?`checking with the generator…`:e.reason;function O(e){for(let t of f){let n=e.get(t.dataset.side),r=`${hj(m,n.p)}: ${D(n)}`;t.className=`lb-bar lp-band ${n.state}`,t.dataset.state=n.state,n.index===void 0?delete t.dataset.index:t.dataset.index=String(n.index),t.setAttribute(`aria-label`,r),t.title=r}let t=[...new Set(f.map(t=>e.get(t.dataset.side)).filter(e=>e.state===`bad`).map(e=>e.reason))];rj(o,[..._?[`<p class="lp-moved">${rM(_)}</p>`]:[],...t.map(e=>`<p class="lp-reason">${rM(e)}</p>`)].join(``))}function A(e,t,n,r,i,a){let o=i.face,s=o===`back`||o===`front`,c=t.w/2,l=t.h/2,u=i.kind===`vslot`,d=u?Math.max(2,11*n):Math.min(e.labelHeight,s?t.h:t.w),[f,p,m,h]=o===`back`?[-c,-l,t.w,d]:o===`front`?[-c,l-d,t.w,d]:o===`left`?[-c,-l,d,t.h]:[c-d,-l,d,t.h],g=f+m/2,_=p+h/2,v=s?m:h,y=Math.min(d*.7,13*n,v/Math.max(1,a.length*.6));return`<rect class="lp-shelf${u?` vslot`:``}" data-edge="${o}" data-style="${i.kind}" x="${iM(f)}" y="${iM(p)}" width="${iM(m)}" height="${iM(h)}" style="fill:${r.fr}"/>`+(a.trim()?`<text class="lp-shelf-t" x="${iM(g)}" y="${iM(_)}" font-size="${iM(y)}"${s?``:` transform="rotate(${o===`left`?-90:90} ${iM(g)} ${iM(_)})"`} style="fill:${r.frInk}">${rM(a)}</text>`:``)}function j(e,n,o,s){let c=n.w+8,l=n.h+8,u=Math.max(c/440,.05),d=lf(t.getTint?.()??`gray`),f=Math.min(Math.max(2.4,8*u),12),m=e=>-e,g=(e,t)=>{let n=Math.min(f,(t===`left`||t===`right`?e.x1-e.x0:e.y1-e.y0)/3),r=n+.6;return t===`left`?{x:e.x0,y:m(e.y1-r),w:n,h:e.y1-e.y0-2*r}:t===`right`?{x:e.x1-n,y:m(e.y1-r),w:n,h:e.y1-e.y0-2*r}:t===`front`?{x:e.x0+r,y:m(e.y0+n),w:e.x1-e.x0-2*r,h:n}:{x:e.x0+r,y:m(e.y1),w:e.x1-e.x0-2*r,h:n}},_=e=>`x="${iM(e.x)}" y="${iM(e.y)}" width="${iM(Math.max(0,e.w))}" height="${iM(Math.max(0,e.h))}"`,v=[];v.push(`<defs><pattern id="${i}" patternUnits="userSpaceOnUse" width="${iM(4*u)}" height="${iM(4*u)}" patternTransform="rotate(45)"><rect width="${iM(1.8*u)}" height="${iM(4*u)}" style="fill:var(--bad)"/></pattern></defs>`),v.push(`<rect class="lp-outer" x="${iM(-n.w/2-2)}" y="${iM(m(n.h/2)-2)}" width="${iM(n.w+4)}" height="${iM(n.h+4)}" rx="3" style="fill:${d.dk};stroke:${d.bd}"/>`);for(let e of n.cells){let t=h?.i===e.i&&h.j===e.j;v.push(`<rect class="lp-cell${t?` sel`:``}" data-cell="${e.i},${e.j}" ${_({x:e.x0,y:m(e.y1),w:e.x1-e.x0,h:e.y1-e.y0})}${p()?` tabindex="0" role="button" aria-pressed="${t}" aria-label="Compartment: ${rM(uM(n,e.i,e.j))}"`:``}${t?``:` style="fill:${d.bg};stroke:${d.bd}"`}/>`)}for(let e of n.dividers)v.push(`<rect class="lp-div" style="fill:${d.bd}" ${_({x:e.x0,y:m(e.y1),w:e.x1-e.x0,h:e.y1-e.y0})}/>`);for(let t of s)uj(t.entry)&&t.row?.ok!==!1&&v.push(A(e,n,u,d,t.entry,t.entry.kind===`cullenect`?``:pM(e,t.entry,t.row)));let y=[...n.cells].sort((e,t)=>Number(h?.i===e.i&&h.j===e.j)-Number(h?.i===t.i&&h.j===t.j));for(let t of y){let r=!p()||h?.i===t.i&&h.j===t.j;for(let a of dt){let c=pt(t.i,t.j,a),l=o.get(c),d=l.state===`bad`?`nofit`:l.state;if(!r&&l.state!==`held`&&(l.state!==`bad`||cM(n,t.i,t.j,a)))continue;let f=g(t,a),p=d===`nofit`?` fill="url(#${i})"`:``,h=`${uM(n,t.i,t.j)} · ${lM(n,t.i,t.j,a)}: ${D(l)}`;v.push(`<rect class="lp-face ${d}${r?` live`:``}" data-face="${c}" data-state="${d}"${l.index===void 0?``:` data-index="${l.index}"`}${cM(n,t.i,t.j,a)?` data-wall="${a}"`:``}${p} ${_(f)}${r?` tabindex="0" role="button" aria-label="${rM(h)}"`:``}><title>${rM(h)}</title></rect>`);let y=s.find(e=>k(e.entry)===c);if(y?.row?.ok&&y.row.size){let n=a===`left`||a===`right`,r=Math.min(y.row.size,n?t.y1-t.y0:t.x1-t.x0),i=n?{x:f.x,w:f.w}:{y:f.y,h:f.h},o=n?{...i,y:m(y.row.y)-r/2,h:r}:{...i,x:y.row.x-r/2,w:r},s=y.entry.kind===`cullenect`?``:pM(e,y.entry,y.row),c=o.h>o.w,l=o.x+o.w/2,d=o.y+o.h/2,p=Math.min(c?o.w:o.h,11*u)*.8;v.push(`<rect class="lp-card" ${_(o)} rx="${iM(Math.min(o.w,o.h)*.2)}"/>`),s&&p>4*u&&v.push(`<text class="lp-card-t" x="${iM(l)}" y="${iM(d)}" font-size="${iM(p)}"${c?` transform="rotate(-90 ${iM(l)} ${iM(d)})"`:``}>${rM(s)}</text>`)}}}a.style.setProperty(`--ar`,String(c/l)),r.setAttribute(`viewBox`,`${iM(-c/2)} ${iM(-l/2)} ${iM(c)} ${iM(l)}`),rj(r,v.join(``))}function M(e,t){if(l.hidden=!h||!p(),!h||!p()){u.innerHTML=``;return}let{i:r,j:i}=h;ij(n(`.lp-picked-name`),uM(e,r,i)),rj(u,dt.map(n=>{let a=pt(r,i,n),o=t.get(a),s=lM(e,r,i,n),c=o.state===`bad`?`nofit`:o.state,l=c===`held`?`Has a label`:c===`free`?`Free`:c===`checking`?`checking with the generator…`:o.reason,u=c===`held`?`<button type="button" class="ghost" data-edit="${a}" aria-label="Edit the label on the ${rM(s.toLowerCase())}">Edit</button>`:c===`free`?`<button type="button" class="primary" data-add="${a}" aria-label="Add a label on the ${rM(s.toLowerCase())}">Add</button>`:``;return`<li class="lp-face-row ${c}" data-face-row="${a}" data-state="${c}"><span><strong>${rM(s)}</strong> · ${rM(l)}</span>${u}</li>`}).join(``))}function N(e,t,n){if(!t){rj(c,`<li class="muted none">Checking with the generator…</li>`),ij(d,`…`);return}let r=t.map((t,r)=>{let i=n[r]?.row,a={col:t.col,row:t.row,face:t.face},o=gj(e,a)?hj(e,a):`Compartment ${t.col+1}, ${t.row+1} · ${le[t.face]}`,s=i?.ok&&i.size&&(t.kind===`slot`||t.kind===`vslot`)?` · ${i.size} mm card`:``,c=i?i.ok?``:vj(i,a,t.kind):``;return`<li class="${i?i.ok?`ok`:`bad`:`checking`}" data-row="${r}" data-entry="${k(t)}" data-kind="${t.kind}"><img src="${sj(t.kind)}" alt="${rM(oj.find(e=>e.kind===t.kind).name)}" width="34" height="24"><span class="lp-where"><strong>${rM(o)}</strong>`+(c?`<small class="lp-bad-why">${rM(c)}</small>`:`<small>${rM(pM(e,t,i)||`no text`)}${s}${i?``:` · checking…`}</small>`)+`</span><button type="button" class="ghost" data-edit-n="${r}" aria-label="Edit the label: ${rM(o)}">Edit</button><button type="button" class="x" data-remove="${r}" aria-label="Remove the label: ${rM(o)}" title="Remove label">×</button></li>`}),i=c.dataset.rotated,a=t.findIndex(uj);i&&a>=0&&(r[a]+=`<li class="lp-rot"><p class="ep-rotated" role="note"><span><b>Rotated to fit.</b> ${i} The label edge is your choice, separate from the rotation.</span></p></li>`),rj(c,r.join(``)||`<li class="muted none">No labels yet.</li>`),ij(d,String(t.length))}function ee(){if(!m)return;let t=ft(m),n=x(m),r=P(m,n);h&&(h.i>=t.nx||h.j>=t.ny)&&(h=null),t.cells.length===1?(h={i:0,j:0},g=!0):g&&=(h=null,!1);let i=n?F(m,n):[],a=E(m,r);if(y=!n||[...a.values()].some(e=>e.state===`checking`),e.toggleAttribute(`data-checking`,y),b!==null&&n){let e=i.filter(e=>e.row&&!e.row.ok).length;_=e>b?`${e} label${e===1?``:`s`} no longer fit${e===1?`s`:``}: see the list.`:``,b=null}O(a),j(m,t,a,i),M(t,a),ij(s,``),N(m,r,i),v&&=(e.querySelector(v)?.focus({preventScroll:!0}),``)}function te(e){let t=r.querySelector(`[data-face="${e}"]`);T(fj(e),t?.dataset.state??``,t?.dataset.index,t)}function ne(e,t,n){let r=e.getBoundingClientRect(),{i,j:a}=h,o=null,s=1/0;for(let e of dt){let c=e===`left`?t-r.left:e===`right`?r.right-t:e===`front`?r.bottom-n:n-r.top;c<=Math.min(44,(e===`left`||e===`right`?r.width:r.height)/3)&&c<s&&(s=c,o=pt(i,a,e))}return o}function re(e,t){if(!m)return;let n=e.closest(`[data-face]`),i=e.closest(`[data-cell]`)??(n?r.querySelector(`[data-cell="${n.dataset.face.split(`,`).slice(0,2).join(`,`)}"]`):null);if(!i)return;if(!p()){n&&(v=`[data-face="${n.dataset.face}"]`,te(n.dataset.face),v=``);return}let[a,o]=i.dataset.cell.split(`,`).map(Number),s=h?.i===a&&h.j===o,c=s&&n?.classList.contains(`live`)?n.dataset.face:null;s&&t&&(c=ne(i,t.x,t.y)??c),c?te(c):(h=s&&ft(m).cells.length>1?null:{i:a,j:o},_=``,v=`[data-cell="${a},${o}"]`,ee())}r.addEventListener(`click`,e=>re(e.target,e.clientX||e.clientY?{x:e.clientX,y:e.clientY}:void 0)),r.addEventListener(`keydown`,e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),re(e.target))}),u.addEventListener(`click`,e=>{let t=e.target.closest(`button`),n=t?.dataset.add??t?.dataset.edit;n&&te(n)}),c.addEventListener(`click`,e=>{let t=e.target.closest(`button`);t&&m&&(t.dataset.editN?w({edit:Number(t.dataset.editN)},t):t.dataset.remove&&C(bt(m,Number(t.dataset.remove),x(m))))}),e.addEventListener(`input`,e=>{e.target.form===t.form&&(_=``,t.read())});let I=br(()=>{e.isConnected?y&&m&&ee():I()});return{update(e){m=e,ee()}}}var hM=[`back`,`front`,`left`,`right`],gM=e=>e.replace(/^./,e=>e.toUpperCase());function _M(e,t,n={}){let r=hM.map(r=>`<label class="ep-card" data-edge="${r}"><input type="radio" name="${e}" value="${r}"${t===r?` checked`:``}${n.disabled?` disabled`:``}>${function(e){let t={back:[4,4,36,6],front:[4,24,36,6],left:[4,4,6,26],right:[34,4,6,26]}[e];return`<svg class="ep-mini" viewBox="0 0 44 34" width="44" height="34" aria-hidden="true"><rect x="4" y="4" width="36" height="26" rx="4" class="ep-body"/><rect x="${t[0]}" y="${t[1]}" width="${t[2]}" height="${t[3]}" rx="2" class="ep-bar"/></svg>`}(r)}<span>${gM(le[r])}</span></label>`).join(``);return`${n.rotated?`<p class="ep-rotated" role="note"><b>Rotated to fit.</b> ${n.rotated} The label edge is your choice, separate from the rotation.</p>`:``}<div class="edge-picker" role="radiogroup" aria-label="Label edge">${r}</div>`}function vM(e,t,n){for(let r of e.cases){if(r.kind!==`120`)continue;let e=r.placements.find(e=>e.ref?.id===t&&co(n,e.rot).includes(`left`));if(e)return`The 120's half column is on the left, so this bin is turned ${e.rot}°.`}return``}var yM=1.5,bM=e=>Math.round(e*100)/100,xM=e=>Math.round(e*10)/10,SM=e=>e.reduce((e,t)=>e+t,0),CM=e=>String(xM(e)),wM=(e,t,n=yM)=>e-(t-1)*n,TM=(e,t,n=yM)=>{let r=e.map(e=>Math.max(1,e)),i=SM(r),a=wM(t,r.length,n);return r.map(e=>e/i*a)},EM=e=>Math.max(...e)-Math.min(...e)<=.02+1e-9,eN=e=>EM(e)?e.map(()=>`1`).join(`,`):e.map(e=>String(bM(e))).join(`,`),tN=(e,t=yM)=>Math.max(1,Math.min(8,Math.floor((e+t)/(10+t)))),nN=(e,t,n=yM)=>SM(e.slice(0,t+1))+t*n,rN=(e,t=yM)=>[[`1/2`,2,0],[`1/3`,3,0],[`2/3`,3,1],[`1/4`,4,0],[`3/4`,4,2]].map(([n,r,i])=>({name:n,at:(i+1)*(wM(e,r,t)/r)+i*t}));function iN(e,t,n,r,i=!0,a=yM){let o=t===0?0:nN(e,t-1,a)+a,s=e[t]+e[t+1],c=Math.min(10,e[t]),l=s-Math.min(10,e[t+1]),u=Math.max(c,Math.min(l,n-o)),d=``;if(i){let e=rN(r,a).map(e=>({...e,d:Math.abs(e.at-n)})).filter(e=>e.d<=1.5&&e.at-o>=c&&e.at-o<=l).sort((e,t)=>e.d-t.d)[0];if(e)u=e.at-o,d=e.name;else{let e=Math.round(u);e>=c&&e<=l&&(u=e)}}let f=[...e];return f[t]=u,f[t+1]=s-u,{w:f,tag:d}}function aN(e,t,n){let r=e[t]+e[t+1],i=Math.min(10,e[t]),a=r-Math.min(10,e[t+1]),o=Math.max(i,Math.min(a,n>0?Math.floor(bM(e[t]))+n:Math.ceil(bM(e[t]))+n)),s=[...e];return s[t]=o,s[t+1]=r-o,s}function oN(e,t,n=yM){let r=0;for(let i=0;i<e.length;i++){if(t<=r+e[i]+n/2||i===e.length-1)return i;r+=e[i]+n}return e.length-1}function sN(e,t,n,r=yM){if(e.length>=8)return null;let i=oN(e,t,r);return e[i]<20+r-1e-9?null:{...iN([...e.slice(0,i),10,e[i]-r-10,...e.slice(i+1)],i,t-r/2,n,!0,r),k:i}}function cN(e,t=yM){let n=e.indexOf(Math.max(...e));if(e.length>=8||e[n]<20+t)return null;let r=Math.max(10,Math.floor((e[n]-t)/2));return{w:[...e.slice(0,n),r,e[n]-t-r,...e.slice(n+1)],k:n}}var lN=(e,t,n=yM)=>[...e.slice(0,t),e[t]+n+e[t+1],...e.slice(t+2)];function uN(e){let t=0;for(let n=1;n<e.length-1;n++)e[n]+e[n+1]<=e[t]+e[t+1]+1e-9&&(t=n);return t}var dN=e=>e===`x`?`zonesX`:`zonesY`,fN=e=>V(e).dividerThickness,pN=(e,t)=>nt(V(e)).cavityAt(4)[t===`x`?0:1],mN=(e,t)=>TM(et(e[dN(t)]).values,pN(e,t),fN(e)),hN=(e,t)=>EM(mN(e,t))?`equal`:`custom`,gN=(e,t)=>tN(pN(e,t),fN(e)),_N={x:{i:0,lo:`left`,hi:`right`},y:{i:1,lo:`front`,hi:`back`}};function vN(e,t,n,r){let i=_N[t];return e.map(e=>{let t=[...e];return t[i.i]>n?t[i.i]++:t[i.i]===n&&(t[i.i]=t[2]===i.lo?n:t[2]===i.hi||r[n+1]>r[n]+1e-9?n+1:n),t})}function yN(e,t,n){let r=_N[t],i=new Set,a=[];for(let t of[...e].sort((e,t)=>e[r.i]-t[r.i])){if(t[r.i]===n&&t[2]===r.hi||t[r.i]===n+1&&t[2]===r.lo)continue;let e=[...t];e[r.i]>n&&e[r.i]--;let o=e.join(`,`);i.has(o)||(i.add(o),a.push(e))}return a}var bN=e=>{let t=e.split(`,`).map(e=>e.trim());return t.length===3&&/^\d+$/.test(t[0])&&/^\d+$/.test(t[1])&&/^(left|right|front|back)$/.test(t[2])?[Number(t[0]),Number(t[1]),t[2]]:null};function xN(e,t,n){let r=e.dividerLabels.split(`;`).map(e=>e.trim()).filter(Boolean),i=r.map(bN),a=i.filter(e=>!!e),o=new Map((Array.isArray(e.holderTexts)?e.holderTexts:[]).map(([e,t])=>[e,t])),s=[];if(`add`in n)vN(a,t,n.add,n.w).forEach((e,t)=>s[t]=e);else{let e=_N[t],r=new Set,i=a.map((e,t)=>t).sort((t,n)=>a[t][e.i]-a[n][e.i]||t-n);for(let e of i){let[i]=yN([a[e]],t,n.remove);i&&!r.has(i.join(`,`))&&(r.add(i.join(`,`)),s[e]=i)}}let c=[],l=[],u=0,d=0;for(let e=0;e<r.length;e++){if(!i[e]){l.push(r[e]);continue}let t=a[u],n=s[u++];if(!n){d++;continue}l.push(n.join(`,`));let f=o.get(t.join(`,`));f!==void 0&&c.push([n.join(`,`),f])}c.sort((e,t)=>e[0]<t[0]?-1:+(e[0]>t[0]));let f={dividerLabels:l.join(`; `),holderTexts:c,dropped:d};if(e.labels===void 0)return f;let p=new Set,m=0,h=_N[t],g=e.labels.map((e,t)=>t).sort((t,n)=>(e.labels[t][h.i?`row`:`col`]??-1)-(e.labels[n][h.i?`row`:`col`]??-1)||t-n),_=[];for(let r of g){let i=e.labels[r];if(i.col===void 0){_[r]=i;continue}let a=[[i.col,i.row,i.face]],[o]=`add`in n?vN(a,t,n.add,n.w):yN(a,t,n.remove);!o||p.has(o.join(`,`))?m++:(p.add(o.join(`,`)),_[r]={...i,col:o[0],row:o[1]})}return{...f,labels:_.filter(e=>!!e),dropped:m}}var SN=(e,t,n)=>t?e-(n-1.25):e,CN=[`x`,`y`],wN={x:`Across`,y:`Front to back`},TN=e=>({mode:{x:hN(e,`x`),y:hN(e,`y`)},last:{}}),EN=e=>Array.from({length:e},()=>`1`).join(`,`);function eP(e,t,n){let r=mN(e,n),i=r.length;return{minus:i>1,plus:t.mode[n]===`equal`?i<gN(e,n):!!cN(r,fN(e))}}function tP(e,t,n,r){let i=V(e),a=mN(i,n),o=a.length,s=eP(i,t,n),c=dN(n);if(r>0?!s.plus:!s.minus)return null;if(t.mode[n]===`equal`)return r>0?{[c]:EN(o+1)}:{[c]:EN(o-1),holders:xN(i,n,{remove:o-2})};if(r>0){let e=cN(a,fN(i));return{[c]:eN(e.w),holders:xN(i,n,{add:e.k,w:e.w})}}let l=uN(a);return{[c]:eN(lN(a,l,fN(i))),holders:xN(i,n,{remove:l})}}function nP(e,t,n,r){if(t.mode[n]===r)return null;let i=mN(V(e),n),a=dN(n);if(t.mode[n]=r,r===`equal`)return EM(i)?null:(t.last[n]=i,{[a]:EN(i.length)});let o=t.last[n];return o&&o.length===i.length&&!EM(o)?{[a]:eN(o)}:null}var rP=(e,t)=>`${e} ${t}${e===1?``:`s`}`;function iP(e){let t=V(e),n=mN(t,`x`).length,r=mN(t,`y`).length,i=n-1+(r-1);return`${i?rP(i,`divider`):`No dividers`} · ${rP(n*r,`compartment`)}`}function aP(e,t,n){let r=mN(V(e),n),i=rP(r.length,n===`x`?`column`:`row`);return r.length===1?`${i}: ${CM(r[0])} mm`:`${i}: ${t.mode[n]===`equal`?`each ${CM(r[0])}`:r.map(CM).join(` · `)} mm`}function oP(e,t,n=`dv`){return`<p class="dv-total" data-testid="dv-total" aria-live="polite">${iP(e)}</p>`+CN.map(r=>{let i=mN(V(e),r).length,a=eP(e,t,r),o=wN[r],s=[`equal`,`custom`].map(e=>`<label><input type="radio" name="${n}-mode-${r}" value="${e}" data-dv-mode="${r}"${t.mode[r]===e?` checked`:``}><span>${e===`equal`?`Equal`:`Custom`}</span></label>`).join(``);return`<div class="dv-block wide" data-axis="${r}" data-mode="${t.mode[r]}">
      <div class="dv-head"><span class="dv-name" id="${n}-name-${r}">${o}</span><div class="seg dv-mode" role="radiogroup" aria-label="${o}: spacing">${s}</div></div>
      <div class="dv-line"><div class="step-row dv-step"><button type="button" class="ghost" data-dv-step="${r}" data-d="-1" aria-label="${o}: one divider less"${a.minus?``:` disabled`}>−</button><output class="dv-n" id="${n}-n-${r}" aria-label="${o}: dividers">${i-1}</output><button type="button" class="ghost" data-dv-step="${r}" data-d="1" aria-label="${o}: one divider more"${a.plus?``:` disabled`}>+</button></div>
      <span class="dv-cap muted" id="${n}-cap-${r}" data-testid="dv-cap-${r}">${aP(e,t,r)}</span></div>
    </div>`}).join(``)}function sP(e,t,n){let r=e.querySelector(`.dv-total`);r&&(r.textContent=iP(t));for(let r of CN){let i=e.querySelector(`.dv-block[data-axis="${r}"]`);if(!i)continue;let a=eP(t,n,r);i.dataset.mode=n.mode[r],i.querySelector(`.dv-n`).textContent=String(mN(V(t),r).length-1),i.querySelector(`.dv-cap`).textContent=aP(t,n,r),i.querySelector(`[data-d="-1"]`).disabled=!a.minus,i.querySelector(`[data-d="1"]`).disabled=!a.plus;for(let e of i.querySelectorAll(`[data-dv-mode]`))e.checked=e.value===n.mode[r]}}function cP(e,t){e.addEventListener(`click`,e=>{let n=e.target.closest(`button[data-dv-step]`);if(!n||n.disabled)return;let r=tP(t.spec(),t.state(),n.dataset.dvStep,Number(n.dataset.d)>0?1:-1);r&&t.apply(r)}),e.addEventListener(`change`,e=>{let n=e.target;if(!n.dataset?.dvMode)return;e.stopPropagation();let r=n.dataset.dvMode,i=n.value,a=nP(t.spec(),t.state(),r,i);a?t.apply(a):t.refresh(),t.onMode?.(r,i)})}var Q=e=>String(Math.round(e*100)/100),lP=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),uP=13,dP=.6,fP=(e,t)=>t?ei(e)??ti(e):yi.plan(e),pP=()=>typeof matchMedia==`function`&&matchMedia(`(max-width: 900px), (pointer: coarse)`).matches,mP=(e,t,n)=>[[4*n,0],[0,4*n]].map(([r,i])=>`<line class="dv-cross" x1="${Q(e-r)}" y1="${Q(t-i)}" x2="${Q(e+r)}" y2="${Q(t+i)}" stroke-width="${Q(2*n)}"/>`).join(``);function hP(e,t,n={}){let r=V(e),i=ft(r),a=lf(t),o=n.idp??`dv`,s=fP(r,!!n.drag),c=s?.plan,l=r.wallThickness+2,u=n.touch??pP(),d=u?30:24,f=d+16,p=i.w+2*l,m=i.h+2*l,h=n.scale??Math.max(.5,Math.min(((n.maxW??520)-2*f)/p,((n.maxH??520)-2*f)/m,4.5)),g=1/h,_=f*g,v=p+2*_,y=m+2*_,b=e=>-e,x=[],S=(e,t,n,r)=>`x="${Q(e)}" y="${Q(b(r))}" width="${Q(n-e)}" height="${Q(r-t)}"`,C=Math.min(6,Math.min(p,m)*.08),w=-p/2,T=p/2,E=-m/2,D=m/2,O=[[w+C,E],[T-C,E],[T,E+C],[T,D-C],[T-C,D],[w+C,D],[w,D-C],[w,E+C]].map(([e,t])=>`${Q(e)},${Q(b(t))}`).join(` `);x.push(`<polygon class="dv-rim" points="${O}" style="fill:${a.dk};stroke:${a.bd}" stroke-width="${Q(1.25*g)}"/>`);let k=d*g;if(n.modes){let e=i.w/2,t=i.h/2,n=(e,t,n,r,i)=>`<rect class="dv-addband" data-edge="${e}" x="${Q(t)}" y="${Q(n)}" width="${Q(r)}" height="${Q(i)}" rx="${Q(4*g)}" stroke-width="${Q(+g)}" stroke-dasharray="${Q(3*g)} ${Q(2*g)}"/>`;x.push(n(`back`,-e,-m/2-k,i.w,k),n(`front`,-e,m/2,i.w,k),n(`left`,-p/2-k,-t,k,i.h),n(`right`,p/2,-t,k,i.h))}let A=yP(r,s),j=(e,t)=>A.cols.includes(e)||A.rows.includes(t);for(let e of i.cells)x.push(`<rect class="dv-cell${j(e.i,e.j)?` narrow`:``}" data-cell="${e.i},${e.j}" ${S(e.x0,e.y0,e.x1,e.y1)} style="fill:${j(e.i,e.j)?`var(--warn-l)`:a.bg}"/>`);for(let e of[`front`,`back`,`left`,`right`]){if(!{front:r.scoopFront,back:r.scoopBack,left:r.scoopLeft,right:r.scoopRight}[e])continue;let t=Math.min(c?mn(r,c,e):0,e===`left`||e===`right`?i.w:i.h);if(t<=0)continue;let n=i.w/2,s=i.h/2,[l,u,d,f,p]=e===`left`?[-n,-s,-n+t,s,0]:e===`right`?[n-t,-s,n,s,180]:e===`front`?[-n,-s,n,-s+t,270]:[-n,s-t,n,s,90];x.push(`<rect class="dv-scoop" data-scoop="${e}" ${S(l,u,d,f)} fill="url(#${o}-scoop-${e})"/>`),x.push(`<defs><linearGradient id="${o}-scoop-${e}" gradientTransform="rotate(${p} .5 .5)"><stop offset="0" stop-color="${a.bd}" stop-opacity=".45"/><stop offset="1" stop-color="${a.bd}" stop-opacity="0"/></linearGradient></defs>`)}let M=n.drag,N=(e,t)=>!!M&&!M.removing&&(M.a===`x`?e:t)>=M.k&&(M.a===`x`?e:t)<=M.k+1;if(M)for(let e of i.cells)N(e.i,e.j)&&x.push(`<rect class="dv-hot" data-hot="${e.i},${e.j}" ${S(e.x0,e.y0,e.x1,e.y1)}/>`);if(i.dividers.forEach((e,t)=>{let n=t<i.nx-1?`x`:`y`,r=n===`x`?t:t-(i.nx-1),o=M&&M.a===n&&M.k===r;x.push(`<rect class="dv-div${o?M.removing?` removing`:` drag`:``}" data-div="${n}${r}" ${S(e.x0,e.y0,e.x1,e.y1)} style="fill:${a.bd}"/>`)}),M&&!M.removing){let e=M.a===`x`?i.w:i.h;for(let t of rN(e,r.dividerThickness)){let n=t.at+r.dividerThickness/2-e/2,a=5*g;x.push(M.a===`x`?`<line class="dv-tick" x1="${Q(n)}" x2="${Q(n)}" y1="${Q(i.h/2+l)}" y2="${Q(i.h/2+l+a)}" stroke-width="${Q(g)}"/>`:`<line class="dv-tick" y1="${Q(b(n))}" y2="${Q(b(n))}" x1="${Q(-i.w/2-l)}" x2="${Q(-i.w/2-l-a)}" stroke-width="${Q(g)}"/>`),t.name===M.tag&&x.push(M.a===`x`?`<line class="dv-snap" x1="${Q(n)}" x2="${Q(n)}" y1="${Q(-m/2)}" y2="${Q(m/2)}" stroke-width="${Q(g)}" stroke-dasharray="${Q(4*g)} ${Q(3*g)}"/>`:`<line class="dv-snap" y1="${Q(b(n))}" y2="${Q(b(n))}" x1="${Q(-p/2)}" x2="${Q(p/2)}" stroke-width="${Q(g)}" stroke-dasharray="${Q(4*g)} ${Q(3*g)}"/>`)}}for(let e of ie(r))if((r.labels?e.labelStyle===`vslot`:c?.vslot)&&c){let t=e.labelEdge,n=e.cardThickness+1.1,o=(r.labels?30:c.vcard[0])+3,s=t===`back`||t===`front`,l=(s?i.h:i.w)/2,u=t===`back`||t===`right`?l-n:-l,[d,f,p,m]=s?[-o/2,u,o/2,u+n]:[u,-o/2,u+n,o/2];x.push(`<rect class="dv-shelf" data-edge="${t}" ${S(d,f,p,m)} style="fill:${a.fr}" fill-opacity=".75"/>`)}else if(c||e.labelStyle!==`vslot`){let t=e.labelHeight,n=i.w/2,r=i.h/2,o=e.labelEdge,[s,c,l,u]=o===`back`?[-n,r-t,n,r]:o===`front`?[-n,-r,n,-r+t]:o===`left`?[-n,-r,-n+t,r]:[n-t,-r,n,r];x.push(`<rect class="dv-shelf" data-edge="${o}" ${S(s,c,l,u)} style="fill:${a.fr}" fill-opacity=".75"/>`);let d=e.labelText.trim();if(d){let e=o===`back`||o===`front`,n=Math.min(11*g,t*.7),r=(s+l)/2,i=b((c+u)/2);d.length*n*dP<(e?l-s:u-c)*.95&&x.push(`<text class="dv-shelf-t" x="${Q(r)}" y="${Q(i)}" font-size="${Q(n)}"${e?``:` transform="rotate(${o===`left`?-90:90} ${Q(r)} ${Q(i)})"`} style="fill:${a.frInk}">${lP(d)}</text>`)}}let{faces:ee}=mt(r,i,s);x.push(`<defs><pattern id="${o}-hatch" patternUnits="userSpaceOnUse" width="${Q(4*g)}" height="${Q(4*g)}" patternTransform="rotate(45)"><rect width="${Q(4*g)}" height="${Q(4*g)}" style="fill:var(--bad-l)"/><rect width="${Q(1.5*g)}" height="${Q(4*g)}" style="fill:var(--bad)"/></pattern></defs>`);for(let e of i.cells)for(let t of dt){let n=`${e.i},${e.j},${t}`,i=ee.get(n);if(!i?.placed)continue;let a=t===`left`||t===`right`,s=a?e.y1-e.y0:e.x1-e.x0,c=Math.min((i.cardLength??20)+3,s),l=Math.max(1.6,7*g),u=(a?i.y:i.x)??(a?(e.y0+e.y1)/2:(e.x0+e.x1)/2),[d,f,p,m]=a?t===`left`?[e.x0,u-c/2,e.x0+l,u+c/2]:[e.x1-l,u-c/2,e.x1,u+c/2]:t===`front`?[u-c/2,e.y0,u+c/2,e.y0+l]:[u-c/2,e.y1-l,u+c/2,e.y1],h=!i.ok&&!i.checking;x.push(`<rect class="dv-holder${i.checking?` checking`:h?` nofit`:``}" data-holder="${n}"${h?` fill="url(#${o}-hatch)"`:``} ${S(d,f,p,m)} rx="${Q(l*.2)}" stroke-width="${Q(1.25*g)}"/>`);let _=at(r,n)||r.cardText.trim(),v=Math.min(l*.8,9*g),y=(d+p)/2,C=b((f+m)/2);_&&i.ok&&_.length*v*dP<c&&x.push(`<text class="dv-holder-t" x="${Q(y)}" y="${Q(C)}" font-size="${Q(v)}"${a?` transform="rotate(-90 ${Q(y)} ${Q(C)})"`:``}>${lP(_)}</text>`)}let te=uP*g,ne=te*1.2;for(let e of i.cells){let t=e.x1-e.x0,n=e.y1-e.y0,r=(e.x0+e.x1)/2,i=b((e.y0+e.y1)/2),a=CM(t),o=CM(n),s=`${a} × ${o}`,c=e=>e.length*te*dP,l=`data-size="${s}"`,u=``;c(s)<t*.9&&ne<n*.9?u=`<text class="dv-size" ${l} x="${Q(r)}" y="${Q(i)}" font-size="${Q(te)}">${s}</text>`:Math.max(c(`${a} ×`),c(o))<t*.9&&2*ne<n*.9?u=`<text class="dv-size" ${l} x="${Q(r)}" y="${Q(i-ne/2)}" font-size="${Q(te)}"><tspan x="${Q(r)}">${a} ×</tspan><tspan x="${Q(r)}" dy="${Q(ne)}">${o}</tspan></text>`:c(s)<n*.9&&ne<t*.9&&(u=`<text class="dv-size" ${l} x="${Q(r)}" y="${Q(i)}" font-size="${Q(te)}" transform="rotate(-90 ${Q(r)} ${Q(i)})">${s}</text>`),x.push(`<g class="dv-space${j(e.i,e.j)?` narrow`:``}" data-space="${e.i},${e.j}" ${l}>${u}</g>`)}if(n.modes){let e=i.w/2,t=i.h/2,a=Math.min(24*g,i.w/4,i.h/4),o=e=>`dv-add${n.hover&&n.hover.a===e&&!n.hover.ok?` full`:``}`,s=e=>e.map(([e,t])=>`${Q(e)},${Q(t)}`).join(` `),c={back:[[-e,-m/2-k],[e,-m/2-k],[e,-t],[e-a,-t+a],[-e+a,-t+a],[-e,-t]],front:[[-e,m/2+k],[e,m/2+k],[e,t],[e-a,t-a],[-e+a,t-a],[-e,t]],left:[[-p/2-k,-t],[-p/2-k,t],[-e,t],[-e+a,t-a],[-e+a,-t+a],[-e,-t]],right:[[p/2+k,-t],[p/2+k,t],[e,t],[e-a,t-a],[e-a,-t+a],[e,-t]]};for(let e of[`back`,`front`])x.push(`<polygon class="${o(`x`)}" data-edge-add="x" data-edge="${e}" points="${s(c[e])}"/>`);for(let e of[`left`,`right`])x.push(`<polygon class="${o(`y`)}" data-edge-add="y" data-edge="${e}" points="${s(c[e])}"/>`);if(!n.hover&&!M)for(let e of CN)for(let t of gP(r,e)){if(t.px*h<(u?68:42))continue;let n=(u?12:10)*g,[r,a]=e===`x`?[t.at-i.w/2,-m/2-k/2]:[-p/2-k/2,b(t.at-i.h/2)],o=`Add a divider ${e===`x`?`across`:`front to back`}, in the middle of ${e===`x`?`column`:`row`} ${t.k+1} of ${t.n}, ${CM(t.px)} mm`;x.push(`<g class="dv-plus-btn" data-testid="dv-plus" data-plus-a="${e}" data-plus-k="${t.k}" tabindex="0" role="button" aria-label="${o}">${u?`<circle class="dv-plus-hit" cx="${Q(r)}" cy="${Q(a)}" r="${Q(22*g)}"/>`:``}<circle class="dv-plus-c" cx="${Q(r)}" cy="${Q(a)}" r="${Q(n)}" stroke-width="${Q(1.5*g)}"/>${mP(r,a,g)}</g>`)}let l=n.hover;if(l){let n=l.a===`x`?i.w:i.h,r=l.at-n/2,a=9*g;if(l.ok){let n=`stroke-width="${Q(1.5*g)}" stroke-dasharray="${Q(4*g)} ${Q(3*g)}"`;x.push(l.a===`x`?`<line class="dv-addline" x1="${Q(r)}" x2="${Q(r)}" y1="${Q(-t)}" y2="${Q(t)}" ${n}/>`:`<line class="dv-addline" y1="${Q(b(r))}" y2="${Q(b(r))}" x1="${Q(-e)}" x2="${Q(e)}" ${n}/>`);let[i,o]=l.a===`x`?[r,-m/2-a-g]:[-p/2-a-g,b(r)];x.push(`<g class="dv-plus"><circle cx="${Q(i)}" cy="${Q(o)}" r="${Q(a)}" stroke-width="${Q(2*g)}"/>${mP(i,o,g)}</g>`)}let o=12*g,s=l.bubble.length*o*dP+16*g,c=24*g,u=l.a===`x`?Math.max(-p/2+s/2,Math.min(p/2-s/2,r)):-p/2+s/2+4*g,d=l.a===`x`?-m/2+c/2+4*g:b(r)-c;l.finger&&(u=Math.max(-v/2+s/2,Math.min(v/2-s/2,l.finger.x)),d=Math.max(-y/2+c/2,l.finger.y-56*g)),x.push(`<g class="dv-bubble${l.ok?``:` removing`}" data-testid="dv-bubble"><rect x="${Q(u-s/2)}" y="${Q(d-c/2)}" width="${Q(s)}" height="${Q(c)}" rx="${Q(6*g)}"/><text x="${Q(u)}" y="${Q(d)}" font-size="${Q(o)}">${lP(l.bubble)}</text></g>`)}}let P=(e,t)=>{let n=mN(r,e),i=n.length-1,[a,o]=e===`x`?[`left`,`right`]:[`front`,`back`];return`tabindex="0" role="slider" aria-orientation="${e===`x`?`horizontal`:`vertical`}" aria-label="Divider ${t+1} of ${i}, ${e===`x`?`across`:`front to back`}" aria-valuenow="${Q(n[t])}" aria-valuemin="0" aria-valuemax="${Q(n[t]+n[t+1])}" aria-valuetext="${CM(n[t])} mm ${a}, ${CM(n[t+1])} mm ${o}"`};if(n.modes&&i.dividers.forEach((e,t)=>{let r=t<i.nx-1?`x`:`y`,a=r===`x`?t:t-(i.nx-1),o=M&&M.a===r&&M.k===a||n.sel&&n.sel.a===r&&n.sel.k===a,s=`data-dv-axis="${r}" data-dv-k="${a}"`,c=(u?22:8)*g,l=(u?14:9)*g,d=l+1*g,f=22*g,h=(e,t)=>u?`<circle class="dv-knob-hit" ${s} cx="${Q(e)}" cy="${Q(t)}" r="${Q(f)}"/>`:``,_=(e.x0+e.x1)/2,v=(e.y0+e.y1)/2;if(r===`x`){x.push(`<rect class="dv-bar" ${s} ${P(r,a)} x="${Q(_-c)}" y="${Q(-m/2)}" width="${Q(2*c)}" height="${Q(m)}"/>`);for(let e of[-m/2-d,m/2+d])x.push(h(_,e)+`<circle class="dv-knob${o?` on`:``}" ${s} cx="${Q(_)}" cy="${Q(e)}" r="${Q(l)}" stroke-width="${Q(2*g)}"/>`)}else{x.push(`<rect class="dv-bar" ${s} ${P(r,a)} x="${Q(-p/2)}" y="${Q(b(v)-c)}" width="${Q(p)}" height="${Q(2*c)}"/>`);for(let e of[-p/2-d,p/2+d])x.push(h(e,b(v))+`<circle class="dv-knob${o?` on`:``}" ${s} cx="${Q(e)}" cy="${Q(b(v))}" r="${Q(l)}" stroke-width="${Q(2*g)}"/>`)}}),M){let e=i.dividers[M.a===`x`?M.k:i.nx-1+M.k];if(e){let t=12*g,n=M.bubble.length*t*dP+16*g,r=24*g,i=M.a===`x`?(e.x0+e.x1)/2:-p/2+n/2+4*g,a=M.a===`x`?-m/2+r/2+4*g:b((e.y0+e.y1)/2)-r;M.finger&&(i=Math.max(-v/2+n/2,Math.min(v/2-n/2,M.finger.x)),a=Math.max(-y/2+r/2,M.finger.y-56*g)),x.push(`<g class="dv-bubble${M.removing?` removing`:``}" data-testid="dv-bubble"><rect x="${Q(i-n/2)}" y="${Q(a-r/2)}" width="${Q(n)}" height="${Q(r)}" rx="${Q(6*g)}"/><text x="${Q(i)}" y="${Q(a)}" font-size="${Q(t)}">${lP(M.bubble)}</text></g>`)}}let F=(e,t,n,r=0)=>`<text class="dv-edge" x="${Q(e)}" y="${Q(t)}" font-size="${Q(11*g)}" letter-spacing="${Q(1.54*g)}"${r?` transform="rotate(${r} ${Q(e)} ${Q(t)})"`:``}>${n}</text>`,re=(d+9)*g;x.push(F(0,-m/2-re,`HINGE`),F(0,m/2+re,`HANDLE`),F(-p/2-re,0,`LEFT`,-90),F(p/2+re,0,`RIGHT`,90));let I=`<svg class="dv-top-svg" style="--dv-ink:${a.ink}" viewBox="${Q(-v/2)} ${Q(-y/2)} ${Q(v)} ${Q(y)}" width="${Math.round(v*h)}" height="${Math.round(y*h)}" role="img" aria-label="Top view: ${iP(r)}" data-nx="${i.nx}" data-ny="${i.ny}">${x.join(``)}</svg>`;return{html:(n.modes?`<p class="dv-hint" data-testid="dv-hint">${function(e,t){let n=V(e);return CN.every(e=>!cN(mN(n,e),fN(n)))?`No room for another divider: each compartment needs 10 mm.`:t?`Tap + to split a compartment. Slide along an edge to place it.`:`Click + to split a compartment, or anywhere along an edge to place a divider.`}(r,u)}</p>`:``)+I,scale:h,checking:!s}}function gP(e,t){let n=V(e),r=mN(n,t),i=fN(n),a=pN(n,t);return r.flatMap((e,t)=>{let n=(t>0?nN(r,t-1,i)+i:0)+e/2;return e>=21.5&&r.length<8&&sN(r,n,a,i)?[{k:t,n:r.length,at:n,px:e}]:[]})}function _P(e,t){if(!t)return``;let n=mN(e,t.a);if(t.k>=n.length-1)return``;let[r,i]=t.a===`x`?[`left`,`right`]:[`handle side`,`hinge side`];return`<span class="dv-bar-name">Divider ${t.k+1} of ${n.length-1} · ${t.a===`x`?`across`:`front to back`}</span><span>${CM(n[t.k])} mm ${r}</span><span>${CM(n[t.k+1])} mm ${i}</span><button type="button" class="btn sm" data-dvbar="-1" aria-label="− 1 mm">− 1<span class="dv-mm"> mm</span></button><button type="button" class="btn sm" data-dvbar="1" aria-label="+ 1 mm">+ 1<span class="dv-mm"> mm</span></button><button type="button" class="btn sm" data-dvbar="remove">Remove</button>`}function vP(e,t=yi.plan(e)){let n=V(e),r=ft(n),{results:i}=mt(n,r,t),a=(e,t)=>e===0?`Left column`:e===t-1?`Right column`:t===3?`Middle column`:`Column ${e+1}`,o=(e,t)=>e===0?`Handle row`:e===t-1?`Hinge row`:t===3?`Middle row`:`Row ${e+1}`;return i.flatMap(e=>{let t=/compartment \[(\d+), (\d+)\] \w+ side has ([\d.]+) mm clear.*\((\d+) mm\) needs (\d+) mm/.exec(e.reason);if(e.ok||!t)return[];let n=Number(t[1]),i=Number(t[2]);return[`No card fits in ${[r.nx>1?a(n,r.nx):``,r.ny>1?o(i,r.ny):``].filter(Boolean).join(`, `).toLowerCase().replace(/^./,e=>e.toUpperCase())||`this bin`}: ${t[3]} mm clear, the ${t[4]} mm card needs ${t[5]} mm.`]})}function yP(e,t=yi.plan(e)){let n=V(e),r=ft(n),i=t?.plan,a=Array.from({length:r.nx},(e,t)=>{let n=r.cells.find(e=>e.i===t&&e.j===0);return n.x1-n.x0}),o=Array.from({length:r.ny},(e,t)=>{let n=r.cells.find(e=>e.i===0&&e.j===t);return n.y1-n.y0}),s=(e,t)=>e===0?`Left column`:e===t-1?`Right column`:t===3?`Middle column`:`Column ${e+1}`,c=(e,t)=>e===0?`Handle row`:e===t-1?`Hinge row`:t===3?`Middle row`:`Row ${e+1}`,l={front:n.scoopFront,back:n.scoopBack,left:n.scoopLeft,right:n.scoopRight},u=(e,t,a,o,s)=>e.map((e,c,u)=>{if(u.length===1)return null;let d=u.length,f=c===0?t:c===d-1?a:null;if(f&&l[f]&&i){let t=mn(n,i,f);if(e<t)return{line:`${o(c,d)} is ${CM(e)} mm ${s}: the ${CM(t)} mm scoop fills it, with no flat floor.`,finger:!1}}let p=ie(n).find(e=>e.labelEdge===f&&e.labelStyle!==`vslot`),m=!!i&&(n.labels?!!p:!!n.label&&f===n.labelEdge&&!i.vslot),h=m?n.labels?SN(e,!0,p.labelHeight):e-function(e,t){let n=Tt(e.raw.get(`shelf_y0`)),r=Tt(e.raw.get(`lh`));return Number.isFinite(n)&&Number.isFinite(r)?Math.max(0,t/2-(n-r)):0}(i,f===`left`||f===`right`?r.w:r.h):e;return h<20?{line:m?`${o(c,d)} opens ${CM(h)} mm under the label shelf. A finger needs about 20 mm.`:`${o(c,d)} is ${CM(e)} mm ${s}. A finger needs about 20 mm.`,finger:!0}:null}),d=u(a,`left`,`right`,s,`wide`),f=u(o,`front`,`back`,c,`deep`),p=(e,t,n,r)=>e.length>1&&e.every(e=>e?.finger)&&t.every(e=>Math.abs(e-t[0])<.05)?[`All ${e.length} ${n} are ${CM(t[0])} mm ${r}. A finger needs about 20 mm.`]:e.flatMap(e=>e?[e.line]:[]),m=[...p(d,a,`columns`,`wide`),...p(f,o,`rows`,`deep`)];return m.length>3&&(m=[...m.slice(0,3),`+ ${m.length-3} more`]),{lines:m,cols:d.flatMap((e,t)=>e?[t]:[]),rows:f.flatMap((e,t)=>e?[t]:[])}}var bP=(e,t)=>{let n=()=>document.querySelector(`.dv-top-svg .dv-bar[data-dv-axis="${e}"][data-dv-k="${t}"]`)?.focus();n(),requestAnimationFrame(n)},xP=(e,t,n)=>`${CM(e[t])} · ${CM(e[t+1])} mm${n?` · ${n}`:``}`;function SP(e,t){let n=null,r=()=>e.querySelector(`svg.dv-top-svg`),i=(e,t,n,i)=>{let a=r(),o=a?.getScreenCTM();if(!a||!o)return 0;let s=new DOMPoint(t,n).matrixTransform(o.inverse());return e===`x`?s.x+i/2:-s.y+i/2},a=(e,t)=>{let n=r()?.getScreenCTM();if(!n)return;let i=new DOMPoint(e,t).matrixTransform(n.inverse());return{x:i.x,y:i.y}},o=a,s=(t,n,r)=>{let i=e.querySelector(`.dv-rim`)?.getBoundingClientRect();if(!i)return!1;let a=Math.max(i.left-t,t-i.right,0),o=Math.max(i.top-n,n-i.bottom,0);return Math.max(a,o)>r},c=!1,l=(e,n)=>{let r=t.spec(),i=mN(r,e);return{spec:r,w:i,at:n,r:sN(i,n,pN(r,e),fN(r))}},u=(e,n,a,o)=>{let s=pN(t.spec(),e),c=i(e,n,a,s);if(o){let n=r()?.getScreenCTM()?.a??1,i=pP(),a=i?22:10,o=gP(t.spec(),e).find(e=>e.px*n>=(i?68:42)&&Math.abs(e.at-c)*n<=a);if(o)return l(e,o.at)}return l(e,c)},d=e=>{let t=e?.closest?.(`[data-edge-add],[data-plus-a]`);if(!t)return null;let n=t.dataset.edgeAdd??t.dataset.plusA;return{a:n,marked:(t.dataset.edge??(n===`x`?`back`:`left`))===(n===`x`?`back`:`left`)}},f=(e,n,r)=>{let i=n.r?`${CM(n.r.w[n.r.k])} · ${CM(n.r.w[n.r.k+1])} mm${n.r.tag?` · ${n.r.tag}`:``}`:`No room: each compartment needs 10 mm`,a=n.r?nN(n.r.w,n.r.k,fN(n.spec))+fN(n.spec)/2:n.at;t.draw(n.spec,{hover:{a:e,at:a,ok:!!n.r,bubble:i,finger:r}}),c=!0},p=(e,n,r=!1)=>{c=!1,n.r?(t.custom?.(e),t.select?.({a:e,k:n.r.k}),t.apply({[dN(e)]:eN(n.r.w),holders:xN(n.spec,e,{add:n.r.k,w:n.r.w})}),r&&bP(e,n.r.k)):t.draw(t.spec(),{})},m=null,h=()=>{n&&e.hasPointerCapture(n.id)&&e.releasePointerCapture(n.id),n=null};e.addEventListener(`pointerdown`,r=>{if(r.button!==0)return;let a=d(r.target);if(a){let t=r.pointerType===`touch`;m={a:a.a,id:r.pointerId,marked:a.marked,touch:t};try{e.setPointerCapture(r.pointerId)}catch{}t||r.preventDefault(),f(a.a,u(a.a,r.clientX,r.clientY,a.marked),t?o(r.clientX,r.clientY):void 0);return}let s=r.target.closest(`[data-dv-k]`);if(!s){t.select?.(null);return}let c=s.dataset.dvAxis,l=Number(s.dataset.dvK),p=t.spec(),h=mN(p,c),g=pN(p,c);t.select?.({a:c,k:l});let _=t.draw(p,{sel:{a:c,k:l}}),v=i(c,r.clientX,r.clientY,g);n={a:c,k:l,id:r.pointerId,x0:r.clientX,y0:r.clientY,w0:h,C:g,grab:v-nN(h,l,fN(p)),scale:_,live:!1,w:h,tag:``,removing:!1,spec0:p,touch:r.pointerType===`touch`};try{e.setPointerCapture(r.pointerId)}catch{}r.preventDefault()}),e.addEventListener(`pointermove`,e=>{if(m){if(e.pointerId!==m.id)return;if(m.touch&&s(e.clientX,e.clientY,72)){c=!1,t.draw(t.spec(),{});return}f(m.a,u(m.a,e.clientX,e.clientY,m.marked),m.touch?a(e.clientX,e.clientY):void 0);return}if(!n){let n=e.pointerType===`touch`?null:d(e.target);n?f(n.a,u(n.a,e.clientX,e.clientY,n.marked)):c&&(c=!1,t.draw(t.spec(),{}));return}if(e.pointerId!==n.id||!n.live&&Math.hypot(e.clientX-n.x0,e.clientY-n.y0)<(n.touch?6:3))return;n.live=!0,n.removing=s(e.clientX,e.clientY,n.touch?72:48);let r=n.touch?a(e.clientX,e.clientY):void 0,o=dN(n.a);if(n.removing){let e=lN(n.w0,n.k,fN(n.spec0));t.draw(n.spec0,{scale:n.scale,sel:{a:n.a,k:n.k},drag:{a:n.a,k:n.k,tag:``,removing:!0,bubble:`Let go to remove · ${CM(e[n.k])} mm`,finger:r}});return}let l=iN(n.w0,n.k,i(n.a,e.clientX,e.clientY,n.C)-n.grab,n.C,!0,fN(n.spec0));n.w=l.w,n.tag=l.tag,t.draw({...n.spec0,[o]:eN(l.w)},{scale:n.scale,sel:{a:n.a,k:n.k},drag:{a:n.a,k:n.k,tag:l.tag,removing:!1,bubble:xP(l.w,n.k,l.tag),finger:r}})}),e.addEventListener(`pointerup`,r=>{if(m&&r.pointerId===m.id){let n=m;if(m=null,e.hasPointerCapture(r.pointerId)&&e.releasePointerCapture(r.pointerId),s(r.clientX,r.clientY,n.touch?72:48)){c=!1,t.draw(t.spec(),{});return}p(n.a,u(n.a,r.clientX,r.clientY,n.marked));return}if(!n||r.pointerId!==n.id)return;let i=n;if(h(),!i.live)return;let a=dN(i.a);t.custom?.(i.a),i.removing?(t.select?.(null),t.apply({[a]:eN(lN(i.w0,i.k,fN(i.spec0))),holders:xN(i.spec0,i.a,{remove:i.k})})):t.apply({[a]:eN(i.w)})}),e.addEventListener(`pointerleave`,()=>{c&&!n&&!m&&(c=!1,t.draw(t.spec(),{}))}),e.addEventListener(`pointercancel`,e=>{if(m&&e.pointerId===m.id)m=null,c=!1,t.draw(t.spec(),{});else if(n&&e.pointerId===n.id){let e=n;h(),t.draw(e.spec0,{sel:{a:e.a,k:e.k}})}}),e.addEventListener(`keydown`,e=>{let r=e.target.closest(`[data-plus-a]`);if(r&&(e.key===`Enter`||e.key===` `)){e.preventDefault();let n=r.dataset.plusA,i=gP(t.spec(),n).find(e=>e.k===Number(r.dataset.plusK));i&&p(n,l(n,i.at),!0);return}let i=e.target.closest(`.dv-bar[data-dv-k]`);if(!i||n)return;let a=i.dataset.dvAxis,o=Number(i.dataset.dvK),s=t.spec(),c=mN(s,a),u=dN(a),d=e=>bP(a,e),f=e.shiftKey?5:1,m={ArrowRight:f,ArrowUp:f,ArrowLeft:-f,ArrowDown:-f}[e.key];m?(e.preventDefault(),t.custom?.(a),t.apply({[u]:eN(aN(c,o,m))}),d(o)):(e.key===`Delete`||e.key===`Backspace`)&&(e.preventDefault(),t.custom?.(a),t.select?.(null),t.apply({[u]:eN(lN(c,o,fN(s))),holders:xN(s,a,{remove:o})}),d(Math.min(o,c.length-3)))}),window.addEventListener(`keydown`,r=>{if(r.key===`Escape`&&e.isConnected){if(n){let e=n;h(),t.draw(e.spec0,{sel:{a:e.a,k:e.k}})}else t.select?.(null)}})}function CP(e,t){e.addEventListener(`click`,e=>{let n=e.target.closest(`[data-dvbar]`),r=t.sel();if(!n||!r)return;let i=t.spec(),a=mN(i,r.a),o=dN(r.a);t.custom?.(r.a),n.dataset.dvbar===`remove`?(t.select(null),t.apply({[o]:eN(lN(a,r.k,fN(i))),holders:xN(i,r.a,{remove:r.k})})):t.apply({[o]:eN(aN(a,r.k,Number(n.dataset.dvbar)))})}),e.addEventListener(`keydown`,e=>e.stopPropagation())}var wP=null,TP=`sortimo_bin_v1.3.scad`,EP=null,eF=()=>EP=Cs(),$=eF();function tF(){return!EP||rF||iF||JSON.stringify($)!==JSON.stringify(EP)||Ss($)!==!1?!1:($=EP={...$,labelStyle:`shelf`},!0)}function nF(){let e=W.project.cases,n=iF?e.find(e=>e.id===iF.caseId):null;if(n)return n.kind;let r=e=>e.map(e=>e.kind).sort((e,n)=>t[e].maxBinHeightMm-t[n].maxBinHeightMm)[0],i=rF?.binId;return i&&r(e.filter(e=>e.placements.some(e=>e.ref?.id===i)))||r(e)||`320`}var rF=null,iF=null,aF=null,oF=`3d`,sF=null;W.onSwitch(()=>{(rF||iF)&&($=Cs()),sF=rF=iF=aF=null,mF=!1}),W.onPrune(()=>{lF(),iF&&!gF()&&(iF=null)});var cF=null;function lF(){if(!rF)return;let e=W.project.library.find(e=>e.id===rF.binId);if(!e){rF=null;return}let t=!!cF&&rc($,cF),n=e.versions.find(e=>e.n===rF.version);n||(n=Ts(e),rF={binId:e.id,version:n.n}),t&&!rc($,n.bin.spec)&&($=V(n.bin.spec),sF=null),rc($,n.bin.spec)&&(cF=structuredClone($))}function uF(){let e=rF&&W.project.library.find(e=>e.id===rF.binId);return e&&cF&&!rc($,cF)?H(e).name:null}function dF(e,t,n){aF=n??null;let r=W.project.library.find(t=>t.id===e);if(!r)return;let i=r.versions.find(e=>e.n===t)??Ts(r);rF={binId:e,version:i.n},iF=null,$=V(i.bin.spec),cF=structuredClone($),oF=se($)?`holders`:`3d`,sF=null}function fF(){iF=rF=aF=null,$=eF(),oF=`3d`,sF=null}function pF(e){rF||iF||[...Object.keys(e),`labels`,`cullenectWidth`].every(t=>JSON.stringify($[t])===JSON.stringify(e[t]))&&($=eF(),sF=null)}var mF=!1;function hF(e,t,n){mF=!!n?.save;let r=W.project.cases.find(t=>t.id===e),i=r?.placements.find(e=>e.id===t);r&&i?.bin&&(aF=rF=null,$=V(i.bin?.spec),iF={caseId:e,id:t,start:{spec:structuredClone($),x:i.x,y:i.y,rot:i.rot,name:i.bin?.name}},oF=se($)?`holders`:`3d`,sF=null)}var gF=()=>{if(!iF)return null;let e=W.project.cases.find(e=>e.id===iF.caseId),t=e?.placements.find(e=>e.id===iF.id);return e&&t?.bin?{c:e,q:t}:null};function _F(e,t){let n=gF();if(!n)return null;let{c:r,q:i}=n,a=W.project,o=i.rot%180!=0,s=o?t:e,c=o?e:t,l=[],u=r.placements.flatMap((e,t)=>{let n=e.id!==i.id&&wo(a.library,e);return n&&l.push(t),n?[n]:[]}),d=r1(r.kind,{spec:{...$,footprintX:i.bin?.spec.footprintX,footprintY:i.bin?.spec.footprintY},x:i.x,y:i.y,rot:i.rot},s,c,u);if(d)return{res:d,why:``};let f=i.x+io(i.bin?.spec,i.rot).w,p=i.y+io(i.bin?.spec,i.rot).h,m=u.findIndex(e=>To({x:i.x,y:p-c,w:s,h:c},e)||To({x:f-s,y:i.y,w:s,h:c},e)),h=m>=0?r.placements[l[m]]:void 0;return{res:null,why:`No room for ${e} × ${t}: ${h?`${So(a,h)?.name??`a bin`} is next to it`:`it would reach past the case wall`}.`}}var vF=e=>e.replace(/^./,e=>e.toUpperCase()),yF=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),bF=(e,t,n,r)=>Number.isFinite(e)?Math.min(n,Math.max(t,e)):r,xF=(e,t,n)=>`<div class="stepper"><span class="lbl">${t}</span><div class="step-row"><button type="button" class="ghost" data-step="${e}" data-d="-0.5" aria-label="${t} minus">−</button><input name="${e}" type="number" min="0.5" max="8" step="0.5" value="${n}" aria-label="${t}"><button type="button" class="ghost" data-step="${e}" data-d="0.5" aria-label="${t} plus">+</button></div></div>`,SF=()=>{let e=gF();return e?So(W.project,e.q)?.name??``:``};function CF(e,n){let r=W.project.library,i=gF();i?$=V(i.q.bin.spec):iF=null,lF(),tF();let a=rF?r.find(e=>e.id===rF.binId):null,o=typeof $.height==`number`;e.innerHTML=`
  <section class="panel workshop">
    <dialog id="save-dialog" class="upd sv"><form method="dialog" id="sv-form">
      <h3 id="sv-title">Save to the library</h3>
      <div id="sv-summary" class="sv-summary" aria-label="What changed"></div>
      <fieldset class="sv-mode" id="sv-modes">
        <legend>Save as</legend>
        <label class="sv-card"><input type="radio" name="svMode" value="version" checked> <span class="sv-card-text"><span id="sv-ver-text"></span><small class="muted" id="sv-ver-sub"></small></span></label>
        <label class="sv-card" id="sv-upd-card"><input type="radio" name="svMode" value="update"> <span class="sv-card-text"><span id="sv-upd-text"></span><small class="muted" id="sv-upd-sub"></small></span></label>
        <label class="sv-card" id="sv-this-card"><input type="radio" name="svMode" value="this"> <span class="sv-card-text"><span>Only this bin</span><small class="muted" id="sv-this-sub"></small></span></label>
        <label class="sv-card" id="sv-new-card"><input type="radio" name="svMode" value="new"> <span class="sv-card-text"><span id="sv-new-text"></span><small class="muted" id="sv-new-sub">A new library bin at v1. Nothing placed changes.</small></span></label>
      </fieldset>
      <div id="sv-type" class="sv-type" hidden>
        <label>Name<input id="sv-name" autocomplete="off"></label>
        <p class="muted small" id="sv-name-note" hidden></p>
        <label class="check" id="sv-link-row"><input type="checkbox" id="sv-link" checked> <span id="sv-link-text"></span></label>
        <ul class="muted small sv-link-list" id="sv-link-list"></ul>
      </div>
      <label class="sv-note">Version note (optional)<input id="ver-note"></label>
      <ul id="sv-warn" class="issues sv-warn"></ul>
      <div class="row">
        <button type="button" class="ghost" id="sv-cancel">Cancel</button>
        <button type="button" class="primary" id="sv-go">Save</button>
      </div>
    </form></dialog>
    <dialog id="upd-dialog" class="upd"><form method="dialog">
      <h3 id="upd-title">Update placed copies?</h3>
      <p id="upd-text"></p>
      <div class="upd-bar"><button type="button" class="ghost" id="upd-all">Select all</button><button type="button" class="ghost" id="upd-none">Select none</button></div>
      <div id="upd-list" class="upd-list"></div>
      <div class="row">
        <button class="ghost" value="keep" id="upd-no">Keep all</button>
        <button class="ghost" value="all" id="upd-yes-all">Update all</button>
        <button class="primary" value="selected" id="upd-yes">Update selected</button>
      </div>
    </form></dialog>
    <div class="ws-cols"><aside class="ws-lib" aria-label="Library">
      <button class="ghost" id="ws-new">New bin</button>
      ${ip(`ws-used`)}
      <ul class="lib-cards" id="ws-lib-list"></ul>
    </aside><div class="ws-main">
      <div class="ws-head">
        <h2 class="sr-h2">Workshop</h2>
        <input id="bin-name" class="ws-title" aria-label="Bin name" value="${yF((a&&H(a).name)??SF())}" placeholder="Name this bin">
        <span class="ws-chip" id="ws-chip" data-testid="ws-chip"></span><button type="button" class="ghost" id="ws-undo" hidden>Undo changes</button>
        <div class="ws-tabs">
        <div class="seg" role="radiogroup" aria-label="Centre view" id="ws-view">${[[`3d`,`3D`],[`top`,`Top`],[`section`,`Section`],[`holders`,`Labels`]].map(([e,t])=>`<label><input type="radio" name="wsView" value="${e}"${e===oF?` checked`:``}><span>${t}</span></label>`).join(``)}</div>
        <span class="muted ws-hint" id="ws-view-hint"></span>
        </div>
      </div>
      <ul class="issues" id="issues"></ul>
      <div class="ws-pane" id="pane-holders" data-pane="holders"${oF===`holders`?``:` hidden`}><div id="label-picker" data-testid="label-picker">${fM($,{rotated:a?vM(W.project,a.id,$):``})}</div></div>
      <div class="ws-pane" id="pane-top" data-pane="top"${oF===`top`?``:` hidden`}><figure class="dv-top" id="dv-top" data-testid="dv-top"><div class="dv-top-box" id="dv-top-box"></div><div class="dv-dbar" id="dv-dbar" data-testid="dv-dbar" hidden></div><div class="dv-warn" id="dv-warn" data-testid="dv-warn" role="status" hidden></div><div class="dv-nofit" id="dv-nofit" data-testid="dv-nofit" role="status" hidden></div><p class="dv-note muted" id="dv-note" data-testid="dv-note" role="status"></p><figcaption class="muted">mm, inside, at the floor</figcaption></figure></div>
      <div class="ws-pane" id="pane-3d" data-pane="3d"${oF===`holders`||oF===`top`?` hidden`:``}>
        <figure class="bin-preview"><div class="viewer" id="bin-preview" data-testid="bin-preview"></div>
          <figcaption class="muted" id="bin-preview-cap">outer size only · rendering the bin…</figcaption></figure>
      </div>
      <div class="ws-foot">
        <div class="place-bar" id="place-bar">
          <span id="place-text"><strong id="place-head"></strong><span class="pt-sep"> · </span><span id="place-sub" class="muted"></span></span>
          <button type="button" class="primary" id="place-btn" hidden></button>
          <a class="button ghost" id="export-btn" href="#export">Export this bin</a>
        </div>
      </div>
    </div><div class="ws-side">
    <form class="bin grouped" id="bin-form">
      <fieldset class="grp"><legend>Size <span class="muted size-hint">up to 6 × 8</span></legend>
        <div class="fp-pair">${xF(`footprintX`,`Across (cells)`,$.footprintX)}${xF(`footprintY`,`Front to back (cells)`,$.footprintY)}</div>
        <p class="size-line" id="size-line"><span id="size-mm"></span></p>
        <p class="muted ws-size-why" id="ws-size-why" hidden></p>
        <label>Wall thickness (mm)<input name="wallThickness" type="number" ${ma(`wall`)} step="0.1" value="${$.wallThickness??R.wallThickness}">
          <small>The outside stays the same; thicker walls make the inside smaller.</small></label>
      </fieldset>
      <fieldset class="grp"><legend>Height</legend>
        <div class="seg" role="radiogroup" aria-label="Height">${[`H63`,`H95`,`custom`].map(e=>`<label><input type="radio" name="heightSel" value="${e}"${(o?`custom`:String($.height))===e?` checked`:``}><span>${e===`custom`?`Custom mm`:e}</span></label>`).join(``)}</div>
        <label data-custom>Custom height (mm)<input name="customHeight" type="number" min="15" max="150" step="0.5" value="${o?$.height:45}"></label>
      </fieldset>
      <fieldset class="grp grp-div"><legend>Dividers</legend>
        <div class="dv-blocks wide" id="dv-blocks">${oP($,sF??=TN($))}</div>
        <label class="range-line" data-needs="dividers"><span class="range-head">Divider height <output id="divh-out">${$.dividerHeight}%</output></span><input name="dividerHeight" type="range" min="5" max="100" step="5" value="${$.dividerHeight}"></label>
        <label data-needs="dividers">Divider thickness (mm)<input name="dividerThickness" type="number" ${ma(`divider`)} step="0.1" value="${$.dividerThickness??R.dividerThickness}"></label>
        <!-- T188: the ratios are storage only (spec and links); the divider control writes them here for read(). -->
        <input type="hidden" name="zonesX" value="${yF($.zonesX)}"><input type="hidden" name="zonesY" value="${yF($.zonesY)}">
      </fieldset>
      <fieldset class="grp"><legend>Scoops <span class="muted size-hint">finger scoops, per wall</span></legend>
        <div class="wide chips" role="group" aria-label="Scoop walls">${[`Front`,`Back`,`Left`,`Right`].map(e=>`<label class="chip-check"><input name="scoop${e}" type="checkbox"${$[`scoop${e}`]?` checked`:``} aria-label="Scoop ${le[e.toLowerCase()]} wall"><span>${vF(le[e.toLowerCase()])}</span></label>`).join(``)}</div>
        <label data-needs="scoop">Scoop radius (mm)<input name="scoopRadius" type="number" min="5" max="30" step="1" value="${$.scoopRadius}"></label>
      </fieldset>
      <fieldset class="grp"><legend>Base</legend>
        <label class="check"><input name="magnets" type="checkbox"${$.magnets?` checked`:``}> Magnet holes</label>
        <label class="check"><input name="stackingLip" type="checkbox"${$.stackingLip?` checked`:``}> Stacking lip</label>
        <label data-needs="lip">Lip height (mm)<input name="lipHeight" type="number" min="1" max="4" step="0.5" value="${$.lipHeight}">
          <small>Counts inside the chosen height.</small></label>
      </fieldset>
    </form>
    <div class="lib-bar ws-save">
      <label${a?``:` hidden`}>Version<select id="ver-pick">
        ${(a?.versions??[]).map(e=>`<option value="${e.n}"${e.n===rF?.version?` selected`:``}>v${e.n}${e.note?` · ${yF(e.note)}`:``}</option>`).join(``)}</select></label>
      <div class="lib-actions">
        <button class="primary" id="save-open" aria-haspopup="dialog">${Sp(`save`)}${iF?`Save to library…`:`Save…`}</button>
        <span class="muted" id="lib-state"></span>
      </div>
    </div>
    </div></div>
  </section>`,ha(e);let s=e.querySelector(`#bin-form`);s.elements.namedItem(`cardText`).value=$.cardText;let l=t=>e.querySelector(`#`+t),u=`idle`;function d(){let t=e.querySelector(`#bin-preview-cap`);if(!t||!wP)return;let n=u===`blocked`,r=u===`failed`;t.textContent=wP.source()===`box`?n?`outer size only · these settings cannot be made, see the notes`:r?`outer size only · the render failed`:`outer size only · rendering the bin…`:wP.dimmed()?n?`last real render · these settings cannot be made, see the notes`:r?`last real render · the new render failed`:`last real render · updating…`:`real render (OpenSCAD)`}let f=l(`issues`),p=!1;EP&&!rF&&!iF&&ws($,()=>{s.isConnected&&tF()&&M()});let m=e=>{$={...$,dividerLabels:e.trim()}},h=mM(l(`label-picker`),{form:s,read:()=>M(),apply:e=>{$=e,M()},getTint:()=>{let e=gF();return a?Ed(H(a)):e?Ed({name:So(W.project,e.q)?.name??``,tint:e.q.bin?.tint}):ef(l(`bin-name`).value.trim()||`${$.footprintX}x${$.footprintY}`)}}),g=null,_=null,v=!1;l(`dv-top-box`).addEventListener(`pointerdown`,()=>{v=!0},!0);for(let e of[`pointerup`,`pointercancel`])window.addEventListener(e,()=>{v=!1},!0);function y(e,t){let n=document.activeElement,r=``;n&&n!==e&&e.contains(n)&&(r=n.tagName.toLowerCase()+[...n.classList].map(e=>`.${CSS.escape(e)}`).join(``)+Object.entries(n.dataset).map(([e,t])=>`[data-${e.replace(/[A-Z]/g,e=>`-${e.toLowerCase()}`)}="${CSS.escape(t??``)}"]`).join(``)),t(),r&&e.querySelector(r)?.focus()}function b(e=$,t={}){let n=l(`dv-top-box`),r=n.getBoundingClientRect(),i=hP(e,ue(),{maxW:Math.max(280,r.width||520),maxH:Math.max(280,Math.min(560,window.innerHeight-(pP()?260:375))),modes:sF?.mode,sel:g,...t});n.innerHTML=i.html,n.dataset.checking=String(i.checking),i.checking&&!t.drag&&!_&&(_=br(()=>{_?.(),_=null,n.isConnected&&oF===`top`&&!v&&y(n,()=>b())}));let a=l(`dv-dbar`),o=_P(e,g);if(!t.drag){a.innerHTML=o,a.hidden=!o;let t=yP(e).lines,n=l(`dv-warn`);n.innerHTML=t.map(e=>`<p>${yF(e)}</p>`).join(``),n.hidden=!t.length;let r=vP(e),i=l(`dv-nofit`);i.innerHTML=r.map(e=>`<p>${yF(e)}</p>`).join(``),i.hidden=!r.length}return i.scale}let x=e=>{e.zonesX!==void 0&&(s.elements.namedItem(`zonesX`).value=e.zonesX),e.zonesY!==void 0&&(s.elements.namedItem(`zonesY`).value=e.zonesY),e.holders&&(m(e.holders.dividerLabels),$={...$,holderTexts:e.holders.holderTexts,...e.holders.labels?{labels:e.holders.labels}:{}});let t=e.holders?.dropped??0;l(`dv-note`).textContent=t?`${t} ${e.holders?.labels?`label`:`card holder`}${t===1?``:`s`} went with the divider.`:``,M()},S=e=>{g=e,!e&&oF===`top`&&b()},C=e=>{sF&&(sF.mode[e]=`custom`)};SP(l(`dv-top-box`),{spec:()=>$,draw:b,apply:x,select:S,custom:C}),CP(l(`dv-dbar`),{spec:()=>$,sel:()=>g,apply:x,select:S,custom:C}),cP(l(`dv-blocks`),{spec:()=>$,state:()=>sF,apply:x,refresh:()=>sP(s,$,sF),onMode:(e,t)=>{t===`custom`&&j(`top`)}});let w=[],T=!1,E=[],D=()=>{let e=oF===`top`&&vP($).length?w.filter(e=>e.code!==`divider-label`&&e.code!==`label-refused`||!/compartment \[\d+, \d+\] \w+ side has [\d.]+ mm clear/.test(e.message)):w;f.replaceChildren(...e.map(e=>Object.assign(document.createElement(`li`),{className:e.level,textContent:dM($,e.message)})),...T?[Object.assign(document.createElement(`li`),{className:`checking`,textContent:`Checking with the generator…`})]:[]),f.dataset.checking=T?`1`:``},O=()=>{let t=ei($),{bedX:n,bedY:r}=W.project.settings,i={caseKind:nF(),bedX:n,bedY:r},a=_n($,i,t);T=!a,w=a??[...rt($,i,[]),...w.filter(e=>fn.has(e.code))],t?.plan?E=un($,t.plan):t&&(E=[]);let o=E,c=o.reduce((e,t)=>e+t.count,0);if(l(`cards-n`).textContent=`${c} ${c===1?`card`:`cards`}`,l(`cards-list`).textContent=o.length?o.map(e=>`${e.count} × “${e.text}” ${e.length} mm${e.source===`slot`?` (label slot)`:``}`).join(` · `):`No cards: add card holders on the dividers, or use a slot label style.`,D(),p=w.some(e=>e.level===`block`),s.dataset.blocked=String(p),!t){let t=Ti($);mi($,!0).then(n=>{n&&e.isConnected&&Ti($)===t&&(O(),ne(),A())})}},k=ra(TP,(t,n,r)=>{if(e.isConnected&&wP&&(r||Ti(n)===Ti($))){if(r)return d();try{wP.showRender(t.data,n,t.format)}catch{return}d()}},e=>{u=e;let t=document.getElementById(`bin-preview`);t&&(t.dataset.auto=e),d()}),A=()=>{if(!e.isConnected||oF===`holders`||oF===`top`)return k.stop();k.want($,w.some(e=>e.level===`block`))},j=t=>{oF=t;let n=t===`holders`||t===`top`?t:`3d`;e.querySelectorAll(`[data-pane]`).forEach(e=>e.hidden=e.dataset.pane!==n),(t===`3d`||t===`section`)&&wP?.setView(t),t===`top`&&b(),A(),D(),e.querySelectorAll(`input[name="wsView"]`).forEach(e=>e.checked=e.value===t)};l(`ws-view`).addEventListener(`change`,e=>j(e.target.value));let M=()=>{let t=new FormData(s),n=e=>Number(s.elements.namedItem(e)?.value??t.get(e)),r=e=>String(t.get(e)??``),i=r(`heightSel`);$={...$,footprintX:n(`footprintX`),footprintY:n(`footprintY`),height:i===`custom`?n(`customHeight`):i,zonesX:r(`zonesX`),zonesY:r(`zonesY`),dividerHeight:n(`dividerHeight`),magnets:t.has(`magnets`),wallThickness:de(n(`wallThickness`),xe()?.wall),dividerThickness:de(n(`dividerThickness`),xe()?.divider),scoopFront:t.has(`scoopFront`),scoopBack:t.has(`scoopBack`),scoopLeft:t.has(`scoopLeft`),scoopRight:t.has(`scoopRight`),scoopRadius:bF(n(`scoopRadius`),5,30,R.scoopRadius),stackingLip:t.has(`stackingLip`),lipHeight:bF(n(`lipHeight`),1,4,R.lipHeight),cardText:r(`cardText`),cardTextSize:bF(n(`cardTextSize`),2,6,R.cardTextSize),cardsInExport:s.elements.namedItem(`cardsInExport`).checked};let a=new Set(ln($));$.holderTexts.some(([e])=>!a.has(e))&&($.holderTexts=$.holderTexts.filter(([e])=>a.has(e))),s.querySelectorAll(`[data-custom]`).forEach(e=>e.hidden=i!==`custom`),l(`divh-out`).textContent=`${$.dividerHeight}%`;let o=$.labelStyle!==`shelf`,c=et($.zonesX).values.length>1||et($.zonesY).values.length>1,u={scoop:$.scoopFront||$.scoopBack||$.scoopLeft||$.scoopRight,lip:$.stackingLip,dividers:c,depth:$.label&&o||!!$.dividerLabels.trim(),cards:$.label&&o||!!$.dividerLabels.trim()};$.labels&&(u.depth=u.cards=ce($.labels)),e.querySelectorAll(`[data-needs]`).forEach(e=>e.hidden=!e.dataset.needs.split(` `).every(e=>u[e]));let{bedX:f,bedY:p}=W.project.settings,m=$.footprintX*52,g=$.footprintY*52,_=m<=f&&g<=p||g<=f&&m<=p;l(`size-mm`).textContent=`${m} × ${g} mm · ${_?`fits`:`does not fit`} print bed ${f} × ${p}`,l(`size-line`).classList.toggle(`warn`,!_),O(),N(),ie(),ne(),wP?.update($,ue()),d(),A(),h.update($),sP(s,$,sF),oF===`top`&&b()};function N(){let e=gF();if(!e){iF&&=null;return}let{q:t}=e,n={x:t.x,y:t.y,rot:t.rot},r=$;if($.footprintX!==t.bin?.spec.footprintX||$.footprintY!==t.bin?.spec.footprintY){let e=_F($.footprintX,$.footprintY);if(!e?.res)$={...$,footprintX:t.bin?.spec.footprintX,footprintY:t.bin?.spec.footprintY},s.elements.namedItem(`footprintX`).value=String($.footprintX),s.elements.namedItem(`footprintY`).value=String($.footprintY),r=$;else if(n={x:e.res.x,y:e.res.y,rot:e.res.rot},r=$=e.res.spec,e.res.rot!==t.rot){ee(r,n),fe();return}}rc(r,t.bin?.spec)&&n.x===t.x&&n.y===t.y&&n.rot===t.rot||ee(r,n);let i=[];for(let e of s.querySelectorAll(`button[data-step]`)){let t=e.dataset.step,n=$[t]+Number(e.dataset.d),r=n<.5||n>8?null:_F(t===`footprintX`?n:$.footprintX,t===`footprintY`?n:$.footprintY);e.disabled=!r?.res,r&&!r.res&&Number(e.dataset.d)>0&&i.push(r.why)}let a=l(`ws-size-why`);a.textContent=i.join(` `),a.hidden=!i.length}function ee(e,t){let n=iF.id,r=iF.caseId;W.update(i=>{let a=i.cases.find(e=>e.id===r)?.placements.find(e=>e.id===n);a?.bin&&(a.bin.spec=structuredClone(e),Object.assign(a,t))})}let te=(e,t)=>{let n=wo(W.project.library,t),r=n&&/^(.+), (.+)$/.exec(c(e.kind,n));if(!r)return``;let i=(e,t)=>`${t}${e.includes(`–`)?`s`:``} ${e}`;return`${i(r[1],`Row`)}, ${i(r[2],`column`)}`};function ne(){let e=W.project,n=gF();if(n){l(`place-head`).textContent=`Bin in ${U(e,n.c)} (not linked)`,l(`place-sub`).textContent=[te(n.c,n.q),`changes apply at once`].filter(Boolean).join(` · `),l(`export-btn`).textContent=`Export this bin · ${bp(vp($))}`,l(`place-btn`).hidden=!0;return}let r=aF&&a?e.cases.find(e=>e.id===aF.caseId):void 0,i=r?.placements.find(e=>e.id===aF.id);if(r&&i&&a&&i.ref?.id===a.id){let t=rc($,a.versions.find(e=>e.n===i.ref?.version)?.bin.spec??Ts(a).bin.spec);l(`place-head`).textContent=`Linked bin in ${U(e,r)}`,l(`place-sub`).textContent=[te(r,i),t?`v${i.ref?.version}`:`not saved yet`].filter(Boolean).join(` · `),l(`export-btn`).textContent=`Export this bin · ${bp(vp($))}`,l(`place-btn`).hidden=!0;return}let o=!!a&&!!rF&&rc($,Ts(a).bin.spec),s=a?e.cases.reduce((e,t)=>e+t.placements.filter(e=>e.ref?.id===a.id).length,0):0,c=e.cases.find(t=>!ns(t.kind,$)&&es(e.library,t,$)),u=c&&es(e.library,c,$),d=u?.rot===90?$.footprintY:$.footprintX,f=u?.rot===90?$.footprintX:$.footprintY,m=[o?`Saved to the library`:`Not saved to the library yet`,s?`Placed ${s}×`:`Not placed yet`];m.push(c?`Fits a free ${d} × ${f} spot in: ${U(e,c)} (${t[c.kind].name})`:e.cases.length?`No free spot in your cases`:`No cases yet`),l(`place-head`).textContent=m[0],l(`place-sub`).textContent=m.slice(1).join(` · `),l(`export-btn`).textContent=`Export this bin · ${bp(vp($))}`;let h=l(`place-btn`);h.hidden=!c,h.disabled=!!a&&!o||p,h.title=!a||o?``:`Save the changes first`,c&&(h.textContent=`Place in ${U(e,c)}`,h.dataset.case=c.id)}l(`export-btn`).addEventListener(`click`,()=>function(e,t){ug={name:e,spec:{...t}}}(l(`bin-name`).value.trim()||`Workshop bin`,$)),l(`place-btn`).onclick=()=>{let e=l(`place-btn`).dataset.case;if(!a){M();let t=structuredClone($),n=P.value.trim()||void 0;W.update(r=>{let i=r.cases.find(t=>t.id===e),a=i&&es(r.library,i,t);i&&a&&i.placements.push({id:ba(),bin:{spec:t,name:n??``,tint:ef(n??`${t.footprintX}x${t.footprintY}`)},...a})}),location.hash=`#planner`;return}let t=Ts(a);W.update(n=>{let r=n.cases.find(t=>t.id===e),i=r&&es(n.library,r,t.bin.spec);r&&i&&r.placements.push({id:ba(),ref:{id:a.id,version:t.n},...i})}),location.hash=`#planner`};let P=l(`bin-name`),F=l(`ver-note`),re=l(`save-open`),I=l(`lib-state`);function ie(){let e=gF(),t=l(`ws-undo`);if(t.hidden=!0,e&&iF){let n=io(e.q.bin?.spec,e.q.rot),r=iF.start;l(`ws-chip`).innerHTML=`<span class="chip">${$.footprintX} × ${$.footprintY} · ${typeof $.height==`number`?`${$.height} mm`:$.height}</span> <span class="chip ver loose">not linked</span> <span class="chip" id="ws-place">${yF(U(W.project,e.c))} · ${c(e.c.kind,{x:e.q.x,y:e.q.y,...n})}</span>`,l(`ws-chip`).classList.remove(`unsaved`),t.hidden=rc($,r.spec)&&e.q.x===r.x&&e.q.y===r.y&&e.q.rot===r.rot&&(e.q.bin?.name??``)===(r.name??``),re.disabled=!1,I.textContent=`Not in the library. Changes apply to this bin at once.`;return}let n=a?Ts(a):null,r=a&&rF?a.versions.find(e=>e.n===rF.version):null,i=!!r&&!rc($,r.bin.spec),o=!a||!n?`not saved`:i?`v${n.n+1} not saved`:r&&r.n!==n.n?`v${r.n} of ${n.n}`:`v${n.n} saved`,s=/^(v\d+(?: of \d+)?)?\s*(saved|not saved)?$/.exec(o),u=`${$.footprintX} × ${$.footprintY} · ${typeof $.height==`number`?`${$.height} mm`:$.height}`;l(`ws-chip`).innerHTML=`<span class="chip">${u}</span>`+(s[1]?` <span class="chip ver">${aF&&a?`linked · `:``}${s[1]}</span>`:``)+(s[2]?` <span class="chip ${s[2]===`saved`?`ok`:`warn`}">${s[2]}</span>`:``),l(`ws-chip`).classList.toggle(`unsaved`,o.endsWith(`not saved`)),!a||!rF||!r||!n?I.textContent=`Not in the library yet.`:(re.disabled=!1,I.textContent=i?`Changed from v${r.n}, not saved.`:r.n===n.n?`Same as v${r.n}.`:`Showing v${r.n} of ${n.n}.`)}P.oninput=ie,P.addEventListener(`input`,()=>{P.dataset.typed=`1`});let ae=(e=a.id)=>W.project.library.find(t=>t.id===e)??a,L=()=>!!a&&P.dataset.typed===`1`&&se()!==H(ae()).name,se=()=>P.value.trim()||`${$.footprintX}x${$.footprintY}${($.labels?oe($):$.labelText)?` `+($.labels?oe($):$.labelText):``}`,ue=()=>{let e=gF();return a?Ed(H(a)):e?Ed({name:So(W.project,e.q)?.name??``,tint:e.q.bin?.tint}):ef(se())};P.addEventListener(`change`,()=>{let e=gF(),t=P.value.trim();e&&t&&(W.update(n=>{let r=n.cases.find(t=>t.id===e.c.id)?.placements.find(t=>t.id===e.q.id);r?.bin&&(r.bin.tint=Ed({name:So(n,r)?.name??``,tint:r.bin.tint}),r.bin.name=t)}),ie())}),l(`ws-undo`).onclick=()=>{let e=gF(),t=iF?.start;e&&t&&(W.update(n=>{let r=n.cases.find(t=>t.id===e.c.id)?.placements.find(t=>t.id===e.q.id);r?.bin&&Object.assign(r,{bin:{...r.bin,spec:structuredClone(t.spec),name:t.name??``},x:t.x,y:t.y,rot:t.rot})}),$=V(t.spec),sF=null,fe())},P.addEventListener(`input`,()=>{a||wP?.update($,ue())});let fe=()=>CF(e,n),z=l(`ws-used`),me=()=>{z.parentElement.hidden=W.project.library.length===0,l(`ws-lib-list`).innerHTML=sp(W.project,{actions:!1,activeId:a?.id,shown:ap(z,W.project)})};me(),op(z,me);let B=W.subscribe(()=>{z.isConnected?me():B()});l(`ws-lib-list`).addEventListener(`click`,e=>{let t=e.target.closest(`li.lib-card`);t?.dataset.bin&&(dF(t.dataset.bin),fe())}),l(`ws-new`).onclick=()=>{fF(),fe()},l(`ver-pick`).onchange=e=>{a&&dF(a.id,Number(e.target.value)),fe()};let he=(e,t)=>{M();let n=bl(`bin`),r=gF();W.update(i=>{let a=fc(i,n,r&&i.library.some(t=>H(t).name===e)?uc(e,i.library.map(e=>H(e).name)):e,$,t||void 0),o=r&&i.cases.find(e=>e.id===r.c.id)?.placements.find(e=>e.id===r.q.id);if(r&&o){tc(a,Ed({name:So(i,o)?.name??e,tint:o.bin?.tint}));let t=i.cases.find(e=>e.id===r.c.id).placements.indexOf(o);i.cases.find(e=>e.id===r.c.id).placements[t]={id:o.id,ref:{id:n,version:1},x:o.x,y:o.y,rot:o.rot}}}),iF=null,rF={binId:n,version:1},fe()},ge=async(e,n,r)=>{if(!a||!rF)return;M();let i=0,o=Ce(),s=o&&Te(o.c.id,o.q.id,$),c=n===`here`?bl(`bin`):a.id,u=se(),d=rF.version;if(W.update(t=>{let l=fp(t,a.id,n,c,r);r&&ec(l,u),rc($,Ts(l).bin.spec)||(i=pc(t,l.id,$,e||void 0));let d=i&&o&&s?t.cases.find(e=>e.id===o.c.id)?.placements.find(e=>e.id===o.q.id):void 0;d&&s&&(d.ref&&(d.ref.version=i),Object.assign(d,{x:s.x,y:s.y,rot:s.rot}))}),(i||c!==a.id)&&(rF={binId:c,version:i||d}),i){let e=hc(W.project,c,i),n=ae(c),r=W.id;if(e.length){let a=l(`upd-dialog`),o=l(`upd-list`),s=()=>[...o.querySelectorAll(`input[type=checkbox]`)];l(`upd-title`).innerHTML=`<span class="upd-ok" aria-hidden="true">${Sp(`check`)}</span>${yF(H(n).name)} v${i} saved`;let u=lf(Ed(H(n)));l(`upd-text`).textContent=`${e.length} placed ${e.length===1?`copy uses`:`copies use`} an older version of ${H(n).name}. Choose which to update to v${i}.`;let d=W.otherUses(c).length;d&&l(`upd-text`).append(` Also used in ${d} other project${d===1?`; it keeps its`:`s; they keep their`} version.`),o.innerHTML=[...new Set(e.map(e=>e.caseId))].map(r=>{let a=W.project.cases.find(e=>e.id===r);return`<fieldset class="upd-case"><legend>${yF(U(W.project,a))} · ${t[a.kind].name}</legend>`+e.filter(e=>e.caseId===r).map(e=>`<label class="upd-copy"><input type="checkbox" data-key="${yF(e.key)}"${e.fits?` checked`:``}> <span class="swatch" style="background:${u.bg};border-color:${u.bd}"></span><span class="upd-name">${yF(H(n).name)}</span> <span class="upd-place">${e.place}</span> <span class="muted upd-ver">v${e.version} → v${i}</span><span class="chip ${e.fits?`ok`:`warn`}">${e.fits?`fits · max ${e.maxMm}`:`too tall here`}</span></label>`).join(``)+`</fieldset>`}).join(``);let f=l(`upd-yes`),p=e=>{let t=W.project,n=new Map;for(let r of t.cases){let i=e.filter(e=>e.startsWith(`${r.id}:`)).map(e=>({i:Number(e.slice(r.id.length+1)),spec:$}));if(i.length)for(let[e,a]of a1(r.kind,r.placements.map(e=>we(t,e)),i))n.set(`${r.id}:${e}`,a)}return n},m=`no room for ${$.footprintX} × ${$.footprintY}`,h=()=>{let e=s().filter(e=>e.checked&&!e.disabled).map(e=>e.dataset.key),t=p(e);for(let n of e)if(!t.get(n)){let e=s().find(e=>e.dataset.key===n);e.checked=!1}e=e.filter(e=>t.get(e)),t=p(e);for(let t of s()){let n=t.dataset.key,r=t.closest(`label`).querySelector(`.chip`),i=e.includes(n)||!!p([...e,n]).get(n);if(t.disabled=!i,i||(t.checked=!1),r){r.dataset.fit??=`${r.className}|${r.textContent}`;let[e,t]=r.dataset.fit.split(`|`);r.className=i?e:`chip warn room`,r.textContent=i?t:m}}},g=()=>{h();let e=s().filter(e=>e.checked).length;f.textContent=`Update selected (${e})`,f.disabled=e===0},_=e=>{s().forEach(t=>{t.disabled=!1,t.checked=e}),g()};if(o.onchange=g,l(`upd-all`).onclick=()=>_(!0),l(`upd-none`).onclick=()=>_(!1),g(),a.returnValue=`keep`,a.showModal(),await new Promise(e=>a.addEventListener(`close`,e,{once:!0})),a.returnValue===`all`&&_(!0),W.id===r&&(a.returnValue===`all`||a.returnValue===`selected`)){let e=s().filter(e=>e.checked).map(e=>e.dataset.key),t=p(e);W.update(n=>{for(let r of e){let[e,i]=[r.slice(0,r.lastIndexOf(`:`)),Number(r.slice(r.lastIndexOf(`:`)+1))],a=t.get(r),o=n.cases.find(t=>t.id===e)?.placements[i];o&&a&&Object.assign(o,a)}mc(n,c,i,new Set(e))})}}}fe()},_e=(e,t)=>{if(!a||!rF)return;M();let n=rF.version,r=Ee(n),i=_c(W.project,[a.id]),o=e===`here`?bl(`bin`):a.id,s=se();W.update(i=>{for(let e of r.loose){let t=i.cases.find(t=>t.id===e.caseId),n=t.placements[e.i],r=So(i,n);t.placements[e.i]={id:n.id,bin:{spec:structuredClone(r.spec),name:r.name,...r.tint===void 0?{}:{tint:r.tint}},x:n.x,y:n.y,rot:n.rot}}let c=fp(i,a.id,e,o,t),l=c.versions.find(e=>e.n===n);l.bin.spec=structuredClone($),t&&ec(c,s);for(let e of r.moves)Object.assign(i.cases.find(t=>t.id===e.caseId).placements[e.i],e.at)}),rF={binId:o,version:n},e===`here`&&(i.added=[o]),r.loose.length&&n0(`Updated ${H(ae(o)).name} v${n}. ${r.loose.length} bin${r.loose.length===1?``:`s`} ${r.loose.length===1?`is`:`are`} no longer linked.`,r.loose[0].caseId,``,{at:-1,snap:null},i),fe()},ve=()=>{let e=Ce();if(!a||!e)return;M();let t=Te(e.c.id,e.q.id,$);if(!t)return;let n=se(),r=Ed(H(a));W.update(i=>{let a=i.cases.find(t=>t.id===e.c.id),o=a.placements.findIndex(t=>t.id===e.q.id);a.placements[o]={id:e.q.id,bin:{spec:structuredClone(t.spec),name:n,tint:r},x:t.x,y:t.y,rot:t.rot}}),hF(e.c.id,e.q.id),fe()},ye=l(`save-dialog`),be=l(`sv-go`),Se=()=>ye.querySelector(`input[name="svMode"]:checked`)?.value??`new`,Ce=()=>{if(!aF||!a)return null;let e=W.project.cases.find(e=>e.id===aF.caseId),t=e?.placements.find(e=>e.id===aF.id);return e&&t&&t.ref?.id===a.id?{c:e,q:t}:null},we=(e,t)=>({spec:bo(e.library,t),x:t.x,y:t.y,rot:t.rot}),Te=(e,t,n)=>{let r=W.project,i=r.cases.find(t=>t.id===e),a=i.placements.find(e=>e.id===t),o=we(r,a),s=i.placements.flatMap(e=>{let n=e.id!==t&&wo(r.library,e);return n?[n]:[]}),c=a.rot%180!=0,l=c?n.footprintY:n.footprintX,u=c?n.footprintX:n.footprintY;return r1(i.kind,{...o,spec:{...n,footprintX:o.spec.footprintX,footprintY:o.spec.footprintY}},l,u,s)},Ee=e=>{let t=W.project,n=[],r=[];for(let i of t.cases){let o=i.placements.map((e,t)=>({q:e,i:t})).filter(({q:t})=>t.ref?.id===a.id&&t.ref?.version===e);if(!o.length)continue;o.sort((e,t)=>e.q.id===aF?.id?-1:t.q.id===aF?.id?1:e.i-t.i);let s=a1(i.kind,i.placements.map(e=>we(t,e)),o.map(({i:e})=>({i:e,spec:$})));for(let[e,a]of s){if(a){n.push({caseId:i.id,i:e,at:a});continue}let o=i.placements[e];r.push({caseId:i.id,i:e,where:`${U(t,i)}, ${c(i.kind,{x:o.x,y:o.y,...io(bo(t.library,o),o.rot)})}`})}}let i=r.length;return{moves:n,blocked:i?`${i} bin${i===1?` has`:`s have`} no room for ${$.footprintX} × ${$.footprintY} and ${i===1?`is`:`are`} no longer linked: ${r.map(e=>e.where).join(`; `)}.`:``,loose:r}},tt=()=>W.project.library.map(e=>H(e).name),nt=(e,t,n)=>{let r=t?W.project.cases.reduce((n,r)=>n+r.placements.filter(n=>n.ref?.id===e.id&&n.ref?.version===t.n).length,0):0,i=Ce()?r-1:0;return`${i>0?`This bin moves to v${n}. You choose for the other ${i} linked bin${i===1?``:`s`} next. `:``}v${Ts(e).n} stays in the history.`},it=()=>{if(gF())return;let e=a&&rF?a.versions.find(e=>e.n===rF.version):null,n=a?Se():`new`,r=a?Ts(a).n+1:1,i=L(),o=e?lc(e.bin.spec,$):[],s=l(`sv-summary`);s.innerHTML=a?o.length||i?`<p>Changed since v${e.n}${e.n===Ts(a).n?``:` (the latest is v${Ts(a).n})`}: ${[...o,...i?[`name "${H(a).name}" → "${se()}"`]:[]].map(e=>`<span class="sv-ch">${yF(e)}</span>`).join(`, `)}</p>`:`<p>No changes from v${e.n}.</p>`:`<p>New bin <strong>${yF(se())}</strong>, ${$.footprintX} × ${$.footprintY} cells, ${pe($.height)} mm tall.</p>`,l(`sv-modes`).hidden=!a;let c=Ce(),u=o.length>0;l(`sv-upd-card`).hidden=!a||!u,l(`sv-this-card`).hidden=!a||!u||!c,l(`sv-new-card`).hidden=!!a&&u&&!!c;let d=ye.querySelector(`input[value="update"]`),f=ye.querySelector(`input[value="this"]`);if(a&&e&&u){let t=W.project.cases.reduce((t,n)=>t+n.placements.filter(t=>t.ref?.id===a.id&&t.ref?.version===e.n).length,0),n=Ee(e.n);l(`sv-upd-text`).textContent=t===1?`Update v${e.n} (1 bin)`:`Update v${e.n} for all ${t} bins`,l(`sv-upd-sub`).textContent=n.blocked||`Same number. The old v${e.n} is not kept.`,d.disabled=!1,l(`sv-upd-sub`).classList.toggle(`warn-text`,!!n.blocked);let r=c?Te(c.c.id,c.q.id,$):null;f.disabled=!!c&&!r,l(`sv-this-sub`).textContent=c&&!r?`No room for ${$.footprintX} × ${$.footprintY} here.`:`No longer linked. ${H(a).name}${t>1?` and the other ${t-1} bin${t===2?``:`s`}`:``} stay${t>1?``:`s`} as ${t>1?`they are`:`it is`}.`}for(let e of[d,f])e.checked&&(e.disabled||e.closest(`.sv-card`).hidden)&&(ye.querySelector(`input[value="version"]`).checked=!0);let p=ye.querySelector(`input[value="version"]`);p.disabled=!o.length&&!i,p.disabled&&Se()===`version`&&(ye.querySelector(`input[value="new"]`).checked=!0),a&&(l(`sv-ver-text`).textContent=o.length||!i?`New version, v${r}`:`Rename ${H(a).name} (no new version)`,l(`sv-new-text`).textContent=`A separate bin, "${uc(se(),tt())}"`,l(`sv-ver-sub`).textContent=o.length||!i?nt(a,e,r):`The name changes; the shape stays the same.`),be.textContent=a?Se()===`new`?`Save new bin`:Se()===`update`?`Update v${e.n}`:Se()===`this`?`Save this bin`:o.length?`Save v${r}`:`Save name`:`Save bin`,l(`sv-title`).textContent=a?o.length?`Save changes to ${H(a).name}`:`Save ${H(a).name}`:`Save to the library`;let m=rt($,{caseKind:nF()},[]).filter(e=>e.code===`too-tall`).map(e=>e.message);if(a&&n===`version`){let e=W.project.cases.filter(e=>pe($.height)>t[e.kind].maxBinHeightMm+1e-6&&e.placements.some(e=>e.ref?.id===a.id));for(let n of e){let e=n.placements.filter(e=>e.ref?.id===a.id).length;m.push(`Too tall for ${e} placed ${e===1?`copy`:`copies`} in ${U(W.project,n)} (${t[n.kind].name} fits ${t[n.kind].maxBinHeightMm} mm).`)}}l(`sv-warn`).replaceChildren(...[...new Set(m)].map(e=>Object.assign(document.createElement(`li`),{className:`warn`,textContent:e}))),l(`sv-warn`).hidden=!m.length};ye.addEventListener(`change`,e=>{e.target!==F&&it()}),P.addEventListener(`input`,()=>{ye.open&&it()});let at=()=>{let e=gF(),t=W.project;return e?t.cases.flatMap(n=>n.placements.flatMap(r=>{if(!r.bin?.spec||r.id===e.q.id)return[];let i=rc(V(r.bin?.spec),$),a=!i&&rc(C_(V(r.bin?.spec)),$);return!i&&!a?[]:[{caseId:n.id,id:r.id,flip:a,where:`${U(t,n)}, ${c(n.kind,{x:r.x,y:r.y,...io(r.bin?.spec,r.rot)})}`}]})):[]},ot=()=>{let e=l(`sv-name`).value.trim()||se(),t=W.project.library.map(e=>H(e).name);return t.includes(e)?uc(e,t):e},st=()=>{let e=l(`sv-name`).value.trim()||se(),t=ot(),n=l(`sv-name-note`);n.textContent=t===e?``:`${e} is taken; this bin will be saved as ${t}.`,n.hidden=t===e;let r=at();l(`sv-link-row`).hidden=!r.length,l(`sv-link-text`).textContent=`Also link ${r.length} identical bin${r.length===1?``:`s`} that ${r.length===1?`is`:`are`} not linked`;let i=new Set([...l(`sv-link-list`).querySelectorAll(`input:not(:checked)`)].map(e=>e.value));l(`sv-link-list`).innerHTML=r.map(e=>`<li><label class="check"><input type="checkbox" value="${yF(e.id)}"${i.has(e.id)?``:` checked`}> ${yF(e.where)}</label></li>`).join(``)+(r.length?`<li class="sv-link-note">They look the same after this. Later versions can reach them too.</li>`:``),l(`sv-link-list`).hidden=!r.length,lt()},ct=()=>new Set([...l(`sv-link-list`).querySelectorAll(`input:checked`)].map(e=>e.value)),lt=()=>{let e=l(`sv-link-list`).querySelectorAll(`input`),t=ct().size,n=l(`sv-link`);n.checked=t>0,n.indeterminate=t>0&&t<e.length};l(`sv-link`).addEventListener(`change`,()=>{let e=l(`sv-link`).checked;l(`sv-link-list`).querySelectorAll(`input`).forEach(t=>{t.checked=e}),lt()}),l(`sv-link-list`).addEventListener(`change`,lt),l(`sv-name`).addEventListener(`input`,st);let ut=()=>{M();let e=gF();if(!e)return;let t=bl(`bin`),n=ot(),r=ct(),i=at().filter(e=>r.has(e.id));W.update(r=>{let a=fc(r,t,n,$),o=r.cases.find(t=>t.id===e.c.id).placements.find(t=>t.id===e.q.id);tc(a,Ed({name:So(r,o)?.name??n,tint:o.bin?.tint}));let s=(e,n,i)=>{let a=r.cases.find(t=>t.id===e),o=a.placements.findIndex(e=>e.id===n),s=a.placements[o];a.placements[o]={id:s.id,ref:{id:t,version:1},x:s.x,y:s.y,rot:i?(s.rot+180)%360:s.rot}};s(e.c.id,e.q.id,!1);for(let e of i)s(e.caseId,e.id,e.flip)}),iF=null,rF={binId:t,version:1};let a=1+i.length;n0(`Saved ${n}. ${a} bin${a===1?``:`s`} linked.`,e.c.id,``,{at:-1,snap:null}),fe()};re.onclick=()=>{M();let e=!!gF();if(l(`sv-type`).hidden=!e,ye.querySelector(`.sv-note`).hidden=e,e){l(`sv-name`).value=P.value.trim()||se(),l(`sv-link`).checked=!0,l(`sv-link-list`).innerHTML=``,l(`sv-modes`).hidden=!0,l(`sv-title`).textContent=`Save to library`;{let e=et($.zonesX).values.length,t=et($.zonesY).values.length,n=typeof $.height==`number`?`${$.height} mm`:$.height;l(`sv-summary`).innerHTML=`<p>Adds this bin to the library at v1, so you can place it again.</p><p class="muted sv-spec">${$.footprintX} × ${$.footprintY} · ${n} · ${e} column${e===1?``:`s`}, ${t} row${t===1?``:`s`}${$.labels?` · ${$.labels.length} label${$.labels.length===1?``:`s`}`:$.label?` · label at the ${le[$.labelEdge]}`:``}</p>`}l(`sv-warn`).hidden=!0,be.textContent=`Save to library`,st(),ye.showModal();return}F.value=``;let t=ye.querySelector(`input[value="version"]`);t.disabled=!1,t.checked=!!a,ye.querySelector(`input[value="new"]`).checked=!a,it(),ye.showModal()},mF&&(mF=!1,gF()&&queueMicrotask(()=>re.click())),l(`sv-cancel`).onclick=()=>ye.close(),be.onclick=()=>{if(gF()){ye.close(),ut();return}let e=F.value.trim(),t=a?Se():`new`;ye.close(),t===`new`?he(a?uc(se(),tt()):se(),e):t===`this`?ve():dt(t===`update`,e)};let dt=(e,t)=>{if(!a||!rF)return;let n=rF.version,r=L(),i=H(ae()).name,o=[...e?W.otherUses(a.id,n):[],...r?W.otherUses(a.id):[]];mp({binId:a.id,others:[...new Map(o.map(e=>[e.id,e])).values()],title:e?`Update v${n} of ${i}`:`Rename ${i}`,here:e?r?`This project gets its own copy of the bin, with the new name and the change.`:`This project gets its own copy, "${dp(i)}", with the change.`:`This project gets its own copy of the bin, with the new name.`},n=>{n&&(e?_e(n,r):ge(t,n,r))})};s.oninput=M,s.addEventListener(`change`,e=>{let t=e.target;if(t.type!==`number`||!(t.name in $))return;let n=$[t.name];typeof n==`number`&&Number(t.value)!==n&&(t.value=String(n))}),s.addEventListener(`click`,e=>{let t=e.target.closest(`button[data-step]`);if(!t)return;let n=s.elements.namedItem(t.dataset.step);n.value=String(Math.min(8,Math.max(.5,Number(n.value)+Number(t.dataset.d)))),M()}),wP?.dispose(),wP=null;try{wP=tj(l(`bin-preview`)),(oF===`3d`||oF===`section`)&&wP.setView(oF)}catch(e){l(`bin-preview`).textContent=`Preview unavailable (${e.message}).`}M()}var wF=`Not affiliated with, endorsed by or sponsored by Sortimo. Sortimo, T-BOXX and related names are trademarks of their respective owner(s), used only to identify the cases these bins fit.`,TF=`ce5039f8a9545ad5a8cf197b3ca11c0939bc67f1`;function EF(e,t){let n=(e,t)=>`<a href="${e}" target="_blank" rel="noopener">${t}</a>`;e.innerHTML=`
  <section class="panel about">
    <h2>About</h2>
    <p>Sortimo Planner lays out 3D-printed bins for Sortimo T-BOXX 320, 330 and 120 cases and renders them to STL
    in your browser with OpenSCAD compiled to WebAssembly. Nothing is uploaded; there are no accounts.</p>
    <p>Source code: ${n(`https://github.com/tdl338/sortimo-planner`,`github.com/tdl338/sortimo-planner`)} (BSD-2-Clause).</p>

    <h3>Third-party software</h3>
    <table>
      <tr><th>Component</th><th>Version</th><th>License</th><th>Source</th></tr>
      <tr><td>OpenSCAD (WebAssembly build, unmodified)</td><td>2025.03.25 (git ce5039f)</td>
        <td>${n(st(`vendor/openscad/COPYING`),`GPL-2.0-or-later`)}</td>
        <td>${n(`https://github.com/openscad/openscad/tree/${TF}`,`openscad/openscad @ ce5039f`)};
            binary from ${n(`https://files.openscad.org/playground/`,`files.openscad.org/playground`)};
            build tooling ${n(`https://github.com/openscad/openscad-playground`,`openscad-playground`)};
            ${n(st(`vendor/openscad/SOURCE.txt`),`notes`)}</td></tr>
      <tr><td>Bin generator by Richard Milewski (${n(`https://github.com/RAMilewski/Sortimo`,`RAMilewski/Sortimo`)}), used via a fork</td><td id="about-gen">${t?t.slice(0,7):`…`}</td>
        <td>${n(st(`scad/LICENSE-sortimo`),`BSD-2-Clause`)}</td>
        <td>${n(`https://github.com/tdl338/Sortimo/tree/planner-generator`,`tdl338/Sortimo`)}</td></tr>
      <tr><td>BOSL2</td><td>2.0.743</td>
        <td>${n(st(`scad/BOSL2/LICENSE`),`BSD-2-Clause`)}</td>
        <td>${n(`https://github.com/BelfrySCAD/BOSL2`,`BelfrySCAD/BOSL2`)}</td></tr>
      <tr><td>three.js (3D preview)</td><td>0.171.0</td>
        <td>${n(st(`licenses/LICENSE-three.txt`),`MIT`)}</td>
        <td>${n(`https://github.com/mrdoob/three.js`,`mrdoob/three.js`)}</td></tr>
      <tr><td>Liberation Sans</td><td>Regular</td>
        <td>${n(st(`fonts/LICENSE-OFL.txt`),`SIL OFL 1.1`)}</td>
        <td>${n(`https://github.com/liberationfonts/liberation-fonts`,`liberation-fonts`)}</td></tr>
      <tr><td>Inter (interface font, Latin subset) by Rasmus Andersson</td><td>4.1</td>
        <td>${n(st(`fonts/LICENSE-Inter-OFL.txt`),`SIL OFL 1.1`)}</td>
        <td>${n(`https://github.com/rsms/inter`,`rsms/inter`)}</td></tr>
      <tr><td>Space Grotesk (heading font, Latin subset) by Florian Karsten</td><td>5.3.1</td>
        <td>${n(st(`fonts/LICENSE-SpaceGrotesk-OFL.txt`),`SIL OFL 1.1`)}</td>
        <td>${n(`https://github.com/floriankarsten/space-grotesk`,`floriankarsten/space-grotesk`)}</td></tr>
      <tr><td>IBM Plex Mono (dimension font, Latin subset) by IBM</td><td>5.3.2</td>
        <td>${n(st(`fonts/LICENSE-IBMPlexMono-OFL.txt`),`SIL OFL 1.1`)}</td>
        <td>${n(`https://github.com/IBM/plex`,`IBM/plex`)}</td></tr>
    </table>
    <div class="about-cols">
    <section>
    <p class="muted">OpenSCAD is a separate program: this site loads its unmodified binary and gives it .scad files as input.
    The bin geometry comes from Richard Milewski's original Sortimo bin generator
    (${n(`https://github.com/RAMilewski/Sortimo`,`RAMilewski/Sortimo`)}, BSD-2-Clause, Copyright (c) 2026 Richard Milewski).</p>
    </section>
    <section>
    <h3>Trademarks</h3>
    <p>${wF} Case shapes shown in this tool are our own simplified models.</p>
    </section>
    </div>
  </section>`}var eI=`settings`,tI=[`back`,`front`,`left`,`right`],nI=e=>e[0].toUpperCase()+e.slice(1),rI=(e,t,n=``)=>`<label>${t}<input name="${e}" type="number" step="${ds[e].step}">${n?`<small>${n}</small>`:``}</label>`,iI=(e,t)=>{t.min===void 0?e.removeAttribute(`min`):e.min=String(t.min),t.max===void 0?e.removeAttribute(`max`):e.max=String(t.max)},aI=(e,t)=>`<label class="check wide"><input name="${e}" type="checkbox"> ${t}</label>`,oI=(e,t,n)=>`<div class="wide"><span class="lbl">${t}</span><div class="seg" role="radiogroup" aria-label="${t}">${n.map(([t,n])=>`<label><input type="radio" name="${e}" value="${t}"><span>${n}</span></label>`).join(``)}</div></div>`;function sI(e,t){e.innerHTML=`<section class="panel settings">
    <header class="set-head"><h2>Settings</h2><button type="button" class="primary" id="settings-done">Done</button></header>
    <div class="set-look">
      <h3>Appearance</h3>
      <div class="seg" id="set-theme" role="radiogroup" aria-label="Appearance">${[`System`,`Light`,`Dark`].map(e=>`<label><input type="radio" name="theme" value="${e.toLowerCase()}"><span>${e}</span></label>`).join(``)}</div>
    </div>
    <h3>New bins</h3>
    <p class="muted">Used for new bins. Bins you already have don't change.</p>
    <form class="bin grouped" id="settings-form">
      <fieldset class="grp"><legend>Walls</legend>
        ${rI(`wallThickness`,`Wall thickness (mm)`,`The outside stays the same; thicker walls make the inside smaller.`)}
        ${rI(`dividerThickness`,`Divider thickness (mm)`)}
      </fieldset>
      <fieldset class="grp"><legend>Dividers</legend>
        ${rI(`dividerHeight`,`Divider height (%)`)}
      </fieldset>
      <fieldset class="grp"><legend>Label</legend>
        ${aI(`label`,`Label on the bin edge`)}
        ${oI(`labelEdge`,`Label edge`,tI.map(e=>[e,nI(le[e])]))}
        ${oI(`labelStyle`,`Label style`,Object.entries(ue))}
        <small class="wide">A new bin with no room for a card on its label edge starts with a shelf.</small>
        ${rI(`textSize`,`Text size`)}
      </fieldset>
      <fieldset class="grp"><legend>Label cards</legend>
        ${rI(`cardDepth`,`Card depth (mm)`)}
        ${rI(`cardThickness`,`Card thickness (mm)`)}
        ${rI(`cardTextSize`,`Card text size (mm)`)}
        <small class="wide" id="set-depth-note" hidden></small>
      </fieldset>
      <fieldset class="grp"><legend>Scoops <span class="muted size-hint">finger scoops, per wall</span></legend>
        <div class="wide chips" role="group" aria-label="Scoop walls">${[`Front`,`Back`,`Left`,`Right`].map(e=>`<label class="chip-check"><input name="scoop${e}" type="checkbox" aria-label="Scoop ${le[e.toLowerCase()]} wall"><span>${nI(le[e.toLowerCase()])}</span></label>`).join(``)}</div>
        ${rI(`scoopRadius`,`Scoop radius (mm)`)}
      </fieldset>
      <fieldset class="grp"><legend>Base</legend>
        ${aI(`magnets`,`Magnet holes`)}
        ${aI(`stackingLip`,`Stacking lip`)}
        ${rI(`lipHeight`,`Lip height (mm)`)}
      </fieldset>
    </form>
  </section>`;let n=e.querySelector(`#settings-form`),r=e.querySelector(`#set-theme`);for(let e of r.querySelectorAll(`input`))e.checked=e.value===la();r.addEventListener(`change`,e=>da(e.target.value));let i=()=>{let e=gs();for(let t of n.querySelectorAll(`input`)){let n=e[t.name];t.type===`checkbox`?t.checked=n===!0:t.type===`radio`?t.checked=t.value===n:t.value=String(n)}a()},a=()=>{for(let[e,t]of Object.entries(ds))typeof t==`object`&&`step`in t&&iI(n.elements.namedItem(e),us(t));let t=gs().labelStyle===`slot`,r=fs();t&&r!==void 0&&(n.elements.namedItem(`cardDepth`).max=String(r));let i=e.querySelector(`#set-depth-note`);i.textContent=r===void 0?``:`With a horizontal slot the card depth is at most ${r} mm (label height ${R.labelHeight} mm).`,i.hidden=!t||r===void 0};i();let o=br(()=>{n.isConnected?a():o()}),s=vs(()=>{n.isConnected?i():s()});n.addEventListener(`change`,e=>{let t=e.target,n=t.name,r=t.type===`checkbox`?t.checked:t.type===`radio`?t.value:t.value.trim()===``||!Number.isFinite(Number(t.value))?R[n]:Number(t.value),a=Cs();ys({[n]:r}),pF(a),i()}),n.addEventListener(`submit`,e=>e.preventDefault()),e.querySelector(`#settings-done`).onclick=t}var cI=`#howto`,lI=[`330`,`320`,`120`],uI=.25,dI=.5,fI=[`Left spot`,`Right spot`],pI=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),mI=`Add a case to go on`,hI=e=>{let{W:n,H:r}=oh(e);return`<svg class="outline" viewBox="0 0 ${n} ${r}" role="img" aria-label="Outline of a ${t[e].name}">${dh(e,uI)}</svg>`};function gI(e,t){for(let n of e.cases){let e=n.lidSpots?.indexOf(t.id)??-1;if(e>=0)return`${n.id}:${e}`}return`loose`}function _I(e){e.innerHTML=`
    <section class="step-cases">
      <div class="sc-left">
        <h2>Which cases do you have?</h2>
        <p class="muted">Set how many of each. A T-BOXX 120 can hook onto the lid of a 320 or 330.</p>
        <div class="kinds">
          ${lI.map(e=>`
            <div class="kind" data-kind="${e}">
              ${hI(e)}
              <div class="kind-text"><strong>${t[e].name}</strong><span class="sub muted">${function(e){let n=t[e],r=Object.values(t).filter(e=>e.lidSpots>0).map(e=>e.kind).join(`/`);return`${n.cellsX} × ${n.cellsY} cells · ${i(e)} bins${n.lidSpots===0&&r?` · sits on a ${r} lid or another ${e}`:``}`}(e)}</span></div>
              <div class="count">
                <button type="button" class="ghost" data-less="${e}" aria-label="One less ${e}">−</button>
                <output data-count="${e}" aria-label="${e} count">0</output>
                <button type="button" class="ghost" data-more="${e}" aria-label="One more ${e}">+</button>
              </div>
            </div>`).join(``)}
        </div>
      </div>
      <div class="sc-right">
        <h3>In this project</h3>
        <ul id="case-chips" class="chips"></ul>
        <div id="smalls"></div>
        <div id="lids"></div>
      </div>
    </section>`;let n=t=>e.querySelector(t),r=()=>{let r=W.project,i=document.activeElement,a=i&&e.contains(i)&&i.type===`radio`?`input[name="${i.name}"][value="${i.value}"]`:``;for(let e of lI){let t=r.cases.filter(t=>t.kind===e).length;n(`[data-count="${e}"]`).textContent=String(t),n(`.kind[data-kind="${e}"]`).classList.toggle(`on`,t>0),n(`[data-less="${e}"]`).disabled=t===0}n(`#case-chips`).innerHTML=r.cases.map(e=>`<li class="chip" data-case="${e.id}"><span>${pI(U(r,e))}</span><button type="button" class="x" data-del="${e.id}" aria-label="Remove ${pI(U(r,e))}" title="Remove">×</button></li>`).join(``)||`<li class="muted">No cases yet.</li>`;let o=r.cases.filter(e=>t[e.kind].lidSpots>0),s=r.cases.filter(e=>e.kind===`120`);n(`#smalls`).innerHTML=s.map(e=>{let t=gI(r,e),n=`spot-${e.id}`,i=(e,i,a)=>`<label class="opt"><input type="radio" name="${n}" value="${e}"${t===e?` checked`:``}${a?` disabled`:``}> ${pI(i)}${a?` <span class="muted">(${pI(U(r,a))} is there)</span>`:``}</label>`;return`<fieldset class="where" data-small="${e.id}"><legend>${pI(U(r,e))}</legend>`+i(`loose`,`Not on a lid`)+o.flatMap(t=>fI.map((n,a)=>{let o=r.cases.find(n=>n.id===t.lidSpots?.[a]&&n.id!==e.id);return i(`${t.id}:${a}`,`${n} on ${U(r,t)}`,o)})).join(``)+s.filter(t=>t.id!==e.id).map(t=>{let n=r.cases.find(n=>n.id===u(t)[0]&&n.id!==e.id);return p(r,e.id,t.id)?i(`${t.id}:0`,`On top of ${U(r,t)}`,n):``}).join(``)+(o.length?``:`<p class="muted">Add a 320 or 330 to hook it onto a lid.</p>`)+`</fieldset>`}).join(``),n(`#lids`).innerHTML=o.length&&s.length?`<h3>Lid map</h3><div class="lids">`+o.map(e=>{let t=(e.lidSpots??[null,null]).map(e=>{let t=e&&s.find(t=>t.id===e);return t?U(r,t):null});return`<figure class="lid" data-lid="${e.id}"><svg class="lidmap" viewBox="0 0 444 358" role="img" aria-label="Lid of ${pI(U(r,e))}: ${pI(t.map((e,t)=>`${fI[t].toLowerCase()} ${e??`empty`}`).join(`, `))}">${fh(t,dI)}</svg><figcaption>${pI(U(r,e))} lid</figcaption></figure>`}).join(``)+`</div>`:``,a&&e.querySelector(a)?.focus()};e.addEventListener(`click`,e=>{let t=e.target.closest(`[data-more],[data-less],[data-del]`);if(!t)return;let n=W.project;if(t.dataset.more)W.update(e=>{e.cases.push({id:bl(`case`),kind:t.dataset.more,placements:[]})});else{let e=t.dataset.del?n.cases.find(e=>e.id===t.dataset.del):n.cases.filter(e=>e.kind===t.dataset.less).at(-1);e&&function(e,t){return!t.placements.length||confirm(`Remove ${U(e,t)} and its ${t.placements.length} bins?`)}(n,e)&&W.update(t=>{_(t,e.id)})}}),e.addEventListener(`change`,e=>{let t=e.target,n=t.type===`radio`&&t.closest(`fieldset.where`)?.dataset.small;n&&W.update(e=>{{let r=e,i=n,a=t.value;h(r,i);let o=/^(.+):(\d)$/.exec(a);o&&g(r,i,o[1],Number(o[2]))}})}),r();let a=W.subscribe(()=>{e.isConnected?r():a()})}var vI=e=>et(e.zonesX).values.length>1||et(e.zonesY).values.length>1,yI=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),bI=[`back`,`front`,`left`,`right`],xI=180,SI=null,CI=new Set,wI=null,TI=null,EI=()=>!!wI&&!!TI&&!rc(wI,TI),eL=!1,tL=!1,nL=!1,rL=!1,iL=null,aL=null,oL=null,sL=null,cL=``,lL=!1;W.onSwitch(()=>{SI=wI=iL=aL=oL=sL=null,CI.clear(),nL=rL=!1,cL=``}),W.onPrune(()=>{EI()||(wI=oL=null)});function uL(){let e=EI()?dL(W.project).find(e=>e.q.id===SI):void 0;return e&&!e.q.bin?e.rp.name:null}function dL(e){return e.cases.some(e=>e.placements.some(e=>!e.id))&&wa(e),e.cases.flatMap(t=>t.placements.flatMap(n=>{let r=So(e,n);return r&&n.id?[{c:t,q:n,rp:r}]:[]}))}function fL(e,t,n){return n.some(e=>e!==t&&e.c===t.c&&e.rp.name===t.rp.name)?`${t.rp.name} · ${t.rp.spec.footprintX} × ${t.rp.spec.footprintY} · ${function(e,t){let n=wo(e.library,t.q),r=c(t.c.kind,n),i=/^([^,–]+), ([^,–]+)$/.exec(r);return i?`${i[1]}${i[2]}`:r}(e,t)}`:t.rp.name}function pL(e,t,n){if(e===`H63`||e===`H95`)return e;if(e!==`custom`)return n;let r=t===null?typeof n==`number`?n:pe(n):Number(t);return Number.isFinite(r)&&t!==``?Math.min(150,Math.max(15,r)):typeof n==`number`?n:pe(n)}var mL=()=>eL?`Next: export`:tL?`Next bin`:`Save and next bin`;function hL(e){if(!lL){lL=!0;try{gL(e)}finally{lL=!1}}}function gL(e){let n=W.project,r=dL(n);if(!r.length){bL(e,null),e.innerHTML=`<section class="step-bins"><h2>Bins</h2><p class="muted">No bins placed yet. Go back to Layout and place some, then shape them here.</p></section>`;return}let i=r.find(e=>e.q.id===SI);i||(i=r.find(e=>!CI.has(e.q.id))??r[0],SI=i.q.id,wI=null);let{c:a,q:o,rp:s}=i,c=o.id,l=!!o.bin,u=s.type;bL(e,`bin ${r.indexOf(i)+1} of ${r.length}`);let d=s.spec;l?wI=null:wI&&!EI()&&!rc(wI,d)&&(wI=oL=null),!l&&!wI&&(wI={...d},TI=structuredClone(d));let f=l?d:wI;oL===c&&aL||(aL=TN(f),oL=c,sL=null,cL=``);let p=aL.mode.x===`custom`||aL.mode.y===`custom`,m=s.name,h=Ed({name:s.name,tint:s.tint}),g=n.cases.map(e=>({c:e,its:r.filter(t=>t.c===e)})).filter(e=>e.its.length).map(e=>`<div class="bin-group"><h3>${yI(U(n,e.c))} · ${e.its.length}</h3><div class="chips">${e.its.map(t=>{let a=t===i,o=CI.has(t.q.id);return`<button type="button" class="chip bin-chip ${a?`current`:o?`done`:``}" data-pl="${t.q.id}" data-case="${e.c.id}"${a?` aria-current="true"`:``}>${o?`✓ `:``}${yI(fL(n,t,r))}</button>`}).join(``)}</div></div>`).join(``),_=`<div class="dv-top-box" id="gdv-top-box" data-testid="dv-top"></div><p class="dv-note muted" id="gdv-note" data-testid="dv-note" role="status">${yI(cL)}</p><p class="gb-cap muted">mm, inside, at the floor</p>`,{W:v,H:y,gx:b,gy:x}=oh(a.kind),S=t[a.kind].cellsY,C=xI/v,w=a.placements.map((e,t)=>{let r=wo(n.library,e),i=e===o?f:bo(n.library,e);if(!r||!i)return``;let s=e===o,c={x:r.x*52,y:(S-r.y-r.h)*52,w:r.w*52,h:r.h*52};return Tf(fo(a.kind,i,e.rot),c,e.rot,{name:``,pxPerMm:C,tint:s?h:`gray`,id:`gw${t}`,lines:!0})+(s?`<rect class="gb-here" x="${c.x+1}" y="${c.y+1}" width="${c.w-2}" height="${c.h-2}" rx="4"/>`:``)}).join(``),T=`<svg class="mini-plan" viewBox="0 0 ${v} ${y}" role="img" aria-label="Where ${yI(m)} sits in ${yI(U(n,a))}"><g class="gb-case-gray">${dh(a.kind,C)}</g><g class="bins" transform="translate(${b} ${x})">${w}</g></svg>`,E=l?[]:lc(d,f),D=u?n.cases.filter(e=>e.placements.some(e=>e.ref?.id===u.id)):[],O=l?a.kind===`120`&&co(f,o.rot).includes(`left`)?`The 120's half column is on the left, so this bin is turned ${o.rot}°.`:``:vM(n,u.id,f),k=l?`Not linked. Changes apply to this bin at once.`:E.length?`Changed from v${s.version}: ${E.join(`, `)}`:`No changes from v${s.version}.`;e.innerHTML=`<section class="step-bins">
    <div class="gb-left">
      <h2>Shape your bins</h2>
      <div class="bin-groups">${g}</div>
    </div>
    <div class="bin-edit${p?` dv-custom`:``}">
      <div class="gb-view">
        <figure class="gb-bin"><figcaption><b>${yI(m)}</b> ${l?`<span class="chip ver loose">not linked</span>`:`<span class="chip ver">v${s.version}</span>`} <span class="chip">${f.footprintX} × ${f.footprintY} · ${typeof f.height==`number`?`${f.height} mm`:f.height}</span>${l?` <button type="button" class="ghost link-btn" id="gb-save-type">Save to library…</button>`:``}</figcaption><div class="gb-card">${_}</div></figure>
        <figure class="gb-where"><figcaption>Where it sits · ${yI(U(n,a))}</figcaption>${T}</figure>
      </div>
      <div class="gb-side">
      <form id="gb-form" class="gb-form">
        <fieldset><legend>Dividers</legend>
          <div class="dv-blocks" id="gdv-blocks">${oP(f,aL,`gdv`)}</div>
          <div class="dv-dbar" id="gdv-dbar" data-testid="dv-dbar" hidden></div><div class="dv-warn" id="gdv-warn" data-testid="dv-warn" role="status" hidden></div></fieldset>
        <fieldset><legend>Label</legend>
          ${f.labels?`<p class="muted small" id="gb-labels">${f.labels.length} label${f.labels.length===1?``:`s`}. Edit them in the Workshop.</p>`:`<label class="check switch"><input name="label" type="checkbox"${f.label?` checked`:``}> Label on the bin edge</label>
          <div class="seg gb-edge" role="radiogroup" aria-label="Label edge"${f.label?``:` hidden`}>${bI.map(e=>`<label><input type="radio" name="edge" value="${e}"${f.labelEdge===e?` checked`:``}><span>${le[e].replace(/^./,e=>e.toUpperCase())}</span></label>`).join(``)}</div>
          ${f.label&&O?`<p class="ep-rotated" role="note"><b>Rotated to fit.</b> ${O} The label edge is your choice, separate from the rotation.</p>`:``}
          <label${f.label?``:` hidden`}>Text <input name="text" value="${yI(f.labelText)}" placeholder="${yI(m)}"></label>`}</fieldset>
        <fieldset><legend>Height</legend>
          <div class="seg" role="radiogroup" aria-label="Height">${[`H63`,`H95`,`custom`].map(e=>`<label><input type="radio" name="h" value="${e}"${(typeof f.height==`number`?`custom`:f.height)===e?` checked`:``}><span>${e===`custom`?`Custom mm`:e}</span></label>`).join(``)}</div>
          ${typeof f.height==`number`?`<label>Custom height (mm) <input name="hmm" type="number" min="15" max="150" step="0.5" value="${f.height}"></label>`:``}</fieldset>
        <fieldset><legend>Walls</legend>
          <label>Wall thickness (mm) <input name="wt" type="number" ${ma(`wall`)} step="0.1" value="${V(f).wallThickness}"></label>
          <label${vI(f)?``:` hidden`}>Divider thickness (mm) <input name="dt" type="number" ${ma(`divider`)} step="0.1" value="${V(f).dividerThickness}"></label>
          <small class="muted">The outside stays the same; thicker walls make the inside smaller.</small></fieldset>
      </form>
        <p class="gb-more"><button type="button" class="ghost" id="gb-more">More in the Workshop</button> <span class="muted">scoops, stacking lip, label holders</span></p>
        ${D.length>1?`<p class="notice" id="gb-multi">${yI(m)} is used in ${D.length} cases (${D.map(e=>yI(U(n,e))).join(`, `)}). Saving asks which bins change.</p>`:``}
        <div class="gb-actions"><p class="gb-status muted" id="gb-status">${yI(k)}</p></div>
      </div>
    </div>
  </section>`,ha(e);let A=t=>e.querySelector(t),j=A(`#gb-form`);j.addEventListener(`change`,()=>{if(lL)return;let e=new FormData(j);M({...f,...f.labels?{}:{label:e.has(`label`)},labelEdge:e.get(`edge`)??f.labelEdge,labelText:String(e.get(`text`)??f.labelText),height:pL(e.get(`h`),e.get(`hmm`),f.height),wallThickness:de(Number(e.get(`wt`)),xe()?.wall),dividerThickness:de(Number(e.get(`dt`)),xe()?.divider)})});function M(t){l?(W.update(e=>{let n=e.cases.find(e=>e.id===a.id)?.placements.find(e=>e.id===c);n?.bin&&(n.bin.spec=t)}),hL(e)):(wI=t,hL(e))}let N=null,ee=(e=f,t={})=>{let n=A(`#gdv-top-box`),r=n.getBoundingClientRect().width||340,i=hP(e,h,{idp:`gdv`,maxW:Math.max(240,r),maxH:Math.max(240,Math.min(440,window.innerHeight-510)),modes:aL.mode,sel:sL,...t});if(n.innerHTML=i.html,i.checking&&!t.drag&&!N&&(N=br(()=>{N?.(),N=null,n.isConnected&&ee()})),!t.drag){let t=A(`#gdv-dbar`),n=_P(e,sL);t.innerHTML=n,t.hidden=!n;let r=yP(e).lines,i=A(`#gdv-warn`);i.innerHTML=r.map(e=>`<p>${yI(e)}</p>`).join(``),i.hidden=!r.length}return i.scale},te=e=>{let t=e.holders?.dropped??0;cL=t?`${t} ${f.labels?`label`:`card holder`}${t===1?``:`s`} went with the divider.`:``,M({...f,...e.zonesX===void 0?{}:{zonesX:e.zonesX},...e.zonesY===void 0?{}:{zonesY:e.zonesY},...e.holders?{dividerLabels:e.holders.dividerLabels,holderTexts:e.holders.holderTexts,...e.holders.labels?{labels:e.holders.labels}:{}}:{}})},ne=e=>{sL=e,ee()},P=e=>{aL.mode[e]=`custom`};SP(A(`#gdv-top-box`),{spec:()=>f,draw:ee,apply:te,select:ne,custom:P}),CP(A(`#gdv-dbar`),{spec:()=>f,sel:()=>sL,apply:te,select:ne,custom:P}),cP(A(`#gdv-blocks`),{spec:()=>f,state:()=>aL,apply:te,refresh:()=>{sP(e,f,aL),hL(e)}}),ee(),e.querySelector(`.bin-groups`).addEventListener(`click`,t=>{let n=t.target.closest(`[data-pl]`);if(!n||n.dataset.pl===SI)return;let i=r.find(e=>e.q.id===n.dataset.pl);(!i||l||i.q.bin||i.q.ref?.id!==o.ref?.id||i.q.ref?.version!==o.ref?.version)&&(wI=null),SI=n.dataset.pl,hL(e)}),A(`#gb-more`).onclick=()=>{l?hF(a.id,c):dF(o.ref.id,o.ref.version,{caseId:a.id,id:c}),location.hash=`#workshop`},l&&(A(`#gb-save-type`).onclick=()=>{hF(a.id,c,{save:!0}),location.hash=`#workshop`});let F=()=>{CI.add(c);let e=dL(W.project),t=e.findIndex(e=>e.q.id===c);SI=[...e.slice(t+1),...e.slice(0,Math.max(0,t))].find(e=>!CI.has(e.q.id))?.q.id??null,wI=null};eL=r.indexOf(i)===r.length-1,tL=l,nL=E.length>0,iL=()=>{let t=rL;rL=!1,E.length?s1(a.id,c,f,`Changes`,n=>{n&&(F(),t?location.hash=`${_L}/export`:e.isConnected&&hL(e))}):(F(),hL(e))};let re=document.querySelector(`#guided-next`);re&&(re.textContent=mL())}var _L=`guided`,vL={cases:`Cases`,layout:`Layout`,bins:`Bins`,export:`Export`},yL={cases:`Next: lay out cases`,layout:`Next: bins`,bins:`Next: export`,export:`Done: open the canvas`};function bL(e,t){let n=e.closest(`#guided`)?.querySelector(`#guided-stepline`);n&&(n.textContent=n.dataset.base+(t?` · ${t}`:``))}var xL=e=>e===`guided`||e.startsWith(`guided/`);function SL(e,t,n,r){let i=rd.indexOf(t);e.innerHTML=`
    <section id="guided" data-step="${t}">
      <ol class="stepper" aria-label="Guided steps">
        ${rd.map((e,n)=>`<li><button type="button" data-step="${e}"${e===t?` aria-current="step"`:``}${n<i?` class="done"`:``}><span class="num">${n+1}</span> ${vL[e]}</button></li>`).join(``)}
      </ol>
      <p id="guided-stepline" class="stepline" data-base="Step ${i+1} of ${rd.length}">Step ${i+1} of ${rd.length}</p>
      <div id="guided-body" class="guided-body"></div>
      <footer class="guided-foot">
        <button type="button" class="ghost" id="guided-back"${i===0?` disabled`:``}>Back</button>
        <span id="guided-summary" class="muted" role="status"></span>
        <span id="guided-hint" class="hint-next" role="status"></span>
        <button type="button" class="primary" id="guided-next">${yL[t]}</button>
      </footer>
    </section>`;let a=t=>e.querySelector(t),o=a(`#guided-summary`),s=a(`#guided-next`),c=a(`#guided-hint`),l=()=>{o.textContent=function(){let e=W.project.cases,t=e.reduce((e,t)=>e+t.placements.length,0);return`Autosaved · ${e.length} case${e.length===1?``:`s`} · ${t} bin${t===1?``:`s`}`}();let e=t===`cases`&&W.project.cases.length===0;s.disabled=e,s.textContent=e?mI:t===`bins`?mL():yL[t],c.textContent=``};l();let u=W.subscribe(()=>{o.isConnected?l():u()});for(let t of e.querySelectorAll(`.stepper button`))t.onclick=()=>r(`${_L}/${t.dataset.step}`);a(`#guided-back`).onclick=()=>r(`${_L}/${rd[i-1]}`),a(`#guided-next`).onclick=()=>{t===`bins`&&!(!iL||eL&&!nL)&&(rL=eL,iL(),1)||r(i===rd.length-1?`planner`:`${_L}/${rd[i+1]}`)},n(t,a(`#guided-body`))}var CL=0;function wL(e){let t=document.getElementById(`project-msg`);t.textContent=e,clearTimeout(CL),CL=window.setTimeout(()=>t.textContent=``,6e3)}var TL=()=>W.ui.mode===`guided`?`${_L}/cases`:`planner`;function EL(e){location.hash===`#${e}`?dispatchEvent(new HashChangeEvent(`hashchange`)):location.hash=`#${e}`}var eR=()=>!__.flags().running||confirm(`An export of "${W.project.name}" is running. Switching stops it.`);function tR(){if(document.activeElement instanceof HTMLElement&&document.activeElement.blur(),document.querySelector(`dialog[open]`)||!eR())return!1;for(let e of new Set([uF(),uL()]))if(e!==null&&!confirm(`Discard the unsaved changes to "${e}"?`))return!1;return W.flush()||confirm(`Not saved: browser storage is full or blocked. Switching drops the unsaved changes. Switch anyway?`)}var nR=e=>e===W.id||tR()&&W.open(e);function rR(e,t){if(!confirm(t)||e===W.id&&!eR())return;let n=W.remove(e);n!==`removed`&&EL(n===`new`?aR:TL())}function iR(e,t,n=``){document.activeElement instanceof HTMLElement&&document.activeElement.blur();let r=W.importProject(e,t),i=r.id===W.id,a=!i&&!tR();!i&&!a&&r.open();let o=r.renamed.map(e=>`"${e.from}" differs from yours and came in as "${e.to}".`).join(` `);return o?wL(`Added ${r.added} saved bin${r.added===1?``:`s`}. ${o}`):a?wL(`Added "${r.name}" to your projects.`):r.existing?wL(`Opened "${r.name}".`):wL(t===`link`?`Added "${r.name}" from a link.`:`Opened ${n}.`),!a}var aR=`start`;function oR(e,t=Date.now()){if(!e)return`earlier`;let n=Math.floor(Math.max(0,t-e)/6e4);if(n<1)return`just now`;if(n<60)return`${n} min ago`;let r=new Date(e),i=new Date(t);return r.toDateString()===i.toDateString()?`today`:n<1440?`${Math.floor(n/60)} h ago`:`${Math.floor(n/1440)} d ago`}function sR(e,t){let n=W.projects().flatMap(e=>!e.broken&&e.cases?[e]:[])[0],r=n?.cases??0;document.body.classList.add(`is-onboarding`),e.innerHTML=`
    <section class="onboarding" id="onboarding">
      <h1>Plan the inside of your T-BOXX</h1>
      <p class="onb-sub">Choose how you want to start. You can switch later from the top bar.</p>
      <div class="onb-cards">
        <div class="onb-card guided">
          <div class="onb-pic" aria-hidden="true"><span class="onb-steps">${[`Cases`,`Layout`,`Bins`,`Export`].map((e,t)=>`<span class="onb-step"><i class="onb-dot${t?``:` on`}">${t+1}</i><small>${e}</small></span>`).join(`<span class="onb-line"></span>`)}</span></div>
          <h2>Guided</h2>
          <p>Step by step: cases, layout, bins, export.</p>
          <ul class="onb-checks"><li>Four steps, one screen each</li><li>Bins tinted by their size</li><li>Export when the layout is done</li></ul>
          <button type="button" class="primary onb-go" id="onb-guided">Start guided</button>
        </div>
        <div class="onb-card">
          <div class="onb-pic" aria-hidden="true">${cR()}</div>
          <h2>Free canvas</h2>
          <p>Place cases and bins however you like.</p>
          <ul class="onb-checks"><li>Drag cases and bins anywhere</li><li>All cases on one plan</li><li>Turn and label each bin</li></ul>
          <button type="button" class="onb-go" id="onb-free">Open the canvas</button>
        </div>
      </div>
      <p class="onb-links">
        <button class="ghost" id="onb-bin">Design a bin first (Workshop)</button>
        <button class="ghost" id="onb-open">Open a project file (.json)</button>
        <input type="file" id="onb-file" accept=".json,application/json" hidden>
        ${n?`<button class="ghost onb-recent" id="onb-recent" title="Reopen this project">
          <span class="muted">Recent</span> <b id="onb-recent-name"></b> <span class="muted">· ${r} case${r===1?``:`s`} · edited ${oR(n.edited)}</span></button>`:``}
      </p>
      <p class="onb-foot muted">No account. Projects save in this browser. <a href="${cI}" id="onb-howto">How it works</a></p>
      <p id="onb-msg" class="muted" role="alert"></p>
    </section>`;let i=t=>e.querySelector(`#`+t);n&&(i(`onb-recent-name`).textContent=n.name,i(`onb-recent`).onclick=()=>{nR(n.id)&&EL(TL())}),i(`onb-guided`).onclick=()=>{W.setUi({step:`cases`}),t(_L)},i(`onb-free`).onclick=()=>t(`planner`),i(`onb-bin`).onclick=()=>t(`workshop`);let a=i(`onb-file`);i(`onb-open`).onclick=()=>a.click(),a.onchange=async()=>{let e=a.files?.[0],t;if(a.value=``,e){try{t=ol(await e.text())}catch(t){i(`onb-msg`).textContent=`Could not open ${e.name}: ${t.message}`;return}iR(t,`file`,e.name)&&EL(TL())}}}function cR(){return`<svg class="onb-plan" viewBox="-4 -4 168 128" width="180" height="136"><rect x="-3" y="-3" width="166" height="126" rx="6" style="fill:var(--case-well);stroke:var(--case-edge)"/>${[[0,0,2,3,`blue`],[2,0,3,2,`orange`],[5,0,3,3,`green`],[2,2,3,1,`yellow`],[0,3,4,3,`purple`],[4,3,2,3,`gray`],[6,3,2,3,`blue`]].map(([e,t,n,r,i])=>`<path d="${hf(e*20+1.5,t*20+1.5,n*20-3,r*20-3,3)}" fill="${Cd[i].bg}" stroke="${Cd[i].bd}" stroke-width="1"/><rect x="${e*20+4}" y="${t*20+4}" width="${n*20-8}" height="4" rx="1" fill="${Cd[i].fr}"/>`).join(``)}</svg>`}var lR=e=>e.replace(/[<>&"]/g,e=>`&#${e.charCodeAt(0)};`),uR=new Set([`done`,`failed`,`cancelled`]),dR=e=>e.reduce((e,t)=>e+__.rowMs(t.row),0);function fR(e,t){__.sync(),e.innerHTML=`
    <section class="step-export">
      <h2>Render and export</h2>
      <p class="muted">Each bin renders once, in your browser, one at a time. A big bin can take about a minute. Files are ready as they finish.</p>
      <div class="export-grid">
        <div class="queue-col">
          <div class="actions" id="gx-actions"></div>
          <div id="gx-queue"></div>
        </div>
        <div class="side-col">
          <div class="side-card" id="gx-time"></div>
          <div class="side-card" id="gx-order-card"><h3>Order</h3><div id="gx-order"></div></div>
        <aside class="files panel side-card" aria-label="Files">
          <h3>Files</h3>
          <div id="gx-files"></div>
          <p class="muted" id="gx-file-msg" role="status"></p>
          <p class="bed-line" id="gx-bed"></p>
          <p class="muted" id="gx-magnets"></p>
          <p class="muted" id="gx-cards"></p>
        </aside>
        </div>
      </div>
    </section>`;let n=e.firstElementChild,r=e=>n.querySelector(`#`+e),i=!1,a=()=>__.rows().filter(e=>e.item.placed>0&&e.item.kind!==`card`),o=()=>a().filter(e=>e.picked&&!e.item.blocked),s=()=>{r(`gx-bed`).innerHTML=om(`gx`,i)},c=()=>{if(!n.isConnected)return;let e=__.flags(),t=a(),i=o(),s=i.filter(e=>uR.has(e.status)).length,c=i.filter(e=>e.status===`done`).length,l=i.some(e=>e.status===`failed`||e.status===`cancelled`),u=!e.running,d=c===i.length&&i.length?`All rendered`:l&&u?`Render ${i.length-c} again`:`Render ${i.length} bin${i.length===1?``:`s`}`;r(`gx-actions`).innerHTML=t.length?`
      <button type="button" class="primary" id="gx-start" ${!u||!i.length||c===i.length?`disabled`:``}>${d}</button>
      ${rm(`gx`,e)}
      <button type="button" class="ghost" id="gx-cancel" ${e.running?``:`disabled`}>Cancel all</button>
`:``,r(`gx-time`).innerHTML=t.length?`
      <span id="gx-eta" class="time-big">${__.etaText()}</span>
      <progress id="gx-progress" max="${i.length||1}" value="${s}"></progress>
      <span id="gx-count" class="muted" role="status">${e.paused?`Paused · `:``}${c} of ${i.length} done${l&&u?` · some did not finish`:``}</span>`:``,r(`gx-order`).innerHTML=t.length?im(e):``;let f=W.project;r(`gx-queue`).innerHTML=t.length?f.cases.map(e=>{let t=tg(f,e,__.rows());if(!t.length)return``;let n=t.filter(e=>e.row.status===`done`).length;return`
      <section class="qcase" data-case="${lR(e.id)}">
        <h3>${lR(U(f,e))} <span class="muted">${n} of ${t.length} done</span>${dR(t)?` <span class="muted case-est">· ${bp(dR(t))}</span>`:``}</h3>
        <ul class="qrows">${t.map(({row:e,n:t})=>`
          <li data-row="${lR(e.item.key)}" data-status="${e.item.blocked?`blocked`:e.status}">
            ${__.dot(e.item.key)}
            <span class="nm">${lR(e.item.name.replace(/ \(turned to fit\)$/,``))}${t>1?` × ${t}`:``}</span>
            <span class="sz muted">${e.item.kind===`card`?`card`:`${e.item.spec.footprintX} × ${e.item.spec.footprintY} · ${hh(e.item.spec)}${/@turn\d+$/.test(e.item.key)?` <span class="chip rot-chip" title="Turned to fit the 120's half column">rotated</span>`:``}`}</span>
            ${__.bar(e)}
            <span class="est muted">${__.rowMs(e)?bp(__.rowMs(e)):``}</span>
            <span class="stc">${__.chip(e)}</span>
            <span class="slot">${__.downloadButton(e)}${e.status===`failed`||e.status===`cancelled`?`<button type="button" class="ghost ico-btn" data-retry="${lR(e.item.key)}" aria-label="Retry ${lR(e.item.file)}" title="Retry">${Sp(`retry`)}</button>`:``}</span>
            ${e.item.bedWarn?`<span class="bed-warn warn">${lR(e.item.bedWarn)}</span>`:``}
          </li>`).join(``)}
        </ul>
      </section>`}).join(``):`<p class="muted" id="gx-empty">No bins are placed yet. Go back to Bins and put some in your cases.</p>`,r(`gx-files`).innerHTML=am(`gx`,i,e),r(`gx-magnets`).textContent=sm(i);let p=cm(i);r(`gx-cards`).textContent=p.checking?`Label cards: checking…`:p.slots+p.dividers?`Label cards: ${p.slots} for card slots, ${p.dividers} for card holders. Render them in the Workshop (Printed label card).`:``},l=e=>lm(__.pack,e,e=>{r(`gx-file-msg`).textContent=e});nm(n),n.addEventListener(`change`,e=>{let t=e.target;t.id===`gx-copies`&&__.copies(t.checked)}),n.addEventListener(`click`,e=>{let r=e.target.closest(`button`);r&&(r.id===`gx-start`?__.start(t):r.id===`gx-pause`?__.setPaused(!__.flags().paused):r.id===`gx-cancel`?__.cancelAll(t):r.dataset.order?__.setOrder(r.dataset.order):r.dataset.retry?__.retry(t,r.dataset.retry):r.dataset.dl?__.download(r.dataset.dl):r.id===`gx-zip`?l(`zip`):r.id===`gx-3mf`?l(`3mf`):r.id===`gx-bed-edit`?(i=!0,s(),n.querySelector(`[data-bed=x]`)?.focus()):r.id===`gx-bed-ok`&&(i=!1,s()))});let u=__.bind(c),d=W.subscribe(()=>{n.isConnected&&(__.sync(),c(),i||s())}),f=br(()=>{n.isConnected&&!__.flags().running&&__.rows().some(e=>e.item.checking)&&(__.sync(),c())}),p=setInterval(()=>{if(!n.isConnected){clearInterval(p),u(),d(),f();return}for(let e of __.rows())if(e.status===`rendering`)for(let t of n.querySelectorAll(`li[data-row="${CSS.escape(e.item.key)}"] .st`))t.textContent=__.statusText(e);let e=n.querySelector(`#gx-eta`);e&&__.flags().running&&(e.textContent=__.etaText())},500);s(),c()}var pR=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`);function mR(e,t,n,r){let i=e.cases.find(e=>e.id===t),a=i?.placements[n];if(!i||!a)return null;let o=i.placements.flatMap((t,r)=>r===n?[]:[wo(e.library,t)].filter(e=>!!e));for(let e of yo(i.kind,r)){let t=io(r,e),n={x:a.x,y:a.y,...t};if(Eo(n,i.kind)&&mo(i.kind,r,e,a.x,a.y)&&!o.some(e=>To(n,e)))return e}return null}function hR(e,t,n,r,i){let a=io(t,n),o=a.w*52,s=a.h*52,c=Math.min(.89,84/Math.max(o,s));return`<svg class="ep-mini ep-pic" viewBox="-3 -3 ${o+6} ${s+6}" width="${(o+6)*c}" height="${(s+6)*c}" aria-hidden="true">`+Tf(fo(e,L(t,r),n),{x:0,y:0,w:o,h:s},n,{name:``,pxPerMm:c,tint:i,lines:!0,id:`gle-${r}`})+`</svg>`}function gR(e){let n=()=>{let n=g1(),r=W.project,i=n&&r.cases.find(e=>e.id===n.caseId),a=i?.placements[n.index],o=a&&bo(r.library,a),s=a&&r.library.find(e=>e.id===a.ref?.id),c=a&&So(r,a);if(!i||!a||!o||!c){e.innerHTML=``,e.hidden=!0;return}let l=c.name,u=Ed({name:c.name,tint:c.tint}),d=a.bin?i.kind===`120`&&co(o,a.rot).includes(`left`)?`The 120's half column is on the left, so this bin is turned ${a.rot}°.`:``:vM(r,s.id,o),f=s?r.cases.reduce((e,t)=>e+t.placements.filter(e=>e.ref?.id===s.id).length,0):1;e.hidden=!1;let p=io(o,a.rot),m=i.kind===`120`&&lo(o,a.rot)&&a.x===0,h=(m?Array.from({length:t[i.kind].cellsY},(e,t)=>[p.w,t+1]):b1).filter(([e,t])=>mR(r,i.id,n.index,{footprintX:e,footprintY:t})!==null),g=r.library.filter(e=>e.id!==a.ref?.id&&!ns(i.kind,Ts(e).bin.spec)&&mR(r,i.id,n.index,Ts(e).bin.spec)!==null),_=m?`Fits the ${p.w} column`:`Fits this spot`,v=a.rot%180!=0,y=i.placements.flatMap((e,t)=>{let i=t!==n.index&&wo(r.library,e);return i?[i]:[]}),b=(e,t)=>{let s=p.w%1||p.h%1?.5:1,c=e===`x`?p.w+t*s:p.w,l=e===`y`?p.h+t*s:p.h;if(c<.5||l<.5)return null;let u=v?l:c,d=v?c:l;return w_(i.kind,o,a.rot,{x:a.x,y:a.y,w:c,h:l},y,!0)||mR(r,i.id,n.index,{footprintX:u,footprintY:d})!==null?[u,d]:null},x=[`x`,`y`].map(e=>{let t=e===`x`?`Across`:`Front to back`,n=b(e,-1),r=b(e,1),i=(e,n,r)=>`<button type="button" class="ghost"${e?` data-swap-size="${e[0]}x${e[1]}"`:` disabled`} aria-label="${t}: ${r}">${n}</button>`;return`<div class="sz-axis"><span class="lbl" id="gl-sz-name-${e}">${t}</span><div class="step-row">${i(n,`−`,`smaller`)}<output id="gl-sz-${e}" aria-labelledby="gl-sz-name-${e}">${e===`x`?p.w:p.h}</output>${i(r,`+`,`bigger`)}</div></div>`}).join(``);e.innerHTML=`<h3 id="gl-edit-title">${pR(l)} · ${o.footprintX} × ${o.footprintY} ${o.footprintX%1||o.footprintY%1?`half bin`:`bin`}</h3>
      <div class="sel-size gl-size" id="gl-size">${x}</div>${a.ref?`<p class="muted small" id="gl-sz-loose">A new size unlinks this bin from its saved bin.</p>`:``}
      <h4>Label edge</h4>
      ${_M(`gl-edge`,ae(o)??o.labelEdge,{disabled:!ae(o),rotated:d})}
      <p class="muted small">${ae(o)?`Any edge works on any bin. ${s?`Applies to ${pR(l)}${f>1?` and its copies`:``}.`:`Changes this bin only.`}`:o.labels?`Move this bin's labels in the Workshop.`:`The label shelf is off: turn it on in step 3.`}</p>
      <h4 id="gl-fits-title">${pR(_)}</h4>
      <div class="gl-fits" role="group" aria-labelledby="gl-fits-title">${h.map(([e,t])=>`<button type="button" class="chip fit" data-swap-size="${e}x${t}" title="Make this bin ${e} × ${t}">${e} × ${t}</button>`).join(``)}${g.map(e=>`<button type="button" class="chip fit lib" data-swap-bin="${e.id}" title="Swap in ${pR(H(e).name)}">From library: ${pR(H(e).name)}</button>`).join(``)}${h.length||g.length?``:`<span class="muted small">Nothing else fits here.</span>`}</div>${h.length?`<p class="muted small" id="gl-fits-note">A size keeps this bin's settings.</p>`:``}`,e.querySelector(`.edge-picker`).before(e.querySelector(`h4`));for(let t of e.querySelectorAll(`.ep-card`))t.querySelector(`svg.ep-mini`).outerHTML=hR(i.kind,o,a.rot,t.dataset.edge,u)};e.addEventListener(`change`,e=>{let t=e.target.closest(`input[name="gl-edge"]`),n=g1();if(!t||!n)return;W.update(e=>{let r=e.cases.find(e=>e.id===n.caseId)?.placements[n.index],i=r&&bo(e.library,r);r&&i&&ae(i)!==t.value&&r.bin&&(r.bin.spec=L(r.bin.spec,t.value))});let i=W.project,a=i.cases.find(e=>e.id===n.caseId)?.placements[n.index];a?.ref&&ae(bo(i.library,a))!==t.value&&r(n.caseId,a.id,t.value)});let r=(e,t,r)=>{let i=W.project,a=i.cases.find(t=>t.id===e)?.placements.find(e=>e.id===t),o=a&&bo(i.library,a);o&&s1(e,t,L(o,r),`Label edge`,()=>n())};e.addEventListener(`click`,e=>{let t=e.target.closest(`[data-swap-size],[data-swap-bin]`),n=g1();if(!t||!n)return;let r=W.project.cases.find(e=>e.id===n.caseId)?.placements[n.index];if(!r)return;let i=r.bin?e0(W.project,n.caseId,r.id):null,a=r.bin&&io(r.bin.spec,r.rot),o=!1,s=``,c=r.bin?null:e0(W.project,n.caseId,r.id);W.update(e=>{let r=e.cases.find(e=>e.id===n.caseId),i=r?.placements[n.index];if(!r||!i)return;let a=t.dataset.swapBin,c=a?e.library.find(e=>e.id===a):void 0;if(!c){let[a,o]=t.dataset.swapSize.split(`x`).map(Number),c=bo(e.library,i),l=So(e,i);if(!c||!l)return;let u=i.rot%180!=0,d=r.placements.flatMap((t,r)=>{let i=r!==n.index&&wo(e.library,t);return i?[i]:[]}),f=w_(r.kind,c,i.rot,{x:i.x,y:i.y,w:u?o:a,h:u?a:o},d,!0);if(!f){let t=mR(e,r.id,n.index,{footprintX:a,footprintY:o});t!==null&&(f={spec:{...c,footprintX:a,footprintY:o},x:i.x,y:i.y,rot:t})}if(!f)return;i.ref&&(s=`${l.name} v${i.ref.version}`);{let e=l.tint??i.bin?.tint;r.placements[n.index]={id:i.id,bin:{spec:structuredClone(f.spec),name:i.bin?i.bin.name:l.name,...e===void 0?{}:{tint:e}},x:f.x,y:f.y,rot:f.rot}}return}let l=mR(e,r.id,n.index,Ts(c).bin.spec);l!=null&&(r.placements[n.index]={id:i.id,x:i.x,y:i.y,rot:l,ref:{id:c.id,version:Ts(c).n}},o=!0)}),s?n0(`Unlinked from ${s}. Only this bin changed; the saved bin did not.`,n.caseId,r.id,c):o&&i&&a&&n0(`Removed ${a.w} × ${a.h}.`,n.caseId,r.id,i)});let i=v1(()=>{if(!e.isConnected)return i();n()});n()}var _R=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),vR=null;W.onSwitch(()=>{vR=null});var yR=(e,t)=>t.placements.reduce((t,n)=>{let r=wo(e.library,n);return t+(r?r.w*r.h:0)},0),bR=(e,t)=>![{footprintX:1,footprintY:1},{footprintX:.5,footprintY:1},{footprintX:1,footprintY:.5}].some(n=>[0,90,180,270].some(r=>ts(e.library,t,n,r)));function xR(e){let n=W.project;if(!n.cases.length){e.innerHTML=`<section class="step-layout"><h2>Layout</h2><p class="muted">No cases yet. Go back to Cases and add one.</p></section>`;return}vR&&n.cases.some(e=>e.id===vR)||(vR=(n.cases.find(e=>!bR(n,e))??n.cases[0]).id),function(e){e!==d1&&(d1=e,f1=q=null)}(vR),e.innerHTML=`<section class="step-layout">
    <header class="gl-head"><h2 id="gl-title"></h2><span id="gl-fill" class="muted"></span></header>
    <div class="chips gl-cases" role="tablist" aria-label="Cases"></div>
    <div id="gl-planner"></div>
  </section>`;let r=()=>{let n=W.project,r=n.cases.find(e=>e.id===vR);if(!r)return;let i=t[r.kind],a=yR(n,r);e.querySelector(`.step-layout`).dataset.kind=r.kind,bL(e,`case ${n.cases.indexOf(r)+1} of ${n.cases.length}`),e.querySelector(`#gl-title`).textContent=`Fill the ${i.name}${n.cases.filter(e=>e.kind===r.kind).length>1||r.name?` (${U(n,r)})`:``}`,e.querySelector(`#gl-fill`).textContent=`${+a.toFixed(2)} of ${i.cellsX*i.cellsY} filled`,e.querySelector(`.gl-cases`).innerHTML=n.cases.map(e=>{let t=bR(n,e),r=e.id===vR;return`<button type="button" role="tab" class="chip gl-case${r?` current`:``}${t?` done`:``}" data-gl-case="${e.id}" aria-selected="${r}">${t?`✓ `:``}${_R(U(n,e))}</button>`}).join(``)};e.querySelector(`.gl-cases`).addEventListener(`click`,t=>{let n=t.target.closest(`[data-gl-case]`);n&&n.dataset.glCase!==vR&&(vR=n.dataset.glCase,xR(e))}),l0(e.querySelector(`#gl-planner`));let i=document.createElement(`section`);i.id=`gl-edit`,i.className=`gl-edit`,i.hidden=!0,e.querySelector(`.planner-cols > .library`)?.prepend(i),gR(i),r();let a=W.subscribe(()=>{if(!e.isConnected)return a();r()})}var SR=[[`#p3-export, #export-btn, button[id$='-zip'], button[id$='-3mf'], #onb-open`,`down`],[`#ws-new, #quick-add button, #lib-new, #p3-addcase, .p3-spot`,`plus`],[`[data-add-case]`,`plus`,14],[`#export-cancel, #gx-cancel`,`x`],[`#place-btn`,`grid`],[`#edit, #gb-more, #onb-bin`,`cube`],[`#sel-rotated`,`rot`,12],[`.ep-rotated`,`rot`],[`#sv-go`,`save`],[`#ver-tall`,`warn`],[`#gb-multi, #sv-warn > li`,`warn`]],CR=(e,t)=>`<svg class="ico" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${xp[e]}</svg>`;function wR(e,t,n=16){let r=e.querySelector(`:scope > svg.ico`);r?.getAttribute(`data-ico`)!==t&&(r?.remove(),e.insertAdjacentHTML(`afterbegin`,CR(t,n).replace(`<svg `,`<svg data-ico="${t}" `)))}function TR(e=document){for(let[t,n,r]of SR)e.querySelectorAll(t).forEach(e=>wR(e,n,r));e.querySelectorAll(`#export-pause, #gx-pause`).forEach(e=>{e.textContent?.trim()===`Pause`?wR(e,`pause`):e.querySelector(`:scope > svg.ico`)?.remove()})}var ER=2e3;async function ez(e){let t;try{t=await hl(e)}catch(e){return alert(e.message),!1}return iR(t,`link`)}var tz=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),nz=e=>`${e} case${e===1?``:`s`}`;function rz(){let e={id:W.id,broken:!1,name:W.project.name,cases:W.project.cases.length},t=W.projects().map(t=>t.id===W.id?{...e,stored:!0,edited:t.broken?0:t.edited}:t.broken?{id:t.id,broken:!0,stored:!0,name:``,cases:0,edited:0}:{...t,broken:!1,stored:!0});return t.some(e=>e.id===W.id)?t:[{...e,stored:!1,edited:0},...t]}function iz(e){let t=e.broken?`Can't be opened`:e.name,n=e.id===W.id,r=e.broken?`the project that can't be opened`:e.name,i=(e,t,n)=>`<button type="button" class="ghost proj-act" data-act="${e}" title="${t}" aria-label="${t} ${tz(r)}">${Sp(n,14)}</button>`,a=e.broken?`<span class="proj-open"><span class="proj-check"></span><span class="proj-name">${t}</span></span>`:`<button type="button" class="proj-open" data-act="open"${n?` aria-current="true"`:``}><span class="proj-check" aria-hidden="true">${n?Sp(`check`,14):``}</span><span class="proj-name">${tz(t)}</span><span class="proj-meta muted">${nz(e.cases)} · ${e.stored?`edited ${oR(e.edited)}`:`new`}</span></button>`;return`<li data-id="${tz(e.id)}">${a}${e.broken?``:i(`rename`,`Rename`,`pencil`)+i(`duplicate`,`Duplicate`,`copy`)}${i(`delete`,`Delete`,`trash`)}</li>`}function az(e){let t=document.getElementById(`project-share`),n=document.getElementById(`share-live`),r=document.createElement(`div`);r.id=`share-pop`,r.setAttribute(`role`,`dialog`),r.setAttribute(`aria-label`,`Share link`),r.hidden=!0,document.body.append(r);let i=0,a=e=>{clearTimeout(i),t.classList.toggle(`copied`,e),t.querySelector(`:scope > svg.ico`)?.remove(),t.insertAdjacentHTML(`afterbegin`,Sp(e?`check`:`link`)),e&&(i=window.setTimeout(()=>a(!1),2e3))},o=()=>{if(r.hidden)return;let e=t.getBoundingClientRect(),n=document.documentElement.clientWidth;r.style.left=`${Math.max(8,Math.min(e.right-r.offsetWidth,n-r.offsetWidth-8))}px`,r.style.top=`${e.bottom+6}px`},s=()=>{r.hidden=!0},c=()=>{s(),t.focus()},l=(t,i)=>{let s=t.length>ER,l=`This link is ${t.length} characters long; chat apps and email often cut links that long. Save a file instead?`;r.innerHTML=`
      ${i?``:`<p><strong>Could not copy.</strong> Copy this link by hand. It holds the whole project; nothing is uploaded.</p>
      <input type="text" id="share-url" readonly aria-label="Share link">`}
      ${s?`<p>${l}</p>`:``}
      <div class="share-pop-actions">
        ${s?`<button type="button" class="ghost" id="share-save">Save a file instead</button>`:``}
        <button type="button" class="ghost" id="share-close">Close</button>
      </div>`,r.hidden=!1,o(),r.querySelector(`#share-close`).onclick=c;let u=r.querySelector(`#share-save`);u&&(u.onclick=()=>{c(),a(!1),e()});let d=r.querySelector(`#share-url`);d?(d.value=t,d.focus(),d.setSelectionRange(0,t.length,`backward`)):u?.focus(),n.textContent=[i?`Link copied.`:`Could not copy the link. Copy it by hand from the box.`,s?l:``].join(` `).trim()};t.onclick=async()=>{s(),a(!1),n.textContent=``;let e=`${location.origin}${location.pathname}${location.search}#p=${await ml(wl(W.project))}`;t.dataset.link=e;let r=!0;try{await navigator.clipboard.writeText(e)}catch{r=!1}r&&a(!0),!r||e.length>2e3?l(e,r):n.textContent=`Link copied (${e.length} characters). It holds the whole project; nothing is uploaded.`},document.addEventListener(`pointerdown`,e=>{r.hidden||r.contains(e.target)||t.contains(e.target)||s()}),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&!r.hidden&&c()}),window.addEventListener(`resize`,o),window.addEventListener(`scroll`,o,{capture:!0,passive:!0}),window.addEventListener(`hashchange`,s)}ua(),matchMedia(aa).addEventListener(`change`,ua),window.addEventListener(`storage`,e=>{(e.key===null||e.key===`sortimo-planner/theme`)&&(sa=ca(),ua())});var oz=new E;(function(e){ls=e})({fit:ni,askFit:gi,onLand:br}),function(e){be=e}(ci),window.__sortimoNoPreload||bi(bs()),vs(()=>bi(bs())),br(()=>!xe()||JSON.stringify(ms(hs))===JSON.stringify(hs)?!1:(ys({}),!0));var sz=[{id:`planner`,label:`Plan`,mount:l0},{id:`workshop`,label:`Workshop`,mount:e=>CF(e,oz)},{id:`preview`,label:`Assembly`,mount:e=>{let t=e.appendChild(document.createElement(`div`)),n=dz?`${_L}/export`:`export`;w(()=>import(`./preview3d-8oK5VQx2.js`).then(e=>{t.isConnected&&e.mountPreview(t,n)}),[])}},{id:`export`,label:`Export`,mount:e=>g_(e,oz)},{id:`about`,label:`About`,tab:!1,mount:e=>EF(e,oz.generator)},{id:cI.slice(1),label:`How it works`,tab:!1,mount:function(e){let n=t[320],r=t[120];e.innerHTML=`
  <section class="panel about howto" id="howto-page">
    <h2>How it works</h2>
    <p>Sortimo Planner lays out 3D-printed bins for T-BOXX 320, 330 and 120 cases, then exports files you can print.
    Everything runs in this browser tab. Nothing is uploaded.</p>
    <div class="about-cols">
    <section>
    <h3 id="howto-grid">Cases and the 52 mm grid</h3>
    <p>Every case is a grid of 52 mm cells. The 320 and 330 are ${n.cellsX} cells across and ${n.cellsY} deep.
    The 320 takes bins up to ${n.maxBinHeightMm} mm tall, the 330 up to ${t[330].maxBinHeightMm} mm.
    A bin covers whole or half cells, in steps of 0.5, up to 8 x 6 cells (one side at most 6).
    Drag bins in the Planner and they snap to the floor nodes, one whole cell at a time (arrow keys do the same). Press R to rotate and Delete to remove the selected bin.
    A drop on a spot that is taken or off the floor nodes is refused. A whole bin dropped on a half space (the 120's half column, or a half-cell gap beside a 1.5 bin) is trimmed to half a cell across to fill it; a library bin becomes a separate copy, and the note under the plan offers Undo.
    The Checks list names overlaps, bins that stick out and bins off the nodes.</p>
    </section>
    <section>
    <h3 id="howto-120">The 120 half column</h3>
    <p>The T-BOXX 120 is ${r.cellsX} x ${r.cellsY} cells, and its left edge is a half column: half a cell wide (1.5 cells with the column next to it), drawn hatched in the Planner.
    A bin with a half cell on one side (1.5 or 2.5) puts that half in the half column. When you drop one in the 120 it turns to fit on its own and shows a <em>rotated</em> tag.
    Whole bins sit to the right of it.</p>
    </section>
    <section>
    <h3 id="howto-edges">Label edges: hinge, handle, left, right</h3>
    <p>A bin's label sits on one edge. Edges are named the way you see the case from the front:</p>
    <ul>
      <li><strong>Hinge</strong> is the back, the top edge in the Planner.</li>
      <li><strong>Handle</strong> is the front, the bottom edge in the Planner, where the carrying handle of a 320 or 330 is.</li>
      <li><strong>Left</strong> and <strong>right</strong> are the side edges.</li>
    </ul>
    <p>Pick the label edge from the four pictures in guided step 3 (Bins) or in the Bin workshop. Turning a bin to fit does not change its label edge. The Planner always draws the hinge at the top.</p>
    </section>
    <section>
    <h3 id="howto-lid">Lid spots</h3>
    <p>A 320 or 330 lid holds two 120 cases, side by side: a left spot and a right spot. Add a 120 to the project,
    select the 320 or 330 in the Planner, then click a spot on the lid map to put a 120 on it. Click a filled spot to clear it.
    The 3D tab shows the 120s on their lids, and its stack panel can unhook them too. Deleting a 120 empties its spot.</p>
    </section>
    <section>
    <h3 id="howto-3d">The Assembly view</h3>
    <p>Drag to orbit, scroll to zoom, click a case to select it. The whole project is shown: each 320/330 with its lid and the 120s on it is one stack, and the stacks stand side by side.
    Exploded lifts the lid and the 120s; Closed puts the lid flush; Side by side puts the lid, with its 120s on it, beside the box. The 320/330 handle is on the near long edge.
    Boxes and lids are drawn at the real outer size (444 x 358 mm); the 120 is drawn to its grid.
    Bins are open trays at their real footprint and height, in the tint they have in the plan, with the dividers and the label shelf on the edge they really sit on.
    To see one bin's real shape, render it in the Bin workshop.</p>
    </section>
    <section>
    <h3 id="howto-export">Export formats</h3>
    <p>The Export tab (or guided step 4) lists the bins by case; placed bins are picked for you. Start the run, then download from the Files panel:</p>
    <ul>
      <li><strong>STL per bin (.zip)</strong>: one STL per bin, ready as soon as the first bin is done.</li>
      <li><strong>One 3MF per case</strong>: unlocks when every bin is done, with an option for one copy per placed bin.</li>
    </ul>
    <p>Rendering takes a few seconds per bin. You can pause, cancel a row or the whole run, retry a failed bin, and switch tabs while it works: the top bar shows the progress.</p>
    </section>
    <section>
    <h3 id="howto-print">Print tips</h3>
    <ul>
      <li>Set your print bed size (X x Y mm) in the Bin workshop or on Export. The default is 256 x 256 mm. Bins that do not fit are flagged.</li>
      <li>Check the bin height against the case it goes in (the Planner warns about bins that are too tall).</li>
      <li>Do a test with one small bin before you print a whole case. Fit depends on your printer, so measure before you commit hours.</li>
      <li>The 3D preview and the Planner show positions and sizes; the real bin shape comes from rendering it.</li>
    </ul>
    </section>
    </div>
    <p class="muted">Not affiliated with Sortimo. See <a href="#about">About</a> for the full notice.</p>
  </section>`}}],cz=document.getElementById(`tabs`),lz={planner:`grid`,workshop:`cube`,preview:`cube`,export:`down`};Cp(document.getElementById(`lib-btn`),`save`),Cp(document.getElementById(`project-share`),`link`),Cp(document.getElementById(`settings-btn`),`gear`),document.getElementById(`settings-btn`).onclick=()=>{location.hash=`#`+eI},function(){TR();let e=!1;new MutationObserver(()=>{e||(e=!0,queueMicrotask(()=>{e=!1,TR()}))}).observe(document.body,{childList:!0,subtree:!0,characterData:!0})}();var uz=document.getElementById(`view`),dz=!1;function fz(e){let t=sz.find(t=>t.id===e)??sz[1];dz=t.id===`preview`&&(W.ui.mode===`guided`||pz===`preview`&&dz),pz=mz=t.id,W.setUi({mode:`free`});for(let e of cz.querySelectorAll(`button`))e.setAttribute(`aria-selected`,String(e.dataset.tab===t.id));uz.replaceChildren(),t.mount(uz),location.hash!==`#`+t.id&&history.replaceState(null,``,`#`+t.id)}for(let e of sz){if(e.tab===!1)continue;let t=document.createElement(`button`);t.textContent=e.label,Cp(t,lz[e.id]??`cube`),t.dataset.tab=e.id,t.setAttribute(`role`,`tab`),t.onclick=()=>fz(e.id),cz.append(t)}var pz=`workshop`,mz=``;function hz(){for(let e of cz.querySelectorAll(`button`))e.setAttribute(`aria-selected`,`false`);uz.replaceChildren(),sI(uz,()=>{W.ui.mode===`guided`?location.hash=`#${_L}/${W.ui.step}`:fz(pz)})}var gz={cases:`planner`,layout:`planner`,bins:`workshop`,export:`export`};function _z(e){dz=!1,W.setUi({mode:`guided`,step:e});for(let e of cz.querySelectorAll(`button`))e.setAttribute(`aria-selected`,String(e.dataset.tab===`planner`));uz.replaceChildren(),SL(uz,e,(e,t)=>e===`cases`?_I(t):e===`bins`?hL(t):e===`layout`?xR(t):e===`export`?fR(t,oz):sz.find(t=>t.id===gz[e]).mount(t),e=>{location.hash=`#`+e})}var vz=document.getElementById(`lib-n`),yz=()=>vz.textContent=String(W.project.library.length);W.subscribe(yz),yz(),document.getElementById(`lib-btn`).onclick=()=>{(W.ui.mode===`guided`||pz!==`planner`&&pz!==`workshop`||!uz.querySelector(`.library, .ws-lib`))&&fz(`planner`),h1();let e=uz.querySelector(`#lib-drawer, .ws-lib, .library`);e&&(e.scrollIntoView({block:`nearest`}),(e.querySelector(`#lib-search`)??e.querySelector(`.lib-cards li button, button`)??e).focus(),e.classList.remove(`flash`),e.offsetWidth,e.classList.add(`flash`))},function(e,t){e.innerHTML=`<button type="button" data-mode="guided">Guided</button><button type="button" data-mode="free">Free canvas</button>`;let n=()=>{for(let t of e.querySelectorAll(`button`))t.setAttribute(`aria-pressed`,String(t.dataset.mode===W.ui.mode))};for(let n of e.querySelectorAll(`button`))n.onclick=()=>t(n.dataset.mode);n(),W.subscribeUi(n)}(document.getElementById(`mode-switch`),e=>{e===`free`&&W.setUi({mode:`free`}),location.hash=e===`guided`?`#`+_L+`/`+W.ui.step:`#`+(mz||`planner`)}),function(e){e.innerHTML=`
    <span class="proj-field">
      <input id="project-name" aria-label="Project name" maxlength="80">
      <button type="button" class="ghost" id="project-menu" aria-haspopup="dialog" aria-expanded="false" aria-controls="project-pop" aria-label="Projects"></button>
    </span>
    <span id="project-cases" class="muted"></span>
    <div id="project-pop" class="proj-pop" role="dialog" aria-label="Projects" hidden>
      <p class="proj-title">Projects</p>
      <ul id="project-list"></ul>
      <div class="proj-actions">
        <button type="button" class="ghost" id="project-new">${Sp(`plus`,14)}New project</button>
        <button type="button" class="ghost" id="project-open">Open file…</button>
        <button type="button" class="ghost" id="project-save">Save file</button>
      </div>
      <p class="proj-note muted">Projects are kept in this browser only. Save a file for a backup.</p>
    </div>
    <input type="file" id="project-file" accept="${il},.json,application/json" hidden>`;let t=e=>document.getElementById(e),n=t(`project-menu`),r=t(`project-pop`),i=t(`project-list`),a=t(`project-name`),o=null,s=(e,t)=>i.querySelector(`li[data-id="${CSS.escape(e)}"] [data-act="${t}"]`),c=()=>{if(r.hidden||o)return;let e=i.contains(document.activeElement)?document.activeElement:null,t=e&&[e.closest(`li`).dataset.id,e.dataset.act];i.innerHTML=rz().map(iz).join(``),t&&s(...t)?.focus()},l=e=>{e||o?.(),r.hidden=!e,n.setAttribute(`aria-expanded`,String(e)),e&&(W.flush(),c(),(s(W.id,`open`)??r.querySelector(`button`))?.focus())},u=()=>{if(r.hidden)return;let t=e.contains(document.activeElement)||document.activeElement===document.body;l(!1),t&&n.focus()};n.onclick=()=>l(r.hidden!==!1),document.addEventListener(`click`,t=>{!r.hidden&&!t.composedPath().includes(e)&&u()}),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&u()}),addEventListener(`hashchange`,()=>l(!1));let d=e=>{o?.();let t=document.createElement(`input`);t.className=`proj-rename`,t.maxLength=80,t.value=e.name,t.setAttribute(`aria-label`,`New name for ${e.name}`),s(e.id,`open`).replaceWith(t);let n=()=>{if(o!==n)return;o=null;let r=t.value.trim();r&&r!==e.name&&W.rename(e.id,r),c()};o=n,t.addEventListener(`blur`,n),t.addEventListener(`keydown`,r=>{r.key!==`Enter`&&r.key!==`Escape`||r.isComposing||(r.preventDefault(),r.stopPropagation(),r.key===`Escape`&&(t.value=e.name),n(),s(e.id,`rename`)?.focus())}),t.focus(),t.select()};r.addEventListener(`mousedown`,e=>{o&&e.target.closest(`button`)&&e.preventDefault()}),i.addEventListener(`click`,e=>{let t=e.target.closest(`button[data-act]`);if(!t)return;let n=t.closest(`li`).dataset.id,i=t.dataset.act;o?.();let a=rz().find(e=>e.id===n);if(a){if(i===`rename`)d(a);else if(i===`open`){let e=n===W.id;l(!1),!e&&nR(n)&&EL(TL())}else i===`duplicate`?(l(!1),function(e){tR()&&W.duplicate(e)&&EL(TL())}(n)):(rR(n,`${a.broken?`Delete the project that can't be opened?`:`Delete "${a.name}" (${nz(a.cases)})?`} This can't be undone. Saved bins stay in the library.`),c(),!r.hidden&&!r.contains(document.activeElement)&&s(W.id,`open`)?.focus())}});let f=t(`project-cases`),p=()=>{f.textContent=`· ${nz(W.project.cases.length)}`};W.subscribe(p),p();let m=``,h=()=>{m=a.value=a.title=W.project.name},g=()=>{W.project.name===m||document.activeElement===a&&a.value!==m||h()};W.onSwitch(h),W.subscribe(g),W.subscribe(c),g();let _=()=>{let e=a.value.trim()||W.project.name;e!==W.project.name&&W.update(t=>{t.name=e}),h()};a.addEventListener(`change`,_),a.addEventListener(`mousedown`,e=>{e.button===0&&document.activeElement!==a&&(e.preventDefault(),a.focus())}),a.addEventListener(`focus`,()=>{r.hidden||l(!1)}),a.addEventListener(`focus`,()=>{a.value===W.project.name&&a.select()}),a.addEventListener(`keydown`,e=>{e.key!==`Enter`&&e.key!==`Escape`||e.isComposing||(e.preventDefault(),e.key===`Escape`&&(a.value=W.project.name),a.blur())}),addEventListener(`pagehide`,()=>{o?.(),_(),W.flush()});let v=document.createElement(`span`);v.id=`save-failed`,v.setAttribute(`role`,`alert`),t(`project-msg`).after(v);let y=e=>{v.textContent=e?`Not saved: browser storage is full or blocked. Save a file.`:``};W.onFail(y),y(W.failed),W.onGone(e=>{wL(`"${e}" was deleted in another tab.`),EL(TL())}),t(`project-new`).onclick=()=>{l(!1),tR()&&(W.start(),EL(aR),wL(`New project.`))};let b=t(`project-file`);t(`project-open`).onclick=()=>{l(!1),b.click()},b.onchange=async()=>{let e=b.files?.[0],t;if(b.value=``,e){try{t=ol(await e.text())}catch(t){alert(`Could not open ${e.name}: ${t.message}`);return}iR(t,`file`,e.name)&&EL(TL())}};let x=t(`project-save`);x.onclick=()=>{l(!1),Ep(new Blob([al(W.project)],{type:`application/json`}),_m(W.project.name)+il)},az(()=>x.click())}(document.getElementById(`projectbar`)),function(e,t,n){let r=e.querySelector(`.pill-text`),i=e.querySelector(`progress`),a=null,o=()=>{let n=__.progress();if(e.hidden=!n.running,!n.running){a?.remove(),a=null;return}let o=`Exporting ${n.n} of ${n.total}`,s=n.starting?`starting engine…`:n.paused?`paused`:`${bp(n.etaMs)} left`;r.textContent=`${o} · ${s}`,i.max=n.total||1,i.value=n.finished,t&&!a&&(a=t.appendChild(document.createElement(`span`)),a.className=`badge`),a&&(a.textContent=`${n.n}/${n.total}`,a.setAttribute(`aria-label`,`${n.n} of ${n.total}`))};e.addEventListener(`click`,n),__.subscribe(o),setInterval(()=>{e.hidden||o()},500),o()}(document.getElementById(`export-pill`),cz.querySelector(`button[data-tab="export"]`),()=>{location.hash=W.ui.mode===`guided`?`#${_L}/export`:`#export`});var bz=``;async function xz(){let e=location.hash.slice(1);if(document.body.classList.remove(`is-onboarding`),e.startsWith(`p=`)){if(bz===e)return;bz=e;let t=W.ui.mode===`guided`?`${_L}/${W.ui.step}`:pz,n=await ez(e.slice(2));history.replaceState(null,``,`${location.pathname}${location.search}#${n?TL():t}`),bz=``,xz()}else if(e===`start`||!e&&!W.failed&&!W.projects().length){for(let e of cz.querySelectorAll(`button`))e.setAttribute(`aria-selected`,`false`);uz.replaceChildren(),sR(uz,e=>{location.hash=`#`+e})}else e===`settings`?hz():xL(e)?_z(function(e){let t=/^guided\/(\w+)$/.exec(e);return t&&rd.includes(t[1])?t[1]:null}(e)??W.ui.step):fz(e||`workshop`)}xz(),addEventListener(`hashchange`,()=>void xz()),W.onRemote(e=>{if(!e||document.querySelector(`dialog[open]`)||!(location.hash===`#preview`||uz.querySelector(`.ws-cols, .step-bins`)))return;let t=uz.querySelector(`#bin-name[data-typed]`)?.value;xz();let n=uz.querySelector(`#bin-name`);t!==void 0&&n&&(n.value=t,n.dispatchEvent(new Event(`input`)))});var Sz=document.getElementById(`engine`),Cz=`loading`,wz=setInterval(()=>{let e=oz.generator?`ready`:oz.setupError?`failed:${oz.setupError}`:`loading`;if(e!==Cz){if(Cz=e,oz.generator){Sz.textContent=`Engine ready · generator ${oz.generator.slice(0,7)}`,Sz.classList.add(`is-ready`);let e=document.getElementById(`engine-foot`);e&&(e.textContent=` · ${Sz.textContent}`),clearInterval(wz)}else oz.setupError?(Sz.classList.remove(`is-ready`),Sz.textContent=`Engine failed to load: ${oz.setupError}. Retry a bin to try again, or reload the page.`):Sz.textContent=`Loading engine…`}},250);window.sortimo={client:oz,toDefines:_e,cardDefines:ye,DEFAULT_BIN:R,store:W,canStack:p,autoCache:{size:ea},plan:{stats:li,onPage:xi,planFor:mi,probeFor:hi,fitNow:ni,fitFor:gi,limitsNow:ci,fitSpec:bs}};export{g as $,vh as A,fo as B,C9 as C,g3 as D,d7 as E,bl as F,tt as G,fa as H,U as I,ie as J,nt as K,os as L,Ed as M,lf as N,Y as O,W as P,u as Q,io as R,eC as S,hx as T,pa as U,bo as V,st as W,m as X,f as Y,l as Z,bb as _,C8 as a,xb as b,nC as c,l5 as d,t as et,SS as f,c5 as g,eS as h,vC as i,hm as j,X as k,u7 as l,Cx as m,xk as n,r as nt,c8 as o,i5 as p,V as q,T4 as r,_b as s,aA as t,n as tt,b9 as u,T3 as v,mC as w,w9 as x,b8 as y,So as z};