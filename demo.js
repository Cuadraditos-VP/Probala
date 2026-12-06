// Probala: versión de prueba de la app de turnos.
// Reemplaza a Firebase por uno "de mentira" que vive solo en este celular, con compañeros inventados
// que contestan solos. Nada sale del celular: no hay internet de por medio ni datos reales.
(() => {
  "use strict";
  // ---------- 1. Lo guardado en el celular va aparte ----------
  // La app de verdad está en la misma dirección (cuadraditos-vp.github.io): con un prefijo propio
  // la demo nunca toca lo que la app real tiene guardado en el mismo celular.
  const PREF = "probala:";
  function envolver(real) {
    // La lista de llaves se guarda y se rehace solo cuando cambia (la app la recorre muchas veces: sin esto andaba lenta)
    let lista = null;
    const mias = () => {
      if (lista) return lista;
      lista = [];
      for (let i = 0; i < real.length; i++) { const k = real.key(i); if (k && k.indexOf(PREF) === 0) lista.push(k.slice(PREF.length)); }
      return lista;
    };
    window.addEventListener("storage", () => { lista = null; });
    return {
      getItem: k => real.getItem(PREF + k),
      setItem: (k, v) => { const nueva = real.getItem(PREF + k) === null; real.setItem(PREF + k, String(v)); if (nueva) lista = null; },
      removeItem: k => { real.removeItem(PREF + k); lista = null; },
      key: i => { const l = mias(); return l[i] == null ? null : l[i]; },
      clear: () => { mias().slice().forEach(k => real.removeItem(PREF + k)); lista = null; },
      get length() { return mias().length; }
    };
  }
  const LS = window.localStorage;
  try { Object.defineProperty(window, "localStorage", { value: envolver(LS), configurable: true }); } catch (e) {}
  try { Object.defineProperty(window, "sessionStorage", { value: envolver(window.sessionStorage), configurable: true }); } catch (e) {}
  const guardado = window.localStorage;

  // ---------- 2. Compañeros y turnos inventados ----------
  const APP = "cajeros";
  const C = { turnos: "turnos_" + APP, padron: "padron_" + APP, yo: "yo_" + APP, legajos: "legajos_" + APP,
    pedidos: "pedidos_" + APP, mensajes: "mensajes_" + APP, chats: "chats_" + APP };
  const YO_UID = "demo-celular";
  const YO_LEG = "40100";
  const NOMBRES = ["ACOSTA, LUCÍA", "BENÍTEZ, MARCOS", "CARRIZO, ROMINA", "DOMÍNGUEZ, PABLO", "FARÍAS, VALERIA",
    "GIMÉNEZ, SERGIO", "HERRERA, NATALIA", "LEDESMA, JAVIER", "MOLINA, CAROLINA", "OJEDA, MATÍAS",
    "PERALTA, SOFÍA", "QUIROGA, DANIEL", "RÍOS, FLORENCIA", "SOSA, ESTEBAN"];
  const BASES = ["M", "T", "N", "MS", "E", "T", "M", "TE", "N", "MD", "T", "M", "MS", "E"];
  const TRABAJA = c => ["", "F", "LAO", "LIC", "DV", "FC", "14F", "C/A", "BLOQ"].indexOf(String(c || "").toUpperCase()) < 0;
  const mesKey = (y, m) => y + "-" + String(m).padStart(2, "0");
  const hoy = () => new Date();
  // Números "al azar" pero siempre iguales para la misma semilla
  function azar(sem) { let s = 0; for (const ch of String(sem)) s = (s * 31 + ch.charCodeAt(0)) >>> 0; return () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; }; }

  function nombreLindo(txt) {
    const t = String(txt || "").trim().replace(/\s+/g, " ").toUpperCase().slice(0, 30);
    if (!t) return "";
    if (t.indexOf(",") >= 0) return t;
    const w = t.split(" ");
    return w.length > 1 ? w[w.length - 1] + ", " + w.slice(0, -1).join(" ") : t;
  }
  function turnosDe(i, base, y, m, dias) {
    const r = azar(base + i + y + m);
    const out = [];
    for (let d = 1; d <= dias; d++) {
      const f = new Date(y, m - 1, d);
      const semana = Math.floor((f - new Date(2026, 0, 5)) / (7 * 864e5));
      const ini = (i * 2 + semana) % 7, dow = (f.getDay() + 6) % 7; // lunes = 0
      if (dow === ini || dow === (ini + 1) % 7) { out.push("F"); continue; }
      const x = r();
      out.push(x < 0.06 ? "T3" : x < 0.1 ? "X" : base);
    }
    return out;
  }
  function crearMes(y, m, nombre) {
    const dias = new Date(y, m, 0).getDate();
    const gente = NOMBRES.map((n, i) => ({ id: String(40101 + i), name: n, codes: turnosDe(i, BASES[i], y, m, dias) }));
    gente.push({ id: YO_LEG, name: nombre, codes: turnosDe(5, "T", y, m, dias) });
    gente.sort((a, b) => a.name.localeCompare(b.name, "es"));
    return { mes: mesKey(y, m), codigos: ["M", "T", "N", "MS", "E", "TE", "T3", "X", "MD", "F"], feriados: [], people: gente,
      inicial: gente.map(p => ({ id: p.id, name: p.name, codes: p.codes.slice() })), version: 1,
      grupos: [{ name: "Grupo 1", count: 8 }, { name: "Grupo 2", count: gente.length - 8 }] };
  }
  function crearEstado(nombre) {
    const h = hoy(), y = h.getFullYear(), m = h.getMonth() + 1;
    const sig = new Date(y, m, 1);
    const st = {};
    st[C.turnos] = {};
    [[y, m], [sig.getFullYear(), sig.getMonth() + 1]].forEach(([yy, mm]) => { const d = crearMes(yy, mm, nombre); st[C.turnos][d.mes] = d; });
    st[C.padron] = {};
    st[C.turnos][mesKey(y, m)].people.forEach(p => { st[C.padron][p.id] = { name: p.name }; });
    st[C.yo] = { [YO_UID]: { id: YO_LEG, name: nombre, t: Date.now(), ab: 1, disp: "demo" } };
    st[C.legajos] = { [YO_LEG]: { uid: YO_UID, id: YO_LEG, name: nombre, t: Date.now() } };
    st[C.pedidos] = { numerador: { n: 23, t: Date.now() } };
    st.__mes = mesKey(y, m);
    sembrarPedidos(st);
    return st;
  }
  // Pedidos de los compañeros: algunos le sirven a quien prueba, otros no
  function sembrarPedidos(st) {
    const h = hoy();
    const abiertos = Object.values(st[C.pedidos]).filter(d => d && d.quiere && !d.estado && d.id !== YO_LEG &&
      new Date(Number(d.mes.slice(0, 4)), Number(d.mes.slice(5)) - 1, d.dia) > h).length;
    let faltan = 6 - abiertos, sirven = 0;
    if (faltan <= 0) return;
    const r = azar(Date.now());
    for (let k = 1; k <= 40 && faltan > 0; k++) {
      const f = new Date(h.getFullYear(), h.getMonth(), h.getDate() + k);
      const mes = mesKey(f.getFullYear(), f.getMonth() + 1), M = st[C.turnos][mes];
      if (!M) continue;
      const di = f.getDate() - 1;
      const yo = M.people.find(p => p.id === YO_LEG), miT = yo.codes[di];
      const bots = M.people.filter(p => p.id !== YO_LEG && TRABAJA(p.codes[di]) && p.codes[di] !== miT);
      if (!bots.length || r() < 0.45) continue;
      const b = bots[Math.floor(r() * bots.length)];
      const id = mes + "_" + b.id + "_" + (di + 1);
      if (st[C.pedidos][id]) continue;
      // Los primeros: que le sirvan (aceptan el turno que tiene ese día)
      let acepta;
      if (sirven < 3 && TRABAJA(miT)) { acepta = r() < 0.3 ? ["*"] : [miT]; sirven++; }
      else acepta = ["M", "T", "N", "MS", "E"].filter(c => c !== b.codes[di] && c !== miT).slice(0, 1 + Math.floor(r() * 2));
      st[C.pedidos][id] = { mes, id: b.id, name: b.name, dia: di + 1, quiere: acepta[0], acepta, tipo: "turno", francos: null,
        ofrece: b.codes[di], uid: "bot-" + b.id, t: Date.now() - Math.floor(r() * 36e5 * 20) };
      faltan--;
    }
  }

  let ST = null;
  const NOMBRE = guardado.getItem("demoNombre");
  try { ST = JSON.parse(guardado.getItem("demoEstado") || "null"); } catch (e) { ST = null; }
  if (NOMBRE && (!ST || ST.__mes !== mesKey(hoy().getFullYear(), hoy().getMonth() + 1))) {
    // Primera vez, o empezó otro mes: se arma todo de nuevo con el mismo nombre
    ST = crearEstado(NOMBRE);
    guardado.setItem("cajYo", YO_LEG); guardado.setItem("cajYoNombre", NOMBRE);
    guardado.setItem("cajPropNovedadLogo", "1"); // el globito del logo lo explica la ayuda de la demo
  }
  if (!ST) ST = {};
  if (NOMBRE && ST[C.pedidos]) sembrarPedidos(ST);
  const guardar = () => { try { guardado.setItem("demoEstado", JSON.stringify(ST)); } catch (e) {} };
  guardar();

  // ---------- 3. El Firebase de mentira ----------
  const DEL = { __del: 1 };
  const listeners = [];
  const clone = x => x == null ? x : JSON.parse(JSON.stringify(x));
  const quitarDel = o => { if (o && typeof o === "object") for (const k of Object.keys(o)) { if (o[k] && o[k].__del) delete o[k]; else quitarDel(o[k]); } return o; };
  function entregar(l, changes) {
    l.cb({ docChanges: () => changes, forEach: f => changes.forEach(c => f(c.doc)), docs: changes.map(c => c.doc), size: changes.length, empty: !changes.length });
  }
  function avisar(coll, id, data, existed, antes) {
    const type = data == null ? "removed" : existed ? "modified" : "added";
    listeners.slice().forEach(l => {
      if (l.coll !== coll) return;
      if (l.id == null) {
        if (l.f && data == null && !(existed && l.f(antes))) return;
        if (l.f && data != null && !l.f(data)) { if (existed && l.f(antes)) entregar(l, [{ type: "removed", doc: { id, data: () => clone(data), exists: true } }]); return; }
        entregar(l, [{ type, doc: { id, data: () => clone(data), exists: data != null } }]);
      } else if (l.id === id) l.cb({ exists: data != null, id, data: () => clone(data) });
    });
  }
  // Aplica una escritura (como Firebase: set, set con merge, update con "a.b" e increment, delete)
  function aplicar(coll, id, op, data, opts) {
    ST[coll] = ST[coll] || {};
    const existed = id in ST[coll], antes = clone(ST[coll][id]);
    let cur = existed ? clone(ST[coll][id]) : null;
    data = clone(data);
    if (op === "delete") cur = null;
    else if (op === "set") {
      if (opts && opts.mergeFields) { cur = cur || {}; opts.mergeFields.forEach(f => { if (f in data) cur[f] = data[f]; else delete cur[f]; }); }
      else if (opts && opts.merge) cur = Object.assign(cur || {}, data);
      else cur = data;
      quitarDel(cur);
    } else if (op === "update") {
      if (!cur) { const e = new Error("not-found"); e.code = "not-found"; throw e; }
      for (const [p, v] of Object.entries(data)) {
        const parts = p.split("."); let o = cur;
        for (let i = 0; i < parts.length - 1; i++) { if (!o[parts[i]] || typeof o[parts[i]] !== "object") o[parts[i]] = {}; o = o[parts[i]]; }
        const last = parts[parts.length - 1];
        if (v && v.__del) delete o[last];
        else if (v && typeof v === "object" && "__inc" in v) o[last] = (Number(o[last]) || 0) + v.__inc;
        else o[last] = v;
      }
    }
    if (cur == null) delete ST[coll][id]; else ST[coll][id] = cur;
    guardar();
    if (coll === C.pedidos && cur && !existed) {
      if (String(cur.id) === YO_LEG && cur.quiere && !cur.estado) sumar("pedidos");
      if (cur.estado === "acordado" && (String(cur.id) === YO_LEG || (cur.con && String(cur.con.id) === YO_LEG))) { sumar("cambios"); invitarQuiero(); }
    }
    avisar(coll, id, cur, existed, antes);
    setTimeout(() => companeros(coll, id), 0);
  }
  const demora = () => new Promise(r => setTimeout(r, 30));
  function write(coll, id, op, data, opts) {
    // Los datos se entregan con un poquito de demora, como en el teléfono de verdad
    return Promise.resolve().then(() => aplicar(coll, id, op, data, opts));
  }
  function docRef(coll, id) {
    const leer = () => { const d = (ST[coll] || {})[id]; return { exists: d != null, id, data: () => clone(d) }; };
    return {
      id,
      set: (d, o) => write(coll, id, "set", d, o),
      update: d => write(coll, id, "update", d),
      delete: () => write(coll, id, "delete"),
      get: () => demora().then(leer),
      onSnapshot: cb => {
        const l = { coll, id, cb }; let vivo = true;
        demora().then(() => { if (!vivo) return; listeners.push(l); cb(leer()); });
        return () => { vivo = false; const i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1); };
      }
    };
  }
  function consulta(coll, f) {
    const docsDe = () => Object.entries(ST[coll] || {}).filter(([, d]) => !f || f(d));
    return {
      get: () => demora().then(() => { const docs = docsDe().map(([id, d]) => ({ id, data: () => clone(d), exists: true })); return { docs, forEach: fn => docs.forEach(fn), size: docs.length, empty: !docs.length }; }),
      onSnapshot: cb => {
        const l = { coll, id: null, cb, f }; let vivo = true;
        demora().then(() => {
          if (!vivo) return;
          listeners.push(l);
          entregar(l, docsDe().map(([id, d]) => ({ type: "added", doc: { id, data: () => clone(d), exists: true } })));
        });
        return () => { vivo = false; const i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1); };
      }
    };
  }
  const db = {
    enablePersistence: () => Promise.resolve(),
    disableNetwork: () => Promise.resolve(),
    enableNetwork: () => Promise.resolve(),
    collection: coll => Object.assign(consulta(coll, null), {
      doc: id => docRef(coll, id),
      where: (campo, op, val) => consulta(coll, d => !!d && (op === "in" ? val.includes(d[campo]) : d[campo] === val))
    }),
    batch: () => { const ops = []; return {
      set: (r, d, o) => ops.push(() => r.set(d, o)), update: (r, d) => ops.push(() => r.update(d)), delete: r => ops.push(() => r.delete()),
      commit: () => Promise.all(ops.map(f => f())) }; },
    runTransaction: async fn => {
      const ops = [];
      const tx = { get: r => r.get(), set: (r, d, o) => { ops.push(() => r.set(d, o)); return tx; },
        update: (r, d) => { ops.push(() => r.update(d)); return tx; }, delete: r => { ops.push(() => r.delete()); return tx; } };
      const res = await fn(tx);
      for (const f of ops) await f();
      return res;
    }
  };
  // Sesión: siempre este celular, sin cuentas ni administrador
  const user = { uid: YO_UID, isAnonymous: true, email: null };
  const auth = {
    currentUser: user,
    onAuthStateChanged: cb => { setTimeout(() => cb(auth.currentUser), 30); return () => {}; },
    signInAnonymously: () => Promise.resolve({ user }),
    signOut: () => Promise.resolve(),
    signInWithEmailAndPassword: () => { const e = new Error("no"); e.code = "auth/operation-not-allowed"; return Promise.reject(e); },
    signInWithPopup: () => { cartelito("En la versión de prueba no hay administrador."); const e = new Error("no"); e.code = "auth/popup-closed-by-user"; return Promise.reject(e); },
    signInWithRedirect: () => Promise.resolve(),
    getRedirectResult: () => Promise.resolve({ user: null })
  };
  const firestore = () => db;
  firestore.FieldValue = { delete: () => DEL, serverTimestamp: () => Date.now(), increment: n => ({ __inc: n }) };
  firestore.FieldPath = function () {};
  const authFn = () => auth;
  authFn.GoogleAuthProvider = function () { this.setCustomParameters = () => {}; };
  authFn.EmailAuthProvider = { credential: (mail, pw) => ({ mail, pw }) };
  window.firebase = { initializeApp: () => {}, firestore, auth: authFn };

  // ---------- 4. Los compañeros contestan solos ----------
  const agendados = new Set();
  const luego = (clave, ms, fn) => { if (agendados.has(clave)) return; agendados.add(clave); setTimeout(() => { agendados.delete(clave); fn(); }, ms); };
  const entre = (a, b) => a + Math.floor(Math.random() * (b - a));
  const persona = (mes, id) => ((ST[C.turnos][mes] || {}).people || []).find(p => String(p.id) === String(id));
  const turnoDe = (mes, id, dia) => { const p = persona(mes, id); return p ? String(p.codes[dia - 1] || "").toUpperCase() : ""; };
  const sigue = d => d && d.quiere && !d.estado;
  function aceptaT(d, c) {
    c = String(c || "").toUpperCase();
    if (!TRABAJA(c) || c === String(d.ofrece || "").toUpperCase()) return false;
    const t = (Array.isArray(d.acepta) && d.acepta.length ? d.acepta : [d.quiere]).map(x => String(x || "").toUpperCase());
    return t.indexOf("*") >= 0 || t.indexOf(c) >= 0;
  }
  function companeros(coll, id) {
    if (!NOMBRE) return;
    const d = (ST[coll] || {})[id];
    if (!d) return;
    // a) Pidió un cambio: a los pocos segundos le contesta un compañero al que le sirve
    if (coll === C.pedidos && String(d.id) === YO_LEG && sigue(d) && !Object.keys(d.respuestas || {}).length) {
      luego("resp:" + id, entre(4000, 7000), () => {
        const p = ST[C.pedidos][id];
        if (!sigue(p) || Object.keys(p.respuestas || {}).length) return;
        const M = ST[C.turnos][p.mes]; if (!M) return;
        const bots = M.people.filter(x => x.id !== YO_LEG).sort(() => Math.random() - 0.5);
        let resp = null;
        for (const b of bots) {
          const tiene = String(b.codes[p.dia - 1] || "").toUpperCase();
          if (aceptaT(p, tiene)) { resp = { id: b.id, name: b.name, tiene, uid: "bot-" + b.id, t: Date.now() }; break; }
          if (p.tipo === "franco" && tiene === "F" && Array.isArray(p.francos)) {
            const n = p.francos.map(Number).find(n => TRABAJA(b.codes[n - 1]) && String(b.codes[n - 1]) !== "F");
            if (n) { resp = { id: b.id, name: b.name, tiene: "F", uid: "bot-" + b.id, t: Date.now(), dia: n, deja: String(b.codes[n - 1]).toUpperCase() }; break; }
          }
        }
        if (!resp) { cartelito("Por ahora a ningún compañero le sirve ese cambio. Probá aceptar más turnos (o \"cualquiera\")."); return; }
        aplicar(C.pedidos, id, "update", { ["respuestas." + resp.id]: resp });
      });
    }
    // b) Le dijo "Me sirve" al pedido de un compañero: el compañero confirma
    if (coll === C.pedidos && String(d.id) !== YO_LEG && sigue(d) && d.respuestas && d.respuestas[YO_LEG]) {
      luego("conf:" + id, entre(4000, 7000), () => {
        const p = ST[C.pedidos][id];
        if (!sigue(p) || !p.respuestas || !p.respuestas[YO_LEG]) return;
        const r = p.respuestas[YO_LEG], t = Date.now();
        const num = ((ST[C.pedidos].numerador || {}).n || 0) + 1;
        const descartados = Object.keys(p.respuestas).filter(x => x !== YO_LEG);
        const acu = r.dia
          ? { tipo: "franco", mes: p.mes, dia: p.dia, dia2: Number(r.dia), estado: "acordado", t, descartados, id: p.id, name: p.name, quiere: "F", ofrece: p.ofrece, cubre: r.deja,
            con: { id: YO_LEG, name: r.name, tiene: "F", recibe: p.ofrece, deja: r.deja }, num }
          : { mes: p.mes, dia: p.dia, estado: "acordado", t, descartados, id: p.id, name: p.name, quiere: r.tiene, ofrece: p.ofrece,
            con: { id: YO_LEG, name: r.name, tiene: r.tiene, recibe: p.ofrece }, num };
        aplicar(C.pedidos, "acuerdo_" + id + "_" + t, "set", acu);
        aplicar(C.pedidos, "numerador", "set", { n: num, t });
        aplicar(C.pedidos, id, "delete");
      });
    }
    // c) Mensaje al administrador: contesta la demo
    if (coll === C.mensajes && String(d.id) === YO_LEG && d.de !== "admin" && !d.resp) {
      luego("msg:" + id, entre(3000, 5000), () => {
        const m = ST[C.mensajes][id]; if (!m || m.resp) return;
        aplicar(C.mensajes, id, "update", { resp: { txt: "¡Hola! Esto es una versión de prueba, así que acá no hay un administrador de verdad. En la app real, tu mensaje le llega a quien arma la programación y te contesta por acá mismo.", t: Date.now() } });
      });
    }
    // d) Charla con un compañero: contesta
    if (coll === C.chats && String(d.de) === YO_LEG && d.para !== "division") {
      luego("chat:" + id, entre(3000, 6000), () => {
        const b = Object.values(ST[C.turnos]).map(M => M.people.find(x => String(x.id) === String(d.para))).find(Boolean);
        if (!b) return;
        const prev = Object.values(ST[C.chats] || {}).filter(x => String(x.de) === String(b.id) && String(x.para) === YO_LEG).length;
        const nom = b.name.split(",")[1] ? b.name.split(",")[1].trim().split(" ")[0] : b.name;
        const RESP = ["¡Hola! Sí, decime 😊", "Dale, lo vemos. Fijate en Cambios que ahí lo arreglamos.", "Buenísimo, gracias por avisar.",
          "Uh, ese día no puedo, perdón. Probá con otro compañero.", "Joya, después hablamos en el trabajo 👍"];
        const t = Date.now(), mes = d.mes || ST.__mes;
        aplicar(C.chats, b.id + "_" + YO_LEG + "_" + t, "set", { de: b.id, deName: b.name, para: YO_LEG, paraName: d.deName || NOMBRE,
          uid: "bot-" + b.id, txt: RESP[Math.min(prev, RESP.length - 1)], t, mes });
        void nom;
      });
    }
  }
  // Al abrir: si quedó algo pendiente de la vez anterior, los compañeros lo retoman
  setTimeout(() => { [C.pedidos, C.mensajes, C.chats].forEach(c => Object.keys(ST[c] || {}).forEach(id => companeros(c, id))); }, 2500);

  // ---------- 5. Lo único que sale del celular: visitas y "la quiero" (sin nombres) ----------
  // Va al Firebase de Cajeros (probala_visitas / probala_quiero). Solo el admin lo lee (☰ → 📊 Probala).
  // Las reglas solo dejan escribir esos campos. En pruebas (localhost) no se manda nada.
  const FS = "https://firestore.googleapis.com/v1/projects/programacioncajeros-a7420/databases/(default)/documents/";
  const MANDA = /github\.io$/.test(location.hostname) || !!guardado.getItem("__mandaPrueba"); // (las pruebas lo prenden y atajan el envío)
  let aparato = guardado.getItem("demoAparato");
  if (!aparato) { aparato = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join("") + Date.now().toString(36); guardado.setItem("demoAparato", aparato); }
  const valor = v => typeof v === "number" ? { integerValue: String(Math.round(v)) } : { stringValue: String(v) };
  function mandar(coll, campos) {
    if (!MANDA) return Promise.resolve(false);
    const mask = Object.keys(campos).map(k => "updateMask.fieldPaths=" + k).join("&");
    const fields = {}; Object.keys(campos).forEach(k => { fields[k] = valor(campos[k]); });
    return fetch(FS + coll + "/" + aparato + "?" + mask, { method: "PATCH", keepalive: true, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields }) }).then(r => r.ok).catch(() => false);
  }
  function stats() { try { return JSON.parse(guardado.getItem("demoStats") || "null") || {}; } catch (e) { return {}; } }
  let statsT = null;
  function mandarStats() {
    clearTimeout(statsT);
    statsT = setTimeout(() => { const x = stats(); mandar("probala_visitas", { primera: x.primera || Date.now(), ult: Date.now(), ab: x.ab || 1,
      pedidos: x.pedidos || 0, cambios: x.cambios || 0, disp: dispositivo() }); }, 1500);
  }
  function sumar(campo) { const x = stats(); x[campo] = (x[campo] || 0) + 1; guardado.setItem("demoStats", JSON.stringify(x)); mandarStats(); }
  function dispositivo() {
    const ua = navigator.userAgent || "";
    const so = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "Mac" : "Otro";
    const app = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
    return so + (app ? " (app)" : "");
  }
  // Una visita = abrirla, o volver después de 30 minutos sin usarla
  function revisarVisita() {
    if (!NOMBRE || document.hidden) return;
    const ult = Number(guardado.getItem("demoEnUso") || 0);
    if (Date.now() - ult > 30 * 60 * 1000) {
      const x = stats(); if (!x.primera) x.primera = Date.now(); x.ab = (x.ab || 0) + 1;
      guardado.setItem("demoStats", JSON.stringify(x)); mandarStats();
    }
    guardado.setItem("demoEnUso", String(Date.now()));
  }
  if (NOMBRE) {
    revisarVisita();
    setInterval(revisarVisita, 30000);
    document.addEventListener("visibilitychange", revisarVisita);
  }
  function quiero(despues) {
    const ya = guardado.getItem("demoQuiero");
    const ov = overlay("<h1>🙋 ¡La quiero para mi sector!</h1>" +
      "<p>Contanos de qué sector sos. No te pedimos nombre ni teléfono: solo sirve para saber dónde la quieren.</p>" +
      '<input id="demoSector" maxlength="60" placeholder="Tu sector" autocomplete="off" value="' + esc(ya || "") + '">' +
      '<button class="demo-btn" id="demoQuieroOk">' + (ya ? "Cambiar mi sector" : "¡La quiero!") + "</button>" +
      '<button class="demo-btn sec" id="demoQuieroNo">' + (despues ? "Ahora no" : "Volver") + "</button>" +
      '<p class="demo-nota" id="demoQuieroMsg"></p>');
    const inp = ov.querySelector("#demoSector");
    const ok = () => {
      const sec = inp.value.trim().replace(/\s+/g, " ").slice(0, 60);
      if (!sec) { inp.focus(); return; }
      guardado.setItem("demoQuiero", sec);
      mandar("probala_quiero", { sector: sec, t: Date.now() });
      ov.querySelector(".demo-card").innerHTML = "<h1>¡Gracias! 🙌</h1><p>Ya quedó anotado que la quieren en <b style=\"color:#fff\">" + esc(sec) +
        "</b>. Cuantos más compañeros la pidan, más rápido llega.</p>" +
        '<button class="demo-btn" id="demoComp2">Compartila con un compañero</button><button class="demo-btn sec" id="demoCerrar2">Seguir probando</button>';
      ov.querySelector("#demoComp2").addEventListener("click", compartir);
      ov.querySelector("#demoCerrar2").addEventListener("click", () => ov.remove());
    };
    ov.querySelector("#demoQuieroOk").addEventListener("click", ok);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") ok(); });
    ov.querySelector("#demoQuieroNo").addEventListener("click", () => ov.remove());
  }
  // Después del primer cambio cerrado (el mejor momento), una sola vez se le ofrece pedirla
  function invitarQuiero() {
    if (guardado.getItem("demoInvitoQuiero") || guardado.getItem("demoQuiero")) return;
    guardado.setItem("demoInvitoQuiero", "1");
    setTimeout(() => quiero(true), 6000);
  }

  // ---------- 6. Lo propio de la demo: bienvenida, franja de prueba y compartir ----------
  function cartelito(txt) {
    const t = document.createElement("div");
    t.className = "demo-toast"; t.textContent = txt;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add("ver"), 20);
    setTimeout(() => { t.classList.remove("ver"); setTimeout(() => t.remove(), 400); }, 5000);
  }
  const LINK = location.origin + location.pathname.replace(/index\.html$/, "");
  const TXT_COMPARTIR = "Mirá esta app para ver la programación de turnos en el celular y cambiar turnos con los compañeros. Probala (es de prueba, con datos inventados): " + LINK;
  function compartir() {
    if (navigator.share) { navigator.share({ title: "Probá la app de turnos", text: TXT_COMPARTIR }).catch(() => {}); return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(TXT_COMPARTIR), "_blank");
  }
  function empezarDeNuevo() {
    if (!confirm("¿Empezar de nuevo? Se borra todo lo que hiciste en la prueba.")) return;
    guardado.clear();
    try { window.sessionStorage.clear(); } catch (e) {}
    location.reload();
  }
  const CSS = `
  .demo-ov{position:fixed;inset:0;z-index:100000;background:linear-gradient(160deg,#0f2a44,#1e3a5f 55%,#0f4c4c);color:#fff;display:flex;align-items:center;justify-content:center;padding:20px;font-family:inherit;overflow:auto}
  .demo-card{max-width:420px;width:100%;text-align:center}
  .demo-card img{width:84px;height:84px;border-radius:20px;box-shadow:0 8px 24px rgba(0,0,0,.35);margin-bottom:14px}
  .demo-card h1{font-size:1.7rem;margin:0 0 8px;line-height:1.15}
  .demo-card p{color:#cbd5e1;font-size:1rem;line-height:1.4;margin:0 0 16px}
  .demo-card input{width:100%;box-sizing:border-box;font-size:1.15rem;padding:14px;border-radius:12px;border:0;text-align:center;margin-bottom:12px}
  .demo-btn{width:100%;font-size:1.1rem;font-weight:700;padding:14px;border:0;border-radius:12px;background:#ea580c;color:#fff;cursor:pointer}
  .demo-btn.sec{background:rgba(255,255,255,.12);font-weight:600;margin-top:10px}
  .demo-nota{font-size:.8rem!important;color:#94a3b8!important;margin-top:14px!important}
  .demo-lista{text-align:left;background:rgba(255,255,255,.08);border-radius:14px;padding:6px 14px;margin:0 0 16px}
  .demo-lista div{padding:9px 0;border-bottom:1px solid rgba(255,255,255,.1);font-size:.95rem;line-height:1.35;color:#e2e8f0}
  .demo-lista div:last-child{border-bottom:0}
  .demo-lista b{color:#fdba74}
  .demo-pill{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:9000;background:#0f2a44;color:#fff;border:0;border-radius:999px;padding:7px 12px;font-size:.8rem;font-weight:700;box-shadow:0 3px 10px rgba(0,0,0,.3);cursor:pointer;opacity:.92}
  .demo-toast{position:fixed;left:50%;bottom:70px;transform:translate(-50%,20px);opacity:0;transition:.3s;z-index:100001;background:#0f172a;color:#fff;padding:10px 16px;border-radius:12px;font-size:.9rem;max-width:88vw;text-align:center}
  .demo-toast.ver{opacity:1;transform:translate(-50%,0)}`;
  function overlay(html) {
    const ov = document.createElement("div");
    ov.className = "demo-ov"; ov.innerHTML = '<div class="demo-card">' + html + "</div>";
    document.body.appendChild(ov);
    return ov;
  }
  function bienvenida() {
    const ov = overlay('<img src="icon-192.png" alt=""><h1>Probá la app de turnos</h1>' +
      "<p>Tu programación en el celular, siempre a mano, y los cambios de turno con tus compañeros sin papeles ni idas y vueltas.</p>" +
      '<p><b style="color:#fff">¿Cómo te llamás?</b></p><input id="demoNom" maxlength="30" placeholder="Tu nombre o apodo" autocomplete="off">' +
      '<button class="demo-btn" id="demoEntrar">Entrar</button>' +
      '<p class="demo-nota">Es una versión de prueba: los compañeros y los turnos son inventados. Lo que escribas queda solo en tu celular y no le llega a nadie.</p>');
    const inp = ov.querySelector("#demoNom");
    const entrar = () => {
      const n = nombreLindo(inp.value);
      if (!n) { inp.focus(); return; }
      guardado.setItem("demoNombre", n);
      guardado.removeItem("demoEstado");
      location.reload();
    };
    ov.querySelector("#demoEntrar").addEventListener("click", entrar);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") entrar(); });
  }
  function queProbar(primera) {
    const nom = NOMBRE.split(",")[1] ? NOMBRE.split(",")[1].trim() : NOMBRE;
    const ov = overlay("<h1>" + (primera ? "¡Hola, " + esc(nom.charAt(0) + nom.slice(1).toLowerCase()) + "!" : "Versión de prueba") + "</h1>" +
      "<p>Ya estás en la programación, rodeado de compañeros inventados. Probá esto:</p>" +
      '<div class="demo-lista">' +
      "<div><b>Tu fila</b> está marcada en la grilla. Tocá un día para ver o cambiar tu turno.</div>" +
      "<div><b>Tu almanaque</b>: tocá tu apellido arriba. Lo podés compartir por WhatsApp.</div>" +
      "<div><b>Cambios</b>: hay compañeros buscando cambio. Si uno te sirve, tocá <i>Me sirve</i> y en unos segundos te confirma.</div>" +
      "<div><b>Pedí un cambio vos</b>: tocá un turno tuyo → <i>Pedir cambio</i>. Al ratito alguien te contesta.</div>" +
      "<div><b>Mensajes</b>: tocá el logo de arriba a la izquierda para escribirle a un compañero.</div></div>" +
      '<button class="demo-btn" id="demoVamos">' + (primera ? "¡Vamos!" : "Seguir probando") + '</button>' +
      (primera ? "" : '<button class="demo-btn" id="demoQuiero" style="background:#16a34a;margin-top:10px">🙋 ¡La quiero para mi sector!</button>' +
        '<button class="demo-btn sec" id="demoComp">Compartila con un compañero</button>' +
        '<p class="demo-nota" style="color:#e2e8f0!important;font-size:.92rem!important">¿Te gustaría tenerla en tu sector? Contale a tu jefe: la app se arma con la programación de cada sector.</p>' +
        '<button class="demo-btn sec" id="demoReset">Empezar de nuevo</button>'));
    ov.querySelector("#demoVamos").addEventListener("click", () => ov.remove());
    if (!primera) {
      ov.querySelector("#demoComp").addEventListener("click", compartir);
      ov.querySelector("#demoQuiero").addEventListener("click", () => { ov.remove(); quiero(false); });
      ov.querySelector("#demoReset").addEventListener("click", empezarDeNuevo);
    }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  document.addEventListener("DOMContentLoaded", () => {
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    if (!NOMBRE) { bienvenida(); return; }
    const pill = document.createElement("button");
    pill.type = "button"; pill.className = "demo-pill"; pill.textContent = "Versión de prueba · ¿Te gustó?";
    pill.addEventListener("click", () => queProbar(false));
    document.body.appendChild(pill);
    if (!guardado.getItem("demoVioAyuda")) { guardado.setItem("demoVioAyuda", "1"); queProbar(true); }
  });
  window.__demo = { compartir, empezarDeNuevo, cartelito, quiero, stats };
})();
