# Persönliche Geburtstagsseite

Eine private, für Mobilgeräte optimierte Geburtstagsüberraschung.

## Vercel-Konfiguration

Die Zugangsdaten gehören ausschließlich in die geschützten Environment Variables des Vercel-Projekts:

- `DATABASE_URL` – Neon-Verbindung
- `SESSION_SECRET` – ein langer, zufälliger Wert
- `ADMIN_UPLOAD_SECRET` – separates, langes Passwort für `/admin.html`
- `BLOB_STORE_ID` oder die vom verbundenen Store erzeugte `*_STORE_ID`-Variable – Private-Blob-Store

Der gemeinsame Eingang fragt nur das Passwort ab. Jedes Profil braucht deshalb ein eigenes Passwort; darüber wird nach dem Öffnen die richtige persönliche Seite ausgewählt.

## Vera-Seite anlegen und bearbeiten

1. Nach dem Deployment `/admin.html` öffnen und mit dem separaten Admin-Passwort anmelden.
2. „Neue persönliche Seite anlegen“ öffnen.
3. Kennung `vera`, Anzeigename `Вера` und ein privates, nur der Empfängerin bekanntes Seitenpasswort eintragen.
4. Anschließend im Bereich „Inhalt bearbeiten“ Überschrift, Einleitung, persönlichen Text und Unterschrift speichern.
5. Im Admin-Bereich unter „Fotos hochladen“ Bilder auswählen. Sie werden automatisch optimiert und ausschließlich im Ordner des ausgewählten Profils gespeichert.
6. Das gewünschte Bild anschließend als Hauptfoto speichern.

Neue Uploads liegen getrennt unter `profiles/<profil-id>-<kennung>/`. Die bereits vorhandenen Tim-Bilder bleiben unverändert und werden nur beim ursprünglichen Profil angezeigt.

Das eingegebene Seitenpasswort wird nur als bcrypt-Hash in Neon gespeichert. Die Kennungen `vera` und `mama` öffnen ihre jeweiligen russischen Neujahrsseiten; bestehende andere Profile behalten die bisherige Geburtstagsseite.

## Mama-Seite anlegen

Im Admin-Bereich eine neue persönliche Seite mit der Kennung `mama` und dem Anzeigenamen `Мама` erstellen. Das private Passwort wird nur dort eingegeben und nicht im Repository dokumentiert. Das Profil `mama` öffnet automatisch die russische Katzen-Neujahrsseite. In der profilbezogenen Fotoverwaltung können genau vier Bilder mit eigener Überschrift und eigenem Text auf die Plätze 1–4 gesetzt werden.

## Tims zusätzliche Neujahrsseite

Die bestehende Geburtstagsseite bleibt unverändert. Für die zusätzliche deutsche Neujahrsseite im Admin-Bereich ein neues Profil mit der Kennung `tim-newyear` und dem Anzeigenamen `Tim · Neujahr` erstellen. Das private Passwort wird ausschließlich dort eingegeben. Vier gemeinsame Fotos können auf die Plätze 1–4 gesetzt und jeweils mit Überschrift und Text versehen werden.

## Настя-Seite

Im Admin-Bereich ein Profil mit der Kennung `nastya` und dem Anzeigenamen `Настя` anlegen. Das private Passwort wird ausschließlich dort eingegeben. Die russische Pferde-Neujahrsseite verwendet zwei eigene Bilder auf den Plätzen 1–2, jeweils mit eigener Überschrift und eigenem Text.

## Лёша-Seite

Im Admin-Bereich ein Profil mit der Kennung `lesha` und dem Anzeigenamen `Лёша` anlegen. Das private Passwort wird ausschließlich dort eingegeben. Die russische Renovierungs-Neujahrsseite verwendet ein eigenes Bild auf Platz 1 mit Überschrift und Text.

## Папа-Seite

Im Admin-Bereich ein Profil mit der Kennung `papa` und dem Anzeigenamen `Папа` anlegen. Das private Passwort wird ausschließlich dort eingegeben. Die russische Vater-Tochter-Seite verwendet vier Bilder auf den Plätzen 1–4. Einleitung, großer Brief und Unterschrift können im Texteditor vollständig angepasst werden.

## Бабушка-Seite

Im Admin-Bereich ein Profil mit der Kennung `babushka` und dem Anzeigenamen `Бабушка` anlegen. Das private Passwort wird ausschließlich dort eingegeben. Die russische Reise-Seite am Comer See verwendet fünf eigene Bilder auf den Plätzen 1–5. Jedes Bild erhält eine eigene Überschrift und Beschreibung; auch der große persönliche Brief ist im Texteditor vollständig anpassbar.

## Private Fotos

In `gallery_images.image_url` sollte kein frei erreichbarer Bild-Link gespeichert werden, wenn die Fotos privat bleiben sollen. Die empfohlene Aufteilung ist:

1. Bilddateien in einem **privaten Vercel Blob Store** speichern.
2. In Neon nur Blob-Pfad, Bildtext, Beschriftung, Position und Besitzer speichern.
3. Bilder über eine Vercel-API ausgeben, die zuerst das vorhandene `gift_session`-Cookie prüft und danach den privaten Blob abruft.

So bleiben Daten und Bildzuordnung in Neon, während die eigentlichen Dateien in einem dafür optimierten privaten Speicher liegen. Das Speichern als PostgreSQL-`bytea` ist für wenige kleine Bilder technisch möglich, ist aber langsamer und unnötig teuer. Außerdem darf eine einzelne Antwort einer Vercel Function nicht größer als 4,5 MB sein. Fotos deshalb vor dem Upload als WebP/AVIF komprimieren.

## Fotos zuordnen

1. Bilder im Vercel Dashboard in den verbundenen Private Blob Store hochladen.
2. `/admin.html` auf der bereitgestellten Website öffnen.
3. Mit `ADMIN_UPLOAD_SECRET` anmelden.
4. Reihenfolge, Überschrift, kleinen Text und finales Foto auswählen.
5. **In Neon speichern** drücken.

Private Bilder werden auf der Geschenkseite ausschließlich über `/api/photo` nach erfolgreicher Geschenk-Anmeldung ausgeliefert. Die direkten Blob-Adressen werden nicht an den normalen Content-Endpunkt weitergegeben.
