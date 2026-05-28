<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>IntegralMaster</title>

<script src="https://cdnjs.cloudflare.com/ajax/libs/mathjs/11.11.0/math.min.js"></script>

<script src="https://cdn.jsdelivr.net/npm/algebrite@1.4.0/dist/algebrite.bundle-for-browser.min.js"></script>

<script src="https://polyfill.io/v3/polyfill.min.js?features=es6"></script>

<script id="MathJax-script" async
src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>

<style>

*{
margin:0;
padding:0;
box-sizing:border-box;
font-family:Arial,sans-serif;
}

body{
background:#0f172a;
color:white;
min-height:100vh;
padding:20px;
transition:0.4s;
}

header{
display:flex;
justify-content:space-between;
align-items:center;
margin-bottom:25px;
}

h1{
font-size:2rem;
}

.container{
display:grid;
gap:20px;
max-width:1200px;
margin:auto;
}

.card{
background:#1e293b;
padding:20px;
border-radius:18px;
box-shadow:0 0 15px rgba(0,0,0,0.3);
}

textarea{
width:100%;
height:130px;
padding:15px;
border:none;
border-radius:12px;
margin-top:15px;
font-size:18px;
resize:none;
background:#334155;
color:white;
}

textarea:focus{
outline:none;
}

.keyboard{
display:flex;
flex-wrap:wrap;
gap:10px;
margin-top:15px;
}

.buttons{
display:flex;
flex-wrap:wrap;
gap:10px;
margin-top:20px;
}

button{
padding:12px 18px;
border:none;
border-radius:12px;
cursor:pointer;
background:#2563eb;
color:white;
font-size:15px;
transition:0.3s;
}

button:hover{
background:#1d4ed8;
transform:scale(1.05);
}

.result-box{
margin-top:10px;
line-height:1.8;
word-wrap:break-word;
}

.history-item{
padding:10px;
border-bottom:1px solid #475569;
}

.light{
background:#f1f5f9;
color:black;
}

.light .card{
background:white;
}

.light textarea{
background:#e2e8f0;
color:black;
}

.light .history-item{
border-bottom:1px solid #cbd5e1;
}

@media(max-width:700px){

header{
flex-direction:column;
gap:15px;
}

.buttons{
flex-direction:column;
}

button{
width:100%;
}

}

</style>
</head>

<body>

<header>

<h1>IntegralMaster</h1>

<button id="themeBtn">🌙</button>

</header>

<div class="container">

<div class="card">

<h2>Calculadora de Integrales</h2>

<textarea
id="integralInput"
placeholder="Ejemplo: ∫ cos(x) dx"></textarea>

<div class="keyboard">

<button onclick="insertar('∫ ')">∫</button>

<button onclick="insertar('sin(')">sin</button>

<button onclick="insertar('cos(')">cos</button>

<button onclick="insertar('tan(')">tan</button>

<button onclick="insertar('ln(')">ln</button>

<button onclick="insertar('sqrt(')">√</button>

<button onclick="insertar('^')">^</button>

<button onclick="insertar('/')">÷</button>

<button onclick="insertar(' dx')">dx</button>

</div>

<div class="buttons">

<button onclick="resolverIntegral()">Resolver</button>

<button onclick="limpiar()">Limpiar</button>

<button onclick="guardarFavorito()">Favorito</button>

<button onclick="exportarPDF()">PDF</button>

</div>

</div>

<div class="card">

<h2>Método Detectado</h2>

<div id="metodo" class="result-box"></div>

</div>

<div class="card">

<h2>Procedimiento</h2>

<div id="steps" class="result-box"></div>

</div>

<div class="card">

<h2>Resultado</h2>

<div id="result" class="result-box"></div>

</div>

<div class="card">

<h2>Historial</h2>

<div id="history"></div>

</div>

</div>

<script>

const input = document.getElementById("integralInput");

const result = document.getElementById("result");

const steps = document.getElementById("steps");

const metodo = document.getElementById("metodo");

const historyDiv = document.getElementById("history");

const themeBtn = document.getElementById("themeBtn");





/* =========================
   MODO OSCURO
========================= */

if(localStorage.getItem("theme")==="light"){
document.body.classList.add("light");
}

themeBtn.addEventListener("click",()=>{

document.body.classList.toggle("light");

if(document.body.classList.contains("light")){

localStorage.setItem("theme","light");

}else{

localStorage.setItem("theme","dark");

}

});





/* =========================
   INSERTAR SÍMBOLOS
========================= */

function insertar(valor){

input.value += valor;

}





/* =========================
   VALIDAR
========================= */

function validar(exp){

if(exp.trim()===""){

return "La integral está vacía";

}

let abiertos = 0;

for(let i=0;i<exp.length;i++){

if(exp[i]==="("){

abiertos++;

}

if(exp[i]===")"){

abiertos--;

}

if(abiertos<0){

return "Paréntesis incorrectos";

}

}

if(abiertos!==0){

return "Paréntesis incompletos";

}

return "ok";

}





/* =========================
   DETECTAR MÉTODO
========================= */

function detectarMetodo(exp){

if(exp.includes("sin")){

return "Integral trigonométrica seno";

}

if(exp.includes("cos")){

return "Integral trigonométrica coseno";

}

if(exp.includes("tan")){

return "Integral trigonométrica tangente";

}

if(exp.includes("ln")){

return "Integral logarítmica";

}

if(exp.includes("e^")){

return "Integral exponencial";

}

if(exp.includes("/")){

return "Fracciones parciales";

}

if(exp.includes("(")){

return "Sustitución";

}

return "Integral algebraica";

}





/* =========================
   RESOLVER
========================= */

function resolverIntegral(){

const exp = input.value;

const validacion = validar(exp);

if(validacion!=="ok"){

result.innerHTML = validacion;

return;

}

const metodoDetectado = detectarMetodo(exp);

metodo.innerHTML = metodoDetectado;

try{

/* =========================
   LIMPIEZA AUTOMÁTICA
========================= */

let limpia = exp;

/* ELIMINA ∫ */

limpia = limpia.replace(/∫/g,"");

/* ELIMINA dx */

limpia = limpia.replace(/dx/g,"");

/* CORRECCIÓN FUNCIONES */

limpia = limpia.replace(/sin/g,"sin");

limpia = limpia.replace(/cos/g,"cos");

limpia = limpia.replace(/tan/g,"tan");

/* LIMPIA ESPACIOS */

limpia = limpia.trim();

/* =========================
   RESOLVER
========================= */

const respuesta =
Algebrite.integral(limpia).toString();

/* =========================
   PROCEDIMIENTO
========================= */

let procedimiento = "";

procedimiento +=
"<p>1. Se detectó el símbolo de integral.</p>";

procedimiento +=
"<p>2. Se eliminó el diferencial dx.</p>";

procedimiento +=
`<p>3. Método detectado: ${metodoDetectado}</p>`;

procedimiento +=
"<p>4. Se aplicó integración simbólica.</p>";

procedimiento +=
"<p>5. Resultado simplificado.</p>";

procedimiento +=
"<p>6. Se agregó la constante de integración.</p>";

steps.innerHTML = procedimiento;

/* =========================
   RESULTADO
========================= */

result.innerHTML = `
\\[
${exp} =
${respuesta}+C
\\]
`;

MathJax.typeset();

/* =========================
   HISTORIAL
========================= */

guardarHistorial(exp,respuesta);

}catch(error){

result.innerHTML = `
<p>Error matemático.</p>

<p>Ejemplos válidos:</p>

<p>∫ cos(x) dx</p>

<p>∫ sin(x) dx</p>

<p>∫ tan(x) dx</p>

<p>∫ x^2 dx</p>
`;

}

}





/* =========================
   LIMPIAR
========================= */

function limpiar(){

input.value = "";

result.innerHTML = "";

steps.innerHTML = "";

metodo.innerHTML = "";

}





/* =========================
   FAVORITOS
========================= */

function guardarFavorito(){

let favoritos =
JSON.parse(localStorage.getItem("favoritos")) || [];

favoritos.push(input.value);

localStorage.setItem(
"favoritos",
JSON.stringify(favoritos)
);

alert("Guardado en favoritos");

}





/* =========================
   HISTORIAL
========================= */

function guardarHistorial(exp,res){

let historial =
JSON.parse(localStorage.getItem("historial")) || [];

historial.push({

expresion:exp,

resultado:res,

fecha:new Date().toLocaleString()

});

localStorage.setItem(
"historial",
JSON.stringify(historial)
);

cargarHistorial();

}

function cargarHistorial(){

let historial =
JSON.parse(localStorage.getItem("historial")) || [];

let html = "";

historial.reverse().forEach(item=>{

html += `
<div class="history-item">

<p><b>Integral:</b> ${item.expresion}</p>

<p><b>Resultado:</b> ${item.resultado}</p>

<p><b>Fecha:</b> ${item.fecha}</p>

</div>
`;

});

historyDiv.innerHTML = html;

}

cargarHistorial();





/* =========================
   GUARDADO AUTOMÁTICO
========================= */

window.addEventListener("beforeunload",()=>{

localStorage.setItem(
"tempIntegral",
input.value
);

});

window.addEventListener("load",()=>{

const temp =
localStorage.getItem("tempIntegral");

if(temp){

input.value = temp;

}

});





/* =========================
   EXPORTAR PDF
========================= */

function exportarPDF(){

window.print();

}

</script>

</body>
</html>