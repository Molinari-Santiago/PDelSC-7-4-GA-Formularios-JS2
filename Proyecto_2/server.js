import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 3001;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const carpetaSubidos = path.join(__dirname, "archivos", "subidos");
const carpetaResultados = path.join(__dirname, "archivos", "resultados");

if (!fs.existsSync(carpetaSubidos)) {
  fs.mkdirSync(carpetaSubidos, { recursive: true });
}

if (!fs.existsSync(carpetaResultados)) {
  fs.mkdirSync(carpetaResultados, { recursive: true });
}

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

const almacenamiento = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, carpetaSubidos);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({
  storage: almacenamiento
});

function extraerNumerosDesdeTxt(texto) {
  const lineas = texto.split(/\r?\n/);
  const numeros = [];

  lineas.forEach((linea) => {
    const limpia = linea.trim();

    if (limpia === "") return;

    /*
      Si viene así:
      1. 525
      2. 123

      Extrae solo:
      525
      123
    */
    const conIndice = limpia.match(/^\d+\.\s*(-?\d+)$/);

    if (conIndice) {
      numeros.push(Number(conIndice[1]));
      return;
    }

    /*
      Si viene así:
      525
      123
    */
    const soloNumero = limpia.match(/^-?\d+$/);

    if (soloNumero) {
      numeros.push(Number(limpia));
    }
  });

  return numeros;
}

function empiezaYTerminaIgual(numero) {
  const texto = Math.abs(numero).toString();

  const primerDigito = texto[0];
  const ultimoDigito = texto[texto.length - 1];

  return primerDigito === ultimoDigito;
}

app.post("/procesar-archivo", upload.single("archivoTxt"), (req, res) => {
  console.log("Llegó una petición a /procesar-archivo");

  if (!req.file) {
    return res.json({
      ok: false,
      mensaje: "No se recibió ningún archivo. Revisá el name del input."
    });
  }

  console.log("Archivo recibido:", req.file.originalname);

  if (!req.file.originalname.toLowerCase().endsWith(".txt")) {
    return res.json({
      ok: false,
      mensaje: "El archivo debe ser .txt"
    });
  }

  fs.readFile(req.file.path, "utf8", (error, contenido) => {
    if (error) {
      console.log("Error al leer:", error);

      return res.json({
        ok: false,
        mensaje: "No se pudo leer el archivo."
      });
    }

    console.log("Contenido del archivo:");
    console.log(contenido);

    const numeros = extraerNumerosDesdeTxt(contenido);

    console.log("Números extraídos:");
    console.log(numeros);

    if (numeros.length === 0) {
      return res.json({
        ok: false,
        mensaje: "No se encontraron números válidos en el archivo."
      });
    }

    const numerosUtiles = numeros
      .filter(empiezaYTerminaIgual)
      .sort((a, b) => a - b);

    const cantidadUtiles = numerosUtiles.length;
    const totalNumeros = numeros.length;
    const cantidadNoUtiles = totalNumeros - cantidadUtiles;
    const porcentajeUtiles = ((cantidadUtiles / totalNumeros) * 100).toFixed(2);

    const contenidoResultado = `
Resultado del filtrado de números

Total de números encontrados: ${totalNumeros}

Números útiles ordenados ascendentemente:
${numerosUtiles.length > 0 ? numerosUtiles.join("\n") : "No se encontraron números útiles."}

Cantidad de números útiles: ${cantidadUtiles}
Cantidad de números no útiles: ${cantidadNoUtiles}
Porcentaje de números útiles: ${porcentajeUtiles}%

Fecha de generación: ${new Date().toLocaleString("es-AR")}
`;

    const nombreResultado = `resultado-${Date.now()}.txt`;
    const rutaResultado = path.join(carpetaResultados, nombreResultado);

    fs.writeFile(rutaResultado, contenidoResultado, "utf8", (error) => {
      if (error) {
        return res.json({
          ok: false,
          mensaje: "No se pudo guardar el archivo resultado."
        });
      }

      res.json({
        ok: true,
        mensaje: "Archivo procesado correctamente.",
        totalNumeros,
        cantidadUtiles,
        cantidadNoUtiles,
        porcentajeUtiles,
        numerosUtiles,
        archivoResultado: nombreResultado
      });
    });
  });
});

app.get("/descargar/:archivo", (req, res) => {
  const ruta = path.join(carpetaResultados, req.params.archivo);
  res.download(ruta);
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});