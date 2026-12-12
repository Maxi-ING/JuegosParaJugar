# PixelPlay

Ocho juegos para navegador con ilustraciones en pixel art, música generada al jugar y controles para teclado y pantalla táctil. Puedes guardar favoritos, consultar tus mejores puntuaciones y alternar entre modo claro y oscuro. Esos datos quedan en el navegador.

![Fox Rush, una aventura entre islas flotantes](art/sunset.webp)

## Elige un juego

| Juego | Tu misión | Cómo jugar |
| --- | --- | --- |
| Fox Rush | Cruza tres valles y encuentra los portales. | Muévete con ← y →. Pulsa ↑ o espacio dos veces para encadenar dos saltos. Si caes, vuelves a la última bandera. |
| Prism Drop | Agrupa cuatro o más cristales del mismo color. | Mueve con ← y →, gira con ↑, baja con ↓ y suelta con espacio. Busca reacciones en cadena al caer las piezas. |
| Bubble Clash | Gana dos rondas contra la máquina o una persona. | Deja burbujas con espacio. Sus ondas viajan en cruz. Las cajas pueden esconder estrellas que aumentan el alcance. |
| Neon Drive | Recorre cinco kilómetros antes de perder los escudos. | Gira con ← y →, acelera con ↑ y frena con ↓. Recoge cargas azules y activa el turbo con espacio. |
| [Dark Pines](https://juegosparajugar.vercel.app/#pines) | Enciende cinco faroles y regresa al refugio. | Sigue la flecha dorada. El destello de espacio aleja a la sombra si está cerca. Cada farol reduce la espera del destello. |
| Nova Wing | Sobrevive a cinco oleadas y derrota al guardián. | La nave dispara sola. Activa el pulso con espacio para despejar la pantalla. Cada nave tiene su propia recarga. |
| [Silent Manor](https://juegosparajugar.vercel.app/#manor) | Rompan los cuatro sellos antes de que pasen 75, 65 o 55 segundos según el nivel. | Cada jugador pisa su color. Usen destellos contra la sombra. Si un compañero se petrifica, quédense a su lado para revivirlo. |
| [Abyss Echo](https://juegosparajugar.vercel.app/#abyss) | Recorran 6,5, 7,5 y 8,5 km hasta la boya. | J1 pilota, usa el turbo y recoge oxígeno. J2 dirige el reflector contra los ojos y activa el pulso cuando aparezcan las fauces. |

También puedes usar WASD. Pulsa P o Esc para pausar. En móviles, gira la pantalla si necesitas más espacio.

## Partidas para dos

En [2 jugadores](https://juegosparajugar.vercel.app/#duo) encontrarás dos aventuras de terror exclusivas para parejas de jugadores, **Silent Manor** y **Abyss Echo**. También están **Bubble Clash** para competir y **Nova Wing** para cooperar.

**Un teclado** · J1 usa WASD y espacio. J2 usa las flechas y Enter.

**Dos PC** · Ambos abren el mismo juego y seleccionan **Conectar dos PC**.

1. J1 pulsa **Crear partida** y envía la invitación por un chat privado.
2. J2 elige **Unirme**, pega la invitación y envía el código de respuesta a J1.
3. J1 pega la respuesta y pulsa **Conectar**. Ambos pueden usar las flechas y espacio en su propio teclado. J1 controla la pausa y el reinicio.

Este modo experimental usa WebRTC. Los códigos incluyen información de conexión y deben compartirse solo con la otra persona. El navegador consulta un servidor STUN de Google para intentar establecer una ruta directa. Algunas redes requieren un intermediario TURN que esta versión no incluye. Si falla, prueben otra red o el modo local.

## Ejecutar el proyecto

El sitio es estático y usa HTML, CSS, módulos de JavaScript, Canvas y Web Audio. No necesita compilación, cuentas, base de datos ni backend propio. Para probarlo localmente, sirve la carpeta desde un servidor estático como Live Server y abre su dirección en el navegador. Abrir el HTML directamente desde el disco puede bloquear los módulos.

- `app.js` gestiona el catálogo y las preferencias.
- `engine.js` coordina las partidas, el teclado y los controles táctiles.
- `peer.js` establece la conexión directa entre jugadores.
- `games/` contiene las reglas y el dibujo de cada juego.
- `art/` incluye las portadas y la fuente DM Sans con su [licencia](art/OFL.txt).


## Terror · Tres niveles por juego

Cada nivel y cada reintento usan una semilla aleatoria nueva. En cooperativo, el anfitrión genera los eventos y comparte el estado con el segundo jugador. Si pierden, pueden reintentar el nivel con los puntos que tenían al entrar.

- **Dark Pines** cambia el bosque, los faroles, la aparición de la sombra y sus aceleraciones. El campo de visión se reduce en cada nivel.
- **Silent Manor** cambia el orden, la posición y el color asignado a cada sello. La sombra gana velocidad y se recupera antes del destello.
- **Abyss Echo** varía el origen de los ataques, el oxígeno y el intervalo entre embestidas. Reserven el pulso para las fauces.

Al recibir daño o perder, el enemigo ocupa brevemente la pantalla y suena un efecto de terror. La acción se detiene durante el susto. El botón de sonido permite silenciarlo y la preferencia de movimiento reducido del dispositivo desactiva el zoom y la sacudida.
