"""Prueba de humo: carga el prototipo, juega unos segundos y guarda capturas."""

import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "capturas"
OUT.mkdir(exist_ok=True)


def main() -> int:
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", "8765", "--directory", str(ROOT / "src")],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    time.sleep(1.5)
    errors = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path="/usr/bin/chromium",
                args=["--no-sandbox", "--disable-dev-shm-usage"],
            )
            page = browser.new_page(viewport={"width": 1100, "height": 760})
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto("http://localhost:8765/index.html")
            page.wait_for_timeout(800)
            page.screenshot(path=str(OUT / "01-portada.png"))

            page.keyboard.press("Enter")
            page.wait_for_timeout(400)
            page.keyboard.down("ArrowRight")
            for step in range(6):
                page.keyboard.press("Space")
                page.wait_for_timeout(450)
                page.keyboard.press("KeyJ")
                page.wait_for_timeout(350)
            page.keyboard.up("ArrowRight")
            page.wait_for_timeout(300)
            page.screenshot(path=str(OUT / "02-juego.png"))

            state = page.evaluate("typeof window.game !== 'undefined' ? 'expuesto' : 'interno'")
            browser.close()
            print("estado js:", state)
    finally:
        server.terminate()

    if errors:
        print("ERRORES DE CONSOLA:")
        for e in errors:
            print(" -", e)
        return 1
    print("sin errores de consola")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
