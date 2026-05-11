const formArchivo = document.getElementById("formArchivo");
const archivoTxt = document.getElementById("archivoTxt");
const btnLimpiar = document.getElementById("btnLimpiar");
const btnTema = document.getElementById("btnTema");

const mensaje = document.getElementById("mensaje");

const totalNumeros = document.getElementById("totalNumeros");
const cantidadUtiles = document.getElementById("cantidadUtiles");
const cantidadNoUtiles = document.getElementById("cantidadNoUtiles");
const porcentajeUtiles = document.getElementById("porcentajeUtiles");

const listaUtiles = document.getElementById("listaUtiles");
const textoArchivo = document.getElementById("textoArchivo");
const linkDescarga = document.getElementById("linkDescarga");

function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = `mensaje ${tipo}`;
}

function limpiarResultados() {
  totalNumeros.textContent = "0";
  cantidadUtiles.textContent = "0";
  cantidadNoUtiles.textContent = "0";
  porcentajeUtiles.textContent = "0%";

  listaUtiles.innerHTML = "";

  textoArchivo.textContent = "Todavía no se generó ningún archivo.";
  linkDescarga.classList.add("oculto");
  linkDescarga.href = "#";

  mensaje.textContent = "";
  mensaje.className = "mensaje";
}

function mostrarNumerosUtiles(numeros) {
  listaUtiles.innerHTML = "";

  if (numeros.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No se encontraron números útiles.";
    listaUtiles.appendChild(li);
    return;
  }

  numeros.forEach((numero) => {
    const li = document.createElement("li");
    li.textContent = numero;
    listaUtiles.appendChild(li);
  });
}

formArchivo.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const archivo = archivoTxt.files[0];

  if (!archivo) {
    mostrarMensaje("Primero tenés que seleccionar un archivo.", "error");
    return;
  }

  if (!archivo.name.toLowerCase().endsWith(".txt")) {
    mostrarMensaje("El archivo debe ser de tipo TXT.", "error");
    return;
  }

  const datos = new FormData();
  datos.append("archivoTxt", archivo);

  try {
    const respuesta = await fetch("/procesar-archivo", {
      method: "POST",
      body: datos
    });

    const resultado = await respuesta.json();

    if (!resultado.ok) {
      mostrarMensaje(resultado.mensaje, "error");
      return;
    }

    totalNumeros.textContent = resultado.totalNumeros;
    cantidadUtiles.textContent = resultado.cantidadUtiles;
    cantidadNoUtiles.textContent = resultado.cantidadNoUtiles;
    porcentajeUtiles.textContent = `${resultado.porcentajeUtiles}%`;

    mostrarNumerosUtiles(resultado.numerosUtiles);

    textoArchivo.textContent = "El archivo resultado fue generado correctamente.";
    linkDescarga.href = `/descargar/${resultado.archivoResultado}`;
    linkDescarga.classList.remove("oculto");

    mostrarMensaje("Archivo procesado correctamente.", "correcto");

  } catch (error) {
    mostrarMensaje("Error al conectar con el servidor.", "error");
    console.log(error);
  }
});

btnLimpiar.addEventListener("click", () => {
  archivoTxt.value = "";
  limpiarResultados();
});

btnTema.addEventListener("click", () => {
  if (document.body.classList.contains("modo-dia")) {
    document.body.classList.remove("modo-dia");
    document.body.classList.add("modo-noche");
    btnTema.textContent = "Modo día";
  } else {
    document.body.classList.remove("modo-noche");
    document.body.classList.add("modo-dia");
    btnTema.textContent = "Modo noche";
  }
});