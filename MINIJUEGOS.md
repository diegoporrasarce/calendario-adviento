# Minijuegos del calendario

Fuente de verdad de los minijuegos de los días 1 a 24. Si el código contradice este archivo, manda este archivo.
Se añaden de uno en uno, en orden de fecha (cada uno solo tiene que estar listo el día de su puerta).

## Historia

- **Bienvenida (cualquier día):** el muñeco de nieve del portal (planta baja, a la izquierda) y Henar tienen una conversación (cada uno con su retrato, su lado y su voz) en la que él explica cómo funciona el calendario (Espacio/ABRIR a su lado). Hasta la primera vez tiene un «!» encima. Texto en `dias.json` → `bienvenida`.
- **Día 1, la llegada:** descarga el camión de la mudanza y manda cada caja a su habitación.
- **Días 2–11, la mudanza:** la chica se instala en el edificio.
- **Día 12, el terremoto:** el edificio se derrumba dentro del minijuego; al ganar, se salva y vuelve a verse bien.
- **Días 13–23, preparando la Navidad:** el edificio ya se salvó en el día 12 y no se reconstruye nada. Los juegos y los mensajes hablan del piso nuevo, el barrio, los vecinos y los preparativos (como mucho se recuerda el susto del terremoto).
- **Día 24, la persecución:** el Grinch roba los regalos, hay que alcanzarle por los tejados y, al quitarse la máscara, resulta que era el autor del calendario.

El edificio del mapa principal no cambia de estado: el derrumbe solo ocurre dentro del minijuego del día 12.

## Reglas comunes

- **Archivo:** `juegos/diaNN-nombre.js` (por ejemplo `juegos/dia02-copos.js`). En `dias.json` el día lleva `"tipo": "minijuego"` y `"juego": "diaNN-nombre"`.
- **Registro** (scripts clásicos, como el resto del proyecto):
  ```js
  window.JUEGOS = window.JUEGOS || {};
  window.JUEGOS['dia02-copos'] = {
    iniciarJuego(contenedor, alTerminar) {
      // ...
      return () => { /* destruir: parar bucles, timers y listeners */ };
    }
  };
  ```
  `alTerminar()` se llama al ganar o al pulsar "Saltar". `iniciarJuego` recibe un tercer argumento con la entrada del día en `dias.json`, para leer palabras, preguntas o fotos.
- **Base compartida `juegos/comun.js`** (se carga desde `index.html`): cada juego llama a
  `Comun.crearJuego(contenedor, alTerminar, { titulo, instruccion, sinDerrota, pantallaCompleta, musica, reiniciar, actualizar, dibujar })`
  y devuelve lo que esta devuelve (su `destruir`). La base pone el lienzo de 320×240 escalado, la entrada unificada
  (`api.entrada`: flechas, Espacio/Enter, toques con `puntero` (con `xInicio`/`yInicio` = dónde se pulsó, para arrastrar), botones táctiles y `pulsado(k)`), las pantallas de título
  y derrota, los reintentos, el botón "Saltar" y la celebración. El juego llama a `api.ganar()`, `api.perder(motivo)`, `api.fallo()` (cuenta un fallo para "Saltar" sin pantalla de derrota),
  `api.sacudir(seg)` y `api.aviso(texto, x, y)`. También hay `Comun.texto` (fuente pixel 5×7, mayúsculas; `Comun.medir` y `Comun.altoTexto` para medirla), `Comun.caja`, `Comun.fondoNoche` y `Comun.PALETA`.
  - `musica`: cada minijuego tiene su villancico de dominio público, distinto del del edificio (pistas en `PISTAS` de `js/sonido.js`; al cerrar vuelve el del edificio). Hechas: `deck` (día 2), `wewish` (día 3), `nochedepaz` (día 4), `wenceslao` (día 5), `campanas` (día 6), `alegria` (día 7), `noel` (día 8), `caballeros` (día 9), `reyes` (día 10), `tannenbaum` (día 11), `heraldo` (día 12), `fieles` (día 13), `fontanera` (día 14), `pintura`, `puzle`, `bolas`, `cables` y `patinaje` (días 15–19, el último un vals); `sopa`, `trineo` (con cascabeles), `reparto` y `estrella` (días 20–23); las de los días 14 a 23 son melodías originales.
  - `flechas`: las flechas de la cruceta táctil que usa el juego (p. ej. `['izquierda', 'derecha']`); las demás se ocultan y, sin `flechas`, no hay cruceta. Si son solo `izquierda` y `derecha`, cada flecha va a un lado de la pantalla (abajo a la izquierda y abajo a la derecha). La cruceta solo se ve mientras se juega. En los minijuegos nunca se ve el botón ABRIR: tocar la pantalla ya cuenta como acción.
  - `boton`: si el juego necesita un botón táctil de acción (p. ej. el día 22, que se mantiene pulsado), su texto; sale donde el ABRIR del edificio y funciona como Espacio.
  - `joystick: true`: en el móvil, un joystick abajo a la izquierda en vez de la cruceta; el juego lee `api.entrada.joy` ({ x, y } de -1 a 1, 0 sin tocar). `api.cruceta` da su sitio (día 19).
  - `sinConseguido: true`: al ganar no sale el letrero «¡CONSEGUIDO!» (día 23).
  - `modoFlechas: 'salto'`: con `['arriba', 'abajo']`, ▲ grande abajo a la izquierda (saltar) y ▼ grande abajo a la derecha (agacharse), en vez de la cruceta (día 24, tejados).
  - `api.cambiarFlechas(lista, modo)`: cambia las flechas táctiles a mitad de partida (día 24: modo `'salto'` en los tejados, cruceta ▲▼ en el vuelo y sin flechas en el final).
  - `api.cambiarBoton(texto)`: pone (o quita, con `''`) el botón táctil de acción a mitad de partida (día 24: «TIRAR BOLA» en el final).
  - `pantallaCompleta: true` (recomendado): el lienzo crece hasta llenar toda la pantalla, sin franjas negras. El juego lee `api.ancho` y `api.alto` en cada fotograma (mínimo 320×240).
  - `api.textoEscala` vale 2 cuando el lienzo se ve pequeño: úsalo en los marcadores para que se lean en el móvil.
  - La esquina superior derecha es de los botones de sonido, pantalla completa y cerrar: los marcadores no deben pasar de `api.ancho - api.margenDerecho` (en móvil, ponerlos en dos filas si no caben).
  - En modo debug, `juegoDebug.ganar()` desde la consola gana la partida (para probar).
- **Estilo:** el del juego principal: píxel gordo, paleta limitada, sombreado con trama, sin degradados lisos. Sprites dibujados en código. La protagonista es siempre la chica de `js/sprites.js`.
- **Pantalla:** el minijuego ocupa toda la escena (no una ventanita), para que se vea bien en el móvil.
- **Controles:** flechas y Espacio/Enter en teclado, y táctil. Todo tiene que poder jugarse en el móvil.
- **Antes de empezar:** pantalla con el título y una instrucción de una línea.
- **Perder:** se puede reintentar sin límite. Tras 3 intentos fallidos aparece "Saltar". En los juegos donde no se puede perder (memory, puzles, sopa de letras…), "Saltar" aparece a los 2 minutos.
- **Ganar:** breve celebración y después el mensaje del día de `dias.json` (`recompensa`).
- **Duración objetivo:** entre 30 y 90 segundos.
- **Contenido:** textos, palabras, preguntas y fotos van en `dias.json`, nunca en el código. Los campos que tenga que rellenar el usuario se dejan con `TODO:`.
- **Privacidad:** el repositorio es público, así que todo lo de `dias.json` y `fotos/` se puede leer en GitHub. Las respuestas (palabra del Wordle, quiz) pueden guardarse codificadas para que no se vean a simple vista.

### Al añadir cada día
1. Crear el juego y registrarlo en `dias.json`.
2. Probar con `py -m http.server 8000` y `?debug=1&dia=NN&abrir=NN`: que se gana, que se pierde y se reintenta, que "Saltar" aparece, que al cerrar y volver a entrar no queda nada colgado, y que funciona con tamaño de móvil.
3. Un commit por día: `Día NN: <nombre>`.

## Juego extra: Los canelones

No es ninguna de las 24 puertas: es una mesa en la calle, a la derecha del edificio (planta baja), que se puede jugar **cualquier día, también antes del 1 de diciembre**, para ir probando el calendario. Hasta jugarla la primera vez tiene un «!» encima.

- **Archivo:** `juegos/extra-canelones.js`. Contenido en `dias.json` → `canelones` (`titulo`, `instruccion`, `derrota` con `{n}` = canelones comidos, `recompensa`). Se abre con `Dias.abrirExtra('canelones')`; al ganar enseña la recompensa con la etiqueta «Extra» y no marca ningún día.
- **Mecánica:** 30 canelones en 40 segundos; cada uno son 3 bocados (Espacio, ABRIR o tocar). Al terminar uno, llega el siguiente de la bandeja. 4 canelones por partida salen ardiendo (humo rojo y «!»): si se muerden antes de que se enfríen (1,1 s), Henar echa fuego por la boca y pierde 2 segundos (una vez por canelón).
- **La tripa:** cada 5 canelones crece una fase (con «boing»): a los 15 salta un botón del abrigo, a los 20 asoma la tripa y a los 30 es una bola que salta por encima de la mesa y rueda de lado a lado.
- **Récord:** se guarda en `localStorage` (`adviento.canelones`) y se muestra en el marcador.
- **Música:** `canelones` (melodía original, tipo tarantela). Efectos: `nam`, `boing`, `quema`.
- **Pruebas:** en modo debug, `canelonesIr(29)` desde la consola salta a 29 canelones comidos y `canelonesDebug()` enseña el estado.

## Juego extra: El bocadillo kilométrico

Ventanilla de bocadillos en la planta baja, entre las puertas 2 y 3 (toldo de rayas, mostrador con un bocadillo que no cabe y cartel colgado). Igual que los canelones: se juega cualquier día, no cuenta como puerta y lleva «!» hasta probarla.

- **Archivo:** `juegos/extra-bocadillo.js`. Contenido en `dias.json` → `bocadillo` (`titulo`, `instruccion`, `derrota`, `recompensa`). Se abre con `Dias.abrirExtra('bocadillo')`.
- **Mecánica:** un bocadillo larguísimo pasa por la tabla de derecha a izquierda, cada vez un poco más rápido. Hay que partirlo en 15 raciones pulsando (Espacio, ABRIR o tocar) cuando una marca verde ▼ pasa bajo el cuchillo (margen de ±6 px; ±2 px = «¡PERFECTO!»). Pulsar donde no hay marca solo hace «¡TOC!».
- **Se pierde** si se gastan los 3 bocadillos de vida: cada marca que se escapa sin cortar y cada palillo de bandera roja que se corta (hay 4, en mitad de algunas raciones) cuesta uno. Aporrear la tecla no sirve: acaba cortando palillos.
- **Música:** `bocadillo` (melodía original, tipo polca). Efecto nuevo: `corte`.
- **Pruebas:** en modo debug, `bocadilloDebug()` enseña el estado (distancia de la siguiente marca y del siguiente palillo al cuchillo).

## Días

Cada día tiene la descripción del usuario. Las **propuestas** son recomendaciones pendientes de confirmar al hacer ese día.

| Día | Juego | Descripción |
|---|---|---|
| 2 | Atrapa copos | Caen copos y hay que cogerlos moviéndose a izquierda y derecha. 20 copos para ganar. |
| 3 | Memory navideño | 6 parejas de cartas pixel: gorro, bufanda, árbol, estrella… |
| 4 | Riega la planta | Pulsar en el momento justo, cuando la barra está en verde, tres veces seguidas. |
| 5 | Enciende las ventanas | Cuadrícula de luces: al pulsar una cambian también las de al lado (Lights Out). Hay que encenderlas todas. |
| 6 | Sube la escalera | Juego de ritmo: pulsar ↑ al compás para subir 6 pisos antes de que acabe el tiempo. |
| 7 | Muñeco de nieve | Hacer rodar bolas de nieve y apilarlas sin que se caigan. |
| 8 | El gato del vecino | Un gato se ha escondido en el edificio y hay que encontrarlo detrás de las macetas o ventanas. |
| 9 | Chocolate caliente | Prepararse una taza mezclando y preparando los ingredientes, con nata por encima, estilo Overcooked. |
| 10 | Adivina la palabra | Wordle de 5 letras con una palabra vuestra. |
| 11 | Decorar el árbol | Con tiempo: sale un árbol decorado de referencia y hay que copiarlo. 3 veces, cada vez más difícil. Al terminar todo está precioso… y empieza a temblar. |
| 12 | Salva la Navidad | Animación del derrumbe del mismo edificio de la pantalla principal; luego saltos tipo Doodle Jump por los escombros del edificio. Ver detalle abajo. |
| 13 | Apila ladrillos | Ladrillos que se mueven de lado a lado; hay que soltarlos encima de la torre (tipo Stack). |
| 14 | Arregla las tuberías | Girar piezas para conectar el agua de principio a fin. |
| 15 | Pinta la fachada | Repasar con el rodillo todas las zonas sin pintar antes de que se acabe el tiempo. |
| 16 | Puzzle deslizante | Recomponer una foto vuestra rota por el terremoto (3×3). |
| 17 | Esquiva bolas de nieve | Los vecinos montan una guerra de bolas; hay que aguantar 30 segundos sin que te den. |
| 18 | Cables de la luz | Unir cada color con su enchufe sin que se crucen. |
| 19 | Patinaje sobre hielo | Patinar con inercia por el estanque helado del parque y recoger 12 estrellas sin chocar con los demás patinadores. |
| 20 | Sopa de letras | Palabras navideñas escondidas en una sopa de letras. |
| 21 | Trineo por la cuesta | Bajar en trineo por la calle nevada esquivando obstáculos y recogiendo regalos hasta llegar a la meta. |
| 22 | Reparte los regalos | Lanzar regalos por las chimeneas desde el tejado calculando la fuerza. |
| 23 | La estrella del tejado | Subir por el edificio en un pequeño plataformas y colocar la estrella. |
| 24 | La persecución | Ver detalle abajo. |

### Día 12 — Salva la Navidad
Al entrar en la puerta, la pantalla tiembla, caen cascotes y el edificio se derrumba en una animación. La chica queda en la calle entre escombros y los regalos están repartidos por las ruinas.
El minijuego es correr entre los escombros esquivando piedras que caen y recoger 10 regalos antes de que se acabe el tiempo. Si pierde, puede reintentarlo sin límite. Al ganar, el edificio se salva y vuelve a verse bien.

### Día 24 — La persecución
Al entrar, de noche en el tejado del edificio del calendario aparece el Grinch (pixel art propio: cara verde, ojos amarillos, gorro y abrigo de Papá Noel), coge el saco de regalos y sale corriendo por los tejados.
Tres partes, con una barra de distancia al Grinch todo el rato (cada fallo le aleja, cada regalo o ayuda le acerca; si llega al final, se escapa: se pierde y se repite desde el principio de la parte en la que se iba):
1. **Tejados** (dos tramos, el segundo más rápido): la chica corre sola; salta con Espacio, ↑ o tocando y se agacha con ↓. Chimeneas y antenas (saltar), carteles luminosos de «FELIZ NAVIDAD» sobre dos postes con hueco debajo (solo se pasan agachándose: son demasiado altos para saltarlos y, si saltas, chocas; la primera vez avisa «¡UN CARTEL! ¡AGÁCHATE!»), placas de hielo (patina más rápido, como en el día 19) y un toldo que rebota muy alto para cruzar un hueco grande. Al Grinch se le caen regalos del saco. Nunca se deja adelantar: va siempre al menos 45 px por delante de la chica (también al tropezar o en el hielo). (Antes tiraba carbón y bolas de nieve hacia atrás: era demasiado difícil y se quitó.) El muñeco de nieve (día 7) y el gato del vecino (día 8) le hacen tropezar.
2. **Vuelo:** él huye en un trineo-cohete y Papá Noel le presta su trineo a la chica (↑ ↓ o el dedo): columnas de humo de chimeneas desde abajo, nubarrones desde arriba y regalos flotando.
3. **Final en el tejado de su edificio**, con la estrella del día 23 encendida: el Grinch salta de chimenea en chimenea; la chica, quieta, le tira bolas de nieve (Espacio, tocar o el botón «TIRAR BOLA»; sin flechas), que solo aciertan si sigue en esa chimenea. A los 3 aciertos se rinde.
Escena final: se rinde, suelta el saco, levanta las manos y se quita la máscara: era el autor del calendario disfrazado (disfraz verde y abrigo rojo, con su cara). Diálogo con su retrato y, al terminar, el mensaje final con una foto.
En `dias.json`: `autor` (nombre en el diálogo), `dialogoFinal` (lo que dice al quitarse la máscara), `recompensa` (mensaje final) y `foto`.

### Hechos
- **2 — Atrapa copos:** 20 copos en 60 s, carámbanos que quitan 3, copos grandes. Mensaje escrito.
- **3 — Memory:** 12 cartas con giro animado, 4×3 en horizontal y 3×4 en vertical; toque o flechas + Espacio. Sin derrota ("Saltar" a los 2 min).
- **4 — Riega la planta:** barra con zona verde que se estrecha y se acelera; 5 aciertos seguidos (con capullo antes de abrirse) y florece la flor de Pascua. Un fallo vuelve a empezar la racha (cuenta para "Saltar").
- **5 — Enciende las ventanas:** Lights Out 4×4 sobre la fachada; tableros generados desde "todo encendido" con 5 pulsaciones al azar (siempre con solución); botón REINICIAR y, desde 35 pulsaciones en total, botón PISTA que señala una ventana que falta pulsar; toque o flechas + Espacio. Sin derrota.
- **6 — Sube la escalera:** ritmo sincronizado con la música (`Sonido.pulsoMusica()`, descontando la latencia); flechas al principio de cada compás y algunas dobles; acierto = peldaño, fallo = resbala (nunca por debajo del último piso). 6 pisos (24 peldaños) en 40 s.
- **7 — Muñeco de nieve:** la pieza se balancea y se suelta al pulsar: base, cuerpo, cabeza y sombrero, cada vez más rápido. Centrada = ¡PERFECTO!; algo torcida aguanta; muy descentrada rueda y se rompe (derrota y reintento). Al final se añaden solos ojos, nariz, bufanda, botones y brazos. Al ganar guarda la forma del muñeco (desvío de cada pieza) con `Dias.guardarDato('muneco', ...)`; desde entonces el edificio lo dibuja en el jardín, a la derecha de la escalera de incendios, a escala y con la misma inclinación.
- **8 — El gato del vecino:** 10 escondites en la fachada (4 cortinas, 3 macetas, 3 cajas de la mudanza). Pistas: la cola asoma cada pocos segundos y al fallar sale FRÍO / TEMPLADO / ¡CALIENTE!. Tras 3 fallos el gato cambia de sitio. Encontrarlo 3 veces. Sin derrota.
- **9 — Chocolate caliente (estilo Overcooked):** cocina vista desde arriba con nevera, tazas, cazo, cacao, nata, nubes, entrega y papelera. Leche al cazo → se calienta (4 s) → cacao → remover 6 veces → el chocolate se queda en el cazo y se recoge con una taza → nata y nubes → entregar. La leche caliente sin cacao se quema a los 9 s. Un solo pedido (con todo) en 90 s. La receta va debajo de la cocina, de un paso en un paso («3/7 ECHA EL CACAO AL CAZO»): solo el que toca ahora, con un saltito al cambiar, y en rojo parpadeando si la leche está a punto de quemarse. En táctil la cocina se aparta a la derecha de la cruceta (`api.cruceta`). Flechas + Espacio, o tocar el puesto (la chica va sola).
- **10 — Adivina la palabra:** Wordle de 5 letras y 6 intentos; palabra en `dias.json` (`palabra`). Teclado del ordenador o en pantalla (con Ñ); cualquier combinación de 5 letras vale; sin tildes; letras repetidas como en el original. Al agotar los intentos se pierde (sin revelar la palabra) y se reintenta.
- **11 — Decorar el árbol (copiar el modelo):** a la derecha, un árbol de MODELO decorado; hay que colgar cada adorno en su mismo hueco antes de que se acabe el tiempo. 3 rondas: 4, 6 y 8 adornos + estrella, con 45, 40 y 40 s (la caja trae siempre los 8, así que sobran). Poner uno donde no va lo devuelve a la caja y resta 3 s. Si se acaba el tiempo se repite la ronda. Al terminar la tercera, luces y temblor creciente ("...¿Y ESTE TEMBLOR?") como gancho del día 12. Arrastrar, o flechas + Espacio para coger y colgar.
- **12 — ¡Salva la Navidad!:** derrumbe del mismo edificio de la pantalla principal (`Edificio.imagenFondo()` + sus puertas): tiembla, se agrieta y cae a trozos del tejado a la planta baja entre cascotes y polvo, con la cámara bajando. Después, saltos tipo Doodle Jump: la chica rebota sola sobre trozos del edificio y se dirige con ← → (o tocando a un lado; sale por un borde y entra por el otro). Mapa único (semilla fija, siempre igual) en una columna de 240 px con paredes de escombros: cada plataforma está a 34–52 px por encima de la anterior (el salto llega a 96) y a 70 px de lado como mucho (en un salto se recorren 145). El camino principal no tiene trampas; más arriba alguna plataforma se balancea despacio, y hay escombros extra que se desmoronan que no hace falta pisar. Recoger 10 regalos subiendo; si se deja uno atrás, se escapa a una plataforma más arriba (siempre se puede ganar). Caer por abajo = reintentar sin repetir el derrumbe. Al ganar, el edificio se vuelve a levantar igual que estaba (el mapa principal no cambia).
- **13 — Apila ladrillos:** tipo Stack; el bloque va y viene y se suelta con Espacio/↑/toque; lo que sobresale se corta y cae; casi exacto (±3 px) = ¡PERFECTO! y conserva el ancho; si no toca el muro, se pierde. 12 hiladas, cada vez más rápido.
- **14 — Arregla las tuberías:** 5×5; del depósito (izquierda) al fregadero (derecha). Tocar (o flechas + Espacio) gira la pieza 90°; el agua se ve avanzar por lo conectado. Se genera un camino válido y se giran las piezas al azar (siempre tiene solución); el resto son rectas, codos y tes de relleno. Sin derrota.
- **15 — Pinta la fachada:** andamio colgante; flechas o seguir el dedo; el rodillo pinta la casilla que toca (6×10 menos 6 ventanas). La lluvia despinta casillas. 100 % en 45 s.
- **16 — Puzzle deslizante:** 3×3 con la foto de `dias.json` (`imagen`) y miniatura guía; se desordena con movimientos válidos (siempre resoluble). Tocar pieza junto al hueco o flechas. Sin derrota.
- **17 — Esquiva bolas de nieve:** bolas en parábola desde las ventanas (su sombra marca dónde caen: moverse) y rasantes desde los lados con aviso «!» (agacharse con ↓ o tocando el suelo). 30 s con 3 vidas.
- **18 — Cables de la luz:** tipo Flow 5×5, arrastrar de enchufe a bombilla del mismo color; cruzar un cable lo corta. 3 cuadros diseñados a mano (no hace falta llenar el tablero). Sin derrota.
- **19 — Patinaje sobre hielo:** estanque helado (elipse) en un parque nevado de noche, que llena la pantalla bajo los marcadores (en táctil, a la derecha de la cruceta, con `api.cruceta`). La chica patina con inercia: el joystick (en el móvil; empuja más cuanto más se separa del centro) o las flechas la empujan y al soltar sigue deslizándose; deja marcas en el hielo. Las estrellas salen de una en una, lejos de ella; hay que coger 12 en 60 s. Otros patinadores (el sprite de la chica con otra ropa) dan vueltas en elipses, y salen más a las 4 y a las 8 estrellas: si choca, se cae 1 s y rebota. El borde de nieve la hace rebotar sin castigo. Música `patinaje` (vals original con cascabeles). Sustituye a los bolos de nieve, que no gustaron.
- **20 — Sopa de letras:** 10×10 con 6 palabras de `dias.json` (`palabras`, sin tildes, 3–10 letras) en horizontal, vertical y diagonal, también al revés; se marcan arrastrando de la primera a la última letra (o flechas + Espacio en inicio y final). Sin derrota.
- **21 — Trineo por la cuesta:** en primera persona (pseudo-3D): la calle con bordillos rojos y blancos se pierde hacia el horizonte con curvas suaves, con abetos, farolas y pueblo al fondo; abajo, la punta del trineo y las manoplas con la cuerda. ← → (o tocar a un lado) para esquivar muñecos, abetos, rocas y otros trineos, y recoger 12 regalos. Cada vez más rápido (16 → 44 u/s); las filas llegan cada ~0,8 s y entre dos obstáculos siempre cabe el trineo. Al chocar: destello rojo, parada breve, -1 regalo y 2 s sin chocar. Sin derrota; al final, arco de META.
- **22 — Reparte los regalos:** mantener pulsado para cargar la fuerza y soltar; ángulo fijo, sin viento y trayectoria orientativa mientras se carga. Chimeneas anchas (22 px); hay que meter 5 en la marcada, con regalos ilimitados (sin derrota). Cada ronda se comprueba por simulación que existe una fuerza que entra.
- **23 — La estrella del tejado:** el edificio por dentro, en corte: Henar sube con la estrella por escaleras en zigzag hasta el tejado. En las plantas 0 a 2, vecinos que la saludan con un bocadillo (`saludos` en `dias.json`; la abuela tiene el gato). En las plantas 3, 4 y 5 están su madre Cristina, su padre Agustín y su hermano Dani (vestidos como en sus retratos): al llegar, Henar se para y charlan con sus caras (caja arriba, la familia a la izquierda y Henar a la derecha; Espacio/tocar pasa las frases). Las frases se pueden cambiar en `dias.json` → `familia`. Retratos `cristina`, `agustin` y `dani` sacados de sus imágenes. Sin derrota.

### Propuestas pendientes de confirmar
- **2:** algún carámbano que reste, para que tenga reto. En el móvil, tocar la mitad izquierda o derecha de la pantalla.
- **4:** la zona verde se estrecha en cada acierto y la planta crece.
- **5:** tableros generados desde el resuelto (siempre con solución), botón de reiniciar. 4×4, o 3×3 si se prefiere más fácil.
- **6:** al compás de la música del juego, con margen generoso (en el móvil el sonido llega con retraso).
- **7:** solo apilar: la bola se balancea y se suelta al tocar; 3 bolas.
- **8:** pistas (cola asomando, maullido más fuerte cuanto más cerca).
- **10:** teclado en pantalla con Ñ; se acepta cualquier palabra de 5 letras; sin tildes.
- **13:** meta de 12 bloques.
- **14:** se genera un camino con solución y se giran las piezas al azar.
- **15:** en el móvil, se pinta arrastrando el dedo.
- **16:** miniatura de la foto como guía.
- **17:** 3 vidas en lugar de "que no te den ninguna".
- **18:** 2 o 3 tableros diseñados a mano.
- **20:** palabras sin tildes, selección arrastrando.
- **23:** corto y con saltos generosos (las plataformas son lo más difícil en el móvil).
- **24 — La persecución:** escena inicial (el Grinch sube al tejado, coge el saco y escapa; Espacio la salta). Tejados con recorrido fijo (semilla) en 2 tramos de 95 y 112 px/s; salto con margen (un poco antes de aterrizar o justo después de dejar el borde); caer por un hueco la sube al tejado siguiente (-2 regalos). Luego vuelo en trineo y pelea final de bolas de nieve (ver detalle arriba). Distancia: empieza en 0,35; golpe +0,14, choque +0,13, caída +0,22, regalo −0,025, ayuda/acierto −0,12, sin fallar −0,006/s (en el final, +0,03/s); al empezar el vuelo y el final no pasa de 0,55. El Grinch no tira nada. Probado con un robot que ignora el 15–30 % de los peligros: gana sin perder; ~80 s. Retratos `autor` y `autorMascara` en `js/sprites.js`, sacados píxel a píxel de la imagen del autor (32×40). La recompensa admite `foto`.
- **1 — Descarga el camión:** delante del edificio, el camión de la mudanza saca las cajas de una en una, cada una con el dibujo de lo que lleva (almohada, osito, despertador / sartén, taza, cazo / libros, lámpara, planta / patito, toalla, cepillo). Se manda a su habitación tocando su cartel o con las flechas en cruz (↑ dormitorio, ← cocina, → salón, ↓ baño; los carteles están colocados en cruz). Fallar no castiga: la caja vuelve al camión y sale más tarde. 12 cajas, sin tiempo. Música `mudanza`.
