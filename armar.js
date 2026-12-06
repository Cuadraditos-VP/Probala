// Arma la demo a partir de la app de Cajeros (misma app, sin Firebase real ni datos de nadie).
// Uso:  node armar.js ../CAJEROS
// Lee <carpeta de cajeros>/index.html y escribe index.html acá. Si algo de lo que se reemplaza
// ya no está en Cajeros, se corta con un error (para no publicar una demo a medias).
const fs = require("fs"), path = require("path");
const ORIGEN = path.resolve(process.argv[2] || path.join(__dirname, "..", "CAJEROS"));
let h = fs.readFileSync(path.join(ORIGEN, "index.html"), "utf8");

function cambiar(desc, buscar, poner, todas) {
  const hay = typeof buscar === "string" ? h.includes(buscar) : buscar.test(h);
  if (!hay) { console.error("✗ No encontré: " + desc); process.exit(1); }
  if (typeof buscar === "string") h = todas ? h.split(buscar).join(poner) : h.replace(buscar, poner);
  else h = h.replace(buscar, poner);
  console.log("✓ " + desc);
}

// 1. Firebase de verdad → el de mentira (demo.js)
cambiar("scripts de Firebase",
  /<script src="https:\/\/www\.gstatic\.com\/firebasejs\/[^"]+firebase-app-compat\.js"><\/script>\s*<script src="[^"]+auth-compat\.js"><\/script>\s*<script src="[^"]+firestore-compat\.js"><\/script>/,
  '<script src="demo.js"></script>');
cambiar("datos del proyecto de Firebase", /const FIREBASE_CONFIG = \{[\s\S]*?\};/, 'const FIREBASE_CONFIG = { projectId: "demo" };');
cambiar("correo del admin", /const ADMIN_EMAIL = "[^"]+";/, 'const ADMIN_EMAIL = "admin@demo.invalid";');
// 2. Sin firma del autor (la demo es anónima por ahora)
cambiar("firma del autor", /<div id="firmaCod">[\s\S]*?<\/script>\s*(?=<\/body>)/, "");
// 3. Nombres: nada de "Cajeros"
cambiar("título de la pestaña", /<title>[^<]*<\/title>/, "<title>Probá la app de turnos</title>");
cambiar("nombre en el iPhone", '<meta name="apple-mobile-web-app-title" content="Cajeros">', '<meta name="apple-mobile-web-app-title" content="Turnos">');
cambiar("título de arriba", ">PROGRAMACIÓN CAJEROS<", ">PROGRAMACIÓN DE TURNOS<");
cambiar("título por mes", 'document.title = "Cajeros " +', 'document.title = "Turnos " +');
cambiar("almanaque compartido", '"Programación cajeros — "', '"Programación de turnos — "');
cambiar("textos \"de los cajeros\"", "de los cajeros", "del sector", true);
// 4. Sin nombres en los comentarios del código
cambiar("nombre del dueño en comentarios", /Guillermo/g, "el dueño");
cambiar("apellido en comentarios", /Nemaric/g, "N.");
// 5. Un cambio acordado ya vale: no se habla de presentarlo ni de que falte el aval (a pedido del dueño, 6/12)
cambiar("banco: presentá el Nº", '(a.pasado ? "Ya está en la programación oficial" : a.num ? "Presentá el Nº " + a.num + " en la División" : "Ya está cargado en tu celular")',
  '"Cambio hecho ✓"');
cambiar("confirmar: lo actualiza el admin", "Se carga en el celular de los dos. La programación oficial la actualiza el admin.", "Queda hecho al instante para los dos.", true);
cambiar("cartelito: presentá ese número", '" · Cambio Nº " + num + ". Presentá ese número en la División."', '" · Cambio Nº " + num + ". ¡Listo, ya está hecho!"');
cambiar("aviso: presentá ese número", "if ((soyPide || soyCon) && d.num && !d.pasado) out.push(", "if (false) out.push(");
cambiar("aviso: texto de presentar", '"</b>. Presentá ese número en la División para que lo pase a lo oficial."', '"</b>."');
cambiar("charla con la División", "// La División, también fija arriba (los de la División no se escriben a sí mismos)\n      if (!soyDivision()) {",
  "// (en la demo no hay División)\n      if (false) {");

fs.writeFileSync(path.join(__dirname, "index.html"), h);
// Íconos (los mismos de la app)
["icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon.png", "favicon.ico"].forEach(f => {
  const o = path.join(ORIGEN, f);
  if (fs.existsSync(o)) fs.copyFileSync(o, path.join(__dirname, f));
});
const quedan = (h.match(/nemaric|programacioncajeros|AIzaSy|Presentá/gi) || []);
if (quedan.length) { console.error("✗ Quedó algo que no tiene que estar: " + quedan.join(", ")); process.exit(1); }
console.log("Listo: index.html (" + Math.round(h.length / 1024) + " KB)");
