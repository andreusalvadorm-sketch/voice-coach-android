import express from "express";
import multer from "multer";
import OpenAI from "openai";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { randomUUID } from "node:crypto";

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }
});
const PORT = process.env.PORT || 3000;
const MODEL = process.env.OPENAI_MODEL || "gpt-6.3-astra";

app.use(express.static("public"));
app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/api/analyze", upload.single("audio"), async (req, res) => {
  let uploadedId;
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: "Falta configurar OPENAI_API_KEY al servidor." });
    }
    if (!req.file) return res.status(400).json({ error: "No has seleccionat cap àudio." });

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const ext = (path.extname(req.file.originalname || "").toLowerCase() || ".webm");
    const safeExt = [".wav",".mp3",".m4a",".mp4",".mpeg",".mpga",".webm"].includes(ext) ? ext : ".webm";
    const tmpPath = path.join(os.tmpdir(), `voice-${randomUUID()}${safeExt}`);
    await fs.writeFile(tmpPath, req.file.buffer);

    try {
      const uploaded = await client.files.create({
        file: await fs.open(tmpPath).then(h => h.createReadStream()),
        purpose: "user_data"
      });
      uploadedId = uploaded.id;

      const prompt = `Escolta l'àudio original. No facis una transcripció ni valoris principalment el contingut verbal.
Fes una avaluació paralingüística de la veu i de la manera de parlar, basada només en allò que realment es pot sentir.

Analitza:
1. Timbre i qualitat vocal: ressonància, brillantor, aspresa, nasalitat, aire, calidesa.
2. Altura i variació tonal: monotonia, inflexions, estabilitat.
3. Intensitat i projecció: volum percebut i estabilitat. No confonguis el volum del fitxer amb la projecció real.
4. Ritme, velocitat, pauses, respiració i fluïdesa.
5. Fermesa vocal, seguretat percebuda, proximitat i afabilitat.
6. Si hi ha indicis audibles de veu excessivament conciliadora, dubitativa o condescendent. No dedueixis personalitat ni intencions; separa observació acústica d'interpretació.
7. Recomanacions pràctiques per transmetre una presència executiva propera, ferma i natural.

Estructura:
- Impressió global de la veu (sense jutjar el contingut).
- Observacions audibles concretes, amb marques de temps només si són fiables.
- Fortaleses.
- Aspectes que poden restar autoritat (només si hi ha evidència audible).
- Tres exercicis concrets.
- Limitacions de la mostra i de la qualitat de gravació.

No inventis mesures numèriques ni afirmis haver mesurat F0, dB o altres paràmetres si no ho has fet.
Si no pots escoltar o valorar algun aspecte, digues-ho explícitament.
Respon en català.`;

      const response = await client.responses.create({
        model: MODEL,
        input: [{
          role: "user",
          content: [
            { type: "input_audio", file_id: uploadedId },
            { type: "input_text", text: prompt }
          ]
        }]
      });
      return res.json({ analysis: response.output_text || "No s'ha rebut cap informe." });
    } finally {
      await fs.unlink(tmpPath).catch(() => {});
      if (uploadedId) await client.files.delete(uploadedId).catch(() => {});
    }
  } catch (err) {
    console.error("Analysis error:", err);
    return res.status(500).json({
      error: err?.message || "Error durant l'anàlisi. Revisa la configuració i torna-ho a provar."
    });
  }
});

app.listen(PORT, () => console.log(`Voice Coach running on ${PORT}`));
