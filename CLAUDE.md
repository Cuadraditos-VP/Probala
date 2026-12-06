# Probala — versión de prueba de la app de turnos

Demo para mostrarle la app a gente de **otros sectores**: es la app de Cajeros (`Cuadraditos-VP/CAJEROS`) con un
Firebase "de mentira" que vive solo en el celular (`demo.js`). Compañeros y turnos inventados; nada sale del celular.
Por ahora es **anónima** (a pedido del dueño): sin firma del autor, sin su nombre ni correo, sin botón para contactarlo (si quieren, le escriben por Instagram).

## Cómo se arma
```
node armar.js ../CAJEROS
```
Toma `index.html` de Cajeros y escribe el de acá: cambia los scripts de Firebase por `demo.js`, saca la firma del autor,
los datos del proyecto, el correo del admin y los nombres de los comentarios, y pone "turnos" donde decía "cajeros".
Si algo de lo que reemplaza ya no está en Cajeros, se corta (arreglar `armar.js`). **No editar `index.html` a mano**:
se pisa al volver a armar. Lo propio de la demo va en `demo.js`.

Un cambio acordado **ya vale** (a pedido del dueño, 6/12): `armar.js` saca todo lo de "presentá el Nº en la División",
el aviso del número y la charla con la División. El logo sigue siendo el chalequito de Cajeros (lo pidió así).

## demo.js
- **Llaves del celular con prefijo `probala:`** (envuelve `localStorage`/`sessionStorage`): la app real está en la misma
  dirección (cuadraditos-vp.github.io) y la demo no le puede tocar nada. La lista de llaves se guarda y se rehace solo
  cuando cambia: la app la recorre cientos de veces y, con las llaves de la app real en el mismo celular, andaba lenta. Por lo mismo, `sw.js` solo borra sus copias `probala-…`.
- **Bienvenida**: "¿Cómo te llamás?" → esa persona queda en la grilla (legajo 40100) con 14 compañeros inventados, el mes
  actual y el siguiente. Si cambia el mes, se arma de nuevo con el mismo nombre. Después, una ayuda con qué probar.
- **Compañeros que contestan solos** (`companeros`): a un pedido propio le responde "Me sirve" uno al que le sirva;
  si responde "Me sirve" al pedido de otro, ese confirma (con número de cambio); el mensaje al admin y las charlas
  tienen respuesta automática. Siempre hay unos 6 pedidos abiertos de compañeros (`sembrarPedidos`), algunos le sirven.
- **Lo único que sale del celular** (a pedido del dueño): visitas y "¡La quiero para mi sector!", sin nombres, por REST al
  Firebase de Cajeros (`probala_visitas/{aparato}` = primera, ult, ab, pedidos, cambios, disp; `probala_quiero/{aparato}` =
  sector, t). Una visita = abrirla o volver tras 30 min. Solo se manda desde github.io (en pruebas, `__mandaPrueba`).
  El admin lo ve en Cajeros: ☰ → 📊 Probala. Reglas: `REGLAS-FIREBASE-PROBALA.md` en el repo de Cajeros.
  "¡La quiero!" está en la hoja de "¿Te gustó?" y se ofrece sola una vez, después del primer cambio cerrado.
- Botón fijo "Versión de prueba · ¿Te gustó?": ayuda, **Compartila con un compañero** (WhatsApp) y "Pedísela a tu jefe",
  y Empezar de nuevo. Sin administrador ni División.
