# Voice Coach — aplicació Android (PWA)

Aquesta és una aplicació web instal·lable al mòbil Android. No és encara un APK publicat a Google Play: s'instal·la des de Chrome amb **Afegeix a la pantalla d'inici**.

## Què fa
- Grava àudio amb el micròfon del mòbil.
- Permet seleccionar àudios guardats (WhatsApp/HeyPocket).
- Envia el fitxer original al backend.
- El backend el passa a OpenAI Responses API amb entrada d'àudio, no com a transcripció.
- Retorna una avaluació en català centrada en timbre, altura/variació tonal, intensitat, ritme, pauses, fermesa i presència executiva.
- Elimina el fitxer temporal del servidor i intenta esborrar el fitxer pujat a OpenAI després de l'anàlisi.

## Important sobre seguretat
La clau API NO s'introdueix al mòbil ni al codi de l'app. Es desa com a variable d'entorn al servidor. No publiquis mai la clau API al repositori ni la comparteixis al xat.

L'àudio s'envia a OpenAI per processar-lo. No utilitzis l'app amb enregistraments de terceres persones sense tenir dret i consentiment per fer-ho.

## Publicar-la perquè funcioni al mòbil

1. Crea un compte a https://render.com si no en tens.
2. Crea un repositori GitHub privat i puja-hi tots els fitxers d'aquesta carpeta.
3. A Render, tria **New + → Blueprint** i connecta el repositori.
4. Render llegirà `render.yaml` i crearà el servei.
5. A la configuració del servei, afegeix `OPENAI_API_KEY` amb la teva clau API. Mantén-la secreta.
6. Espera que el desplegament acabi i obre l'URL HTTPS de Render al Chrome Android.
7. Al menú de Chrome, tria **Instal·la l'aplicació** o **Afegeix a la pantalla d'inici**.

## Prova local (opcional)
Requereix Node.js 20 o superior:
```bash
npm install
# macOS/Linux:
export OPENAI_API_KEY="la_teva_clau"
# Windows PowerShell:
$env:OPENAI_API_KEY="la_teva_clau"
npm start
```
Obre http://localhost:3000 al navegador.

## Configuració
- Model per defecte: `gpt-6.3-astra` (es pot canviar amb `OPENAI_MODEL`).
- Límit de fitxer: 25 MB.
- No hi ha comptes d'usuari ni historial a la primera versió.

## Limitacions de la primera versió
- L'anàlisi qualitativa del model no substitueix mesures acústiques de laboratori.
- El volum enregistrat depèn del micròfon, la distància i el processament automàtic del mòbil.
- Els fitxers `.opus` poden no ser compatibles amb l'entrada de tots els navegadors; si falla, exporta'ls com a M4A o MP3.
- El desplegament gratuït de Render pot entrar en repòs i trigar a despertar.
