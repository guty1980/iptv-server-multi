const express = require("express");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

const canales = require("./canales.json");

app.get("/live", (req, res) => {
  const canal = req.query.canal;
  const streamUrl = canales[canal];

  if (!streamUrl) {
    return res.status(404).send("Canal no encontrado");
  }

  const outputDir = path.join(__dirname, "public", canal);
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  const ffmpeg = spawn("ffmpeg", [
    "-i", streamUrl,
    "-c:v", "copy",
    "-c:a", "aac",
    "-f", "hls",
    "-hls_time", "10",
    "-hls_list_size", "6",
    "-hls_flags", "delete_segments",
    path.join(outputDir, "live.m3u8")
  ]);

  ffmpeg.stderr.on("data", (data) => console.log(`FFmpeg (${canal}): ${data}`));

  res.redirect(`/public/${canal}/live.m3u8`);
});

app.use("/public", express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`✅ Servidor IPTV listo en http://localhost:${PORT}/live?canal=47`);
});
