import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, BarChart3, Boxes, Calculator, Check, ChevronDown, CircleHelp, Clipboard, Clock3, Copy, Gauge, MapPin, PackageCheck, PackageSearch, Radio, RefreshCw, Route, ShieldAlert, ShieldCheck, Sparkles, Truck, Upload, Wallet, X, Zap } from 'lucide-react';
import './index.css';
import './import.css';

const products=[
 {id:'organizer',name:'Organizador modular de cocina',category:'Hogar · almacenamiento',cost:8.4,price:24.9,stock:42,code:'OM',tone:'mint'},
 {id:'lamp',name:'Lámpara portátil recargable',category:'Hogar · iluminación',cost:11.2,price:32.9,stock:18,code:'LP',tone:'lilac'},
 {id:'massager',name:'Masajeador compacto',category:'Bienestar · cuidado',cost:13.8,price:34.9,stock:9,code:'MC',tone:'peach'}
];
const cities=[
 {name:'Guayaquil',factor:1,rate:78,days:'1–2 días'},
 {name:'Cuenca',factor:1.12,rate:73,days:'2–3 días'},
 {name:'Manta',factor:1.08,rate:75,days:'2–3 días'},
 {name:'Loja',factor:1.2,rate:69,days:'3–4 días'}
];
const carriers=[
 {name:'Andes Express',code:'AE',base:3.25,days:2,lift:3,tone:'green'},
 {name:'Ruta Sur',code:'RS',base:2.85,days:3,lift:-1,tone:'blue'},
 {name:'Flash Cargo',code:'FC',base:4.1,days:1,lift:6,tone:'amber'}
];
const initial={sale:24.9,cost:8.4,ads:2.8,fee:3.5,returns:3.25,rate:78,city:'Guayaquil',batch:100};
const cash=n=>new Intl.NumberFormat('es-EC',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(Number(n)||0);
const pct=n=>Math.round(Number(n)||0)+'%';
function calculate(v,freight,rate){
 const p=Number(rate)/100,won=Number(v.sale)-Number(v.cost)-freight-Number(v.ads)-Number(v.sale)*Number(v.fee)/100,lost=-freight-Number(v.returns)-Number(v.ads);
 const expected=p*won+(1-p)*lost,breakeven=won<=lost?100:Math.min(100,Math.max(0,-lost/(won-lost)*100)),n=Number(v.batch);
 return {won,lost,expected,breakeven,total:expected*n,delivered:n*p,failed:n*(1-p),failureCost:n*(1-p)*(freight+Number(v.returns)+Number(v.ads))};
}
function simulate(v,freight,rate){
 let seed=Math.round((Number(v.sale)*73+freight*113+rate*997)*1000)>>>0;
 const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const rows=[],n=Number(v.batch),p=Number(rate)/100;
 for(let i=0;i<260;i++){let delivered=0;for(let j=0;j<n;j++)if(random()<p)delivered++;
  rows.push({delivered,profit:delivered*(Number(v.sale)-Number(v.cost)-freight-Number(v.ads)-Number(v.sale)*Number(v.fee)/100)+(n-delivered)*(-freight-Number(v.returns)-Number(v.ads))});
 }
 rows.sort((a,b)=>a.profit-b.profit);return {low:rows[26],high:rows[233],rows};
}
function historyFromStorage(){try{return JSON.parse(localStorage.getItem('ruta-lista-history')||'[]')}catch{return[]}}
function App(){
 const [view,setView]=useState('simulator'),[productId,setProductId]=useState('organizer'),[v,setV]=useState(initial),[carrierName,setCarrierName]=useState('Andes Express');
 const [dataSource,setDataSource]=useState('demo'),[manualFreight,setManualFreight]=useState(null),[importText,setImportText]=useState(''),[showImport,setShowImport]=useState(false);
 const [importedName,setImportedName]=useState(''),[importedStock,setImportedStock]=useState(null),[importedDays,setImportedDays]=useState(null),[importedCarrier,setImportedCarrier]=useState(''),[saved,setSaved]=useState(historyFromStorage),[toast,setToast]=useState('');
 const product=products.find(x=>x.id===productId)||products[0],city=cities.find(x=>x.name===v.city)||cities[0],carrier=carriers.find(x=>x.name===carrierName)||carriers[0];
 const freight=dataSource==='mcp'&&manualFreight!==null?manualFreight:carrier.base*city.factor;
 const result=useMemo(()=>calculate(v,freight,v.rate),[v,freight]),range=useMemo(()=>simulate(v,freight,v.rate),[v,freight]);
 const options=carriers.map(c=>{const f=c.base*city.factor,r=Math.max(40,Math.min(96,city.rate+c.lift));return {...c,freight:f,rate:r,calc:calculate(v,f,r)}}).sort((a,b)=>b.calc.expected-a.calc.expected);
 useEffect(()=>localStorage.setItem('ruta-lista-history',JSON.stringify(saved)),[saved]);
 const update=(key,value)=>setV(old=>({...old,[key]:value}));
 const notify=message=>{setToast(message);setTimeout(()=>setToast(''),2600)};
 function chooseProduct(id){const selected=products.find(p=>p.id===id);setProductId(id);if(dataSource==='demo')setV(old=>({...old,sale:selected.price,cost:selected.cost}))}
 async function copyPrompt(){
  const prompt='Usa el MCP oficial de Dropi en modo solo lectura. Busca “'+product.name+'” en mi catálogo y cotiza el envío a '+v.city+'. Devuélveme este JSON con valores reales: {"productName":"nombre exacto","productCost":0,"stock":0,"carrier":"transportadora","outboundShipping":0,"returnShipping":0,"estimatedDeliveryDays":0}. No consultes datos de compradores. No crees ni modifiques órdenes.';
  try{await navigator.clipboard.writeText(prompt);notify('Prompt copiado. Pégalo en tu chat con Dropi MCP.')}catch{setImportText(prompt);setShowImport(true)}
 }
 function importData(){
  try{
   const data=JSON.parse(importText.trim());
   setV(old=>({...old,cost:Number.isFinite(Number(data.productCost))?Number(data.productCost):old.cost,returns:Number.isFinite(Number(data.returnShipping))?Number(data.returnShipping):old.returns}));
   if(Number.isFinite(Number(data.outboundShipping)))setManualFreight(Number(data.outboundShipping));
   if(Number.isFinite(Number(data.stock)))setImportedStock(Number(data.stock));
   if(Number.isFinite(Number(data.estimatedDeliveryDays)))setImportedDays(Number(data.estimatedDeliveryDays));
   if(data.productName)setImportedName(String(data.productName));
   if(data.carrier){setImportedCarrier(String(data.carrier));setCarrierName(String(data.carrier))}
   setDataSource('mcp');setShowImport(false);notify('Importado manualmente. Revisa las cifras antes de usarlas.');
  }catch{notify('No pude leer el JSON. Pide al chat que responda con el formato indicado.')}
 }
 function saveScenario(){
  setSaved(old=>[{id:Date.now(),title:(importedName||product.name)+' · '+v.city,date:new Date().toLocaleDateString('es-EC',{day:'2-digit',month:'short'}),profit:result.total,rate:v.rate,freight,source:dataSource},...old].slice(0,10));
  notify('Escenario guardado en este navegador.');
 }
 const pass=result.expected>0&&v.rate>=result.breakeven+4&&(importedStock===null||importedStock>0);
 return <div className="app">
  <aside className="sidebar">
   <button className="brand" onClick={()=>setView('simulator')}><span className="brand-mark"><Route size={19}/></span><span><b>ruta<span>lista</span></b><small>DROPi OPS LAB</small></span></button>
   <div className="side-label">ESPACIO DE TRABAJO</div>
   <nav><Nav active={view==='simulator'} icon={<Gauge size={16}/>} label="Simulador" onClick={()=>setView('simulator')}/><Nav active={view==='impact'} icon={<BarChart3 size={16}/>} label="Impacto estimado" onClick={()=>setView('impact')}/><Nav active={view==='history'} icon={<Activity size={16}/>} label="Bitácora" count={saved.length} onClick={()=>setView('history')}/><Nav active={view==='method'} icon={<CircleHelp size={16}/>} label="Método y datos" onClick={()=>setView('method')}/></nav>
   <div className="side-spacer"/>
   <div className="side-status"><b><i className={dataSource==='mcp'?'connected':''}/>{dataSource==='mcp'?'IMPORTACIÓN MCP':'MODO DEMOSTRACIÓN'}</b><p>{dataSource==='mcp'?'Datos que pegaste desde el chat Dropi.':'Cifras de muestra; no consulta Dropi.'}</p><button onClick={()=>{setShowImport(true);setView('method')}}><Upload size={13}/> Importar datos MCP</button></div>
   <div className="side-user"><span>RL</span><div><b>Ruta Lista</b><small>Prototipo de hackatón</small></div><ChevronDown size={14}/></div>
  </aside>
  <main className="main">
   <header className="topbar"><div>Dropi Ops Lab <i>/</i> <b>{view==='simulator'?'Simulador':view==='impact'?'Impacto estimado':view==='history'?'Bitácora':'Método y datos'}</b></div><div className="top-actions"><span className="source-pill"><i className={dataSource==='mcp'?'connected':''}/>{dataSource==='mcp'?'DATOS IMPORTADOS':'ENTORNO SIMULADO'}</span><button className="square-button" title="Restablecer" onClick={()=>{setV(initial);setDataSource('demo');setManualFreight(null);setImportedName('');setImportedStock(null);setImportedDays(null);setImportedCarrier('');setCarrierName('Andes Express')}}><RefreshCw size={15}/></button></div></header>
   {view==='simulator'&&<>
    <section className="page-title"><div><div className="eyebrow"><Sparkles size={13}/> DECIDE ANTES DE DESPACHAR</div><h1>¿Este pedido <em>sí deja?</em></h1><p>Simula el costo real de una entrega y el golpe de una devolución antes de poner dinero en movimiento.</p></div><button className="button-dark" onClick={saveScenario}><Clipboard size={15}/> Guardar escenario</button></section>
    <div className="metrics"><Metric icon={<Wallet size={16}/>} label="Utilidad esperada / intento" value={cash(result.expected)} note="Incluye intentos fallidos" tone={result.expected>=0?'good':'bad'}/><Metric icon={<PackageCheck size={16}/>} label="Entregas estimadas" value={Math.round(result.delivered)+' de '+v.batch} note={'Tasa '+pct(v.rate)+' · supuesto editable'} tone="neutral"/><Metric icon={<ShieldAlert size={16}/>} label="Costo expuesto en fallidos" value={cash(result.failureCost)} note={Math.round(result.failed)+' intentos fallidos supuestos'} tone="warn"/></div>
    <div className="workspace"><div className="left-column">
     <section className="panel"><PanelHeader n="01" icon={<PackageSearch size={16}/>} title="El producto" description="Elige una ficha de ejemplo o usa cifras consultadas con MCP."/>
      {importedName&&<div className="import-badge"><Radio size={13}/> Producto importado: <b>{importedName}</b>{importedStock!==null&&<span> · stock {importedStock}</span>}</div>}
      <div className="product-grid">{products.map(p=><button key={p.id} className={'product-choice '+(productId===p.id?'selected':'')} onClick={()=>chooseProduct(p.id)}><span className={'product-icon '+p.tone}>{p.code}</span><span className="product-name"><b>{p.name}</b><small>{p.category}</small></span><span className="product-cost">{cash(p.cost)}<small>costo ref.</small></span></button>)}</div>
      <div className="fields three"><Field label="Precio de venta" value={v.sale} prefix="$" onChange={x=>update('sale',x)}/><Field label="Costo producto" value={v.cost} prefix="$" onChange={x=>update('cost',x)}/><Field label="Publicidad / pedido" value={v.ads} prefix="$" onChange={x=>update('ads',x)}/></div>
     </section>
     <section className="panel"><PanelHeader n="02" icon={<Route size={16}/>} title="La ruta" description="El flete cambia el margen; el tiempo y la tasa supuesta cambian el riesgo."/>
      <div className="route-line"><div className="place"><MapPin size={14}/><span><small>SALE DESDE</small><b>Quito, Ecuador</b></span><ChevronDown size={13}/></div><div className="route-path"><i/><i/><i/><ArrowRight size={14}/></div><label className="place"><MapPin size={14}/><span><small>DESTINO</small><select value={v.city} onChange={e=>{update('city',e.target.value);setDataSource('demo');setManualFreight(null)}}>{cities.map(c=><option key={c.name}>{c.name}</option>)}</select></span></label></div>
   <div className="carrier-heading"><div><b>Compara transportadoras</b><small>Ordenadas por utilidad esperada en este escenario</small></div><span>{dataSource==='mcp'?'1 MCP · RESTO DEMO':'TARIFAS DEMO'}</span></div>
   {dataSource==='mcp'&&manualFreight!==null&&<div className="mcp-quote"><span><Radio size={13}/></span><div><b>{importedCarrier||carrierName}</b><small>Tarifa de ida importada manualmente del chat MCP{importedDays!==null?' · '+importedDays+' días':''}</small></div><strong>{cash(manualFreight)}</strong></div>}
      <div className="carrier-list">{options.map((c,i)=><button key={c.name} className={'carrier-row '+(carrierName===c.name?'chosen':'')} onClick={()=>{setCarrierName(c.name);setDataSource('demo');setManualFreight(null)}}><span className={'carrier-logo '+c.tone}>{c.code}</span><span className="carrier-detail"><b>{c.name}{i===0&&<em>MEJOR MARGEN</em>}</b><small><Clock3 size={11}/> {c.days} día{c.days>1?'s':''} · entrega supuesta {pct(c.rate)}</small></span><span className="carrier-freight">{cash(c.freight)}<small>flete ida</small></span><span className={'carrier-margin '+(c.calc.expected<0?'negative':'')}>{cash(c.calc.expected)}<small>/ intento</small></span>{carrierName===c.name&&<i className="selected-mark"><Check size={10}/></i>}</button>)}</div>
      <div className="fields two"><Field label="Tasa de entrega supuesta" value={v.rate} suffix="%" onChange={x=>update('rate',Math.min(100,Math.max(0,Number(x))))} hint="Editable; no es una predicción de Dropi."/><Field label="Flete de retorno" value={v.returns} prefix="$" onChange={x=>update('returns',x)} hint="Ajusta al costo real de tu operación."/></div>
     </section>
     <section className="panel"><PanelHeader n="03" icon={<Calculator size={16}/>} title="Supuestos económicos" description="Personaliza el lote; la fórmula está visible."/><div className="fields three"><Field label="Pedidos del lote" value={v.batch} onChange={x=>update('batch',Math.min(5000,Math.max(1,Number(x))))} step="10"/><Field label="Comisión / cobro" value={v.fee} suffix="%" onChange={x=>update('fee',x)}/><div className="stock-box"><small>STOCK DEL ESCENARIO</small><b>{importedStock===null?product.stock+' unid. · muestra':importedStock+' unid. · importado'}</b><span>{(importedStock??product.stock)<10?'Bajo · verifica disponibilidad':'Disponible en este escenario'}</span></div></div><div className="inline-note"><CircleHelp size={13}/>Si el artículo vuelve al proveedor, asumimos que no pierdes su costo; sí contamos flete y publicidad.</div></section>
    </div>
    <aside className="right-column">
     <section className={'decision-card '+(pass?'pass':'review')}><div className="decision-header"><span>{pass?<ShieldCheck size={20}/>:<ShieldAlert size={20}/>}</span><small>LECTURA DEL ESCENARIO</small><b>{pass?'LISTO':'REVISAR'}</b></div><h2>{pass?'Ruta con margen.':'Falta validar.'}</h2><p>{pass?'Bajo estos supuestos, el lote deja contribución positiva y supera el punto de equilibrio.':'La utilidad es estrecha o está cerca del equilibrio. Ajusta precio, flete o campaña.'}</p><div className="lot-total"><small>UTILIDAD ESTIMADA DEL LOTE</small><strong>{cash(result.total)}</strong><span>{v.batch} intentos · {Math.round(result.delivered)} entregas supuestas</span></div><div className="breakeven"><div><span>Tasa mínima de equilibrio</span><b>{pct(result.breakeven)}</b></div><div className="progress"><span style={{width:Math.min(100,v.rate)+'%'}}/><i style={{left:Math.min(100,result.breakeven)+'%'}}/></div><small>La marca indica la tasa mínima para cubrir costos.</small></div><div className="unit-breakdown"><div><span><i className="dot delivered"/>Pedido entregado</span><b>{cash(result.won)}</b></div><div><span><i className="dot failed"/>Pedido fallido</span><b className="negative">{cash(result.lost)}</b></div></div></section>
     <section className="panel forecast"><div className="forecast-title"><b><Activity size={14}/> Rango probable</b><span>260 LOTES SIMULADOS</span></div><p>Variación entre lotes del mismo tamaño y con la tasa que elegiste.</p><div className="forecast-range"><div><small>ESCENARIO 10%</small><b>{cash(range.low.profit)}</b><span>{range.low.delivered} entregas</span></div><ArrowRight size={13}/><div><small>ESCENARIO 90%</small><b>{cash(range.high.profit)}</b><span>{range.high.delivered} entregas</span></div></div><div className="histogram">{range.rows.filter((_,i)=>i%5===0).map((r,i)=><i key={i} style={{height:Math.max(8,10+(r.profit-range.low.profit)/Math.max(1,range.high.profit-range.low.profit)*40)+'px'}}/>)}</div><div className="histogram-caption"><span>Más pérdida</span><span>Más utilidad</span></div><div className="caveat"><ShieldAlert size={12}/>No predice ventas reales: ilustra variación bajo tu supuesto.</div></section>
     <section className="mcp-bridge"><span><Zap size={15}/></span><div><b>¿Quieres usar datos de tu cuenta?</b><p>Consulta en tu chat MCP y pega el JSON aquí.</p></div><button onClick={()=>{setShowImport(true);setView('method')}}><ArrowRight size={16}/></button></section>
     {dataSource==='mcp'&&<div className="import-confirm"><BadgeCheck size={13}/>Importado manualmente. Esta app no está conectada a Dropi.{importedDays!==null?' · '+importedDays+' días':''}</div>}
    </aside></div>
   </>}
   {view==='impact'&&<section className="subpage"><PageHeading eyebrow="IMPACTO, NO VANIDAD" title={<>La métrica es <em>entrega neta.</em></>} text="El contador de órdenes no cubre el flete de retorno. Mira qué sobrevive a la ruta." action={<button className="button-dark" onClick={()=>setView('simulator')}><ArrowRight size={15}/> Volver al simulador</button>}/><div className="impact-hero"><small>CONTRIBUCIÓN ESPERADA DEL LOTE</small><strong>{cash(result.total)}</strong><p>{v.batch} intentos · {Math.round(result.delivered)} entregas esperadas · {cash(result.failureCost)} expuestos en fallidos</p><PackageCheck size={45}/></div><div className="impact-cards"><Impact title="Contribución por entrega" value={cash(result.won)} text="Venta menos producto, flete, publicidad y comisión." icon={<ArrowUpRight size={17}/>}/><Impact title="Costo por no entregar" value={cash(result.lost)} text="Flete de ida, retorno y publicidad del intento fallido." icon={<ArrowDownRight size={17}/>}/><Impact title="Tasa de equilibrio" value={pct(result.breakeven)} text="Debajo de esta tasa, el lote esperado queda en pérdida." icon={<Gauge size={17}/>}/></div><section className="panel table-panel"><PanelHeader n="04" icon={<Activity size={16}/>} title="Tres futuros para el mismo lote" description="Misma oferta y ruta; cambia solo la tasa supuesta."/><div className="scenario-table"><div className="scenario-row headings"><span>ESCENARIO</span><span>TASA</span><span>ENTREGADOS</span><span>UTILIDAD ESPERADA</span><span>LECTURA</span></div>{[{label:'Caída de conversión',rate:Math.max(10,v.rate-10)},{label:'Tu supuesto actual',rate:v.rate},{label:'Mejora de confirmación',rate:Math.min(99,v.rate+8)}].map((s,i)=>{const r=calculate(v,freight,s.rate),ok=r.expected>0&&s.rate>r.breakeven;return <div className="scenario-row" key={s.label}><b>0{i+1} · {s.label}</b><span>{pct(s.rate)}</span><span>{Math.round(v.batch*s.rate/100)} / {v.batch}</span><strong className={r.total>=0?'positive':'negative'}>{cash(r.total)}</strong><span><i className={ok?'signal-ok':'signal-risk'}/>{ok?'Margen positivo':'Zona de riesgo'}</span></div>})}</div></section><p className="footnote"><CircleHelp size={13}/>Escenarios hipotéticos; no son datos históricos ni promesas de rendimiento.</p></section>}
   {view==='history'&&<section className="subpage"><PageHeading eyebrow="TU BITÁCORA" title={<>Decisiones que <em>quedan.</em></>} text="Guarda alternativas de producto y ruta para comparar sin rehacer tus números." action={<button className="button-dark" onClick={()=>setView('simulator')}><Calculator size={15}/> Nuevo escenario</button>}/>{saved.length===0?<div className="panel empty-state"><Clipboard size={25}/><h2>Tu bitácora empieza aquí</h2><p>Guarda un escenario. Se conserva solo en este navegador.</p><button className="button-dark" onClick={()=>setView('simulator')}>Armar escenario <ArrowRight size={14}/></button></div>:<div className="history-list">{saved.map((h,i)=><article className="panel history-row" key={h.id}><b className="history-index">0{i+1}</b><div className="history-name"><b>{h.title}</b><small>{h.date} · {h.source==='mcp'?'cifras importadas':'supuestos demo'}</small></div><Stat label="UTILIDAD DEL LOTE" value={cash(h.profit)}/><Stat label="TASA DE ENTREGA" value={pct(h.rate)}/><Stat label="FLETE IDA" value={cash(h.freight)}/><button className="square-button" onClick={()=>setSaved(old=>old.filter(x=>x.id!==h.id))}><X size={14}/></button></article>)}</div>}<div className="local-note"><ShieldCheck size={14}/>Escenarios almacenados en este navegador, no se envían a ningún servidor.</div></section>}
   {view==='method'&&<section className="subpage"><PageHeading eyebrow="TRANSPARENCIA POR DISEÑO" title={<>Datos claros. <em>Decisión tuya.</em></>} text="La app separa las cifras de ejemplo de los datos que tú importas manualmente." action={<button className="button-dark" onClick={()=>setShowImport(!showImport)}><Upload size={15}/> Importar respuesta MCP</button>}/>{showImport&&<section className="panel importer"><div className="importer-head"><div><div className="eyebrow"><Radio size={12}/> PUENTE MANUAL AL MCP</div><h2>Pega la respuesta JSON</h2><p>La app no inicia sesión ni llama a Dropi. Copia el prompt, ejecútalo en tu chat conectado y pega aquí el resultado.</p></div><button className="square-button" onClick={()=>setShowImport(false)}><X size={14}/></button></div><textarea value={importText} onChange={e=>setImportText(e.target.value)} rows="5" placeholder={'{"productName":"...","productCost":0,"stock":0,"carrier":"...","outboundShipping":0,"returnShipping":0,"estimatedDeliveryDays":0}'}/><div className="import-buttons"><button className="button-light" onClick={copyPrompt}><Copy size={14}/> Copiar prompt MCP</button><button className="button-dark" onClick={importData}><Upload size={14}/> Importar cifras</button></div></section>}<div className="method-cards"><Method number="01" icon={<Boxes size={18}/>} title="Producto disponible" text="Catálogo y stock se consultan con MCP. La demo usa muestras o valores que pegues manualmente." label="Muestra local"/><Method number="02" icon={<Truck size={18}/>} title="Flete de ida y retorno" text="El flete afecta todo intento; los fallidos suman el supuesto de retorno." label="Demo o importación"/><Method number="03" icon={<Wallet size={18}/>} title="Contribución ponderada" text="Pondera margen entregado y costo fallido con la tasa editable del escenario." label="Fórmula reproducible"/></div><section className="panel formula-card"><div><Calculator size={16}/><span><b>La cuenta que manda</b><small>Contribución esperada por intento</small></span></div><strong>Tasa de entrega × contribución entregada + (1 − tasa) × contribución fallida</strong><p>Entregado: venta menos producto, flete, publicidad y comisión. Fallido: flete de ida, retorno y publicidad. Se supone que el producto retorna al proveedor.</p></section><section className="panel privacy-card"><ShieldCheck size={18}/><div><b>Privacidad y control</b><p>No mostramos datos de compradores ni credenciales, y no creamos pedidos. Las cifras pegadas quedan en el navegador.</p></div></section><section className="panel safety-card"><div><b>Conecta el MCP dentro de tu asistente</b><p>La autorización de ChatGPT no se comparte con esta página. Consulta en el chat oficial y pega solo los datos necesarios.</p></div><a href="https://dropi.co/funcionalidades/mcp" target="_blank" rel="noreferrer">Guía MCP de Dropi <ArrowRight size={13}/></a></section></section>}
   <footer><span>RUTA LISTA <i>·</i> PROTOTIPO PARA HACKATÓN</span><span>Sin creación de órdenes <i>·</i> {dataSource==='mcp'?'Importación manual MCP':'Datos de muestra'}</span></footer>
  </main>{toast&&<div className="toast"><Check size={14}/>{toast}</div>}
 </div>;
}
function Nav({active,icon,label,count,onClick}){return <button className={'nav-link '+(active?'active':'')} onClick={onClick}>{icon}{label}{count!==undefined&&<small>{count}</small>}</button>}
function PanelHeader({n,icon,title,description}){return <div className="panel-header"><span>{n}</span><i>{icon}</i><div><b>{title}</b><small>{description}</small></div></div>}
function Metric({icon,label,value,note,tone}){return <article className={'metric '+tone}><i>{icon}</i><small>{label}</small><b>{value}</b><span>{note}</span></article>}
function Field({label,value,onChange,prefix,suffix,hint,step}){return <label className="field"><small>{label}</small><span>{prefix&&<i>{prefix}</i>}<input type="number" value={value} step={step||'0.1'} onChange={e=>onChange(e.target.value)}/>{suffix&&<i>{suffix}</i>}</span>{hint&&<em>{hint}</em>}</label>}
function PageHeading({eyebrow,title,text,action}){return <div className="page-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{text}</p></div>{action}</div>}
function Impact({title,value,text,icon}){return <article className="panel impact-card"><i>{icon}</i><small>{title}</small><b>{value}</b><p>{text}</p></article>}
function Stat({label,value}){return <div className="stat"><small>{label}</small><b>{value}</b></div>}
function Method({number,icon,title,text,label}){return <article className="panel method-card"><small>{number}</small><i>{icon}</i><b>{title}</b><p>{text}</p><span><i/> {label}</span></article>}
export default App;
