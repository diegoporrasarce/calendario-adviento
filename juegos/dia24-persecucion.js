'use strict';
/* Día 24 — La persecución (el final del calendario).
   1) Escena: en el tejado del edificio aparece el Grinch, coge el saco de regalos y sale corriendo.
   2) Tejados (2 tramos, el segundo más rápido): la chica corre sola. Espacio / ↑ / tocar = saltar; ↓ = agacharse.
      Hay chimeneas y antenas (saltar), guirnaldas bajas (agacharse), placas de hielo (se patina más rápido),
      toldos (rebotan muy alto para cruzar huecos grandes). El Grinch tira carbón que rueda (saltar) y bolas de nieve
      a la altura de la cabeza (agacharse). Se le caen regalos del saco. Le estorban el muñeco de nieve (día 7)
      y el gato del vecino (día 8).
   3) Vuelo: el Grinch huye en un trineo-cohete y Papá Noel le presta su trineo a la chica (↑ ↓ o el dedo):
      columnas de humo, nubarrones y bolas de nieve.
   4) Final en el tejado de su edificio, con la estrella (día 23): el Grinch salta de chimenea en chimenea tirando
      carbón; la chica se mueve con ← → y le tira bolas de nieve (Espacio / tocar). A los 3 aciertos se rinde,
      se quita la máscara… y era el autor del calendario. Diálogo con su retrato (dias.json: "dialogoFinal", "autor").
   Todo el rato hay una barra de distancia: cada fallo le aleja y cada regalo o ayuda le acerca. Si se escapa,
   se pierde y se repite desde el principio del tramo en el que se iba. */
window.JUEGOS = window.JUEGOS || {};
window.JUEGOS['dia24-persecucion'] = {
  iniciarJuego(contenedor, alTerminar, datos) {
    const { PALETA: C, texto } = Comun;
    const G = 720, SALTO = 268, REBOTE = 1.36, COYOTE = 0.09, BUFFER = 0.14;
    const TRAMOS = [
      { largo: 1400, vel: 95, hueco: [26, 42], obst: 0.5 },
      { largo: 1600, vel: 112, hueco: [30, 50], obst: 0.62 }
    ];
    const INICIO = 440;                                                    // tejado del edificio del calendario
    const LARGO_VUELO = 2300, VEL_VUELO = 115;
    const ACIERTOS = 3;
    // distancia al Grinch (0 = pegada a él, 1 = se escapa): lo que suma cada cosa
    const D = { inicio: 0.35, golpe: 0.14, choque: 0.13, caida: 0.22, regalo: -0.025, ayuda: -0.12, acierto: -0.12, limpia: -0.006, jefe: 0.03 };
    const LINEAS = (Array.isArray(datos && datos.dialogoFinal) && datos.dialogoFinal.length ? datos.dialogoFinal : [
      '¡Vale, vale! Me has pillado…',
      'No era un ladrón de verdad: solo quería regalarte una última aventura antes de Nochebuena.',
      'Los regalos siempre fueron para ti. ¡Feliz Navidad!'
    ]).map((l) => String(l).replace(/…/g, '...'));
    const AUTOR = String((datos && datos.autor) || 'YO').toUpperCase();

    // ---------- Recorrido de los tejados (siempre el mismo, con una semilla fija) ----------
    let semilla = 24;
    const azar = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
    const entre = (a, b) => a + azar() * (b - a);
    const tejados = [], regalosMapa = [], limites = [], sucesos = [];
    const CASA = { x0: -200, x1: INICIO, y: 150, tipo: 0, obst: [] };
    (function generar() {
      tejados.push(CASA);
      let x = INICIO, y = 150, fin = INICIO, n = 0;
      TRAMOS.forEach((f, i) => {
        fin += f.largo; limites.push(fin);
        let enTramo = 0;
        while (x < fin) {
          enTramo++; n++;
          const conToldo = i === 1 && enTramo === 3;                       // antes del hueco grande hay un toldo
          let hueco = entre(f.hueco[0], f.hueco[1]);
          const w = entre(150, 250), ny = Math.max(122, Math.min(172, y + entre(-18, 18)));
          const ant = tejados[tejados.length - 1];
          if (ant.toldo) { hueco = 84; }
          const t = { x0: x + hueco, x1: x + hueco + w, y: ny, tipo: 1 + (n % 3), obst: [], hielo: i === 1 && (enTramo === 5 || enTramo === 6) };
          regalosMapa.push({ x: x + hueco / 2, y: Math.min(y, ny) - 38 });   // regalo en lo alto del salto
          // obstáculos, separados y lejos de los bordes
          let cx = t.x0 + 60;
          const tope = t.x1 - (conToldo ? 125 : 105);
          while (cx < tope) {
            if (azar() < f.obst && !t.hielo) {
              const k = azar(), tipo = k < 0.45 ? 'chimenea' : k < 0.7 ? 'antena' : 'guirnalda';
              if (tipo === 'chimenea') t.obst.push({ tipo, x: cx, w: 12, h: 14 + Math.floor(azar() * 5) });
              if (tipo === 'antena') t.obst.push({ tipo, x: cx + 3, w: 3, h: 24 });
              if (tipo === 'guirnalda') { t.obst.push({ tipo, x: cx, w: 70, h: 17 }); regalosMapa.push({ x: cx + 35, y: ny - 6 }); cx += 56; }
              else regalosMapa.push({ x: cx + 6, y: ny - 46 });
              cx += 78;
            } else { if (azar() < 0.5) regalosMapa.push({ x: cx + 10, y: ny - (azar() < 0.5 ? 10 : 30) }); cx += 46; }
          }
          if (conToldo) t.toldo = { x0: t.x1 - 16, x1: t.x1 - 2 };
          // ayudas de días anteriores: el muñeco de nieve (día 7) y el gato del vecino (día 8)
          if (i === 0 && enTramo === 4) { t.obst = t.obst.filter((o) => o.x < t.x0 + 60 || o.x > t.x0 + 150); sucesos.push({ tipo: 'muneco', x: t.x0 + 110, y: ny }); }
          if (i === 1 && enTramo === 2) { t.obst = t.obst.filter((o) => o.x < t.x0 + 50 || o.x > t.x0 + 150); sucesos.push({ tipo: 'gato', x: t.x0 + 100, y: ny }); }
          tejados.push(t);
          x = t.x1; y = ny;
        }
      });
      // último tejado: largo y llano; ahí se sube el Grinch a su trineo-cohete
      tejados.push({ x0: x + 34, x1: x + 34 + 380, y, tipo: 2, obst: [], ultimo: true });
      regalosMapa.push({ x: x + 17, y: y - 38 });
    })();
    const FINAL = tejados[tejados.length - 1], DESPEGUE = FINAL.x0 + 250;
    const tejadoEn = (x) => tejados.find((t) => x >= t.x0 && x <= t.x1);
    const tramoEn = (x) => { const i = limites.findIndex((l) => x < l); return i < 0 ? TRAMOS.length - 1 : i; };

    // ---------- Recorrido del vuelo: humo de chimeneas (de abajo) y nubarrones (de arriba) ----------
    const obstVuelo = [], regalosVuelo = [];
    (function generarVuelo() {
      let x = 260, k = 0;
      while (x < LARGO_VUELO - 200) {
        const deArriba = k % 3 === 1;
        if (deArriba) obstVuelo.push({ tipo: 'nube', x, w: 34, y: Math.round(entre(30, 75)) });       // de arriba hasta y
        else obstVuelo.push({ tipo: 'humo', x, w: 16, y: Math.round(entre(75, 140)) });              // de y hasta abajo
        regalosVuelo.push({ x: x + 60, y: Math.round(entre(30, 130)) });
        x += Math.round(entre(105, 150)); k++;
      }
    })();

    let control = -1;                       // punto de control alcanzado: -1 intro, 0 tramo 1, 1 tramo 2, 2 vuelo, 3 final
    let estado, reloj, jug, ladron, regalos, cogidos, camara, cartel, saco, linea, letras, nieve, parpadeo, dist, tiros, sucesosVivos;
    let vuelo, regVuelo, jefe, avisos, apiActual;

    function reiniciar(api) {
      apiActual = api;
      reloj = 0; cogidos = 0; cartel = null; linea = 0; letras = 0; parpadeo = 0; dist = D.inicio; tiros = []; avisos = new Set();
      jug = { x: 70, y: 150, vy: 0, enSuelo: true, aire: 0, buffer: 0, parada: 0, inv: 0, agachada: false, hielo: false };
      ladron = { x: 330, y: 230, visible: false, saco: false, dir: -1, mascara: 1, manos: 0, tropiezo: 0, proxTiro: 2.5 };
      saco = { x: 250, y: 150, visible: true };
      regalos = regalosMapa.map((r) => ({ ...r, cogido: false, caido: 0 }));
      regVuelo = regalosVuelo.map((r) => ({ ...r, cogido: false }));
      sucesosVivos = sucesos.map((s) => ({ ...s, hecho: false, t: 0 }));
      for (const t of tejados) for (const o of t.obst) o.tocada = false;
      CASA.x1 = INICIO;
      vuelo = null; jefe = null;
      camara = 0;
      nieve = Array.from({ length: 50 }, () => ({ x: Math.random() * 700, y: Math.random() * 260, v: 12 + Math.random() * 18 }));
      if (control < 0) { estado = 'intro'; return; }
      // reintento: se vuelve al principio del tramo en el que se iba
      ladron.visible = true; ladron.saco = true; ladron.dir = 1; saco.visible = false;
      if (control <= 1) {
        const t = control === 0 ? tejados[1] : tejados.find((q) => q.x0 >= limites[0]);
        jug.x = control === 0 ? 70 : t.x0 + 14; jug.y = control === 0 ? 150 : t.y; ladron.x = jug.x + 110; ladron.y = alturaLadron(ladron.x);
        estado = 'carrera';
        decir('fase', control === 0 ? 'TEJADOS: ¡A POR ÉL!' : 'TEJADOS 2: ¡MÁS RÁPIDO!', 1.6);
        for (const r of regalos) if (r.x < jug.x) r.cogido = true;
        for (const s of sucesosVivos) if (s.x < jug.x + 60) s.hecho = true;
      } else if (control === 2) empezarVuelo();
      else empezarJefe();
    }

    function decir(quien, txt, vida = 2.2) { cartel = { quien, txt, vida }; }
    const acercar = (d) => { dist = Math.max(0.04, Math.min(1, dist + d)); };
    function avisarUnaVez(clave, quien, txt, vida) { if (avisos.has(clave)) return; avisos.add(clave); decir(quien, txt, vida); }

    // ---------- Lógica ----------
    function actualizar(dt, api) {
      apiActual = api;
      reloj += dt;
      if (cartel) { cartel.vida -= dt; if (cartel.vida <= 0) cartel = null; }
      if (jug.inv > 0) jug.inv -= dt;
      for (const s of nieve) { s.y += s.v * dt; s.x -= 8 * dt; if (s.y > 260) { s.y = -5; s.x = Math.random() * 700; } }
      const e = api.entrada, pulsa = e.pulsado('accion') | e.pulsado('arriba') | e.pulsado('toque');
      api.cambiarFlechas(estado === 'jefe' ? ['izquierda', 'derecha'] : estado === 'carrera' || estado === 'vuelo' ? ['arriba', 'abajo'] : []);

      if (estado === 'intro') return intro(dt, pulsa);
      if (estado === 'carrera') carrera(dt, api, pulsa);
      else if (estado === 'despegue') despegue(dt);
      else if (estado === 'vuelo') volar(dt, api);
      else if (estado === 'aterriza') aterrizar(dt);
      else if (estado === 'jefe') pelea(dt, api, pulsa);
      else if (estado === 'pillado') return pillado(dt, pulsa);
      else if (estado === 'dialogo') {
        const t = LINEAS[linea];
        letras = Math.min(t.length, letras + dt * 38);
        if (pulsa) {
          if (letras < t.length) letras = t.length;
          else if (linea < LINEAS.length - 1) { linea++; letras = 0; Sonido.efecto('carta'); }
          else { estado = 'fin'; reloj = 0; Sonido.efecto('completar'); }
        }
        return;
      } else if (estado === 'fin') { if (reloj > 0.6) api.ganar(); return; }
      if ((estado === 'carrera' || estado === 'vuelo' || estado === 'jefe') && dist >= 1) {
        Sonido.efecto('perder');
        api.perder('¡EL GRINCH SE HA ESCAPADO CON LOS REGALOS!');
      }
    }

    function intro(dt, pulsa) {
      // el Grinch sube por el borde del tejado, coge el saco y escapa
      if (reloj > 0.6) { ladron.visible = true; ladron.y = Math.max(150, 230 - (reloj - 0.6) * 260); }
      if (reloj > 1.0 && !cartel && reloj < 1.2) decir('ladron', '¡JE, JE, JE! ¡ESTOS REGALOS SON MÍOS!');
      if (reloj < 2.6) ladron.x = 330;
      else if (reloj < 3.2) ladron.x = 330 - (reloj - 2.6) * 120;           // va a por el saco
      else if (reloj < 3.6) ladron.x = 258;
      else { ladron.dir = 1; ladron.x = 258 + (reloj - 3.6) * 140; }       // y sale corriendo
      if (reloj > 3.2 && !ladron.saco) { ladron.saco = true; saco.visible = false; Sonido.efecto('coger'); decir('chica', '¡EH! ¡DEVUÉLVEME LOS REGALOS!'); }
      if (reloj > 4.6 || (pulsa && reloj > 1.2)) {
        estado = 'carrera'; reloj = 0; control = 0; ladron.saco = true; ladron.visible = true; saco.visible = false; ladron.dir = 1; ladron.y = 150;
        decir('fase', 'TEJADOS: ¡A POR ÉL!', 1.6);
      }
    }

    // golpe de un proyectil u obstáculo: se para un momento y el Grinch se aleja
    function golpe(api, cuanto, txt) {
      if (jug.inv > 0) return;
      acercar(cuanto); jug.inv = 1.0; jug.parada = Math.max(jug.parada, 0.3);
      Sonido.efecto('golpe'); api.sacudir(0.2); decir('chica', txt || '¡AY!', 0.8);
    }

    function carrera(dt, api, pulsa) {
      const e = api.entrada, f = TRAMOS[tramoEn(jug.x)];
      const t = tejadoEn(jug.x);
      jug.hielo = !!(t && t.hielo && jug.enSuelo);
      if (jug.parada > 0) jug.parada -= dt;
      const vel = jug.parada > 0 ? 0 : f.vel * (jug.hielo ? 1.35 : 1);
      // salto con margen (un poco antes de tocar el suelo o un poco después de dejarlo); agacharse con ↓
      if (pulsa) jug.buffer = BUFFER; else jug.buffer -= dt;
      jug.aire = jug.enSuelo ? 0 : jug.aire + dt;
      jug.agachada = jug.enSuelo && e.abajo && jug.buffer <= 0;
      if (jug.buffer > 0 && (jug.enSuelo || jug.aire < COYOTE) && jug.vy >= 0) { jug.vy = -SALTO; jug.enSuelo = false; jug.aire = COYOTE; jug.buffer = 0; jug.agachada = false; Sonido.efecto('saltar'); }
      const antesX = jug.x, antesY = jug.y;
      jug.x += vel * dt;
      jug.vy += G * dt; jug.y += jug.vy * dt;
      const tj = tejadoEn(jug.x);
      jug.enSuelo = false;
      if (tj && jug.vy >= 0 && antesY <= tj.y + 1 && jug.y >= tj.y) {
        jug.y = tj.y; jug.vy = 0; jug.enSuelo = true;
        if (tj.toldo && jug.x >= tj.toldo.x0 && jug.x <= tj.toldo.x1) {    // el toldo hace rebotar muy alto
          jug.vy = -SALTO * REBOTE; jug.enSuelo = false; jug.aire = COYOTE; Sonido.efecto('boing');
          avisarUnaVez('toldo', 'chica', '¡BOING!', 0.9);
        }
      } else if (tj && jug.y > tj.y + 3 && !tejadoEn(antesX)) { jug.x = tj.x0 - 1; }   // contra la pared: cae
      if (jug.hielo) avisarUnaVez('hielo', 'chica', '¡A PATINAR, COMO EN EL ESTANQUE!', 1.6);
      // obstáculos
      if (tj) for (const o of tj.obst) {
        if (o.tipo === 'guirnalda') {
          const ys = tj.y - o.h, arriba = jug.y - (jug.agachada ? 11 : 22);
          if (!o.tocada && jug.x + 3 > o.x && jug.x - 3 < o.x + o.w && arriba <= ys + 1 && jug.y >= ys) { o.tocada = true; golpe(api, D.choque, '¡LAS LUCES!'); }
          continue;
        }
        const arriba = tj.y - o.h;
        if (jug.x + 4 > o.x && jug.x - 4 < o.x + o.w && jug.y > arriba + 1) {
          jug.x = o.x - 4.01; jug.parada = Math.max(jug.parada, 0.05);
          if (!o.tocada) { o.tocada = true; jug.parada = 0.45; acercar(D.choque); Sonido.efecto('golpe'); api.sacudir(0.2); decir('chica', '¡AY!', 0.8); }
        }
      }
      // caída por un hueco: vuelve a aparecer al principio del tejado siguiente
      if (jug.y > 270) {
        const sig = tejados.find((q) => q.x0 > jug.x - 10) || FINAL;
        jug.x = sig.x0 + 14; jug.y = sig.y; jug.vy = 0; jug.enSuelo = true; jug.inv = 1.2;
        const pierde = Math.min(2, cogidos); cogidos -= pierde;
        acercar(D.caida);
        Sonido.efecto('perder'); api.sacudir(0.3); decir('chica', pierde ? `¡UPS! -${pierde} REGALOS` : '¡UPS!', 1.2);
      }
      // regalos: caen del saco cuando pasa el ladrón; se cogen al tocarlos
      for (const r of regalos) {
        if (!r.cogido && r.caido === 0 && ladron.x > r.x) r.caido = 0.001;
        if (r.caido > 0 && r.caido < 1) r.caido = Math.min(1, r.caido + dt * 2.5);
        const alto = jug.agachada ? 8 : 16;
        if (!r.cogido && r.caido >= 1 && Math.abs(r.x - jug.x) < 10 && Math.abs(r.y - (jug.y - alto * 0.75)) < alto) { r.cogido = true; cogidos++; acercar(D.regalo); Sonido.efecto('coger'); }
      }
      // sin tropezar, se le va acercando
      if (jug.parada <= 0) acercar((D.limpia + (jug.hielo ? -0.03 : 0)) * dt);

      // el Grinch: delante, más lejos cuanto mayor es la distancia; tropieza con las ayudas
      if (ladron.tropiezo > 0) ladron.tropiezo -= dt;
      const meta = Math.min(DESPEGUE, jug.x + 40 + dist * 210);
      ladron.x += (meta - ladron.x) * Math.min(1, dt * (ladron.tropiezo > 0 ? 0.6 : 3));
      ladron.y = alturaLadron(ladron.x);
      for (const s of sucesosVivos) {
        s.t += dt;
        if (!s.hecho && ladron.x >= s.x - 8) {
          s.hecho = true; s.t = 0; ladron.tropiezo = 0.9; acercar(D.ayuda); Sonido.efecto(s.tipo === 'gato' ? 'miau' : 'golpe');
          decir('ladron', s.tipo === 'gato' ? '¡AAAH! ¡UN GATO!' : '¡AY! ¿¡QUIÉN HA PUESTO AQUÍ UN MUÑECO!?', 1.6);
          s.dicho = false;
        }
        if (s.hecho && !s.dicho && s.t > 1.5 && Math.abs(jug.x - s.x) < 260) {
          s.dicho = true; decir('chica', s.tipo === 'gato' ? '¡BIEN HECHO, MICHI!' : '¡GRACIAS, MUÑECO DEL DÍA 7!', 1.6);
        }
      }
      // el Grinch tira cosas hacia atrás: carbón que rueda por el tejado y bolas de nieve a la altura de la cabeza
      ladron.proxTiro -= dt;
      const cerca = ladron.x - jug.x < (apiActual ? apiActual.ancho : 320) * 0.7;
      if (ladron.proxTiro <= 0 && cerca && ladron.tropiezo <= 0 && tejadoEn(ladron.x) && ladron.x < DESPEGUE - 30) {
        const tramo = tramoEn(jug.x);
        ladron.proxTiro = tramo === 0 ? entre(2.4, 3.4) : entre(1.7, 2.6);
        const bola = azar() < (tramo === 0 ? 0.35 : 0.5);
        tiros.push(bola ? { tipo: 'bola', x: ladron.x - 6, y: ladron.y - 16, vx: -95, vy: 0 } : { tipo: 'carbon', x: ladron.x - 6, y: ladron.y, vx: -70, vy: 0, rueda: true });
        Sonido.efecto('carta');
        if (bola) avisarUnaVez('bola', 'chica', '¡AGÁCHATE CON ↓!', 1.4); else avisarUnaVez('carbon', 'chica', '¡CARBÓN! ¡SALTA!', 1.2);
      }
      for (let i = tiros.length - 1; i >= 0; i--) {
        const p = tiros[i];
        p.x += p.vx * dt;
        if (p.tipo === 'bola') { const q = tejadoEn(p.x); if (q) p.y = q.y - 16; }
        if (p.tipo === 'carbon') {
          const q = tejadoEn(p.x);
          if (p.rueda && q && Math.abs(p.y - q.y) < 4) p.y = q.y;
          else { p.rueda = false; p.vy += G * dt; p.y += p.vy * dt; }
        }
        const arriba = jug.y - (jug.agachada ? 11 : 22);
        const toca = Math.abs(p.x - jug.x) < 6 && (p.tipo === 'bola' ? p.y >= arriba - 2 && p.y <= jug.y : p.y - 6 <= jug.y && p.y >= arriba);
        if (toca) { tiros.splice(i, 1); golpe(api, D.golpe, p.tipo === 'bola' ? '¡PLAF!' : '¡AY!'); continue; }
        if (p.y > 280 || p.x < jug.x - 200) tiros.splice(i, 1);
      }
      // aviso de tramo nuevo
      const nuevo = tramoEn(jug.x);
      if (nuevo === 1 && control < 1) { control = 1; Sonido.efecto('empezar'); decir('fase', 'TEJADOS 2: ¡MÁS RÁPIDO!', 1.6); }
      // al final de los tejados, el Grinch se sube a su trineo-cohete
      if (jug.x >= DESPEGUE - 70) { estado = 'despegue'; reloj = 0; tiros = []; ladron.x = DESPEGUE; ladron.y = FINAL.y; jug.agachada = false; Sonido.efecto('abrir'); decir('ladron', '¡HASTA NUNCA, CHIQUILLA!', 1.8); }
    }

    // el ladrón salta los huecos en arco
    function alturaLadron(x) {
      const t = tejadoEn(x);
      if (t) return t.y;
      const i = tejados.findIndex((q) => q.x0 > x), a = tejados[i - 1], b = tejados[i];
      if (!a || !b) return 150;
      const k = (x - a.x1) / (b.x0 - a.x1);
      return a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 26;
    }

    /* ---------- Cambio a volar: él se va en su trineo-cohete; llega Papá Noel con el suyo ---------- */
    let trineoNoel = null;
    function despegue(dt) {
      jug.x = Math.min(jug.x + 60 * dt, DESPEGUE - 70); jug.y = FINAL.y;
      if (reloj > 0.6) { ladron.y = FINAL.y - (reloj - 0.6) * 70; ladron.x = DESPEGUE + (reloj - 0.6) * 90; }
      if (reloj > 1.4 && !trineoNoel) { trineoNoel = { x: jug.x - 150, y: FINAL.y - 90 }; Sonido.efecto('abrir'); }
      if (trineoNoel) {
        trineoNoel.x += (jug.x - 12 - trineoNoel.x) * Math.min(1, dt * 2.5); trineoNoel.y += (FINAL.y - 10 - trineoNoel.y) * Math.min(1, dt * 2.5);
        if (reloj > 2.0 && reloj < 2.1) decir('fase', '¡PAPÁ NOEL TE PRESTA SU TRINEO!', 2.0);
      }
      if (reloj > 3.6) { control = 2; empezarVuelo(); }
    }

    function empezarVuelo() {
      estado = 'vuelo'; reloj = 0; tiros = []; trineoNoel = null;
      vuelo = { x: 0, y: 90, vy: 0 }; dist = Math.min(dist, 0.55);
      ladron.visible = true; ladron.saco = true; ladron.dir = 1; ladron.proxTiro = 2.2;
      decir('fase', 'EN TRINEO: ↑ ↓ O EL DEDO', 1.8);
    }

    function volar(dt, api) {
      const e = api.entrada, d = disposicion(api);
      vuelo.x += VEL_VUELO * dt;
      // control: ↑ ↓, o el trineo va hacia la altura del dedo
      let objetivo = 0;
      if (e.arriba || e.abajo) objetivo = (e.abajo ? 1 : 0) - (e.arriba ? 1 : 0);
      else if (e.puntero.abajo) { const py = e.puntero.y / d.K - d.oy; objetivo = Math.max(-1, Math.min(1, (py - (vuelo.y - 4)) / 18)); }
      vuelo.vy += (objetivo * 105 - vuelo.vy) * Math.min(1, dt * 8);
      vuelo.y = Math.max(Math.max(-6, 18 - d.oy), Math.min(178, vuelo.y + vuelo.vy * dt));
      // choques: el trineo (con ella) contra el humo, los nubarrones y las bolas de nieve
      const caja = { x0: vuelo.x - 2, x1: vuelo.x + 20, y0: vuelo.y - 16, y1: vuelo.y + 10 };
      for (const o of obstVuelo) {
        if (o.tocado || caja.x1 < o.x || caja.x0 > o.x + o.w) continue;
        const dentro = o.tipo === 'humo' ? caja.y1 > o.y + 2 : caja.y0 < o.y - 2;
        if (dentro && jug.inv <= 0) { o.tocado = true; acercar(D.golpe); jug.inv = 1.1; Sonido.efecto('golpe'); api.sacudir(0.25); decir('chica', o.tipo === 'humo' ? '¡COF, COF!' : '¡QUÉ NUBARRÓN!', 0.9); }
      }
      for (const r of regVuelo) if (!r.cogido && r.x > caja.x0 - 4 && r.x < caja.x1 + 4 && r.y > caja.y0 - 4 && r.y < caja.y1 + 4) { r.cogido = true; cogidos++; acercar(D.regalo); Sonido.efecto('coger'); }
      // el Grinch, delante, sube y baja; tira bolas de nieve hacia atrás
      ladron.x = vuelo.x + 100 + dist * 150;
      ladron.y = 70 + Math.sin(reloj * 1.3) * 45;
      ladron.proxTiro -= dt;
      if (ladron.proxTiro <= 0 && vuelo.x < LARGO_VUELO - 250) {
        ladron.proxTiro = entre(1.5, 2.3);
        tiros.push({ tipo: 'bola', x: ladron.x - 10, y: ladron.y - 8, vx: -60, vy: (vuelo.y - 4 - (ladron.y - 8)) * 0.35 });
        Sonido.efecto('carta');
      }
      for (let i = tiros.length - 1; i >= 0; i--) {
        const p = tiros[i];
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (jug.inv <= 0 && p.x > caja.x0 && p.x < caja.x1 && p.y > caja.y0 && p.y < caja.y1) {
          tiros.splice(i, 1); acercar(D.golpe); jug.inv = 1.1; Sonido.efecto('golpe'); api.sacudir(0.2); decir('chica', '¡PLAF!', 0.8); continue;
        }
        if (p.x < vuelo.x - 150) tiros.splice(i, 1);
      }
      acercar(D.limpia * dt);
      if (vuelo.x >= LARGO_VUELO) { estado = 'aterriza'; reloj = 0; tiros = []; decir('fase', '¡HA VUELTO A TU TEJADO!', 1.8); }
    }

    function aterrizar(dt) {
      vuelo.x += VEL_VUELO * 0.6 * dt; vuelo.y += (140 - vuelo.y) * Math.min(1, dt * 2);
      ladron.x += 100 * dt; ladron.y += (150 - ladron.y) * Math.min(1, dt * 2);
      if (reloj > 2) { control = 3; empezarJefe(); }
    }

    /* ---------- Final en el tejado de su edificio ---------- */
    function empezarJefe() {
      const W = disposicion(apiActual).W;
      estado = 'jefe'; reloj = 0; tiros = []; vuelo = null; dist = Math.min(dist, 0.55);
      CASA.x1 = Math.max(INICIO, W + 40);
      const xs = [0.58, 0.73, 0.88].map((k) => Math.round(W * k)), hs = [24, 36, 28];
      jefe = { chimeneas: xs.map((x, i) => ({ x, h: hs[i] })), en: 1, de: 1, estado: 'quieto', t: 0, dura: 1.6, aciertos: 0,
               bolas: [], carbon: [], tirado: false, frio: 0, xMax: Math.round(W * 0.46) };
      jug.x = Math.round(W * 0.2); jug.y = 150; jug.vy = 0; jug.enSuelo = true; jug.parada = 0; jug.agachada = false;
      ladron.visible = true; ladron.saco = true; ladron.dir = -1; ladron.tropiezo = 0;
      saco.visible = false; camara = 0;
      decir('fase', '¡DALE 3 VECES CON BOLAS DE NIEVE!', 2.2);
    }
    const cimaJefe = (i) => ({ x: jefe.chimeneas[i].x + 6, y: 150 - jefe.chimeneas[i].h });

    function pelea(dt, api, pulsa) {
      const e = api.entrada, j = jefe;
      // la chica: ← → por su lado del tejado; Espacio / tocar = tirar una bola de nieve
      const dx = (e.derecha ? 1 : 0) - (e.izquierda ? 1 : 0);
      jug.x = Math.max(14, Math.min(j.xMax, jug.x + dx * 85 * dt)); jug.andando = dx !== 0;
      j.frio = Math.max(0, j.frio - dt);
      if (pulsa && j.frio <= 0) {
        j.frio = 0.5;
        const c = cimaJefe(j.en);
        j.bolas.push({ x0: jug.x + 4, y0: jug.y - 16, x1: c.x, y1: c.y - 14, t: 0, dura: 0.55, chim: j.en });
        Sonido.efecto('saltar');
      }
      // el Grinch: quieto en una chimenea, avisa (tiembla) y salta a otra; si le dan, se queda aturdido
      j.t += dt;
      if (j.estado === 'quieto') {
        if (!j.tirado && j.t > j.dura * 0.4) {                             // tira carbón hacia donde está ella
          j.tirado = true;
          const c = cimaJefe(j.en);
          j.carbon.push({ x0: c.x - 4, y0: c.y - 16, x1: jug.x, y1: 150, t: 0, dura: 1.05 });
          Sonido.efecto('carta');
        }
        if (j.t > j.dura) { j.estado = 'avisa'; j.t = 0; }
      } else if (j.estado === 'avisa') {
        if (j.t > 0.4) { j.estado = 'salta'; j.t = 0; j.de = j.en; do j.en = Math.floor(Math.random() * 3); while (j.en === j.de); }
      } else if (j.estado === 'salta') {
        if (j.t > 0.45) { j.estado = 'quieto'; j.t = 0; j.tirado = false; j.dura = entre(1.2, 1.9) - j.aciertos * 0.15; }
      } else if (j.estado === 'aturdido') {
        if (j.t > 1.0) { j.estado = 'avisa'; j.t = 0; }
      }
      // bolas de nieve de ella
      for (let i = j.bolas.length - 1; i >= 0; i--) {
        const b = j.bolas[i];
        b.t += dt;
        if (b.t < b.dura) continue;
        j.bolas.splice(i, 1);
        if (b.chim === j.en && (j.estado === 'quieto' || j.estado === 'avisa')) {
          j.aciertos++; j.estado = 'aturdido'; j.t = 0; acercar(D.acierto);
          cogidos += 2; api.aviso('+2', cimaJefe(j.en).x * disposicion(api).K, (cimaJefe(j.en).y - 40 + disposicion(api).oy) * disposicion(api).K, C.oroClaro);
          Sonido.efecto('golpe'); api.sacudir(0.2);
          decir('ladron', ['¡AY! ¡ESTÁ FRÍA!', '¡AAAY! ¡PARA!', '¡VALE, VALE!'][Math.min(2, j.aciertos - 1)], 1.2);
          if (j.aciertos >= ACIERTOS) { rendirse(); return; }
        } else { j.fallos = (j.fallos || 0) + 1; if (j.fallos === 1) decir('chica', '¡ESPERA A QUE SE QUEDE QUIETO!', 1.4); }
      }
      // carbón del Grinch: cae donde estaba ella; si sigue ahí, le da
      for (let i = j.carbon.length - 1; i >= 0; i--) {
        const c = j.carbon[i];
        c.t += dt;
        if (c.t < c.dura) continue;
        j.carbon.splice(i, 1);
        if (Math.abs(c.x1 - jug.x) < 9 && jug.inv <= 0) { acercar(D.golpe + 0.02); jug.inv = 1.0; Sonido.efecto('golpe'); api.sacudir(0.25); decir('chica', '¡AY!', 0.8); }
        else avisarUnaVez('esquiva', 'chica', '¡MUÉVETE CON ← → PARA ESQUIVAR!', 1.4);
      }
      acercar(D.jefe * dt);
    }

    function rendirse() {
      // baja de la chimenea de un salto y se rinde delante de ella
      estado = 'pillado'; reloj = 0; ladron.dir = -1; ladron.x = Math.min(jefe.xMax + 40, jug.x + 34); ladron.y = 150;
      jefe.bolas = []; jefe.carbon = [];
      jug.andando = false;
      Sonido.efecto('completar'); decir('chica', '¡TE PILLÉ!', 1.6);
    }

    function pillado(dt, pulsa) {
      // se rinde, suelta el saco, levanta las manos y se quita la máscara
      if (reloj > 0.5 && ladron.saco) { ladron.saco = false; saco.visible = true; saco.x = ladron.x + 16; saco.y = ladron.y; Sonido.efecto('golpe'); }
      if (reloj > 1.0 && reloj < 1.1 && (!cartel || cartel.quien !== 'ladron')) decir('ladron', '¡VALE, VALE! ¡ME RINDO!', 1.6);
      ladron.manos = reloj > 2.4 ? 1 : 0;
      if (reloj > 2.6) ladron.mascara = Math.max(0, 1 - (reloj - 2.6) / 0.8);   // la máscara sube y sale
      if (reloj > 2.6 && reloj < 2.7) { Sonido.efecto('abrir'); parpadeo = 0.6; }
      if (parpadeo > 0) parpadeo -= dt;
      if (reloj > 3.8 && reloj < 3.9 && (!cartel || cartel.quien !== 'chica')) decir('chica', '¿¡ERAS TÚ!?', 1.8);
      if (reloj > 5.4 || (pulsa && reloj > 4)) { estado = 'dialogo'; linea = 0; letras = 0; ladron.manos = 0; cartel = null; }
    }

    // ---------- Dibujo ----------
    const r = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const LADRILLOS = [['#7a2e24', '#5e2620'], ['#4a3a5a', '#3a2c4a'], ['#3e5068', '#2e3c52'], ['#6b4a3a', '#56392c']];

    function disposicion(api) {
      const K = Math.max(1, Math.min(Math.floor(api.alto / 150), Math.floor(api.ancho / 240)));
      const W = Math.ceil(api.ancho / K), H = Math.ceil(api.alto / K);
      return { K, W, H, oy: Math.round(H * 0.74 - 150) };
    }

    function chimenea(ctx, cx, cy, w, h) {
      r(ctx, '#7a3a2c', cx, cy, w, h); r(ctx, '#5e2c22', cx, cy + 5, w, 1); r(ctx, '#5e2c22', cx + 5, cy + 9, 1, 4);
      r(ctx, '#cfc8bd', cx - 1, cy - 2, w + 2, 3); r(ctx, C.nieve, cx - 1, cy - 4, w + 2, 2);
    }

    function edificio(ctx, t, cam, d, tt) {
      const [c1, c2] = LADRILLOS[t.tipo];
      const x0 = Math.round(t.x0 - cam), w = Math.round(t.x1 - t.x0), y = t.y + d.oy;
      r(ctx, c1, x0, y, w, d.H - y + 2);
      for (let fy = y + 6, f = 0; fy < d.H; fy += 5, f++) for (let fx = x0 + (f % 2 ? 0 : 4); fx < x0 + w - 2; fx += 9) r(ctx, c2, fx, fy, 6, 1);
      for (let fy = y + 16; fy < d.H - 6; fy += 26) for (let fx = x0 + 14; fx < x0 + w - 18; fx += 30) {
        const luz = ((fx + cam) * 7 + fy * 3) % 5 !== 0;
        r(ctx, C.tinta, fx - 1, fy - 1, 12, 14); r(ctx, luz ? '#ffd98a' : '#22283e', fx, fy, 10, 12); if (luz) r(ctx, '#ffefb8', fx, fy, 10, 3);
        r(ctx, C.tinta, fx + 4, fy, 1, 12);
      }
      r(ctx, '#3a2a2a', x0 - 2, y - 2, w + 4, 4);
      if (t.hielo) {                                                       // placa de hielo: azul y con brillos
        r(ctx, '#9fd0ec', x0 - 3, y - 4, w + 6, 3); r(ctx, '#6aa4c8', x0 - 3, y - 1, w + 6, 1);
        for (let fx = x0; fx < x0 + w; fx += 11) if ((Math.floor(tt * 4) + fx) % 3 === 0) r(ctx, C.blanco, fx + 3, y - 4, 2, 1);
      } else { r(ctx, C.nieve, x0 - 3, y - 4, w + 6, 3); r(ctx, C.nieve2, x0 - 3, y - 1, w + 6, 1); }
      for (let fx = x0; fx < x0 + w; fx += 7) r(ctx, C.hielo, fx + 2, y + 2, 1, 2 + ((fx + Math.round(cam)) % 3));
      for (const o of t.obst) {
        const ox = Math.round(o.x - cam);
        if (o.tipo === 'chimenea') chimenea(ctx, ox, y - o.h, o.w, o.h);
        else if (o.tipo === 'antena') {                                    // antena de televisión
          r(ctx, '#8890a4', ox + 1, y - o.h, 1, o.h); r(ctx, '#8890a4', ox - 4, y - o.h + 3, 11, 1); r(ctx, '#8890a4', ox - 2, y - o.h + 8, 7, 1);
          r(ctx, '#8890a4', ox - 3, y - o.h + 13, 9, 1); r(ctx, C.nieve, ox - 4, y - o.h + 2, 11, 1);
        } else if (o.tipo === 'guirnalda') {                               // dos postes y una guirnalda de luces baja
          const ys = y - o.h;
          r(ctx, '#5a3a20', ox, ys - 2, 2, o.h + 2); r(ctx, '#5a3a20', ox + o.w - 2, ys - 2, 2, o.h + 2);
          if (o.tocada) { for (let k = 0; k < o.w; k += 2) r(ctx, '#2f6b2a', ox + k, y - 3 + (k % 4 ? 0 : 1), 2, 1); continue; }
          for (let k = 2; k < o.w - 2; k++) {
            const caida = Math.round(Math.sin((k / o.w) * Math.PI) * 3);
            r(ctx, '#2f6b2a', ox + k, ys + caida, 1, 1);
            if (k % 4 === 0) r(ctx, [C.rojoClaro, C.oroClaro, C.hielo2, '#7dff7a'][(k / 4 + Math.floor(tt * 4)) % 4], ox + k, ys + caida + 1, 2, 2);
          }
        }
      }
      if (t.toldo) {                                                       // toldo de rayas al borde del tejado
        const tx = Math.round(t.toldo.x0 - cam) - 2, tw = t.toldo.x1 - t.toldo.x0 + 6;
        for (let k = 0; k < tw; k += 2) r(ctx, (k / 2) % 2 ? C.blanco : C.rojo, tx + k, y - 6, 2, 4);
        r(ctx, '#5a3a20', tx, y - 2, 1, 2); r(ctx, '#5a3a20', tx + tw - 1, y - 2, 1, 2);
        if (Math.floor(tt * 3) % 2) r(ctx, C.oroClaro, tx + tw / 2 - 1, y - 14, 3, 5), r(ctx, C.oroClaro, tx + tw / 2 - 3, y - 11, 7, 1);
      }
      if (t.ultimo) {                                                      // aquí espera su trineo-cohete
        const mx = Math.round(t.x1 - cam) - 30;
        r(ctx, '#5e2620', mx, y - 60, 30, 60); r(ctx, C.nieve, mx - 2, y - 62, 34, 3);
      }
    }

    function sacoRegalos(ctx, x, y) {                                      // (x, y) = base del saco
      r(ctx, '#6b4a2a', x - 9, y - 14, 18, 14); r(ctx, '#8a6238', x - 8, y - 13, 16, 3); r(ctx, '#5a3a20', x - 9, y - 2, 18, 2);
      Sprites.regalo(ctx, x - 6, y - 19, 6, 6, C.rojo, C.oro); Sprites.regalo(ctx, x + 1, y - 18, 5, 5, C.verde, C.nieve);
      r(ctx, '#c9a227', x - 2, y - 14, 4, 2);
    }

    // El Grinch / el autor disfrazado (16 x 26). (x, y) = pies; dir 1 = mira a la derecha
    function ladronSprite(ctx, x, y, dir, modo, t, conSaco, mascara, manos) {
      let frame = 3; if (modo === 'correr') frame = [0, 1, 2, 1][Math.floor(t * 10) % 4];
      const b = frame === 1 ? -1 : 0;
      ctx.save(); ctx.translate(Math.round(x), Math.round(y) - 26); if (dir < 0) ctx.scale(-1, 1); ctx.translate(-8, 0);
      const R = (c, a, d, w, h) => r(ctx, c, a, d, w, h);
      ctx.globalAlpha = 0.25; R('#000', 3, 25, 11, 1); ctx.globalAlpha = 1;
      if (conSaco) {                                                      // saco a la espalda
        R('#6b4a2a', -1, 10 + b, 8, 9); R('#8a6238', 0, 10 + b, 6, 2); Sprites.regalo(ctx, 0, 7 + b, 4, 4, C.rojo, C.oro); R('#c9a227', 5, 9 + b, 3, 2);
      }
      // piernas de pelo verde y botas
      const lejos = [5, 7, 10, 6][frame], cerca = [10, 8, 5, 9][frame];
      R('#2f6b2a', lejos, 19, 2, 5); R(C.tinta, lejos, 23, 3, 3);
      R('#4f9a3c', cerca, 19, 2, 5); R('#16161c', cerca, 23, 3, 3); R('#3a3a44', cerca, 23, 3, 1);
      // abrigo rojo de Papá Noel con ribete blanco y cinturón
      R(C.rojo, 5, 12 + b, 7, 8); R(C.rojoOsc, 5, 12 + b, 1, 8);
      R(C.nieve, 5, 19 + b, 7, 1); R(C.nieve, 8, 12 + b, 1, 7); R(C.tinta, 5, 16 + b, 7, 1); R(C.oro, 8, 16 + b, 2, 1);
      // brazo: corriendo, quieto o con las manos en alto
      if (manos) { R(C.rojo, 10, 6 + b, 2, 6); R(C.nieve, 10, 6 + b, 2, 1); R('#4f9a3c', 10, 4 + b, 2, 2); R(C.rojo, 4, 6 + b, 2, 6); R('#4f9a3c', 4, 4 + b, 2, 2); }
      else { const a = frame === 0 ? -1 : frame === 2 ? 1 : 0; R(C.rojoOsc, 8 + a, 13 + b, 2, 5); R(C.nieve, 8 + a, 17 + b, 2, 1); R('#4f9a3c', 8 + a, 18 + b, 2, 2); }
      // cuello de pelo verde (el disfraz)
      R('#4f9a3c', 5, 11 + b, 7, 2); R('#6fb84c', 6, 11 + b, 1, 1); R('#6fb84c', 9, 12 + b, 1, 1);
      // cabeza de verdad (debajo de la máscara): pelo castaño y cara
      if (mascara < 1) {
        R('#f2ccb4', 6, 4 + b, 7, 7); R('#d6a890', 6, 10 + b, 7, 1);
        R('#88683e', 5, 1 + b, 8, 3); R('#aa8856', 7, 1 + b, 3, 1); R('#88683e', 5, 4 + b, 2, 4); R('#60482a', 12, 2 + b, 1, 3);
        R('#88683e', 7, 4 + b, 5, 1);
        R('#3c2418', 10, 6 + b, 1, 2); R('#60462a', 9, 5 + b, 3, 1); R('#ecb2a2', 8, 8 + b, 2, 1); R('#b27066', 11, 9 + b, 1, 1);
      }
      // la máscara del Grinch (cara verde, ojos amarillos, sonrisa y gorro); al quitársela, sube y se aparta
      if (mascara > 0) {
        const sube = Math.round((1 - mascara) * 14), lado = Math.round((1 - mascara) * 8);
        ctx.save(); ctx.translate(lado, -sube);
        R('#7cb342', 5, 4 + b, 8, 7); R('#5a8f2e', 5, 9 + b, 8, 2); R('#5a8f2e', 4, 5 + b, 1, 4);
        R('#1f3d14', 8, 5 + b, 5, 1);                                     // cejas
        R('#f2e24c', 9, 6 + b, 2, 1); R('#f2e24c', 12, 6 + b, 1, 1); R(C.rojo, 10, 6 + b, 1, 1);
        R('#1f3d14', 7, 9 + b, 6, 1); R('#1f3d14', 6, 8 + b, 1, 1); R('#1f3d14', 13, 8 + b, 1, 1); R(C.nieve, 9, 9 + b, 1, 1); R(C.nieve, 11, 9 + b, 1, 1);
        R(C.rojo, 4, 1 + b, 9, 3); R(C.rojo, 2, 2 + b, 3, 2); R(C.nieve, 0, 3 + b, 2, 2); R(C.rojoOsc, 4, 3 + b, 9, 1);   // gorro caído hacia atrás
        R(C.nieve, 4, 4 + b, 10, 1);
        ctx.restore();
      }
      ctx.restore();
    }

    function mascaraSuelo(ctx, x, y) {                                     // la máscara del Grinch, tirada boca arriba
      x = Math.round(x); y = Math.round(y);
      r(ctx, '#7cb342', x - 4, y - 5, 8, 5); r(ctx, '#5a8f2e', x - 4, y - 1, 8, 1);
      r(ctx, '#f2e24c', x - 2, y - 4, 1, 1); r(ctx, '#f2e24c', x + 1, y - 4, 1, 1); r(ctx, '#1f3d14', x - 2, y - 2, 4, 1);
      r(ctx, C.rojo, x + 4, y - 4, 6, 3); r(ctx, C.nieve, x + 3, y - 4, 1, 4); r(ctx, C.nieve, x + 10, y - 3, 2, 2);
    }

    // trineo-cohete del Grinch (con él sentado). (x, y) = patines
    function trineoCohete(ctx, x, y, t) {
      x = Math.round(x); y = Math.round(y);
      for (let k = 0; k < 6; k++) r(ctx, (Math.floor(t * 14) + k) % 2 ? '#ffd24a' : '#f08a2c', x - 14 - k * 3, y - 9 + ((k * 7 + Math.floor(t * 20)) % 5) - 2, 3, 2);
      r(ctx, '#8890a4', x - 12, y - 12, 10, 6); r(ctx, C.rojo, x - 4, y - 12, 4, 6); r(ctx, '#5a5a6a', x - 14, y - 11, 2, 4);   // cohete
      ladronSprite(ctx, x + 4, y - 4, 1, 'quieto', t, true, 1, 0);
      r(ctx, '#6b4a2a', x - 4, y - 8, 22, 5); r(ctx, '#8a6238', x - 4, y - 8, 22, 1);                                        // trineo de madera
      r(ctx, '#c6cbd8', x - 5, y - 2, 24, 1); r(ctx, '#c6cbd8', x + 19, y - 4, 1, 2);
    }

    // la chica en el trineo de Papá Noel. (x, y) = patines del trineo
    function chicaEnTrineo(ctx, x, y, t, vacio) {
      x = Math.round(x); y = Math.round(y);
      if (!vacio) Sprites.personaje(ctx, x + 8, y - 2, 1, 'idle', t);
      Sprites.trineo(ctx, x, y - 10, 1, t);
    }

    function gato(ctx, x, y, t, huye) {                                    // el gato del vecino (día 8)
      x = Math.round(x); y = Math.round(y);
      const o = Math.round(Math.sin(t * 10) * 1.5);
      r(ctx, '#e08a3a', x - 6, y - 6, 10, 5); r(ctx, '#e08a3a', x + 2, y - 10, 6, 5);
      r(ctx, '#e08a3a', x + 2, y - 12, 2, 2); r(ctx, '#e08a3a', x + 6, y - 12, 2, 2);
      r(ctx, '#3fbf5a', x + 5, y - 9, 1, 1); r(ctx, '#b0602a', x - 3, y - 6, 1, 4); r(ctx, '#b0602a', x, y - 6, 1, 4);
      r(ctx, '#e08a3a', x - 8, y - 9 + (huye ? 0 : o), 2, 5);
      const p = huye ? Math.floor(t * 12) % 2 : 0;
      r(ctx, '#e08a3a', x - 5 + p, y - 1, 2, 1); r(ctx, '#e08a3a', x + 1 - p, y - 1, 2, 1);
    }

    function estrellaTejado(ctx, x, y, t) {                                // la estrella del día 23, brillando
      r(ctx, '#5a3a20', x, y, 2, 40);
      const cy = y - 6, brilla = Math.floor(t * 3) % 2;
      Sprites.tramar(ctx, x - 22, cy - 22, 46, 44, '#ffe9a0', (xx, yy) => 0.55 - Math.hypot(xx - x - 1, yy - cy) / 26);
      const F = ['....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.#.....#.'];
      F.forEach((fila, j) => { for (let i = 0; i < 9; i++) if (fila[i] === '#') { r(ctx, j < 3 ? C.oroClaro : C.oro, x - 7 + i * 2, cy - 7 + j * 2, 2, 2); } });
      if (brilla) { r(ctx, C.blanco, x + 9, cy - 10, 1, 5); r(ctx, C.blanco, x + 7, cy - 8, 5, 1); }
    }

    function bocadillo(ctx, cadena, cx, pie, e, api, colorTexto) {        // en pantalla; pie = punta abajo
      const lineas = Comun.envolver(cadena, Math.min(api.ancho - 24, 150 * e), e);
      const lh = Comun.altoTexto(e) + 3 * e, w = Math.max(...lineas.map((l) => Comun.medir(l, e))) + 10, h = lineas.length * lh + 6;
      const x = Math.max(6, Math.min(api.ancho - 6 - w, Math.round(cx - w / 2))), y = Math.max(6, Math.round(pie - h - 4));
      r(ctx, C.tinta, x - 1, y - 1, w + 2, h + 2); r(ctx, C.blanco, x, y, w, h);
      const px = Math.max(x + 4, Math.min(x + w - 6, Math.round(cx)));
      r(ctx, C.blanco, px - 2, y + h, 5, 3); r(ctx, C.tinta, px - 3, y + h, 1, 3); r(ctx, C.tinta, px + 3, y + h, 1, 3);
      lineas.forEach((l, i) => texto(ctx, l, x + Math.round(w / 2), y + 4 + i * lh, colorTexto, { escala: e, centro: true }));
    }

    const retratos = {};
    function retrato(nombre) {
      if (!retratos[nombre]) { const cv = document.createElement('canvas'); Sprites.pintarRetrato(cv, nombre); retratos[nombre] = cv; }
      return retratos[nombre];
    }

    // chica: corriendo, agachada (deslizándose), patinando o quieta
    function pintarChica(ctx, x, y, t) {
      if (jug.inv > 0 && Math.floor(t * 10) % 2) return;
      x = Math.round(x); y = Math.round(y);
      if (jug.agachada) {
        ctx.save(); ctx.translate(x, y); ctx.scale(1.15, 0.5); Sprites.personaje(ctx, 0, 0, 1, 'idle', t); ctx.restore();
        for (let k = 0; k < 3; k++) r(ctx, C.nieve, x - 10 - k * 4, y - 2 - (k % 2), 2, 1);
        return;
      }
      let modo = 'idle';
      if (estado === 'carrera') modo = jug.enSuelo ? (jug.parada > 0 || jug.hielo ? 'idle' : 'andar') : 'subir';
      if (estado === 'jefe') modo = jug.andando ? 'andar' : 'idle';
      Sprites.personaje(ctx, x, y, 1, modo, estado === 'carrera' ? t * 1.6 : t);
      if (jug.hielo) { r(ctx, '#9aa4b8', x - 4, y - 1, 9, 1); r(ctx, C.blanco, x - 12, y - 1, 6, 1); }
    }

    function dibujar(ctx, api) {
      const d = disposicion(api), t = api.t, e = api.textoEscala;
      // cámara: la chica al 30 % del ancho; en las escenas, entre los dos; en el vuelo, el trineo al 25 %
      let objetivo = 0;
      if (estado === 'carrera') objetivo = jug.x - d.W * 0.3;
      else if (estado === 'despegue') objetivo = (jug.x + ladron.x) / 2 - d.W / 2;
      else if (estado === 'vuelo' || estado === 'aterriza') objetivo = vuelo.x - d.W * 0.25;
      else if (jefe) objetivo = 0;
      else if (estado !== 'intro') objetivo = (jug.x + ladron.x) / 2 - d.W / 2;
      camara += (objetivo - camara) * (estado === 'carrera' || estado === 'vuelo' || estado === 'aterriza' ? 1 : 0.08);
      const cam = Math.round(camara);
      Comun.fondoNoche(ctx, t, api.alto, api.ancho);
      ctx.save(); ctx.scale(d.K, d.K);
      // luna y ciudad lejana (paralaje)
      ctx.fillStyle = '#fdf6d8'; Sprites.disco(ctx, d.W - 50, 34, 14); ctx.fillStyle = '#e8dcb0'; Sprites.disco(ctx, d.W - 46, 38, 3);
      const lejos = Math.round(cam * 0.2);
      for (let i = -1; i < d.W / 40 + 2; i++) {
        const k = i + Math.floor(lejos / 40), px = i * 40 - (((lejos % 40) + 40) % 40), alto = 30 + (((k * 37) % 5) + 5) % 5 * 12;
        r(ctx, '#1b2245', px, d.oy + 150 - alto, 34, alto + 200);
        for (let wy = d.oy + 156 - alto; wy < d.H; wy += 10) if ((((k * 13 + wy) % 4) + 4) % 4 === 0) r(ctx, '#ffd98a', px + 6 + (((k + wy) % 3) + 3) % 3 * 9, wy, 3, 3);
      }

      if (estado === 'vuelo' || estado === 'aterriza') dibujarVuelo(ctx, d, cam, t);
      else {
        // tejados
        for (const tj of tejados) if (tj.x1 - cam > -20 && tj.x0 - cam < d.W + 20 && !(jefe && tj.tipo)) {
          if (tj.tipo === 0) {                                              // el edificio del calendario
            const x0 = Math.round(tj.x0 - cam), w = tj.x1 - tj.x0, y = tj.y + d.oy;
            r(ctx, '#7a2e24', x0, y, w, d.H - y + 2);
            for (let fy = y + 6, f = 0; fy < d.H; fy += 5, f++) for (let fx = x0 + (f % 2 ? 0 : 4); fx < x0 + w; fx += 9) r(ctx, '#5e2620', fx, fy, 6, 1);
            for (let fx = x0 + 230; fx < x0 + w; fx += 12) if ((Math.floor(t * 3) + fx / 12) % 2) r(ctx, [C.rojoClaro, C.oroClaro, C.hielo2, C.verde][Math.abs(fx / 12) % 4], fx, y + 6, 2, 2);
            r(ctx, C.nieve, x0, y - 4, w + 3, 3); r(ctx, C.nieve2, x0, y - 1, w + 3, 1);
            if (!jefe) { const cx = Math.round(120 - cam); chimenea(ctx, cx, y - 16, 12, 16); Sprites.humo(ctx, cx + 6, y - 20, t); }
          } else edificio(ctx, tj, cam, d, t);
        }
        // ayudas: el muñeco de nieve y el gato
        for (const s of sucesosVivos) {
          const sx = s.x - cam, sy = s.y + d.oy;
          if (sx < -30 || sx > d.W + 30) continue;
          if (s.tipo === 'muneco') {
            if (!s.hecho) Sprites.muneco(ctx, Math.round(sx), sy);
            else {                                                         // desmontado por el golpe
              ctx.fillStyle = '#f4f8ff'; Sprites.disco(ctx, Math.round(sx - 6), sy - 4, 4); Sprites.disco(ctx, Math.round(sx + 7), sy - 3, 3); Sprites.disco(ctx, Math.round(sx + 1), sy - 2, 2);
              r(ctx, '#16161c', sx + 10, sy - 6, 5, 4); r(ctx, '#f08a2c', sx - 4, sy - 4, 3, 1);
            }
          } else {
            if (!s.hecho) gato(ctx, sx, sy, t, false);
            else if (s.t < 2) gato(ctx, sx + 20 + s.t * 90, sy - Math.max(0, Math.sin(Math.min(1, s.t * 3) * Math.PI) * 14), t, true);
          }
        }
        // regalos que se le caen al ladrón
        for (const g of regalos) {
          if (g.cogido || g.caido === 0) continue;
          const gx = g.x - cam; if (gx < -10 || gx > d.W + 10) continue;
          const k = g.caido, y = g.y + d.oy - (1 - k) * 20 + Math.sin(t * 4 + g.x) * 1.5;
          Sprites.regalo(ctx, Math.round(gx) - 4, Math.round(y) - 4, 8, 7, (g.x | 0) % 3 ? C.rojo : C.verde, C.oro);
        }
        // proyectiles del Grinch
        for (const p of tiros) dibujarTiro(ctx, p.tipo, p.x - cam, p.y + d.oy, t);
        if (estado === 'jefe' || (jefe && estado !== 'intro')) dibujarJefe(ctx, d, t);
        if (saco.visible) sacoRegalos(ctx, saco.x - cam, saco.y + d.oy);
        if (trineoNoel) chicaEnTrineo(ctx, trineoNoel.x - cam, trineoNoel.y + d.oy, t, reloj <= 3.0);
        // personajes
        if (estado === 'despegue' && reloj > 0.6) trineoCohete(ctx, ladron.x - cam, ladron.y + d.oy, t);
        else if (ladron.visible && !(jefe && estado === 'jefe')) {
          const corre = estado === 'carrera' || (estado === 'intro' && reloj > 3.2);
          const y = ladron.y + d.oy + (ladron.tropiezo > 0 ? 2 : 0);
          ladronSprite(ctx, ladron.x - cam, y, ladron.dir, corre && ladron.tropiezo <= 0 ? 'correr' : 'quieto', t, ladron.saco, ladron.mascara, ladron.manos);
          if (ladron.tropiezo > 0) for (let k = 0; k < 3; k++) r(ctx, C.oroClaro, ladron.x - cam - 6 + Math.round(Math.cos(t * 8 + k * 2.1) * 8), y - 32 + Math.round(Math.sin(t * 8 + k * 2.1) * 3), 2, 2);
          if (estado === 'carrera' && ladron.x - cam > d.W - 6) {          // fuera de la pantalla: flecha
            const fy = Math.round(ladron.y + d.oy - 14), fx = d.W - 8;
            r(ctx, '#7cb342', fx - 4, fy - 1, 6, 3); r(ctx, '#7cb342', fx + 2, fy - 3, 1, 7); r(ctx, '#7cb342', fx + 3, fy - 2, 1, 5); r(ctx, '#7cb342', fx + 4, fy - 1, 1, 3);
          }
        }
        if (!['carrera', 'intro', 'despegue', 'jefe'].includes(estado) && ladron.mascara <= 0) mascaraSuelo(ctx, ladron.x - cam + 14, ladron.y + d.oy);
        if (parpadeo > 0) for (let k = 0; k < 8; k++) r(ctx, C.oroClaro, ladron.x - cam - 14 + ((k * 37) % 28), ladron.y + d.oy - 40 + ((k * 23) % 22), 2, 2);
        if (!(trineoNoel && estado === 'despegue' && reloj > 3.0)) pintarChica(ctx, jug.x - cam, jug.y + d.oy, t);
      }
      for (const s of nieve) { const sx = ((s.x - cam * 0.5) % (d.W + 20) + d.W + 20) % (d.W + 20); r(ctx, C.nieve, sx, s.y * d.H / 260, 1, 1); }
      ctx.restore();

      // bocadillos
      if (cartel && cartel.quien !== 'fase') {
        let qx = jug.x, qy = jug.y - 30;
        if (cartel.quien === 'ladron') { qx = ladron.x; qy = ladron.y - 30; if (jefe && estado === 'jefe') { const c = cimaJefe(jefe.en); qx = c.x; qy = c.y - 30; } }
        else if (vuelo) { qx = vuelo.x + 8; qy = vuelo.y - 22; }
        bocadillo(ctx, cartel.txt, (qx - cam) * d.K, (qy + d.oy) * d.K, e, api, cartel.quien === 'ladron' ? C.verdeOsc : '#2b1a14');
      } else if (cartel) {
        const em = Comun.medir(cartel.txt, e + 1) + 20 <= api.ancho ? e + 1 : e, w = Comun.medir(cartel.txt, em) + 12, h = Comun.altoTexto(em) + 12;
        const bx = Math.floor((api.ancho - w) / 2), by = Math.floor(api.alto * 0.24);
        Comun.caja(ctx, bx, by, w, h); texto(ctx, cartel.txt, bx + 6, by + 6, C.oroClaro, { escala: em });
      }
      // diálogo final con el retrato del autor (con el disfraz y sin la máscara)
      if (estado === 'dialogo' || estado === 'fin') {
        const t2 = LINEAS[linea].slice(0, Math.floor(letras)), P = Math.max(1, e), rw = 32 * P, rh = 40 * P;
        const ancho = Math.min(api.ancho - 16, 420 * Math.max(1, e * 0.8)), x0 = Math.floor((api.ancho - ancho) / 2);
        const lineas = Comun.envolver(t2 || ' ', ancho - rw - 22, e), lh = Comun.altoTexto(e) + 3 * e;
        const alto = Math.max(rh + 10, Comun.altoTexto(e) + 14 + Comun.envolver(LINEAS[linea], ancho - rw - 22, e).length * lh + 10);
        const y0 = 10;                                                     // arriba: abajo están los controles táctiles
        Comun.caja(ctx, x0, y0, ancho, alto);
        ctx.imageSmoothingEnabled = false; ctx.drawImage(retrato('autor'), x0 + 5, y0 + 5, rw, rh);
        texto(ctx, AUTOR, x0 + rw + 14, y0 + 6, C.oroClaro, { escala: e });
        lineas.forEach((l, i) => texto(ctx, l, x0 + rw + 14, y0 + 10 + Comun.altoTexto(e) + 4 + i * lh, C.nieve, { escala: e }));
        if (letras >= LINEAS[linea].length && Math.floor(t * 2) % 2) texto(ctx, '↓', x0 + ancho - 12, y0 + alto - Comun.altoTexto(e) - 4, C.oroClaro, { escala: e });
      }
      if (['carrera', 'vuelo', 'jefe', 'despegue', 'aterriza'].includes(estado)) hud(ctx, api, e, t);
    }

    function dibujarTiro(ctx, tipo, x, y, t) {
      x = Math.round(x); y = Math.round(y);
      if (tipo === 'bola') { ctx.fillStyle = C.nieve3; Sprites.disco(ctx, x, y, 3); ctx.fillStyle = C.blanco; Sprites.disco(ctx, x - 1, y - 1, 2); r(ctx, C.nieve, x + 4, y, 3, 1); }
      else { const g = Math.floor(t * 12) % 2; r(ctx, '#1a1a22', x - 3, y - 6, 6, 6); r(ctx, '#3a3a48', x - 2 + g, y - 5, 2, 2); r(ctx, '#f08a2c', x + 1 - g, y - 2, 1, 1); }
    }

    function dibujarVuelo(ctx, d, cam, t) {
      // tejados lejanos abajo, con chimeneas humeando
      for (let i = -1; i < d.W / 50 + 2; i++) {
        const k = i + Math.floor(cam * 0.6 / 50), px = i * 50 - (((Math.round(cam * 0.6) % 50) + 50) % 50), alto = 20 + ((k * 29) % 4 + 4) % 4 * 8;
        r(ctx, '#2a2048', px, d.oy + 205 - alto, 46, alto + 60); r(ctx, C.nieve3, px, d.oy + 205 - alto, 46, 2);
      }
      // humo (de abajo) y nubarrones (de arriba)
      for (const o of obstVuelo) {
        const ox = Math.round(o.x - cam);
        if (ox < -50 || ox > d.W + 20) continue;
        if (o.tipo === 'humo') {
          chimenea(ctx, ox, d.oy + 212 - 18, o.w, 18 + 30);
          for (let y = o.y; y < 194; y += 6) {
            const w = o.w + 4 + Math.round(Math.sin(t * 3 + y * 0.3) * 2);
            ctx.fillStyle = (y / 6 + Math.floor(t * 4)) % 3 ? '#8e96b4' : '#a4acc8';
            Sprites.disco(ctx, ox + o.w / 2 + Math.round(Math.sin(t * 2 + y * 0.2) * 2), y + d.oy + 3, Math.round(w / 2));
          }
        } else {
          for (let y = -40; y < o.y; y += 7) {
            ctx.fillStyle = (y / 7) % 2 ? '#3a3e58' : '#4a4e6a';
            Sprites.disco(ctx, ox + o.w / 2 + Math.round(Math.sin(y * 0.4) * 3), y + d.oy, Math.round(o.w / 2) + 2);
          }
          ctx.fillStyle = '#5a5e7a'; Sprites.disco(ctx, ox + o.w / 2, o.y + d.oy - 4, Math.round(o.w / 2));
          if (Math.floor(t * 2 + o.x) % 7 === 0) r(ctx, '#ffe27a', ox + o.w / 2 - 1, o.y + d.oy, 2, 5);   // algún rayo
        }
      }
      for (const g of regVuelo) if (!g.cogido) Sprites.regalo(ctx, Math.round(g.x - cam) - 4, Math.round(g.y + d.oy + Math.sin(t * 3 + g.x) * 2) - 4, 8, 7, (g.x | 0) % 3 ? C.rojo : C.verde, C.oro);
      for (const p of tiros) dibujarTiro(ctx, 'bola', p.x - cam, p.y + d.oy, t);
      if (ladron.visible) trineoCohete(ctx, ladron.x - cam, ladron.y + d.oy, t);
      if (!(jug.inv > 0 && Math.floor(t * 10) % 2)) chicaEnTrineo(ctx, vuelo.x - cam, vuelo.y + d.oy, t);
    }

    function dibujarJefe(ctx, d, t) {
      const j = jefe;
      estrellaTejado(ctx, Math.round(d.W * 0.06) + 8, 150 + d.oy - 40, t);
      for (const c of j.chimeneas) chimenea(ctx, c.x, 150 + d.oy - c.h, 12, c.h);
      if (estado !== 'jefe') return;
      // el Grinch en su chimenea (o saltando entre dos)
      let gx, gy;
      if (j.estado === 'salta') {
        const a = cimaJefe(j.de), b = cimaJefe(j.en), k = Math.min(1, j.t / 0.45);
        gx = a.x + (b.x - a.x) * k; gy = a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 30;
      } else { const c = cimaJefe(j.en); gx = c.x + (j.estado === 'avisa' ? (Math.floor(t * 30) % 2 ? 1 : -1) : 0); gy = c.y; }
      ladronSprite(ctx, gx, gy + d.oy, -1, j.estado === 'salta' ? 'correr' : 'quieto', t, true, 1, 0);
      if (j.estado === 'aturdido') for (let k = 0; k < 3; k++) r(ctx, C.oroClaro, gx - 1 + Math.round(Math.cos(t * 8 + k * 2.1) * 8), gy + d.oy - 30 + Math.round(Math.sin(t * 8 + k * 2.1) * 3), 2, 2);
      // bolas de ella y carbón de él (en arco), con la marca de dónde va a caer el carbón
      for (const b of j.bolas) {
        const k = b.t / b.dura, x = b.x0 + (b.x1 - b.x0) * k, y = b.y0 + (b.y1 - b.y0) * k - Math.sin(k * Math.PI) * 26;
        dibujarTiro(ctx, 'bola', x, y + d.oy, t);
      }
      for (const c of j.carbon) {
        const k = c.t / c.dura, x = c.x0 + (c.x1 - c.x0) * k, y = c.y0 + (c.y1 - c.y0) * k - Math.sin(k * Math.PI) * 34;
        if (Math.floor(t * 8) % 2) { r(ctx, C.rojoClaro, c.x1 - 4, 150 + d.oy - 1, 9, 1); r(ctx, C.rojoClaro, c.x1, 150 + d.oy - 3, 1, 5); }
        dibujarTiro(ctx, 'carbon', x, y + d.oy + 3, t);
      }
    }

    // marcadores: regalos, la distancia al Grinch y (en el final) los aciertos
    function hud(ctx, api, e, t) {
      const hc = Comun.altoTexto(e) + 8;
      const t1 = `REGALOS ${cogidos}`, w1 = Comun.medir(t1, e) + 8;
      Comun.caja(ctx, 6, 6, w1, hc); texto(ctx, t1, 10, 10, C.oroClaro, { escala: e });
      // barra: la chica a la izquierda y el Grinch más lejos cuanto mayor es la distancia; al final, se escapa
      const libre = api.ancho - api.margenDerecho - (w1 + 20);
      const bw = Math.max(80, Math.min(170 * e, libre - 8)), enFila = libre >= 80;
      const bx = enFila ? w1 + 14 : 6, by = enFila ? 6 : 6 + hc + 6;
      Comun.caja(ctx, bx, by, bw, hc);
      const x0 = bx + 6 * e, x1 = bx + bw - 6 * e, gx = Math.round(x0 + (x1 - x0) * dist), my = by + Math.floor(hc / 2);
      const peligro = dist > 0.75;
      r(ctx, peligro && Math.floor(t * 4) % 2 ? C.rojoClaro : '#5a2a3a', x0, my - e, gx - x0, 2 * e);
      r(ctx, C.nocheClara, gx, my - e, x1 - gx, 2 * e);
      r(ctx, C.rojo, x1 - e, by + 3, 2 * e, hc - 6);                                    // la «meta» de la huida
      r(ctx, C.rojo, x0 - 2 * e, my - 2 * e, 4 * e, 4 * e); r(ctx, P_PELO, x0 - 2 * e, my - 3 * e, 4 * e, 2 * e);   // la chica
      r(ctx, '#7cb342', gx - 2 * e, my - 2 * e, 4 * e, 4 * e); r(ctx, '#f2e24c', gx - e, my - e, e, e); r(ctx, C.rojo, gx - 2 * e, my - 3 * e, 4 * e, e);  // el Grinch
      if (peligro) texto(ctx, '¡QUE SE ESCAPA!', bx, by + hc + 4, C.rojoClaro, { escala: e, sombra: C.tinta });
      if (jefe && estado === 'jefe') {
        const t3 = `BOLAS ${jefe.aciertos}/${ACIERTOS}`, w3 = Comun.medir(t3, e) + 8, y3 = (enFila ? 6 + hc + 6 : by + hc + 6) + (peligro ? Comun.altoTexto(e) + 6 : 0);
        Comun.caja(ctx, 6, y3, w3, hc); texto(ctx, t3, 10, y3 + 4, C.nieve, { escala: e });
      }
    }
    const P_PELO = '#6b3f23';

    // Solo en modo debug: estado para las pruebas automáticas (y saltar a un tramo: persecucionDebug.ir(n))
    if (Dias.debug) {
      window.persecucionDebug = () => {
        const t = tejadoEn(jug.x) || null, sig = tejados.find((q) => q.x0 > jug.x) || null;
        const obst = t ? t.obst.filter((o) => o.x + o.w > jug.x - 2).map((o) => ({ tipo: o.tipo, x: o.x, w: o.w, h: o.h })) : [];
        return { estado, control, dist, x: jug.x, y: jug.y, enSuelo: jug.enSuelo, agachada: jug.agachada, tramo: tramoEn(jug.x), regalos: cogidos,
          ladronX: ladron.x, finTejado: t ? t.x1 : null, tejadoY: t ? t.y : null, toldo: t && t.toldo ? t.toldo : null, siguiente: sig ? { x0: sig.x0, y: sig.y } : null,
          obst, vel: TRAMOS[tramoEn(jug.x)].vel * (jug.hielo ? 1.35 : 1), linea, parada: jug.parada,
          tiros: tiros.map((p) => ({ tipo: p.tipo, x: p.x, y: p.y, vx: p.vx, vy: p.vy })),
          vuelo: vuelo && { x: vuelo.x, y: vuelo.y, obst: obstVuelo.filter((o) => o.x + o.w > vuelo.x - 10 && o.x < vuelo.x + 200).map((o) => ({ ...o })) },
          jefe: jefe && { en: jefe.en, estado: jefe.estado, t: jefe.t, aciertos: jefe.aciertos, carbon: jefe.carbon.map((c) => ({ x: c.x1, t: c.t, dura: c.dura })), frio: jefe.frio } };
      };
      window.persecucionDebug.ir = (n) => { control = n; reiniciar(apiActual); };
    }

    return Comun.crearJuego(contenedor, alTerminar, {
      titulo: 'LA PERSECUCIÓN',
      instruccion: '¡ALGUIEN QUIERE ROBAR LOS REGALOS DE NAVIDAD! PERSÍGUELO: SALTA CON ESPACIO, ↑ O TOCANDO Y AGÁCHATE CON ↓. COGE LOS REGALOS QUE SE LE CAEN Y QUE NO SE TE ESCAPE: MIRA LA BARRA DE ARRIBA.',
      flechas: ['arriba', 'abajo'],
      pantallaCompleta: true,
      musica: 'persecucion',
      reiniciar,
      actualizar,
      dibujar
    });
  }
};
