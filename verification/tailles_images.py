"""Mesurer les images réellement construites, sans confondre taille et disque Docker."""
import json
import subprocess
from pathlib import Path

resultats = []
for service in ("laravel-php", "laravel-api"):
    image = subprocess.check_output(["docker", "compose", "images", "-q", service], text=True).strip().splitlines()[0]
    octets = int(subprocess.check_output(["docker", "image", "inspect", "--format", "{{.Size}}", image], text=True).strip())
    resultats.append({"service": service, "octets": octets, "Mo_decimaux": round(octets / 1000000, 2), "MiB": round(octets / 1048576, 2)})
sortie = Path("results")
sortie.mkdir(exist_ok=True)
(sortie / "tailles-laravel.json").write_text(json.dumps(resultats, ensure_ascii=False, indent=2), encoding="utf-8")
for ligne in resultats:
    print(ligne["service"], ":", ligne["Mo_decimaux"], "Mo")
# La cible porte sur le runtime PHP-FPM ; nginx est mesuré et annoncé séparément.
if resultats[0]["octets"] > 120000000:
    raise SystemExit("La cible de 120 Mo du runtime PHP-FPM n’est pas atteinte")
