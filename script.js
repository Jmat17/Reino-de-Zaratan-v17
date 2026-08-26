
const SUPABASE_URL="https://wqlcydprqjmlpnsdgcmd.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_EsvPNKSgV8MO3_Q3FozpvA_vcXJgvse";
const zaratanDB=(window.supabase&&window.supabase.createClient)?window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY):null;
function normalizeParticipantName(v){return (v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase().replace(/\s+/g," ")}
async function getParticipant(name){if(!zaratanDB)return null;const {data,error}=await zaratanDB.from("participantes").select("id,nombre,nombre_normalizado,faccion,creado_en").eq("nombre_normalizado",normalizeParticipantName(name)).maybeSingle();if(error)throw error;return data}
async function getFactionCounts(){const c={nobleza:0,guerreros:0,gremios:0,vulgo:0};if(!zaratanDB)return c;const {data,error}=await zaratanDB.from("participantes").select("faccion");if(error)throw error;(data||[]).forEach(r=>{if(r.faccion in c)c[r.faccion]++});return c}
async function balancedFactionKey(){const c=await getFactionCounts(),m=Math.min(...Object.values(c)),opts=Object.keys(c).filter(k=>c[k]===m);return opts[Math.floor(Math.random()*opts.length)]}
async function createParticipant(name,key){if(!zaratanDB)throw new Error("Supabase no disponible");const {data,error}=await zaratanDB.from("participantes").insert({nombre:name.trim(),nombre_normalizado:normalizeParticipantName(name),faccion:key}).select("id,nombre,faccion,creado_en").single();if(error)throw error;return data}
async function getFactionMembers(key){if(!zaratanDB)return [];const {data,error}=await zaratanDB.from("participantes").select("nombre,creado_en").eq("faccion",key).order("creado_en",{ascending:true});if(error)throw error;return data||[]}
function factionByKey(key){return factions.find(f=>f.key===key)||null}
function rememberParticipant(row){if(row)localStorage.setItem("zaratan_participant",JSON.stringify({nombre:row.nombre,faccion:row.faccion}))}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[ch]))}

const app=document.getElementById("app");
let guestName="", step=0, assignedFaction=null;
const factions=[
 {key:"nobleza",title:"Nobleza",name:"Los Altos Linajes de Zaratán",img:"nobleza.png",motto:"La sangre manda. El resto obedece."},
 {key:"guerreros",title:"Guerreros",name:"La Hueste de Zaratán",img:"guerreros.png",motto:"Donde no alcance la razón, llegará el acero."},
 {key:"gremios",title:"Gremios",name:"El Consorcio de Zaratán",img:"gremios.png",motto:"Nada se pierde si puede venderse."},
 {key:"vulgo",title:"Vulgo",name:"Los Mundanos de Zaratán",img:"vulgo.png",motto:"De la tierra vivimos. Y vosotros también."}
];
function shell(content,back=false){app.innerHTML=`${back?`<button class="back" onclick="render(${Math.max(0,step-1)})">← Volver</button>`:""}${content}`}
function render(n){
 step=n;
 if(n===0)shell(`<section class="stage"><div class="layout hero"><div class="crest-wrap"><img class="crest" src="reino.png"></div><div><div class="kicker">Año del Señor · 1295</div><h1 class="title">El Reino de Zaratán</h1><p class="lead">Bienvenido, invitado. Antes de cruzar las puertas del Reino, debemos saber quién eres para que el Destino pueda encontrarte.</p><div class="form"><input id="nameInput" placeholder="Escribe tu nombre real o personaje"><button onclick="identify()">Identificarme ante el Reino</button></div><div class="meta">26 de septiembre de 2026 · 17:00 · Finca Zaratán</div></div></div></section>`);
 else if(n===1)shell(`<section class="stage"><div class="parchment"><div class="kicker">I · Año del Señor de 1295</div><h2>Un Reino entre tierra y mar</h2><p>Entre montañas, campos y viejos caminos se alza Zaratán: tierra de antiguas costumbres, grandes linajes y gentes de dudosa reputación.</p><p>En estas tierras conviven castellanos del interior y mujeres del mar. Campo, montaña y costa bajo una misma Corona.</p><p class="quote">Conviven quizá sea una palabra demasiado generosa.</p><button onclick="render(2)">Continuar las crónicas</button></div></section>`,true);
 else if(n===2)shell(`<section class="stage"><div class="parchment"><div class="kicker">II · XXXI inviernos</div><h2>Su Majestad Javier IV</h2><p>De la antiquísima dinastía Travesedo Garcigrande, una estirpe de alta alcurnia desde hace miles de generaciones. Nacieron bien. Siempre gobernaron. Y así seguirá siendo.</p><p>Javier IV es un rey bondadoso, querido por sus súbditos, bailarín infatigable y hombre de extraordinaria resistencia a determinadas bebidas fermentadas.</p><p>Contra toda esperanza ha sobrevivido ya a <strong>treinta y un inviernos</strong>.</p><p>En un día impar, y bajo una inspiración considerablemente vínica, tomó una decisión de Estado:</p><p class="quote">Habrá Grandes Juegos.</p><button onclick="render(3)">Leer el decreto real</button></div></section>`,true);
 else if(n===3)shell(`<section class="stage"><div class="parchment"><div class="kicker">III · Por orden de la Corona</div><h2>Los Grandes Juegos</h2><p>Con motivo del XXXI invierno de Javier IV, todos los habitantes del Reino quedan convocados a demostrar su valía.</p><p style="text-align:center;font-size:28px">🏹 Tiro con arco · ⚔️ Esgrima · 🐎 Justa</p><p>Cada súbdito habrá de participar en las tres pruebas para llenar de orgullo a su facción.</p><p class="quote">La gloria individual será recordada. La humillación de una facción entera, mucho más.</p><button onclick="render(4)">Conocer las cuatro facciones</button></div></section>`,true);
 else if(n===4)shell(`<section class="stage"><div class="layout" style="text-align:center"><div><div class="kicker">IV · Un Reino dividido</div><h2 class="destiny-title">Las cuatro facciones</h2><p class="destiny-sub">Todos afirman sostener el Reino. Y todos se odian por naturaleza.</p></div><div class="faction-grid">${factions.map(f=>`<article class="faction-card ${f.key}"><div class="faction-art"><img class="faction-img" src="${f.img}"></div><h3>${f.name}</h3><p>«${f.motto}»</p></article>`).join("")}</div><button class="judge-btn" onclick="render(5)">Acudir al Juicio del Destino</button></div></section>`,true);
 else if(n===5)shell(`<section class="stage"><div class="destiny-layout"><div><div class="kicker">V · Antigua tradición de Zaratán</div><h2 class="destiny-title">El Juicio del Destino</h2><p class="destiny-sub">Olvida quién eras. Este juicio cambia tu estrella y coloca a cada cual en su lugar.</p></div><div class="destiny-grid">${factions.map((f,i)=>`<div class="destiny-item"><img src="${f.img}"><div class="destiny-label">${f.title}</div></div>`).join("")}</div><button class="judge-btn" id="judgeButton" onclick="judge()">Someterme al Juicio del Destino</button></div></section>`,true);
}
async function identify(){
 const input=document.getElementById("nameInput"),v=input.value.trim();if(!v)return;
 guestName=v; input.disabled=true;
 try{const existing=await getParticipant(v);if(existing){assignedFaction=factionByKey(existing.faccion);guestName=existing.nombre;rememberParticipant(existing);showHome();return}}
 catch(e){console.error("Consulta del Reino:",e)}
 input.disabled=false;render(1)
}
async function judge(){
 const btn=document.getElementById("judgeButton");btn.disabled=true;
 let winner=Math.floor(Math.random()*factions.length);
 try{const key=await balancedFactionKey();const idx=factions.findIndex(f=>f.key===key);if(idx>=0)winner=idx}catch(e){console.error("Equilibrio de facciones:",e)}
 const items=[...document.querySelectorAll(".destiny-item")];
 let i=0,t=0;const delays=[110,100,95,90,85,80,75,70,70,74,82,92,105,120,140,165,195,230,275,330,390];
 function tick(){items.forEach(x=>x.classList.remove("active"));items[i].classList.add("active");i=(i+1)%4;const d=delays[Math.min(t,delays.length-1)];t++;if(t<delays.length)setTimeout(tick,d);else setTimeout(async()=>{assignedFaction=factions[winner];try{const saved=await createParticipant(guestName,assignedFaction.key);rememberParticipant(saved)}catch(e){console.error("Registro del Reino:",e);try{const existing=await getParticipant(guestName);if(existing){assignedFaction=factionByKey(existing.faccion);rememberParticipant(existing)}}catch(_){}}showResult(assignedFaction)},700)}
 tick()
}
function showResult(f){shell(`<section class="stage"><div class="result"><div class="result-crest"><img src="${f.img}"></div><div class="result-copy"><div class="kicker" style="color:#775320">El Destino ha hablado</div><h2>${guestName||"Súbdito"},</h2><p style="font-size:22px">desde este día perteneces a</p><div class="faction-name">${f.name}</div><div class="motto">«${f.motto}»</div><p style="font-size:20px">Su gloria será la tuya. Y su vergüenza, probablemente también.</p><button onclick="enterKingdom()">Entrar en el Reino</button></div></div></section>`)}
function enterKingdom(){showHome()}
function factionWelcome(key){if(key==="nobleza")return "La Corona agradece vuestra distinguida presencia. Procurad que los demás recuerden por qué existen los apellidos.";if(key==="guerreros")return "La Hueste ya conoce vuestro nombre. Que el acero haga el resto.";if(key==="gremios")return "El Consorcio os da la bienvenida. Nada de lo que veáis aquí es gratuito, aunque todavía no lo sepáis.";return "Ah. Tú otra vez. Bienvenido, Mundano. No toques nada que parezca caro."}
function showHome(){
 const f=assignedFaction||factions[0];
 shell(`<main class="kingdom-home"><header class="realm-topbar"><div class="realm-brand"><img src="reino.png"><span>El Reino de Zaratán</span></div><div class="realm-user"><b>${guestName||"Súbdito"}</b>${f.name}</div></header><section class="realm-main"><div class="realm-hero"><div class="realm-hero-crest"><img src="reino.png"></div><div class="realm-copy"><div class="eyebrow">Las puertas del Reino están abiertas</div><h1>Bienvenido a Zaratán</h1><p class="welcome">${factionWelcome(f.key)}</p><div class="countdown"><div class="count-box"><strong id="cd-days">--</strong><span>días</span></div><div class="count-box"><strong id="cd-hours">--</strong><span>horas</span></div><div class="count-box"><strong id="cd-minutes">--</strong><span>minutos</span></div><div class="count-box"><strong id="cd-seconds">--</strong><span>segundos</span></div></div><div class="event-line">26 de septiembre de 2026 · 17:00 · Finca Zaratán</div></div></div><div class="realm-grid"><article class="realm-card" onclick="openSection('reino')"><span class="icon">📜</span><h3>El Reino</h3><p>Crónicas, leyendas y verdades de dudosa fiabilidad.</p></article><article class="realm-card" onclick="openSection('facciones')"><span class="icon">🛡️</span><h3>Las Facciones</h3><p>Conoce a quienes sostienen el Reino.</p></article><article class="realm-card" onclick="openSection('juegos')"><span class="icon">⚔️</span><h3>Grandes Juegos</h3><p>Tiro con arco, esgrima y justa.</p></article><article class="realm-card" onclick="openSection('decretos')"><span class="icon">👑</span><h3>Decretos Reales</h3><p>Mandatos de Javier IV.</p></article></div></section><footer class="realm-footer"><span>Agri et Mare. Simul Unum.</span><span>Fideles in vino, fratres in vita.</span></footer>
    <button class="royal-chamber-entry" onclick="openRoyalChamber()">Cámara del Rey</button>
  </main>`);startCountdown()
}
function startCountdown(){const target=new Date("2026-09-26T17:00:00+02:00").getTime();function u(){const diff=Math.max(0,target-Date.now());if(!document.getElementById("cd-days"))return;document.getElementById("cd-days").textContent=Math.floor(diff/86400000);document.getElementById("cd-hours").textContent=String(Math.floor((diff%86400000)/3600000)).padStart(2,"0");document.getElementById("cd-minutes").textContent=String(Math.floor((diff%3600000)/60000)).padStart(2,"0");document.getElementById("cd-seconds").textContent=String(Math.floor((diff%60000)/1000)).padStart(2,"0")}u();clearInterval(window.__cd);window.__cd=setInterval(u,1000)}
function openSection(section){const f=assignedFaction||factions[0];const titles={reino:"El Reino",facciones:"Las Facciones",juegos:"Los Grandes Juegos",decretos:"Decretos Reales"};let body="";
 if(section==="reino")body=`
<div class="kingdom-story">

  <section class="story-block">
    <div class="manuscript-mark mark-landsea" aria-hidden="true">
      <svg viewBox="0 0 80 80">
        <path d="M39 67 C39 52 39 35 40 13 M40 23 C31 20 26 16 22 10 M40 32 C50 28 55 23 59 16 M39 43 C29 39 24 34 20 27 M39 53 C49 49 55 44 60 37"/>
        <path d="M10 61 C21 52 31 70 42 61 C53 52 63 70 72 61"/>
      </svg>
    </div>
    <div>
      <h3>Tierra y Mar — El origen de todo</h3>
      <p>Las crónicas sitúan el nacimiento del actual Reino de Zaratán en un acontecimiento mucho más importante que cualquier guerra, conquista o tratado: <strong>la unión de un campechano de tierra adentro y una norteña sardina llegada del mar</strong>.</p>
      <p>Nadie sabe con certeza si aquello comenzó por amor, por vino o por una combinación irresponsable de ambas cosas. Lo que sí sabemos es que de aquel <strong>desenlace amoroso y de desenfreno fiestero</strong> nació una unión entre Tierra y Mar que perdura hasta nuestros días.</p>
      <p>Generación tras generación, nuevas amistades, alianzas, romances y personajes de dudosa reputación fueron incorporándose al Reino. Tanto es así que <strong>buena parte de las relaciones que hoy unen a sus habitantes pueden rastrearse, de una forma u otra, hasta aquella improbable unión</strong>.</p>
      <p class="story-punch">Un campechano y una sardina.<br><strong>Y mirad hasta dónde ha llegado la cosa.</strong></p>
      <blockquote>Agri et Mare. Simul Unum.</blockquote>
    </div>
  </section>

  <section class="story-block">
    <div class="manuscript-mark mark-crown" aria-hidden="true">
      <svg viewBox="0 0 80 80">
        <path d="M15 55 L11 25 L29 40 L40 17 L51 40 L69 25 L65 55 Z"/>
        <path d="M16 61 C29 58 51 58 64 61"/>
      </svg>
    </div>
    <div>
      <h3>Javier IV — Treinta y un inviernos de resistencia</h3>
      <p>Sobre este Reino gobierna <strong>Su Majestad Javier IV, de la antiquísima dinastía Travesedo Garcigrande</strong>, una estirpe de alta alcurnia desde hace tantas generaciones que preguntar de dónde viene empieza a considerarse una falta de respeto.</p>
      <p>Javier IV es conocido por su generosidad, su extraordinaria capacidad para el baile y una estricta costumbre real: <strong>beber únicamente los días impares</strong>.</p>
      <p class="story-punch"><strong>Los días pares también bebe, pero por motivos de Estado.</strong></p>
      <p>Contra todo pronóstico médico, religioso y estadístico, Su Majestad ha alcanzado ya los <strong>XXXI inviernos</strong>. Y fue precisamente durante uno de esos días —nadie recuerda si par o impar y probablemente daba igual— cuando decidió que semejante hazaña debía celebrarse como corresponde.</p>
      <p>Con vino, competición, violencia moderadamente controlada y los <strong>Grandes Juegos de Zaratán</strong>.</p>
    </div>
  </section>

  <section class="story-block">
    <div class="manuscript-mark mark-fish" aria-hidden="true">
      <svg viewBox="0 0 80 80">
        <path d="M18 40 C28 24 51 24 63 40 C51 56 28 56 18 40 Z"/>
        <path d="M18 40 L7 27 L9 40 L7 53 Z"/>
        <circle cx="54" cy="36" r="2.2"/>
        <path d="M28 40 C36 35 43 35 50 40 C43 45 36 45 28 40"/>
      </svg>
    </div>
    <div>
      <h3>Las mujeres de Sancti Emeterii</h3>
      <p>Al norte se encuentran las tierras costeras de <strong>Sancti Emeterii</strong>, hogar de unas mujeres conocidas popularmente como <strong>santanderinas</strong>.</p>
      <p>Por su estrecha relación con el mar, su procedencia norteña y razones que nadie ha considerado necesario documentar demasiado, en Zaratán también se las conoce cariñosamente como <strong>las sardinas</strong>.</p>
      <p>Las crónicas aseguran que sus legendarios <strong>Cantos de la Sardina</strong> son capaces de embelesar incluso al más fiero de los guerreros.</p>
      <p class="story-punch">Algunos estudiosos sostienen que el efecto no procede realmente del canto.<br><strong>Sino de todo lo que ha ocurrido antes de ponerse a cantar.</strong></p>
    </div>
  </section>

  <section class="story-block rumours-block">
    <div class="manuscript-mark mark-star" aria-hidden="true">
      <svg viewBox="0 0 80 80">
        <path d="M40 8 L47 31 L70 40 L47 49 L40 72 L33 49 L10 40 L33 31 Z"/>
        <circle cx="40" cy="40" r="7"/>
      </svg>
    </div>
    <div>
      <h3>Rumores y leyendas de Zaratán</h3>
      <p>Las tabernas del Reino llevan semanas agitadas. A medida que se acercan los Grandes Juegos, mercaderes, campesinos y borrachos aseguran conocer la verdadera identidad de algunos de los participantes.</p>

      <div class="rumour">
        <h4>El último trabajo de Hércules</h4>
        <p>Se dice que entre los convocados camina un hombre con la fuerza y el cuerpo del mismísimo Hércules. Algunos aseguran que los doce trabajos que cuentan los antiguos están incompletos y que existe uno más, deliberadamente ocultado de las crónicas: <strong>sobrevivir a los Grandes Juegos de Zaratán y al banquete posterior</strong>. Hasta ahora ningún historiador ha conseguido explicar cuál de las dos partes entraña mayor dificultad.</p>
      </div>

      <div class="rumour">
        <h4>El heredero de Montefuerte</h4>
        <p>Otro rumor afirma que entre los presentes se oculta el legítimo heredero del <strong>Condado de Montefuerte</strong>, el más poderoso y respetado de los grandes señoríos del Reino. Su identidad jamás ha sido revelada. Hay quien asegura que espera el momento adecuado para reclamar su herencia. Otros sostienen que simplemente espera a que alguien pague la siguiente ronda.</p>
        <p>La Casa de Montefuerte no ha realizado declaraciones. <strong>La Corona tampoco, aunque sabe perfectamente más de lo que cuenta.</strong></p>
      </div>

      <div class="rumour">
        <h4>La sangre de Sombra Gris</h4>
        <p>Viejas historias hablan también de un participante por cuyas venas correría la sangre del mismísimo <strong>Sombra Gris</strong>. Nadie sabe exactamente quién fue Sombra Gris, qué hizo o por qué habría de importarnos. Esto, lejos de perjudicar la leyenda, ha conseguido que cada año sea considerablemente mejor.</p>
      </div>

      <div class="rumour">
        <h4>El hijo del Dios del Vino</h4>
        <p>Más preocupante resulta el caso de cierto habitante cuyo organismo presenta una concentración de taninos incompatible con la vida humana. Médicos y alquimistas han abandonado toda explicación científica. Los sacerdotes trabajan ya con otra hipótesis: <strong>que sea hijo bastardo del mismísimo Dios del Vino</strong>.</p>
        <p>Los taberneros de Zaratán consideran que existen pruebas más que suficientes.</p>
      </div>

      <div class="rumour">
        <h4>Las dos escuelas del Consorcio</h4>
        <p>Entre los habitantes de Zaratán existen dos formas radicalmente opuestas de entender la riqueza.</p>
        <p>Los primeros son capaces de atravesar medio Reino para adquirir el último invento de un mercader, aunque <strong>no sepan qué es, para qué sirve ni posean ya espacio donde guardarlo</strong>. Si algo acaba de salir al mercado, lo necesitan. Si además es caro, probablemente necesiten dos.</p>
        <p>Frente a ellos se encuentra una antigua orden de individuos que consideran <strong>gastar una moneda un fracaso personal</strong>. Son capaces de observar durante horas cómo sus compañeros abandonan comida sobre una mesa esperando pacientemente el momento de actuar.</p>
        <p>Un trozo de pan abandonado. Una croqueta sin dueño. Las últimas patatas de un plato ajeno. Sobras que cualquier hombre razonable consideraría terminadas.</p>
        <p class="story-punch"><strong>Para ellos no son restos. Son oportunidades.</strong></p>
        <p>Las crónicas aseguran incluso que alguno ha llegado a abandonar una celebración con provisiones suficientes para afrontar un invierno particularmente duro.</p>
        <p>Ambos grupos se desprecian profundamente. Y, sin embargo, ambos pertenecen al <strong>Consorcio de Zaratán</strong>.</p>
        <blockquote>Nada se pierde si puede venderse. Y, aparentemente, tampoco si puede meterse en un táper.</blockquote>
      </div>

      <div class="chronicle-verdict">
        <p>La Corona ha investigado todos estos rumores con el rigor habitual.</p>
        <p><strong>Es decir, ninguno.</strong></p>
      </div>
    </div>
  </section>
</div>`;
 else if(section==="facciones")body=`
<div class="factions-hub">
  <p class="factions-intro">Cuatro facciones sostienen Zaratán. Las cuatro consideran que, sin ellas, el Reino se derrumbaría antes de la siguiente comida.</p>
  <div class="factions-selector">
    ${factions.map(f=>`<button class="faction-choice ${f.key}" onclick="showFactionDetail('${f.key}')"><img src="${f.img}" alt="${f.name}"><span>${f.name}</span>
        <small class="faction-class">${{nobleza:"Nobleza",guerreros:"Guerreros",gremios:"Gremios",vulgo:"Vulgo"}[f.key]}</small></button>`).join("")}
  </div>
  <div class="faction-hint">Elige un estandarte para conocer a sus gentes.</div>
</div>`;
 else if(section==="juegos")body=`
<div class="games-page">
  <p class="games-intro">Los Grandes Juegos decidirán qué facción merece presumir durante el resto de la noche y cuál tendrá que soportar las consecuencias de su mediocridad.</p>

  <section class="game-feature">
    <div class="game-number">I</div>
    <div class="game-content">
      <div class="game-kicker">Precisión · Individual</div>
      <h3>Tiro con arco</h3>
      <p>Cada participante dispondrá de <strong>tres disparos</strong>. Cada impacto otorgará puntos tanto al arquero como a su facción.</p>
      <div class="game-rules">
        <div><strong>Participación</strong><span>Todo el mundo.</span></div>
        <div><strong>Puntuación</strong><span>Se normalizará para que todos los resultados sean comparables.</span></div>
        <div><strong>Clasificación</strong><span>Los tres mejores recibirán premio individual y todos los puntos sumarán para la facción.</span></div>
      </div>
      <p class="game-note">Aquí no gana quien más grita antes de disparar. Aunque probablemente lo haga igualmente.</p>
    </div>
  </section>

  <section class="game-feature">
    <div class="game-number">II</div>
    <div class="game-content">
      <div class="game-kicker">Combate · Eliminatoria individual</div>
      <h3>Esgrima</h3>
      <p>Los contendientes se enfrentarán en un <strong>torneo eliminatorio</strong>. Cada combate ganado sumará para la facción, pero únicamente el vencedor final se llevará la gloria individual.</p>
      <div class="game-rules">
        <div><strong>Cuadro</strong><span>Los cruces se decidirán para que participe todo el mundo.</span></div>
        <div><strong>Victoria</strong><span>Cada combate ganado aporta puntos a la facción.</span></div>
        <div><strong>Final</strong><span>La gran final podrá disputarse al mejor de tres.</span></div>
      </div>
      <p class="game-note">Las disputas diplomáticas terminan exactamente donde comienza la espada.</p>
    </div>
  </section>

  <section class="game-feature game-queen">
    <div class="game-number">III</div>
    <div class="game-content">
      <div class="game-kicker">Prueba reina · Dos contra dos</div>
      <h3>La Justa de Zaratán</h3>
      <p>La prueba principal de los Grandes Juegos. Las parejas serán elegidas por los propios participantes, pero <strong>todo el Reino deberá combatir</strong>.</p>
      <div class="game-rules">
        <div><strong>Formato</strong><span>Combates por parejas, dos contra dos.</span></div>
        <div><strong>Facción</strong><span>Cada victoria suma para la clasificación general.</span></div>
        <div><strong>Gloria</strong><span>En la final solo los vencedores podrán reclamarla.</span></div>
      </div>
      <p class="game-note">Dos entran juntos. Dos salen convencidos de que la culpa fue del compañero.</p>
    </div>
  </section>

  <section class="tell-trial">
    <div class="tell-mark" aria-hidden="true">
      <svg viewBox="0 0 120 80">
        <path d="M12 61 C36 53 67 53 104 61"/>
        <path d="M60 55 C58 43 60 30 65 19"/>
        <path d="M65 20 C72 14 78 14 84 18"/>
        <path d="M63 24 C56 17 50 16 44 20"/>
        <path d="M20 39 L95 39"/>
        <path d="M85 32 L96 39 L85 46"/>
      </svg>
    </div>
    <div>
      <div class="game-kicker">Desempate extraordinario</div>
      <h3>La Prueba de Guillermo Tell</h3>
      <p>Si el Destino se empeña en no decidir, se recurrirá a una tradición reservada para ocasiones excepcionales.</p>
      <p>Se colocará <strong>una manzana</strong> como objetivo. Los contendientes dispararán hasta que uno de ellos consiga acertarla.</p>
      <p class="tell-verdict"><strong>El primero en atinar será declarado vencedor.</strong></p>
    </div>
  </section>

  <section class="score-secret">
    <h3>El veredicto de las facciones</h3>
    <p>Los puntos de cada prueba se acumularán para determinar qué facción ha dominado los Grandes Juegos.</p>
    <p>La clasificación permanecerá <strong>oculta hasta el final</strong>.</p>
    <div class="secret-seal">Nadie sabrá quién va ganando. Exactamente como debe ser.</div>
  </section>
</div>`;
 else body=`
<div class="royal-decrees">
  <p class="decree-intro">Por la gracia de la Corona, el vino y una autoridad cuya legitimidad nadie considera prudente discutir, <strong>Su Majestad Javier IV</strong> hace saber a todos los habitantes de Zaratán los siguientes mandatos.</p>

  <article class="royal-decree">
    <div class="decree-roman">I</div>
    <div><h3>Del atuendo obligatorio</h3>
    <p>Todo súbdito acudirá <strong>debidamente caracterizado</strong> según su condición, oficio o dudosa posición social. Queda terminantemente prohibido presentarse vestido como si uno simplemente hubiese salido a comprar el pan.</p>
    <p class="decree-joke">La falta de imaginación no constituye una clase social reconocida por la Corona.</p></div>
  </article>

  <article class="royal-decree">
    <div class="decree-roman">II</div>
    <div><h3>De la puntualidad</h3>
    <p>Las puertas del Reino se abrirán a la hora señalada y los Grandes Juegos no esperarán a quienes confundan una convocatoria real con una sugerencia.</p>
    <p class="decree-joke">El Rey puede llegar tarde. Para eso es Rey. Los demás, a las 17:00.</p></div>
  </article>

  <article class="royal-decree">
    <div class="decree-roman">III</div>
    <div><h3>De la bebida, el baile y otras obligaciones civiles</h3>
    <p>Todo habitante deberá acudir con <strong>ánimo razonable de fiesta, baile, embriaguez y desenfreno</strong>. Nadie está obligado a beber, pero sí a tolerar con dignidad que Javier IV probablemente lo haga por él.</p>
    <p class="decree-joke">Los días impares bebe por tradición. Los pares, como ya consta en las crónicas, por motivos de Estado.</p></div>
  </article>

  <article class="royal-decree">
    <div class="decree-roman">IV</div>
    <div><h3>De la necesaria hostilidad entre facciones</h3>
    <p>Durante los Grandes Juegos queda autorizado el desprecio deportivo, la provocación, la burla y el deseo manifiesto de <strong>machacar a las otras tres facciones</strong>.</p>
    <p class="decree-joke">Terminados los Juegos podrán volver a quererse. O fingirlo, como hasta ahora.</p></div>
  </article>

  <article class="royal-decree">
    <div class="decree-roman">V</div>
    <div><h3>De la gloria y la humillación</h3>
    <p>Quien venza podrá recordarlo tantas veces como considere necesario. Quien pierda deberá soportarlo sin reescribir las reglas, culpar al terreno o descubrir repentinamente una lesión que nadie había mencionado antes.</p>
    <p class="decree-joke">Las excusas serán escuchadas con atención y posteriormente ignoradas.</p></div>
  </article>

  <article class="royal-decree">
    <div class="decree-roman">VI</div>
    <div><h3>Del espíritu general del Reino</h3>
    <p>Se exige competir con entusiasmo, celebrar con mayor entusiasmo todavía y recordar que, por encima de títulos, espadas, monedas y cerdos, <strong>todos han llegado a Zaratán por la misma historia compartida</strong>.</p>
    <p class="decree-joke">Y probablemente se marcharán compartiendo también alguna resaca.</p></div>
  </article>

  <div class="royal-signature">
    <span>Así se ordena. Así se cumplirá.</span>
    <strong>Javier IV · Rey de Zaratán</strong>
  </div>
</div>`;
 shell(`<main class="kingdom-home"><div class="realm-nav"><button onclick="showHome()">← Regresar al Reino</button><div class="realm-user"><b>${guestName||"Súbdito"}</b>${f.name}</div></div><section class="realm-panel"><div class="parchment"><div class="kicker">Crónicas de Zaratán</div><h2>${titles[section]}</h2>${body}</div></section></main>`)
}

function showFactionDetail(key){
 const f=factions.find(x=>x.key===key);
 const data={
 nobleza:{virtue:"Liderazgo",flaw:"Arrogancia",intro:"Los grandes linajes de Zaratán llevan tantas generaciones ocupando los mejores asientos que han terminado por asumir que el resto del Reino existe para admirarlos.",description:"Refinados, clasistas y extraordinariamente seguros de sí mismos. Poseen educación, tierras, influencia y una capacidad casi sobrenatural para convertir el privilegio heredado en mérito personal.",relations:[["La Hueste","Brutos sin modales a los que alguien entregó una espada."],["El Consorcio","Ricos sin apellido. Una combinación inquietante."],["Los Mundanos","Contribuyentes. A veces incluso hablan."]],interpretation:"Puedes acudir como conde, baronesa, marqués, dama, cortesano, hidalgo, administrador de tierras o cualquier figura de alta alcurnia. No hace falta interpretar un personaje concreto: basta con parecer absolutamente convencido de que has nacido mejor que los demás.",examples:["Conde o condesa","Marqués o marquesa","Barón o baronesa","Hidalgo","Dama de corte","Mayordomo de una gran casa"],loreTitle:"Las Grandes Casas",lore:`<p>Los Altos Linajes se agrupan alrededor de cuatro grandes dominios:</p><div class="houses-grid"><div><strong>Condado de Montefuerte</strong><span>La casa preeminente. Antigua, poderosa y discretamente convencida de que el Reino le pertenece.</span></div><div><strong>Baronía de Maliaño</strong><span>Linaje respetado, celoso de sus privilegios y extremadamente atento a quién se sienta dónde.</span></div><div><strong>Ducado de Alcaudete</strong><span>Territorio de viejas posesiones, solemnidad y memoria extraordinariamente selectiva.</span></div><div><strong>Marquesado de Rivendel</strong><span>La más exótica de las grandes casas. Nadie pregunta demasiado por el origen del nombre.</span></div></div><p class="faction-rumour">Cuenta la leyenda que el legítimo heredero de Montefuerte caminará entre los convocados a los Grandes Juegos.</p>`},
 guerreros:{virtue:"Valor",flaw:"Brutalidad",intro:"Cuando Zaratán necesita que alguien defienda una frontera, cargue contra un enemigo o resuelva una discusión mediante procedimientos poco académicos, llama a la Hueste.",description:"Soldados, arqueros, mercenarios, guardias, escuderos y gentes de armas. Respetan el valor, la fuerza y a cualquiera capaz de seguir en pie después de recibir un golpe.",relations:[["Los Altos Linajes","Cobardes perfumados que explican la guerra desde bastante lejos de ella."],["El Consorcio","Excelentes proveedores. Insoportables cuando presentan la factura."],["Los Mundanos","La mitad de nuestros ejércitos después de darles un palo."]],interpretation:"No necesitas armadura. Botas altas, camisa amplia, cinturón, brazaletes, capa corta, casco sencillo, arco decorativo o espada de espuma bastan para parecer parte de la Hueste.",examples:["Arquero","Guardia","Mercenario","Escudero","Caballero sin armadura","Veterano","Soldado de leva"],loreTitle:"La fuerza antes que el discurso",lore:`<p>La Hueste considera que demasiadas cuestiones de Estado se alargan porque nadie ha probado todavía a resolverlas con una espada suficientemente grande.</p><p class="faction-rumour">Entre los convocados podría encontrarse alguien con el cuerpo y la fuerza de Hércules. Algunas crónicas sostienen que vencer los Grandes Juegos constituye su decimotercer trabajo.</p>`},
 gremios:{virtue:"Ingenio",flaw:"Avaricia",intro:"El Reino necesita armas, comida, telas, vino, préstamos y prácticamente cualquier cosa que pueda comprarse. El Consorcio está encantado de proporcionarlo. A un precio razonable, naturalmente.",description:"Mercaderes, maestros artesanos, prestamistas, propietarios y negociantes. Oficialmente unidos por la prosperidad común. En la práctica, ninguno confiaría una moneda al que tiene sentado al lado.",relations:[["Los Altos Linajes","Morosos con apellidos excelentes."],["La Hueste","Clientes maravillosos: rompen todo y vuelven a comprarlo."],["Los Mundanos","Mano de obra sorprendentemente económica."]],interpretation:"Piensa en las altas esferas de los oficios: gran mercader, maestro herrero, orfebre, comerciante de vino, escribano importante, prestamista o boticario reputado.",examples:["Gran mercader","Maestro herrero","Orfebre","Prestamista","Comerciante de vino","Boticario","Maestro artesano"],loreTitle:"Dos escuelas económicas",lore:`<p>Dentro del Consorcio existen dos corrientes irreconciliables: quienes necesitan comprar todo cuanto acaba de salir al mercado y quienes consideran desprenderse de una moneda una derrota moral.</p><p>Los segundos poseen además un extraño talento para detectar pan, croquetas, patatas y restos abandonados sobre platos ajenos.</p><p class="faction-rumour">Para ellos no son sobras. Son oportunidades.</p>`},
 vulgo:{virtue:"Resistencia",flaw:"Desorden",intro:"Campesinos, taberneros, pastores, pescadores, criados, juglares y toda aquella criatura que trabaja para vivir en lugar de vivir de que otros trabajen.",description:"Brutos, fiesteros, irreverentes y extraordinariamente difíciles de avergonzar. No tienen títulos, grandes ejércitos ni bolsas de oro. Tienen campo, vino y una preocupante capacidad para seguir bebiendo cuando las demás clases ya han caído.",relations:[["Los Altos Linajes","Vulgo que lleva varias generaciones negándolo."],["La Hueste","Presumen de defendernos y luego nos reclutan para la guerra."],["El Consorcio","Unos gastan demasiado. Los otros nunca invitan a una ronda."]],interpretation:"Aquí cabe prácticamente todo el pueblo llano: campesino, pastor, tabernera, pescador, criado, juglar, cazador furtivo, mendigo, aprendiz, sepulturero o cualquier personaje popular que te divierta.",examples:["Campesino","Tabernera","Pastor","Pescador","Juglar","Criado","Cazador furtivo","Aprendiz"],loreTitle:"Los que realmente mantienen esto en pie",lore:`<p>La Nobleza gobierna. La Hueste defiende. El Consorcio comercia. Los Mundanos hacen prácticamente todo lo demás.</p><p>Y cuando cae la noche, aparece el vino y empieza la música, las diferencias sociales tienden a desvanecerse con sorprendente rapidez.</p><p class="faction-rumour">En el fondo, todos acaban siendo Mundanos.</p>`}
 }[key];
 shell(`<main class="kingdom-home faction-detail-page"><div class="realm-nav"><button onclick="openSection('facciones')">← Volver a las facciones</button><div class="realm-user"><b>${guestName||"Súbdito"}</b>${(assignedFaction||factions[0]).name}</div></div><section class="faction-detail ${key}"><div class="faction-detail-hero"><div class="detail-crest"><img src="${f.img}" alt="${f.name}"></div><div class="detail-copy"><div class="kicker">Facción de Zaratán · ${{nobleza:"Nobleza",guerreros:"Guerreros",gremios:"Gremios",vulgo:"Vulgo"}[key]}</div><h1>${f.name}</h1><blockquote>«${f.motto}»</blockquote><p class="detail-intro">${data.intro}</p><div class="traits"><span><small>Virtud</small><strong>${data.virtue}</strong></span><span><small>Defecto</small><strong>${data.flaw}</strong></span></div></div></div><div class="faction-detail-grid"><section class="detail-section"><h2>Quiénes son</h2><p>${data.description}</p></section><section class="detail-section"><h2>Cómo ven al resto</h2><div class="relations">${data.relations.map(r=>`<div><strong>${r[0]}</strong><span>${r[1]}</span></div>`).join("")}</div></section><section class="detail-section"><h2>Cómo interpretar a uno de ellos</h2><p>${data.interpretation}</p><div class="example-chips">${data.examples.map(x=>`<span>${x}</span>`).join("")}</div></section><section class="detail-section"><h2>${data.loreTitle}</h2>${data.lore}</section><section class="detail-section members-section"><h2>Miembros de la facción</h2><p class="members-note">Estas son las gentes que el Destino ha enviado a esta facción.</p><div id="live-faction-members" class="members-placeholder">Consultando las crónicas del Reino…</div></section></div></section></main>`);
 loadFactionMembers(key);
}

async function loadFactionMembers(key){const box=document.getElementById("live-faction-members");if(!box)return;try{const members=await getFactionMembers(key);if(!members.length){box.innerHTML="<em>El Destino aún no ha enviado a nadie a estas filas.</em>";return}box.classList.add("has-members");box.innerHTML=members.map((m,i)=>`<div class="member-row"><span>${i+1}</span><strong>${escapeHtml(m.nombre)}</strong></div>`).join("")}catch(e){console.error(e);box.innerHTML="<em>Las crónicas no han podido consultarse en este momento.</em>"}}


// v15 · Cámara del Rey
const ROYAL_CHAMBER_PASSWORD = 'Pongo.2024';

function openRoyalChamber(){
  shell(`
  <main class="royal-chamber-login">
    <button class="royal-back" onclick="leaveRoyalChamber()">← Volver al Reino</button>
    <section class="royal-login-panel">
      <div class="royal-seal-mark">R</div>
      <div class="kicker">Acceso reservado</div>
      <h1>Cámara del Rey</h1>
      <p>Solo la Corona puede alterar las crónicas del Reino.</p>
      <form onsubmit="unlockRoyalChamber(event)">
        <input id="royal-password" type="password" autocomplete="current-password" placeholder="Contraseña real" autofocus>
        <button type="submit">Abrir la Cámara</button>
      </form>
      <p id="royal-login-error" class="royal-error"></p>
    </section>
  </main>`);
}

function unlockRoyalChamber(event){
  event.preventDefault();
  const input = document.getElementById("royal-password");
  const error = document.getElementById("royal-login-error");
  if(input && input.value === ROYAL_CHAMBER_PASSWORD){
    sessionStorage.setItem("zaratan_royal_chamber","open");
    renderRoyalChamber();
  } else {
    if(error) error.textContent = "La Corona no reconoce esas credenciales.";
    if(input){ input.value=""; input.focus(); }
  }
}

async function renderRoyalChamber(){
  if(sessionStorage.getItem("zaratan_royal_chamber") !== "open"){
    openRoyalChamber(); return;
  }
  shell(`
  <main class="royal-admin">
    <div class="royal-admin-nav">
      <button onclick="leaveRoyalChamber()">← Volver al Reino</button>
      <button class="royal-lock" onclick="lockRoyalChamber()">Cerrar Cámara</button>
    </div>
    <header class="royal-admin-head">
      <div class="kicker">Administración de Zaratán</div>
      <h1>Cámara del Rey</h1>
      <p>Registro de súbditos, equilibrio de facciones y control de los Grandes Juegos.</p>
      <div class="royal-mode-switch">
        <button onclick="loadRoyalParticipants()">Participantes</button>
        <button onclick="renderArcheryAdmin()">Tiro con Arco</button>
        <button onclick="renderFencingAdmin()">Esgrima</button>
      </div>
    </header>
    <div id="royal-admin-content" class="royal-loading">Consultando las crónicas…</div>
  </main>`);
  await loadRoyalParticipants();
}

function lockRoyalChamber(){
  sessionStorage.removeItem("zaratan_royal_chamber");
  renderKingdomHome();
}

async function loadRoyalParticipants(){
  const host = document.getElementById("royal-admin-content");
  if(!host) return;
  try{
    const {data,error} = await zaratanDB
      .from("participantes")
      .select("id,nombre,nombre_normalizado,faccion,creado_en")
      .order("creado_en",{ascending:true});
    if(error) throw error;
    const rows = data || [];
    const counts = {nobleza:0,guerreros:0,gremios:0,vulgo:0};
    rows.forEach(r=>{if(counts[r.faccion]!==undefined) counts[r.faccion]++;});
    host.innerHTML = `
      <section class="royal-counts">
        ${[
          ["nobleza","Nobleza"],
          ["guerreros","Guerreros"],
          ["gremios","Gremios"],
          ["vulgo","Vulgo"]
        ].map(x=>`<div><strong>${counts[x[0]]}</strong><span>${x[1]}</span></div>`).join("")}
        <div class="royal-total"><strong>${rows.length}</strong><span>Total</span></div>
      </section>
      <section class="royal-roster">
        <div class="royal-roster-title">
          <h2>Habitantes registrados</h2>
          <button onclick="loadRoyalParticipants()">Actualizar</button>
        </div>
        ${rows.length ? rows.map(r=>royalParticipantRow(r)).join("") :
          '<div class="royal-empty">Todavía no hay habitantes registrados.</div>'}
      </section>`;
  }catch(err){
    console.error(err);
    host.innerHTML = `<div class="royal-error-box"><strong>No se han podido consultar las crónicas.</strong><br>${escapeHtml(err.message||"Error desconocido")}</div>`;
  }
}

function royalParticipantRow(row){
  const date = row.creado_en ? new Date(row.creado_en).toLocaleDateString("es-ES") : "—";
  return `<article class="royal-person" data-id="${row.id}">
    <div class="royal-person-main">
      <span class="royal-person-name">${escapeHtml(row.nombre)}</span>
      <small>Registrado ${date}</small>
    </div>
    <select class="royal-faction-select" aria-label="Facción">
      <option value="nobleza" ${row.faccion==="nobleza"?"selected":""}>Nobleza</option>
      <option value="guerreros" ${row.faccion==="guerreros"?"selected":""}>Guerreros</option>
      <option value="gremios" ${row.faccion==="gremios"?"selected":""}>Gremios</option>
      <option value="vulgo" ${row.faccion==="vulgo"?"selected":""}>Vulgo</option>
    </select>
    <div class="royal-person-actions">
      <button onclick="royalRename('${row.id}', '${escapeJs(row.nombre)}')">Editar nombre</button>
      <button onclick="royalChangeFaction('${row.id}', this.closest('.royal-person').querySelector('select').value)">Guardar facción</button>
      <button class="danger" onclick="royalDelete('${row.id}', '${escapeJs(row.nombre)}')">Eliminar</button>
    </div>
  </article>`;
}

function escapeJs(value){
  return String(value??"").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/\n/g," ");
}

async function royalRename(id,currentName){
  const next = prompt("Nuevo nombre del participante:", currentName);
  if(next===null) return;
  const clean = next.trim();
  if(!clean){ alert("El nombre no puede quedar vacío."); return; }
  try{
    const {error} = await zaratanDB.from("participantes").update({
      nombre:clean,
      nombre_normalizado:normalizeParticipantName(clean),
      actualizado_en:new Date().toISOString()
    }).eq("id",id);
    if(error) throw error;
    await loadRoyalParticipants();
  }catch(err){ royalWriteError(err); }
}

async function royalChangeFaction(id,faccion){
  try{
    const {error} = await zaratanDB.from("participantes").update({
      faccion,
      actualizado_en:new Date().toISOString()
    }).eq("id",id);
    if(error) throw error;
    await loadRoyalParticipants();
  }catch(err){ royalWriteError(err); }
}

async function royalDelete(id,name){
  if(!confirm(`¿Eliminar a "${name}" de las crónicas del Reino?`)) return;
  try{
    const {error} = await zaratanDB.from("participantes").delete().eq("id",id);
    if(error) throw error;
    await loadRoyalParticipants();
  }catch(err){ royalWriteError(err); }
}

function royalWriteError(err){
  console.error(err);
  alert("La Corona no ha podido modificar las crónicas. Si es la primera vez que usas la Cámara del Rey, debemos activar los permisos de edición en Supabase.");
}


// v16 · Grandes Juegos · Tiro con Arco
async function renderArcheryAdmin(){
  if(sessionStorage.getItem("zaratan_royal_chamber") !== "open"){
    openRoyalChamber(); return;
  }
  const host = document.getElementById("royal-admin-content");
  if(!host) return;
  host.innerHTML = '<div class="royal-loading">Preparando el campo de tiro…</div>';
  try{
    const [{data:people,error:peopleError},{data:scores,error:scoresError}] = await Promise.all([
      zaratanDB.from("participantes").select("id,nombre,faccion,creado_en").order("nombre",{ascending:true}),
      zaratanDB.from("resultados_arco").select("participante_id,disparo_1,disparo_2,disparo_3")
    ]);
    if(peopleError) throw peopleError;
    if(scoresError) throw scoresError;

    const scoreMap = {};
    (scores||[]).forEach(s=>scoreMap[s.participante_id]=s);
    const rows = (people||[]).map(p=>{
      const s=scoreMap[p.id]||{};
      const d1=Number(s.disparo_1||0), d2=Number(s.disparo_2||0), d3=Number(s.disparo_3||0);
      return {...p,d1,d2,d3,total:d1+d2+d3};
    });

    host.innerHTML = `
      <section class="archery-head">
        <div>
          <div class="game-kicker">Grandes Juegos</div>
          <h2>Tiro con Arco</h2>
          <p>Tres disparos por participante. Los cambios se guardan en las crónicas del Reino.</p>
        </div>
        <button onclick="renderArcheryAdmin()">Actualizar</button>
      </section>

      <section class="archery-scoreboard" id="archery-scoreboard">
        ${renderArcheryFactionScores(rows)}
      </section>

      <section class="archery-entry">
        <div class="archery-entry-head">
          <span>Participante</span><span>I</span><span>II</span><span>III</span><span>Total</span><span></span>
        </div>
        ${rows.map(renderArcheryRow).join("") || '<div class="royal-empty">No hay participantes registrados.</div>'}
      </section>

      <section class="archery-ranking">
        <h3>Clasificación individual</h3>
        <div id="archery-ranking-list">${renderArcheryRanking(rows)}</div>
      </section>
    `;
  }catch(err){
    console.error(err);
    host.innerHTML=`<div class="royal-error-box"><strong>No se ha podido abrir el campo de tiro.</strong><br>${escapeHtml(err.message||"Error desconocido")}</div>`;
  }
}

function renderArcheryRow(p){
  return `<article class="archery-row" data-id="${p.id}" data-faction="${p.faccion}" data-name="${escapeHtml(p.nombre)}">
    <div class="archer-name"><strong>${escapeHtml(p.nombre)}</strong><small>${factionLabel(p.faccion)}</small></div>
    <input class="shot shot1" type="number" min="0" step="0.01" inputmode="decimal" value="${p.d1}" oninput="updateArcheryLocal(this)">
    <input class="shot shot2" type="number" min="0" step="0.01" inputmode="decimal" value="${p.d2}" oninput="updateArcheryLocal(this)">
    <input class="shot shot3" type="number" min="0" step="0.01" inputmode="decimal" value="${p.d3}" oninput="updateArcheryLocal(this)">
    <strong class="archer-total">${formatScore(p.total)}</strong>
    <button class="archery-save" onclick="saveArcheryScore('${p.id}',this)">Guardar</button>
  </article>`;
}

function factionLabel(key){
  return ({nobleza:"Nobleza",guerreros:"Guerreros",gremios:"Gremios",vulgo:"Vulgo"})[key]||key;
}

function formatScore(n){
  const value=Number(n||0);
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/,"").replace(/\.$/,"");
}

function updateArcheryLocal(input){
  const row=input.closest(".archery-row");
  if(!row) return;
  const total=[...row.querySelectorAll(".shot")].reduce((a,x)=>a+(Number(x.value)||0),0);
  row.querySelector(".archer-total").textContent=formatScore(total);
  row.classList.add("unsaved");
}

async function saveArcheryScore(id,button){
  const row=button.closest(".archery-row");
  const shots=[...row.querySelectorAll(".shot")].map(x=>Number(x.value)||0);
  button.disabled=true; button.textContent="Guardando…";
  try{
    const payload={
      participante_id:id,
      disparo_1:shots[0],
      disparo_2:shots[1],
      disparo_3:shots[2],
      actualizado_en:new Date().toISOString()
    };
    const {error}=await zaratanDB.from("resultados_arco").upsert(payload,{onConflict:"participante_id"});
    if(error) throw error;
    row.classList.remove("unsaved");
    button.textContent="Guardado";
    setTimeout(()=>{ if(button){button.textContent="Guardar";button.disabled=false;} },700);
    await refreshArcherySummaries();
  }catch(err){
    console.error(err);
    button.disabled=false;button.textContent="Guardar";
    alert("No se ha podido guardar la puntuación.");
  }
}

async function refreshArcherySummaries(){
  const {data:people,error:pe}=await zaratanDB.from("participantes").select("id,nombre,faccion");
  const {data:scores,error:se}=await zaratanDB.from("resultados_arco").select("participante_id,disparo_1,disparo_2,disparo_3");
  if(pe||se) return;
  const sm={};(scores||[]).forEach(s=>sm[s.participante_id]=s);
  const rows=(people||[]).map(p=>{
    const s=sm[p.id]||{};
    const d1=Number(s.disparo_1||0),d2=Number(s.disparo_2||0),d3=Number(s.disparo_3||0);
    return {...p,d1,d2,d3,total:d1+d2+d3};
  });
  const board=document.getElementById("archery-scoreboard");
  const ranking=document.getElementById("archery-ranking-list");
  if(board) board.innerHTML=renderArcheryFactionScores(rows);
  if(ranking) ranking.innerHTML=renderArcheryRanking(rows);
}

function renderArcheryRanking(rows){
  const sorted=[...rows].sort((a,b)=>b.total-a.total || a.nombre.localeCompare(b.nombre,"es"));
  if(!sorted.length) return '<div class="royal-empty">Sin resultados.</div>';
  return sorted.map((r,i)=>`<div class="ranking-row ${i<3?"podium":""}">
    <span class="rank-position">${i+1}</span>
    <strong>${escapeHtml(r.nombre)}</strong>
    <small>${factionLabel(r.faccion)}</small>
    <b>${formatScore(r.total)}</b>
  </div>`).join("");
}

function renderArcheryFactionScores(rows){
  const keys=["nobleza","guerreros","gremios","vulgo"];
  const data=keys.map(key=>{
    const members=rows.filter(r=>r.faccion===key);
    const total=members.reduce((a,r)=>a+r.total,0);
    // Media total de la facción: normaliza diferencias de tamaño.
    const average=members.length ? total/members.length : 0;
    return {key,label:factionLabel(key),members:members.length,total,average};
  }).sort((a,b)=>b.average-a.average);
  return `
    <div class="scoreboard-title">
      <div><h3>Gloria por facción</h3><p>Clasificación normalizada por media total.</p></div>
      <span class="hidden-public">Oculta para el Reino</span>
    </div>
    <div class="faction-score-grid">
      ${data.map((x,i)=>`<div class="faction-score ${x.key}">
        <small>${i+1}. ${x.label}</small>
        <strong>${formatScore(x.average)}</strong>
        <span>media · ${x.members} participantes</span>
      </div>`).join("")}
    </div>`;
}


// v17 · Navegación Cámara del Rey
function leaveRoyalChamber(){
  try{
    if(typeof renderKingdomHome === "function"){
      renderKingdomHome();
      window.scrollTo({top:0,behavior:"instant"});
      return;
    }
  }catch(err){ console.error(err); }
  location.reload();
}

// v17 · Grandes Juegos · Esgrima
const FENCING_TABLE = "combates_esgrima";

async function renderFencingAdmin(){
  if(sessionStorage.getItem("zaratan_royal_chamber") !== "open"){
    openRoyalChamber(); return;
  }
  const host=document.getElementById("royal-admin-content");
  if(!host) return;
  host.innerHTML='<div class="royal-loading">Consultando el libro de desafíos…</div>';
  try{
    const [{data:people,error:pe},{data:fights,error:fe}] = await Promise.all([
      zaratanDB.from("participantes").select("id,nombre,faccion").order("nombre",{ascending:true}),
      zaratanDB.from(FENCING_TABLE).select("*").order("ronda",{ascending:true}).order("posicion",{ascending:true})
    ]);
    if(pe) throw pe;
    if(fe) throw fe;
    const persons=people||[], bouts=fights||[];
    window.__zaratanFencers = Object.fromEntries(persons.map(p=>[p.id,p]));

    if(!bouts.length){
      host.innerHTML=`
        <section class="fencing-empty">
          <div class="game-kicker">Grandes Juegos</div>
          <h2>Esgrima</h2>
          <p>El cuadro todavía no ha sido proclamado. Participarán <strong>${persons.length}</strong> habitantes.</p>
          <p>El sorteo intentará separar facciones en la primera ronda y concederá pases cuando el número de combatientes lo exija.</p>
          <button class="fencing-generate" ${persons.length<2?"disabled":""} onclick="generateFencingTournament()">Generar torneo</button>
          ${persons.length<2?'<small>Se necesitan al menos dos participantes.</small>':''}
        </section>`;
      return;
    }
    host.innerHTML=renderFencingTournament(persons,bouts);
  }catch(err){
    console.error(err);
    host.innerHTML=`<div class="royal-error-box"><strong>No se ha podido abrir el torneo de Esgrima.</strong><br>${escapeHtml(err.message||"Error desconocido")}</div>`;
  }
}

function shuffleArray(arr){
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

function buildSeparatedFirstRound(people, slots){
  // Greedy pairing: when possible, choose an opponent from another faction.
  const pool=shuffleArray(people);
  const paired=[];
  while(pool.length){
    const a=pool.shift();
    if(!pool.length){ paired.push(a); break; }
    let candidates=pool.map((p,i)=>({p,i})).filter(x=>x.p.faccion!==a.faccion);
    let pick=candidates.length ? candidates[Math.floor(Math.random()*candidates.length)] : {p:pool[0],i:0};
    pool.splice(pick.i,1);
    paired.push(a,pick.p);
  }
  // Spread byes through the bracket rather than clustering them at the end.
  const empty=slots-paired.length;
  for(let i=0;i<empty;i++){
    const insertAt=Math.min(paired.length, 1 + Math.floor(i * Math.max(1, paired.length/empty)));
    paired.splice(insertAt,0,null);
  }
  while(paired.length<slots) paired.push(null);
  return paired.slice(0,slots);
}

async function generateFencingTournament(){
  if(!confirm("¿Proclamar el cuadro de Esgrima? Una vez generado quedará guardado hasta que el Rey lo reinicie.")) return;
  try{
    const {data:people,error}=await zaratanDB.from("participantes").select("id,nombre,faccion");
    if(error) throw error;
    if(!people || people.length<2) return alert("No hay suficientes combatientes.");
    let slots=1;
    while(slots<people.length) slots*=2;
    const seeded=buildSeparatedFirstRound(people,slots);
    const first=[];
    for(let i=0;i<slots;i+=2){
      const a=seeded[i], b=seeded[i+1];
      const bye=!!(a&&!b || !a&&b);
      const winner=bye ? (a?.id||b?.id) : null;
      first.push({
        ronda:1,posicion:(i/2)+1,
        participante_1:a?.id||null,participante_2:b?.id||null,
        ganador:winner,es_pase:bye,orden:(i/2)+1
      });
    }
    const {error:insertError}=await zaratanDB.from(FENCING_TABLE).insert(first);
    if(insertError) throw insertError;
    await propagateFencingWinners();
    await renderFencingAdmin();
  }catch(err){
    console.error(err); alert("No se ha podido generar el torneo.");
  }
}

function fencingRoundName(round,maxRound){
  if(round===maxRound) return "Final";
  if(round===maxRound-1) return "Semifinales";
  if(round===maxRound-2) return "Cuartos de final";
  return `Ronda ${round}`;
}

function getFencer(id){
  return (window.__zaratanFencers||{})[id]||null;
}

function renderFencingTournament(people,bouts){
  const maxExisting=Math.max(...bouts.map(b=>Number(b.ronda)||1));
  const firstCount=bouts.filter(b=>Number(b.ronda)===1).length;
  const theoreticalRounds=Math.max(1,Math.ceil(Math.log2(firstCount*2)));
  const maxRound=Math.max(maxExisting,theoreticalRounds);
  const victories={nobleza:0,guerreros:0,gremios:0,vulgo:0};
  bouts.forEach(b=>{
    if(b.ganador && !b.es_pase){
      const p=people.find(x=>x.id===b.ganador);
      if(p && victories[p.faccion]!==undefined) victories[p.faccion]++;
    }
  });
  const championBout=bouts.find(b=>Number(b.ronda)===maxRound && b.ganador && !b.es_pase);
  const champion=championBout?people.find(p=>p.id===championBout.ganador):null;

  let rounds="";
  for(let r=1;r<=maxRound;r++){
    const rb=bouts.filter(b=>Number(b.ronda)===r).sort((a,b)=>a.posicion-b.posicion);
    rounds+=`<section class="fencing-round">
      <h3>${fencingRoundName(r,maxRound)}</h3>
      <div class="fencing-round-bouts">
        ${rb.length ? rb.map(b=>renderFencingBout(b,r,maxRound)).join("") :
          '<div class="fencing-awaiting">Esperando vencedores de la ronda anterior.</div>'}
      </div>
    </section>`;
  }
  return `
    <section class="fencing-head">
      <div><div class="game-kicker">Grandes Juegos</div><h2>Esgrima</h2>
      <p>Cada victoria concede <strong>1 punto</strong> a la facción. Los pases de ronda no puntúan.</p></div>
      <div class="fencing-head-actions">
        <button onclick="renderFencingAdmin()">Actualizar</button>
        <button class="danger" onclick="resetFencingTournament()">Reiniciar torneo</button>
      </div>
    </section>
    <section class="fencing-glory">
      ${["nobleza","guerreros","gremios","vulgo"].map(k=>`<div><strong>${victories[k]}</strong><span>${factionLabel(k)}</span></div>`).join("")}
    </section>
    ${champion?`<section class="fencing-champion"><small>Campeón de Esgrima</small><strong>${escapeHtml(champion.nombre)}</strong><span>${factionLabel(champion.faccion)}</span></section>`:""}
    <div class="fencing-bracket">${rounds}</div>`;
}

function renderFencingBout(bout,round,maxRound){
  const p1=getFencer(bout.participante_1), p2=getFencer(bout.participante_2);
  if(bout.es_pase){
    const p=p1||p2;
    return `<article class="fencing-bout bye"><div class="bout-label">Pase de ronda</div>
      <div class="bout-person winner">${p?escapeHtml(p.nombre):"—"}<small>${p?factionLabel(p.faccion):""}</small></div></article>`;
  }
  const final=round===maxRound;
  const ready=p1&&p2;
  return `<article class="fencing-bout ${bout.ganador?"resolved":""}">
    <div class="bout-label">${final?"Final · mejor de tres":"Combate "+bout.posicion}</div>
    ${renderFencingPerson(bout,p1,1,ready)}
    <div class="bout-vs">VS</div>
    ${renderFencingPerson(bout,p2,2,ready)}
    ${bout.ganador?`<button class="undo-bout" onclick="undoFencingResult('${bout.id}')">Deshacer resultado</button>`:""}
  </article>`;
}

function renderFencingPerson(bout,p,slot,ready){
  if(!p) return '<div class="bout-person empty">Por determinar</div>';
  const won=bout.ganador===p.id;
  return `<button class="bout-person ${won?"winner":""}" ${(!ready||bout.ganador)?"disabled":""}
    onclick="setFencingWinner('${bout.id}','${p.id}')">
    <strong>${escapeHtml(p.nombre)}</strong><small>${factionLabel(p.faccion)}</small>
  </button>`;
}

async function setFencingWinner(boutId,winnerId){
  const winner=getFencer(winnerId);
  if(!winner) return;
  if(!confirm(`¿Dar la victoria a ${winner.nombre}?`)) return;
  try{
    const {error}=await zaratanDB.from(FENCING_TABLE).update({
      ganador:winnerId,actualizado_en:new Date().toISOString()
    }).eq("id",boutId);
    if(error) throw error;
    await propagateFencingWinners();
    await renderFencingAdmin();
  }catch(err){console.error(err);alert("No se ha podido registrar la victoria.");}
}

async function propagateFencingWinners(){
  // Rebuild later rounds from resolved earlier bouts. This also propagates byes.
  const {data:bouts,error}=await zaratanDB.from(FENCING_TABLE).select("*").order("ronda").order("posicion");
  if(error) throw error;
  let current=bouts||[];
  const firstCount=current.filter(b=>Number(b.ronda)===1).length;
  let round=1, count=firstCount;
  while(count>1){
    const prev=current.filter(b=>Number(b.ronda)===round).sort((a,b)=>a.posicion-b.posicion);
    if(!prev.length) break;
    const nextRound=round+1;
    const desired=Math.ceil(prev.length/2);
    for(let pos=1;pos<=desired;pos++){
      const left=prev[(pos-1)*2], right=prev[(pos-1)*2+1];
      const p1=left?.ganador||null, p2=right?.ganador||null;
      let existing=current.find(b=>Number(b.ronda)===nextRound && Number(b.posicion)===pos);
      const autoBye=!!(p1&&!p2 && right?.es_pase || p2&&!p1 && left?.es_pase);
      const payload={
        ronda:nextRound,posicion:pos,participante_1:p1,participante_2:p2,
        es_pase:false,orden:pos,actualizado_en:new Date().toISOString()
      };
      // Preserve a valid winner only while they remain in this bout.
      if(existing && existing.ganador && [p1,p2].includes(existing.ganador)) payload.ganador=existing.ganador;
      else payload.ganador=null;
      if(existing){
        const {error:e}=await zaratanDB.from(FENCING_TABLE).update(payload).eq("id",existing.id);
        if(e) throw e;
        Object.assign(existing,payload);
      }else if(p1||p2){
        // If only one side is known because the other source bout is unresolved, wait.
        const leftDone=!left || !!left.ganador;
        const rightDone=!right || !!right.ganador;
        if(leftDone && rightDone){
          if(p1 && !p2){payload.es_pase=true;payload.ganador=p1;}
          if(p2 && !p1){payload.es_pase=true;payload.ganador=p2;}
        }
        const {data:newRows,error:e}=await zaratanDB.from(FENCING_TABLE).insert(payload).select("*");
        if(e) throw e;
        if(newRows?.[0]) current.push(newRows[0]);
      }
    }
    round++; count=desired;
  }
}

async function undoFencingResult(boutId){
  if(!confirm("¿Deshacer este resultado? También se limpiarán los avances posteriores que dependan de él.")) return;
  try{
    const {data:bout,error}=await zaratanDB.from(FENCING_TABLE).select("*").eq("id",boutId).single();
    if(error) throw error;
    const oldWinner=bout.ganador;
    const {error:u}=await zaratanDB.from(FENCING_TABLE).update({ganador:null,actualizado_en:new Date().toISOString()}).eq("id",boutId);
    if(u) throw u;
    // Remove later rounds and rebuild them from currently valid winners.
    const {error:d}=await zaratanDB.from(FENCING_TABLE).delete().gt("ronda",bout.ronda);
    if(d) throw d;
    await propagateFencingWinners();
    await renderFencingAdmin();
  }catch(err){console.error(err);alert("No se ha podido deshacer el resultado.");}
}

async function resetFencingTournament(){
  if(!confirm("¿REINICIAR TODO el torneo de Esgrima? Se perderán cruces y resultados.")) return;
  if(!confirm("Última confirmación: ¿borrar definitivamente el cuadro de Esgrima?")) return;
  try{
    const {error}=await zaratanDB.from(FENCING_TABLE).delete().gte("ronda",1);
    if(error) throw error;
    await renderFencingAdmin();
  }catch(err){console.error(err);alert("No se ha podido reiniciar el torneo.");}
}

render(0);
