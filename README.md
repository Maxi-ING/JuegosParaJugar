# PixelRush

Una sala arcade con ocho juegos originales, ilustraciones de pixel art y partidas rápidas desde el navegador. Cinco juegos tienen modo para dos personas. Los favoritos, el sonido y los récords individuales se guardan en el navegador.

![Portada de PixelRush y catálogo de los ocho juegos](assets/arcade.webp)

## Cómo empezar

1. Descarga el proyecto con **Code → Download ZIP** desde la rama que contiene el juego y extrae la carpeta completa.
2. Abre **index.html** en un navegador moderno. Conserva las carpetas `assets` y `js` junto al archivo.
3. Pulsa **Jugar ahora** en la portada o elige una tarjeta del catálogo para ver sus reglas y modos.

Puedes buscar por nombre, filtrar por categoría y marcar tus favoritos con el corazón. En el celular, desliza la portada para cambiar de juego. Usa la pantalla horizontal para tener más espacio durante la partida.

## Los ocho juegos

| Juego           | Objetivo                                                                                                    | Jugadores | Controles individuales                                            |
| --------------- | ----------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------- |
| Salto Solar     | Cruza tres mundos, recoge monedas y llega al portal. Las banderas guardan tu posición dentro de la partida. | 1         | ← → para moverte. ↑ o espacio para saltar dos veces.              |
| Prisma Pop      | Conecta al menos cuatro cristales iguales. Encadena grupos para multiplicar los puntos.                     | 1         | ← → para mover, ↑ para girar, ↓ para bajar y espacio para soltar. |
| Burbuja Blitz   | Rompe cajas, consigue escudos y evita las ondas. Gana tres rondas.                                          | 1 o 2     | Flechas para moverte y espacio para dejar una burbuja.            |
| Turbo Neón      | Esquiva autos y recoge fichas doradas mientras aumenta la velocidad.                                        | 1         | ← → para cambiar de carril.                                       |
| Selva Pixel     | Come frutas sin chocar. En duelo gana quien sobreviva o llegue a 15 frutas.                                 | 1 o 2     | Flechas para girar.                                               |
| Duelo Orbital   | Devuelve el cometa con la pala y anota siete puntos.                                                        | 1 o 2     | ↑ ↓ para mover la pala.                                           |
| Cuatro en línea | Alinea cuatro fichas en cualquier dirección antes que tu rival.                                             | 1 o 2     | Pulsa una columna o elígela con ← → y espacio.                    |
| Pares Mágicos   | Encuentra diez parejas con pocos intentos o consigue más pares que tu rival.                                | 1 o 2     | Toca las cartas o usa las flechas y espacio.                      |

Durante una partida puedes usar **P** para pausar y los botones superiores para gestionar el sonido, reiniciar, ampliar la pantalla o cerrar. Los controles táctiles aparecen en dispositivos compatibles. Un reinicio empieza una partida desde cero.

## Dos jugadores

Entra en **2 jugadores** y elige uno de los cinco juegos disponibles.

### En el mismo dispositivo

- **J1** usa W, A, S y D. En Burbuja Blitz deja burbujas con F.
- **J2** usa las flechas y la barra espaciadora.
- En Cuatro en línea y Pares Mágicos basta con compartir el ratón o la pantalla táctil. El marcador indica de quién es el turno.

### En computadoras distintas

Ambas personas deben abrir la misma versión del juego y elegir **Dos en distintas PC**.

1. J1 pulsa **Crear sala** y comparte la invitación por un mensaje privado.
2. J2 pulsa **Unirme con un código**, pega la invitación, genera la respuesta y la devuelve a J1.
3. J1 pega la respuesta y pulsa **Conectar**. La partida comienza al establecerse el canal.

Cada persona usa los controles individuales. J1 controla la pausa y el reinicio. Mantén ambas pestañas abiertas y activas. Los códigos son temporales e incluyen información de red, así que compártelos solo con la persona con quien vas a jugar.

La conexión usa WebRTC y un servicio STUN público de Google para encontrar rutas de red. El juego se comunica directamente entre navegadores. No hay servidor de retransmisión TURN. Algunas redes corporativas, móviles o con NAT restrictivo pueden impedir la conexión. En ese caso, prueba en la misma red wifi o selecciona el modo local. Para reintentar, genera una invitación nueva.

## Sobre el proyecto

Todo el juego se ejecuta en el navegador con HTML, CSS y JavaScript, Canvas 2D y Web Audio. No requiere instalar paquetes, compilar ni crear una cuenta. Puedes servir la carpeta raíz desde un alojamiento estático HTTPS.

- [Interfaz](index.html) y [estilos](arcade.css)
- [Catálogo y favoritos](js/ui.js) y [motor de juego](js/engine.js)
- [Juegos individuales](js/solo.js), [duelos](js/arena.js) y [juegos de mesa](js/table.js)
- [Conexión entre navegadores](js/connect.js)

Las ilustraciones de portada se generaron para este proyecto. Los gráficos durante las partidas se combinan con elementos dibujados en Canvas. La tipografía DM Sans se distribuye con su [licencia SIL Open Font License](assets/fonts/OFL.txt).
