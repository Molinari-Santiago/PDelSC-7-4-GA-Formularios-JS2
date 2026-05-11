import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const carpetaArchivos = path.join(__dirname, "archivos");

if (!fs.existsSync(carpetaArchivos)) {
  fs.mkdirSync(carpetaArchivos, { recursive: true });
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

app.post("/guardar-txt", (req, res) => {
  const { numeros } = req.body;

  const contenido = `
Archivo generado desde Node.js

Cantidad de números cargados: ${numeros.length}

Números ingresados:
${numeros.map((numero, index) => `${index + 1}. ${numero}`).join("\n")}

Fecha de generación: ${new Date().toLocaleString("es-AR")}
`;

  const fecha = new Date();

  const nombreArchivo = `numeros-${fecha.getFullYear()}-${fecha.getMonth() + 1}-${fecha.getDate()}-${fecha.getHours()}-${fecha.getMinutes()}-${fecha.getSeconds()}.txt`;

  const rutaArchivo = path.join(carpetaArchivos, nombreArchivo);

  fs.writeFile(rutaArchivo, contenido, "utf8", (error) => {
    if (error) {
      console.log("Error al guardar el archivo:", error);

      return res.json({
        ok: false,
        mensaje: "No se pudo guardar el archivo TXT en la carpeta archivos."
      });
    }

    console.log("Archivo guardado en:", rutaArchivo);

    res.json({
      ok: true,
      mensaje: `Archivo TXT guardado correctamente como ${nombreArchivo}.`,
      archivo: nombreArchivo
    });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});