LSC CONTROL — iPhone-webapp prototype

WAT ZIT ERIN
- Mobiel dashboard in donkere stijl
- Streamveld voor HLS of MJPEG
- PTZ-knoppen die een optionele lokale bridge aanspreken
- Bewegingsdetectie-instellingen als UI
- PWA/offline shell; toevoegen aan beginscherm

INSTALLEREN OP IPHONE
1. Zet deze map op een HTTPS-webserver of lokale webserver die je iPhone kan bereiken.
2. Open de URL in Safari.
3. Tik op Deel > Zet op beginscherm.

BELANGRIJKE BEPERKINGEN — DIT IS NOG GEEN VOLLEDIGE CAMERA-APP
- De app bevat geen LSC-accountlogin en kan niet rechtstreeks met iedere LSC-camera verbinden.
- Safari ondersteunt geen RTSP-streams rechtstreeks. Veel LSC-camera's gebruiken Tuya/Smart Life-protocollen of beveiligde cloudverbindingen.
- HLS/MJPEG werkt alleen als jouw camera of een lokale bridge zo'n stream aanbiedt en de server Safari/CORS-toegang toestaat.
- PTZ-knoppen sturen POST {direction:"up|down|left|right|stop"} naar <bridge-url>/ptz. Er is nog geen bridge meegeleverd.
- Bewegingsdetectie, achtergrondopname, pushmeldingen en automatische opslag in Apple Foto's zijn nog NIET geïmplementeerd. iOS beperkt achtergrondtaken van webapps; een native iOS-app en camera-specifieke integratie zijn nodig voor betrouwbare werking.
- Er worden geen camerawachtwoorden opgeslagen; stream-URL wordt lokaal in Safari localStorage bewaard. Gebruik geen URL met wachtwoord op een gedeeld toestel.

VOLGENDE TECHNISCHE STAP
Identificeer exact LSC-cameramodel en firmware, en controleer of het lokale ONVIF/RTSP/MJPEG/HLS aanbiedt. Daarna kan een passende bridge of native iOS-app worden gebouwd. Zonder modelgegevens kan compatibiliteit niet eerlijk worden gegarandeerd.

MELDINGEN (NIEUW IN DEZE VERSIE)
- De interface kan toestemming vragen voor iPhone-browsermeldingen.
- Met een geconfigureerde bridge controleert de pagina elke 5 seconden GET <bridge-url>/motion; verwacht JSON {"motion":true} of {"detected":true}. Bij detectie wordt een lokale melding getoond, met een cooldown van 30 seconden.
- De app moet open/actief zijn voor deze polling. iOS kan timers pauzeren wanneer de webapp op de achtergrond staat.
- De service worker bevat een push-event en klikafhandeling, maar echte pushmeldingen vereisen een HTTPS pushserver, VAPID-sleutels, registratie van PushSubscription en een server die meldingen verstuurt wanneer de camera-bridge beweging meldt. Dit backend is niet inbegrepen.
- Op iPhone moet de webapp via Safari aan het beginscherm zijn toegevoegd; web push op iOS vereist iOS 16.4 of nieuwer en expliciete toestemming na een gebruikersactie.
