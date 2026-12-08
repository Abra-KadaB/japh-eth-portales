# JAPH & ETH: Portales, patas y problemas

Prototipo jugable de plataformas 2D inspirado en el cómic *Japh & Eth* de Frater Abrakadab: dos personajes raros, ciudades flotantes y portales que reordenan el escenario. El tono es colorido y cómico; el reto, ágil y legible.

![Arte clave](assets/key-art.jpg)

![Captura del prototipo](assets/preview.png)

## Qué incluye este repositorio

Un *vertical slice* jugable en el navegador, sin dependencias ni instalación: dos niveles, doble salto, combate cuerpo a cuerpo, orbes coleccionables, rescates que abren el portal y un compañero que te sigue.

No incluye cooperativo, guardado ni audio grabado. El sonido se genera con WebAudio.

## Jugar

```bash
cd src
python3 -m http.server 8080
```

Abre `http://localhost:8080`. También puedes abrir `src/index.html` directamente en el navegador.

| Tecla | Acción |
| --- | --- |
| `A` / `D` o flechas | Mover |
| `Espacio` | Saltar (pulsa otra vez en el aire para el doble salto) |
| `J` o `X` | Golpear |
| `R` | Reiniciar el nivel |
| `M` | Silenciar |
| `Enter` | Empezar o avanzar de nivel |

## Cómo se juega

Cada nivel pide lo mismo: recorrer plataformas, golpear criaturas de error, recoger orbes y liberar a todos los habitantes encerrados. Cuando el último habitante sale de su jaula, el portal se abre y el nivel termina al cruzarlo. Los orbes son opcionales y solo alimentan la puntuación, para que nadie se quede atascado por coleccionar.

## Estructura

```
src/            juego (HTML, CSS y JavaScript sin dependencias)
assets/         arte clave y recursos de imagen
docs/           diseño, hoja de ruta y créditos
scripts/        utilidades de prueba y creación del repositorio
.github/        flujo de publicación en GitHub Pages
```

## Desarrollo

- `node --check src/game.js` valida la sintaxis.
- `python3 scripts/prueba-navegador.py` abre el juego en Chromium, simula una partida corta, guarda capturas en `capturas/` y falla si aparece un error de consola. Requiere `playwright` y un Chromium instalado.

Los datos de nivel viven en el arreglo `LEVELS` de `src/game.js`. Cada nivel define plataformas, enemigos con su rango de patrulla, orbes, jaulas y la posición del portal. Añadir un nivel es añadir un objeto a ese arreglo.

## Publicar en GitHub

El repositorio está listo para subirse. Con GitHub CLI autenticado:

```bash
./scripts/crear-repo.sh japh-eth-portales
```

El script crea el repositorio privado, hace el primer commit y lo sube. Si prefieres hacerlo a mano:

```bash
git init -b main
git add .
git commit -m "Prototipo jugable de JAPH & ETH"
git remote add origin git@github.com:TU-USUARIO/japh-eth-portales.git
git push -u origin main
```

Para publicar el juego como página web, activa GitHub Pages con la fuente *GitHub Actions*: el flujo `.github/workflows/deploy-pages.yml` despliega `src/` en cada push a `main`.

## Estado y siguientes pasos

El prototipo cubre el bucle completo de un nivel. Lo siguiente, por orden de impacto: cooperativo local para dos jugadores, un portal que reordene plataformas en mitad del nivel, y un nivel musical sincronizado con la música. El detalle está en [docs/roadmap.md](docs/roadmap.md).

## Licencia y créditos

Código bajo licencia MIT. Personajes y universo inspirados en el cómic *Japh & Eth* de Frater Abrakadab (Abrakadab Comics); este prototipo no está afiliado a ninguna franquicia comercial. Ver [docs/creditos.md](docs/creditos.md).
