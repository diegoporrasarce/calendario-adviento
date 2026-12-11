'use strict';
/* Día 19 — Patinaje sobre hielo.
   El estanque del parque se ha helado. La chica patina con inercia (el joystick en el móvil, o las flechas, la
   empujan; al soltar sigue deslizándose) y recoge estrellas que aparecen de una en una sobre el hielo.
   Otros patinadores dan vueltas (cada vez más): si choca con uno se cae un momento. El borde de nieve la hace
   rebotar. 12 estrellas antes de que se acabe el tiempo. Ocupa toda la pantalla. */
window.JUEGOS = window.JUEGOS || {};
window.JUEGOS['dia19-patinaje'] = {
  iniciarJuego(contenedor, alTerminar) {
    const { PALETA: C, texto } = Comun;
    const META = 12, TIEMPO = 60;
    const EMPUJE = 190, ROCE = 0.55, VMAX = 125;          // px/s², deslizamiento (cuanto menos, más resbala), px/s
    const CAIDA = 1.0, INMUNE = 1.6;                      // segundos en el suelo tras chocar, y sin poder chocar otra vez

    // Ropa de los otros patinadores (se pintan con el sprite de la chica cambiando sus colores)
    const ROPAS = [
      { abrigo: '#3c8a5a', abrigoOsc: '#2c6a44', pelo: '#d9a84a', peloOsc: '#a87e2c', peloClaro: '#f0d080', falda: '#6a3a8a', faldaLuz: '#8a5aaa', verde: '#c8383f' },
      { abrigo: '#3a5ab0', abrigoOsc: '#2a4080', pelo: '#2a1a14', peloOsc: '#1a100c', peloClaro: '#4a3424', falda: '#4a4e60', faldaLuz: '#6a7088', verde: '#f2c94c' },
      { abrigo: '#e08a3a', abrigoOsc: '#b0602a', pelo: '#b04a2a', peloOsc: '#803018', peloClaro: '#d06a40', falda: '#2f6a4a', faldaLuz: '#4f8a6a', verde: '#3a5ab0' },
      { abrigo: '#8a5aaa', abrigoOsc: '#6a3a8a', pelo: '#e8e0d0', peloOsc: '#b8b0a0', peloClaro: '#ffffff', falda: '#9c2630', faldaLuz: '#c8383f', verde: '#3c8a5a' }
    ];
    // Recorridos: elipses dentro del estanque (k = tamaño relativo, w = vueltas por segundo con signo, de = desde cuántas estrellas)
    const RUTAS = [
      { k: 0.55, w: 0.16, fase: 0, de: 0 }, { k: 0.82, w: -0.11, fase: 2, de: 0 },
      { k: 0.32, w: -0.24, fase: 4, de: 4 }, { k: 0.7, w: 0.2, fase: 1, de: 8 }
    ];

    let jug, estrella, patinadores, marcas, chispas, cuenta, quedan, proxMarca;
    let est = { cx: 160, cy: 140, rx: 140, ry: 80, arriba: 30 };   // estanque en pantalla (se recalcula con el tamaño)

    /* ---------- Tamaño: el estanque llena lo que queda bajo los marcadores (en táctil, a la derecha de la cruceta) ---------- */
    function medir(api) {
      const e = api.textoEscala, altoCaja = Comun.altoTexto(e) + 8;
      const anchoMarcador = 22 + Comun.medir(`${META}/${META}`, e), anchoTiempo = 50 + Comun.medir('60', e) + 12;
      const dosFilas = Math.max(anchoMarcador + 12, Math.floor((api.ancho - anchoTiempo) / 2)) + anchoTiempo > api.ancho - api.margenDerecho;
      const arriba = 6 + (altoCaja + 6) * (dosFilas ? 2 : 1);
      const cruz = api.cruceta, izq = cruz ? cruz.derecha + 6 : 8, der = api.ancho - 8;
      const top = arriba + 14, bottom = api.alto - 8;      // 14: la cabeza de la chica asoma por encima del borde
      est = { cx: (izq + der) / 2, cy: (top + bottom) / 2, rx: (der - izq) / 2, ry: (bottom - top) / 2, arriba, altoCaja, e, dosFilas, anchoMarcador, anchoTiempo };
    }
    // ¿cuánto de dentro está un punto? (<1 dentro del hielo; margen = píxeles hacia dentro del borde)
    const dentro = (x, y, margen = 0) => ((x - est.cx) / (est.rx - margen)) ** 2 + ((y - est.cy) / (est.ry - margen * 0.6)) ** 2;
    const posRuta = (r, a) => ({ x: est.cx + Math.cos(a) * est.rx * r.k, y: est.cy + Math.sin(a) * est.ry * r.k });

    function nuevaEstrella() {
      for (let i = 0; i < 60; i++) {
        const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * 0.8;
        const x = est.cx + Math.cos(a) * est.rx * d, y = est.cy + Math.sin(a) * est.ry * d;
        if (Math.hypot(x - jug.x, y - jug.y) < Math.min(70, est.rx * 0.6)) continue;            // ni pegada a ella
        if (patinadores.some((p) => Math.hypot(x - p.x, y - p.y) < 18)) continue;           // ni encima de otro patinador
        estrella = { x, y, t: 0 };
        return;
      }
      estrella = { x: est.cx, y: est.cy, t: 0 };
    }

    function reiniciar(api) {
      medir(api);
      jug = { x: est.cx, y: est.cy + est.ry * 0.5, vx: 0, vy: 0, dir: 1, empujando: false, caida: 0, inmune: 0 };
      patinadores = RUTAS.map((r, i) => ({ ruta: r, a: r.fase, ropa: ROPAS[i], x: 0, y: 0, dir: 1, activo: r.de === 0 }));
      for (const p of patinadores) Object.assign(p, posRuta(p.ruta, p.a));
      marcas = []; chispas = [];
      cuenta = 0; quedan = TIEMPO; proxMarca = 0;
      nuevaEstrella();
    }

    function salpicar(x, y, n, color) {
      for (let k = 0; k < n; k++) chispas.push({ x, y, vx: (Math.random() - 0.5) * 70, vy: -20 - Math.random() * 40, vida: 0.5, color });
    }

    function actualizar(dt, api) {
      medir(api);
      const e = api.entrada;
      quedan -= dt;
      jug.caida = Math.max(0, jug.caida - dt);
      jug.inmune = Math.max(0, jug.inmune - dt);

      // empuje: joystick (en el móvil; empuja más cuanto más se separa del centro), flechas, o hacia el dedo
      let ax = (e.derecha ? 1 : 0) - (e.izquierda ? 1 : 0), ay = (e.abajo ? 1 : 0) - (e.arriba ? 1 : 0), fuerza = 1;
      const joy = Math.hypot(e.joy.x, e.joy.y);
      if (!ax && !ay && joy > 0.15) { ax = e.joy.x; ay = e.joy.y; fuerza = Math.min(1, (joy - 0.15) / 0.65); }
      else if (!ax && !ay && e.puntero.abajo) {
        const dx = e.puntero.x - jug.x, dy = e.puntero.y - (jug.y - 10);           // hacia donde se toca (el cuerpo, no los pies)
        if (Math.hypot(dx, dy) > 8) { ax = dx; ay = dy; }
      }
      const n = Math.hypot(ax, ay);
      jug.empujando = n > 0 && jug.caida <= 0;
      if (jug.empujando) { jug.vx += (ax / n) * EMPUJE * fuerza * dt; jug.vy += (ay / n) * EMPUJE * fuerza * dt; }
      const roce = Math.exp(-(jug.caida > 0 ? 3 : ROCE) * dt);                    // en el suelo frena enseguida
      jug.vx *= roce; jug.vy *= roce;
      const v = Math.hypot(jug.vx, jug.vy);
      if (v > VMAX) { jug.vx *= VMAX / v; jug.vy *= VMAX / v; }
      jug.x += jug.vx * dt; jug.y += jug.vy * dt;
      if (Math.abs(jug.vx) > 6 && jug.caida <= 0) jug.dir = Math.sign(jug.vx);

      // el borde de nieve: rebota hacia dentro
      if (dentro(jug.x, jug.y, 6) > 1) {
        const gx = (jug.x - est.cx) / (est.rx - 6) ** 2, gy = (jug.y - est.cy) / (est.ry - 3.6) ** 2, gn = Math.hypot(gx, gy);
        const nx = gx / gn, ny = gy / gn, vn = jug.vx * nx + jug.vy * ny;
        const f = Math.sqrt(dentro(jug.x, jug.y, 6));
        jug.x = est.cx + (jug.x - est.cx) / f; jug.y = est.cy + (jug.y - est.cy) / f;
        if (vn > 0) {
          jug.vx -= 1.6 * vn * nx; jug.vy -= 1.6 * vn * ny;
          if (vn > 40) { salpicar(jug.x, jug.y, 8, C.nieve); Sonido.efecto('carta'); }
        }
      }

      // los otros patinadores (van saliendo más según las estrellas)
      for (const p of patinadores) {
        if (!p.activo && cuenta >= p.ruta.de) { p.activo = true; salpicar(p.x, p.y, 6, C.nieve); }
        p.a += p.ruta.w * Math.PI * 2 * dt;
        const q = posRuta(p.ruta, p.a);
        if (Math.abs(q.x - p.x) > 0.01) p.dir = Math.sign(q.x - p.x);
        p.x = q.x; p.y = q.y;
        if (!p.activo || jug.inmune > 0) continue;
        const dx = jug.x - p.x, dy = (jug.y - p.y) * 1.6, d = Math.hypot(dx, dy);
        if (d < 11) {                                                              // ¡choque!
          jug.caida = CAIDA; jug.inmune = INMUNE;
          const s = 70 / (d || 1);
          jug.vx = dx * s; jug.vy = (dy / 1.6) * s;
          Sonido.efecto('golpe'); api.sacudir(0.2);
          salpicar(jug.x, jug.y - 6, 10, C.hielo2);
          api.aviso('¡PATAPLAF!', jug.x, jug.y - 34, C.rojoClaro);
        }
      }

      // marcas de los patines en el hielo
      proxMarca -= dt;
      if (proxMarca <= 0 && Math.hypot(jug.vx, jug.vy) > 25 && jug.caida <= 0) {
        proxMarca = 0.035;
        marcas.push({ x: jug.x, y: jug.y, vida: 2.2 });
      }
      for (let i = marcas.length - 1; i >= 0; i--) if ((marcas[i].vida -= dt) <= 0) marcas.splice(i, 1);

      // la estrella
      estrella.t += dt;
      if (jug.caida <= 0 && Math.hypot(jug.x - estrella.x, (jug.y - estrella.y) * 1.3) < 12) {
        cuenta++;
        Sonido.efecto('coger');
        api.aviso(`${cuenta}/${META}`, estrella.x, estrella.y - 30, C.oroClaro);
        salpicar(estrella.x, estrella.y - 10, 12, C.oroClaro);
        if (cuenta >= META) { api.ganar(); return; }
        nuevaEstrella();
      }

      for (let i = chispas.length - 1; i >= 0; i--) {
        const s = chispas[i];
        s.vida -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 140 * dt;
        if (s.vida <= 0) chispas.splice(i, 1);
      }

      if (quedan <= 0) { quedan = 0; api.perder(`SE ACABO EL TIEMPO: ${cuenta} DE ${META} ESTRELLAS`); }
    }

    /* ---------- Dibujo ---------- */
    const r = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

    // Parque nevado y estanque helado (se pinta una vez por tamaño)
    const fondos = {};
    function crearFondo(w, h) {
      const [cv, g] = Sprites.lienzoAux(w, h);
      const R = (c, x, y, ww, hh) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); };
      // cielo de noche arriba y nieve del parque
      R('#0b1030', 0, 0, w, h);
      Sprites.tramar(g, 0, 0, w, est.arriba + 20, '#1b2350', (x, y) => y / (est.arriba + 20));
      R(C.nieve2, 0, est.arriba + 6, w, h);
      Sprites.tramar(g, 0, est.arriba + 6, w, h, C.nieve3, (x, y) => 0.15 + 0.25 * Sprites.umbral(x >> 3, y >> 3));
      R(C.nieve, 0, est.arriba + 6, w, 2);
      // hielo: azul con brillo tramado arriba a la izquierda, borde oscuro y montón de nieve alrededor
      const { cx, cy, rx, ry } = est;
      for (let y = Math.floor(cy - ry - 3); y <= cy + ry + 3; y++) {
        for (let x = Math.floor(cx - rx - 4); x <= cx + rx + 4; x++) {
          const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
          if (d > 1.06) continue;
          let c;
          if (d > 1) c = Sprites.umbral(x, y) < 0.5 ? C.nieve : C.blanco;          // nieve amontonada en la orilla
          else if (d > 0.94) c = '#6aa4c8';                                         // borde del hielo
          else {
            const brillo = 0.75 - (((x - cx) / rx + 0.35) ** 2 + ((y - cy) / ry + 0.4) ** 2) * 0.9;
            c = Sprites.umbral(x, y) < brillo ? '#c6e6f6' : '#9fd0ec';
          }
          g.fillStyle = c; g.fillRect(x, y, 1, 1);
        }
      }
      // grietas finas y reflejos en el hielo
      g.fillStyle = '#b4dcf0';
      for (let k = 0; k < 7; k++) {
        const a = k * 2.1, d = 0.25 + (k % 3) * 0.2, x0 = Math.round(cx + Math.cos(a) * rx * d), y0 = Math.round(cy + Math.sin(a) * ry * d);
        for (let j = 0; j < 8; j++) g.fillRect(x0 + j, y0 + (j * (k % 2 ? 1 : -1) >> 2), 1, 1);
      }
      // abetos y farolas en las esquinas, fuera del hielo
      for (const [fx, fy, alto] of [[-0.98, -0.55, 40], [0.98, -0.5, 46], [-1.08, 0.2, 34], [1.08, 0.25, 38]]) {
        const x = Math.round(cx + fx * rx), y = Math.round(cy + fy * ry);
        if (x > 6 && x < w - 6 && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1.05) Sprites.abeto(g, x, y, alto);
      }
      for (const fx of [-0.72, 0.72]) {
        const x = Math.round(cx + fx * rx), y = Math.round(cy - ry * 0.72) - 2;
        R('#2c2f3e', x, y - 26, 2, 26); R('#2c2f3e', x - 2, y - 28, 6, 2); R('#ffe9a0', x - 1, y - 32, 4, 4); R('#f6cf63', x, y - 31, 2, 2);
        Sprites.tramar(g, x - 8, y - 38, 18, 16, '#ffe9a0', (xx, yy) => 0.35 - Math.hypot(xx - x - 1, yy - y + 30) / 22);
      }
      return cv;
    }

    // Estrella dorada de 9x9 que flota y brilla
    const FORMA = ['....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.#.....#.'];
    function dibujarEstrella(ctx, x, y, t) {
      r(ctx, '#7fb6d8', x - 4, y, 9, 1); r(ctx, '#7fb6d8', x - 2, y + 1, 5, 1);    // sombra en el hielo
      const sube = 12 + Math.round(Math.sin(t * 4) * 2);
      FORMA.forEach((fila, j) => { for (let i = 0; i < 9; i++) if (fila[i] === '#') r(ctx, j < 3 ? C.oroClaro : C.oro, x - 4 + i, y - sube - 3 + j, 1, 1); });
      if (Math.floor(t * 3) % 2) { r(ctx, C.blanco, x + 5, y - sube - 5, 1, 3); r(ctx, C.blanco, x + 4, y - sube - 4, 3, 1); }
    }

    // Patinador: el sprite de la chica (con otra ropa si se da) y las cuchillas de los patines
    function dibujarPatinador(ctx, x, y, dir, modo, t, ropa, caida) {
      x = Math.round(x); y = Math.round(y);
      if (caida) {                                                                 // sentada en el hielo, con las piernas por delante
        ctx.save(); ctx.translate(x, y - 2); ctx.rotate(-dir * 1.2); Sprites.personaje(ctx, 0, 6, dir, 'idle', t); ctx.restore();
        return;
      }
      const P = Sprites.P, antes = {};
      if (ropa) for (const k in ropa) { antes[k] = P[k]; P[k] = ropa[k]; }
      Sprites.personaje(ctx, x, y - 1, dir, modo, t);
      if (ropa) Object.assign(P, antes);
      r(ctx, '#9aa4b8', x - 4, y - 1, 9, 1); r(ctx, C.blanco, x - 3, y - 1, 2, 1);
    }

    function dibujar(ctx, api) {
      medir(api);
      const w = api.ancho, h = api.alto, t = api.t, clave = `${w}x${h}x${est.cx}`;
      ctx.drawImage(fondos[clave] || (fondos[clave] = crearFondo(w, h)), 0, 0);

      for (const m of marcas) r(ctx, m.vida > 1.1 ? '#eaf6ff' : '#d4ecf8', m.x - 2, m.y, 1, 1), r(ctx, m.vida > 1.1 ? '#eaf6ff' : '#d4ecf8', m.x + 2, m.y, 1, 1);

      // todo lo que está sobre el hielo, de atrás hacia delante
      const cosas = [{ y: estrella.y, pintar: () => dibujarEstrella(ctx, Math.round(estrella.x), Math.round(estrella.y), estrella.t) }];
      for (const p of patinadores) if (p.activo) cosas.push({ y: p.y, pintar: () => dibujarPatinador(ctx, p.x, p.y, p.dir, 'idle', t + p.ruta.fase, p.ropa) });
      cosas.push({ y: jug.y, pintar: () => {
        if (jug.inmune > 0 && jug.caida <= 0 && Math.floor(t * 12) % 2) return;     // parpadea tras levantarse
        dibujarPatinador(ctx, jug.x, jug.y, jug.dir, jug.empujando ? 'andar' : 'idle', t, null, jug.caida > 0);
      } });
      cosas.sort((a, b) => a.y - b.y).forEach((c) => c.pintar());

      for (const s of chispas) r(ctx, s.color, s.x, s.y, 1, 1);

      // marcadores: estrellas a la izquierda y tiempo en el centro (o debajo, si no cabe)
      const e = est.e, altoCaja = est.altoCaja;
      Comun.caja(ctx, 6, 6, est.anchoMarcador, altoCaja);
      ctx.save(); ctx.translate(14, 6 + Math.floor(altoCaja / 2) + 4);
      FORMA.forEach((fila, j) => { for (let i = 0; i < 9; i++) if (fila[i] === '#') r(ctx, j < 3 ? C.oroClaro : C.oro, i - 4, j - 7, 1, 1); });
      ctx.restore();
      texto(ctx, `${cuenta}/${META}`, 23, 10, C.oroClaro, { escala: e });
      const xT = est.dosFilas ? 6 : Math.max(est.anchoMarcador + 12, Math.floor((w - est.anchoTiempo) / 2)), yT = est.dosFilas ? 6 + altoCaja + 6 : 6;
      Comun.caja(ctx, xT, yT, est.anchoTiempo, altoCaja);
      const frac = Math.max(0, quedan / TIEMPO);
      r(ctx, C.nocheClara, xT + 4, yT + 4, 50, altoCaja - 8);
      ctx.fillStyle = quedan < 10 ? C.rojoClaro : C.verde; ctx.fillRect(xT + 4, yT + 4, Math.round(50 * frac), altoCaja - 8);
      texto(ctx, String(Math.ceil(quedan)), xT + 58, yT + 4, quedan < 10 ? C.rojoClaro : C.nieve, { escala: e });
    }

    // Solo en modo debug: estado para las pruebas
    if (Dias.debug) window.patinajeDebug = () => ({
      jug: { ...jug }, estrella: estrella && { x: estrella.x, y: estrella.y }, cuenta, quedan,
      patinadores: patinadores.filter((p) => p.activo).map((p) => ({ x: p.x, y: p.y }))
    });

    return Comun.crearJuego(contenedor, alTerminar, {
      titulo: 'PATINAJE SOBRE HIELO',
      joystick: true,
      instruccion: `PATINA POR EL ESTANQUE Y RECOGE ${META} ESTRELLAS ANTES DE QUE SE ACABE EL TIEMPO. ¡EL HIELO RESBALA! FRENA A TIEMPO Y NO CHOQUES CON LOS DEMAS. MUEVETE CON EL JOYSTICK (O CON LAS FLECHAS).`,
      pantallaCompleta: true,
      musica: 'patinaje',
      reiniciar, actualizar, dibujar
    });
  }
};
