#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Monta el vídeo demo MotorVega con ffmpeg a partir de las capturas y las tarjetas.

Entrada:
  capturas-video/*.png      capturas 1920x1080 de la maqueta
  tarjetas-video/*.png      portada, cierre, escena responsive y rótulos transparentes
  tools/video_escenas.json  guion (duraciones, textos y movimientos)

Salida:
  MotorVega-demo.mp4        H.264, yuv420p, 1920x1080, 30 fps, sin audio
  MotorVega-demo-portada.png

Uso: python3 tools/montar_video.py
"""
import json
import os
import shutil
import subprocess
import sys
import time

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAPTURAS = os.path.join(RAIZ, "capturas-video")
TARJETAS = os.path.join(RAIZ, "tarjetas-video")
CONFIG = os.path.join(RAIZ, "tools", "video_escenas.json")
WORK = os.path.join(RAIZ, ".video-build")
SALIDA = os.path.join(RAIZ, "MotorVega-demo.mp4")
PORTADA = os.path.join(RAIZ, "MotorVega-demo-portada.png")

FFMPEG = shutil.which("ffmpeg") or "/usr/local/bin/ffmpeg"


def ejecutar(cmd, descripcion):
    print("·", descripcion, flush=True)
    t0 = time.time()
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if r.returncode != 0:
        print(r.stderr[-3000:])
        raise RuntimeError(f"ffmpeg falló en: {descripcion}")
    print(f"  hecho en {time.time() - t0:.1f}s", flush=True)


def resolver_imagen(nombre):
    for carpeta in (CAPTURAS, TARJETAS):
        ruta = os.path.join(carpeta, nombre)
        if os.path.exists(ruta):
            return ruta
    raise FileNotFoundError(nombre)


def clip_estatico(imagen, dur, mov, out, fps, w, h, fade_in=0.0, fade_out=0.0):
    """Genera un plano con movimiento Ken Burns suave (zoom in/out) y fundidos opcionales."""
    n = int(round(dur * fps))
    if mov == "out":
        z = f"1.06-0.052*on/{n - 1}"
    else:
        z = f"1.0+0.052*on/{n - 1}"
    escala_w, escala_h = w * 3 // 2, h * 3 // 2  # 2880x1620: sobra resolución para zoompan
    vf = (
        f"scale={escala_w}:{escala_h}:flags=lanczos,"
        f"zoompan=z='{z}':x='iw/2-(iw/zoom)/2':y='0':d={n}:s={w}x{h}:fps={fps},format=yuv420p"
    )
    if fade_in > 0:
        vf += f",fade=t=in:st=0:d={fade_in}:color=black"
    if fade_out > 0:
        vf += f",fade=t=out:st={dur - fade_out:.3f}:d={fade_out}:color=black"
    cmd = [
        FFMPEG, "-y", "-loglevel", "error",
        "-loop", "1", "-framerate", str(fps), "-i", imagen,
        "-vf", vf, "-frames:v", str(n), "-an",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
        "-pix_fmt", "yuv420p", "-r", str(fps), out,
    ]
    ejecutar(cmd, f"plano {os.path.basename(imagen)} ({dur:.1f}s, {mov})")


def componer(clips, rotulo, total, out, fps, w, h, trans, etiqueta, fade_in=0.3, fade_out=0.3):
    """Encadena clips con fundidos, superpone el rótulo y codifica el bloque."""
    n = len(clips)
    cmd = [FFMPEG, "-y", "-loglevel", "error"]
    for ruta, _ in clips:
        cmd += ["-i", ruta]
    cmd += ["-i", rotulo]
    partes = []
    for i in range(n):
        partes.append(f"[{i}:v]fps={fps},settb=AVTB,format=yuv420p[c{i}]")
    if n == 1:
        cadena = "c0"
    else:
        previo = "c0"
        acumulado = 0.0
        for i in range(1, n):
            acumulado += clips[i - 1][1]
            offset = acumulado - i * trans
            partes.append(
                f"[{previo}][c{i}]xfade=transition=fade:duration={trans}:offset={offset:.3f}[x{i}]"
            )
            previo = f"x{i}"
        cadena = previo
    partes.append(f"[{cadena}][{n}:v]overlay=0:0:format=auto,format=yuv420p[v]")
    if fade_in > 0:
        partes.append(f"[v]fade=t=in:st=0:d={fade_in}:color=black,fade=t=out:st={total - fade_out:.3f}:d={fade_out}:color=black,format=yuv420p[vf]")
    else:
        partes.append("[v]null[vf]")
    filtro = ";".join(partes)
    frames = int(round(total * fps))
    cmd += [
        "-filter_complex", filtro, "-map", "[vf]", "-frames:v", str(frames), "-an",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
        "-pix_fmt", "yuv420p", "-r", str(fps), out,
    ]
    ejecutar(cmd, f"bloque {etiqueta} ({total:.2f}s)")


def main():
    with open(CONFIG, encoding="utf-8") as f:
        cfg = json.load(f)
    fps, w, h = cfg["fps"], cfg["ancho"], cfg["alto"]
    trans, trans_esc = cfg["transicion"], cfg["transicion_escena"]

    for d in (CAPTURAS, TARJETAS):
        if not os.path.isdir(d):
            raise SystemExit(f"Falta la carpeta {d}; ejecuta antes las capturas y las tarjetas.")
    shutil.rmtree(WORK, ignore_errors=True)
    os.makedirs(WORK)

    bloques = []  # (ruta, duración)

    # ---------- Portada ----------
    ruta = os.path.join(WORK, "00_portada.mp4")
    portada_img = os.path.join(TARJETAS, "portada.png")
    clip_estatico(portada_img, cfg["portada_dur"], "out", ruta, fps, w, h, fade_in=0.5, fade_out=0.35)
    bloques.append((ruta, cfg["portada_dur"]))

    # ---------- Escenas ----------
    for esc in cfg["escenas"]:
        num = esc["num"]
        clips = []
        for i, c in enumerate(esc["clips"]):
            imagen = resolver_imagen(c["img"])
            clip = os.path.join(WORK, f"{num}_{i}.mp4")
            clip_estatico(imagen, c["dur"], c["mov"], clip, fps, w, h)
            clips.append((clip, c["dur"]))
        total = sum(c["dur"] for c in esc["clips"]) - trans_esc * (len(clips) - 1)
        rotulo = os.path.join(TARJETAS, f"rotulo_{num}.png")
        salida = os.path.join(WORK, f"escena_{num}.mp4")
        componer(clips, rotulo, total, salida, fps, w, h, trans_esc, f"{num} · {esc['titulo']}")
        bloques.append((salida, total))

    # ---------- Cierre ----------
    ruta = os.path.join(WORK, "99_cierre.mp4")
    cierre_img = os.path.join(TARJETAS, "cierre.png")
    clip_estatico(cierre_img, cfg["cierre_dur"], "in", ruta, fps, w, h, fade_in=0.35, fade_out=0.9)
    bloques.append((ruta, cfg["cierre_dur"]))

    # ---------- Montaje final: concatenación directa de bloques (sin re-codificar) ----------
    # Cada bloque ya trae su fundido a negro al inicio y al final, así que la unión
    # produce una transición limpia entre secciones sin cargar 10 vídeos a la vez
    # (el contenedor limita a 1 GB de memoria y el xfade encadenado agotaba la RAM).
    lista = os.path.join(WORK, "concat.txt")
    with open(lista, "w", encoding="utf-8") as f:
        for ruta, _ in bloques:
            f.write("file '" + ruta.replace("'", "'\\''") + "'\n")
    duracion_total = sum(d for _, d in bloques)
    cmd = [
        FFMPEG, "-y", "-loglevel", "error",
        "-f", "concat", "-safe", "0", "-i", lista,
        "-c", "copy", "-an", "-movflags", "+faststart", SALIDA,
    ]
    ejecutar(cmd, f"concatenación final ({duracion_total:.2f}s, {len(bloques)} bloques)")

    shutil.copyfile(portada_img, PORTADA)
    print(f"\nDuración prevista: {duracion_total:.2f}s")
    print("MP4:", SALIDA)
    print("Portada:", PORTADA)

    if os.environ.get("MV_KEEP") != "1":
        shutil.rmtree(WORK, ignore_errors=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
