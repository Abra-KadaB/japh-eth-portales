# Documento de diseño

## Idea en una frase

Un plataformas 2D de niveles cortos donde dos héroes mal equipados arreglan una ciudad que se recuerda a sí misma, a base de saltos, golpes y portales que reordenan el escenario.

## Pilares

**El escenario es un personaje.** Los portales no son puertas: reordenan plataformas, cambian la ruta y a veces devuelven al jugador a un sitio que ya creía resuelto. Cada nivel enseña una regla y la rompe al final.

**Humor de dos voces.** JAPH actúa y ETH comenta. Ningún chiste bloquea el avance: el jugador puede ignorar los diálogos y seguir jugando.

**Leer y correr.** Trampas con forma y color constantes, plataformas con ritmo previsible y niveles de dos a tres minutos que invitan a repetir para bajar el tiempo o recuperar orbes.

## Personajes

| Personaje | Rol jugable | Rasgo |
| --- | --- | --- |
| JAPH | Golpe, impulso y apertura de portales | Improvisa; resuelve a golpes lo que no entiende |
| ETH | Alterar terreno, mover plataformas, guiar aliados | Traduce el caos; nunca se calla |

Los dos comparten controles base. La diferencia está en la herramienta secundaria, para que el cooperativo sea una decisión y no una obligación.

## Bucle de juego

1. Entrar al nivel y leer su regla en los primeros diez segundos.
2. Avanzar por plataformas, esquivar trampas y golpear criaturas de error.
3. Liberar a los habitantes encerrados en jaulas.
4. Recoger orbes de oro si se quiere puntuación completa.
5. Cruzar el portal que se abre al terminar los rescates.

## Niveles del prototipo

**Adatan, tejado roto.** Nivel de presentación. Plataformas separadas por huecos, dos jaulas y cuatro enemigos. Enseña el doble salto y el golpe sin castigar.

**La biblioteca que respira.** Introduce altura: plataformas escalonadas, un enemigo que patrulla en una repisa alta y tres jaulas. El portal queda lejos del último rescate para obligar a recorrer el nivel.

## Reglas de legibilidad

- El verde señala lo que ayuda: borde de plataforma, portal abierto, aliados.
- El coral señala peligro: golpes recibidos y trampas activas.
- El oro señala recompensa: orbes y coleccionables.
- El púrpura señala lo extraño: enemigos, portales cerrados, jaulas.

## Alcance

Primera entrega en 2D con cooperativo local para dos jugadores como objetivo siguiente. La versión 3D queda fuera del prototipo: se evalúa solo si la versión 2D encuentra público.
