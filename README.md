# La Kermés

Juegos cortos de 2 a 4 personas: la tele muestra el juego y cada celular es un control. Sin instalar nada en los celulares.

## Jugar en casa

Con Node 18 o más, en una compu conectada a la misma Wi-Fi que los celulares:

    npm install
    npm start

Abrí la dirección que imprime en la tele (navegador propio, o la compu por HDMI/Chromecast) y elegí «Esta pantalla es la tele». Los celulares escanean el QR. El primero que entra es el capitán y maneja el menú.

Si los celulares no conectan: el firewall de la compu tiene que permitir el puerto 3000, y la red no debe ser de "invitados" (suelen aislar los equipos).

## Cómo está armado

- `server.js`: sirve la web y retransmite estados. No conoce ninguna regla.
- `public/js/net.js`: transporte. WebSocket en casa; `room` si corre como artifact de Claude. Cada equipo publica su estado completo y los toques van como contadores, así que un paquete perdido no pierde un toque.
- `public/js/estilo.js`: el estilo «fichín 83», en un solo lugar. Paleta `K.C` (la única lista de colores: `style.css` la recibe como variables), `K.screen` (dibuja en 400×225, ajusta a la paleta y agranda), `K.text` y `K.panel`. Los juegos dibujan en coordenadas de 1600×900 y salen pixelados sin hacer nada.
- `public/js/tv.js`: la tele es la autoridad: jugadores, torneo, y qué muestra cada celular.
- `public/js/pad.js`: el control.
- `public/js/base.js`: `BaseMinigame`, con `INTRO_RULES → COUNTDOWN → ACTIVE_GAMEPLAY → FINISHED`, HUD, entradas y `results()` → `[{ playerId, rank, score, note }]`.
- `public/js/games/*.js`: un módulo por juego. Para sumar otro: `K.register(class extends K.BaseMinigame { … })` y una línea en `index.html`.

## Modos

- **La Corona**: cinco juegos de supervivencia y juegan siempre todos. Cada puesto suma puntos (5, 3, 2, 1), la última ronda vale doble y quien va ganando lleva la corona puesta. Si hay empate arriba, se desempata.
- **Palabras**: El Tablero (preguntas por tema y valor, contesta el primero que toca), Letra por Letra, Tutti Frutti, su versión Bizarra (categorías de humor negro) y El Chamuyo (inventar definiciones). Las reglas están en `public/js/palabras.js` y las preguntas y palabras en `public/js/palabras-datos.js`: para sumar contenido alcanza con agregar renglones.
- **Olimpíadas**: 5 pruebas al azar entre 8: 100 metros, vallas, largo, jabalina, natación, disco, tiro al plato y arco (`public/js/olimpo.js` y `olimpo2.js`). Los récords quedan guardados en el navegador de la tele.
- **El Circo**: aros de fuego, cuerda floja, pelotas y trapecio (`public/js/circo.js`).
- **Descontrol**: La Ráfaga y sus variantes Mortal (con vidas; también puede salir en La Corona) y Al Revés, con 17 microjuegos en `public/js/rafaga.js` (para sumar uno se agrega una entrada a `M`), y Siameses, fútbol con cuerpos de dos cabezas (`public/js/siameses.js`). Quien juega Siameses sin pareja recibe dos palancas en el celular. Sucio pero Legal (`public/js/sucio.js`) se juega con los celulares en la mesa, y Nave Trucha (`public/js/nave.js`) es cooperativa: todos cobran lo mismo según el sector al que llegan. La Biblioteca (`public/js/biblioteca.js`) reparte prendas en silencio que juzga la gente, y Duelo de Payadores (`public/js/payadores.js`) recita coplas con la voz del aparato, si tiene una en castellano. El botón Descontrol sortea cinco juegos; `node test/versos.js` revisa rima y métrica de las coplas.
- **3 al azar** o cualquier juego suelto.

En los juegos de supervivencia cada persona tiene 3 vidas (2 en la bomba). El que cae vuelve a los 1,6 s, parpadeando y sin poder perder otra vida por 2 s. Sin vidas, espera hasta el juego siguiente. Un juego nuevo de este tipo define `respawn(p)`.

## Diferencias con la especificación

| Tema | Spec | Acá | Motivo |
|---|---|---|---|
| Intro | 3 s | 8 s, salteable | En una tele no se llega a leer |
| Plataforma | Las baldosas no vuelven | Reaparecen a los 3 s durante los primeros 17 s | Sin eso duraba ~5 s |
| Luz Roja | Penaliza en rojo | 150 ms de tolerancia | Demora entre el celu y la tele |
| Caídas | Quedás eliminado | 3 vidas | Que nadie se quede mirando |
| Cosecha | Zonas sin ubicar | A igual distancia del centro | Equidad |
| El Botín | No estaba | Sexto juego | Usa la pantalla privada del celu |

## Pruebas

    node test/sim.js          # bots sin pantalla: duraciones, empates, resultados válidos
    node test/corona.js /tmp  # una Corona entera con bots
    node test/e2e.js /tmp ws  # una tele y tres celulares emulados (necesita Playwright)

La pista de El Botín viaja en el estado común: alguien con herramientas de desarrollo podría espiarla.

## Licencia

El código es [MIT](LICENSE). Lo que está en `public/vendor` conserva la suya: las tipografías Baloo 2 y Press Start 2P son SIL OFL 1.1 (textos incluidos en la carpeta) y `qrcode.js`, de Kazuhiko Arase, es MIT.
