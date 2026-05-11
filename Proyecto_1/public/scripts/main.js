const numeroInput = document.getElementById("numeroInput");
const btnAgregar = document.getElementById("btnAgregar");
const btnFinalizar = document.getElementById("btnFinalizar");
const btnLimpiar = document.getElementById("btnLimpiar");
const btnTema = document.getElementById("btnTema");

const listaNumeros = document.getElementById("listaNumeros");
const contadorNumeros = document.getElementById("contadorNumeros");
const mensaje = document.getElementById("mensaje");

let numeros = [];

// Muestra mensajes al usuario
function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = `mensaje ${tipo}`;
}

// Verifica que el campo no esté vacío
function verificarCampoVacio(valor) {
  return valor.trim() === "";
}

// Verifica que el dato ingresado sea un número válido
function verificarNumeroValido(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero);
}

// Verifica que haya como mínimo 10 números
function verificarMinimo() {
  return numeros.length >= 10;
}

// Verifica que no se superen los 20 números
function verificarMaximo() {
  return numeros.length < 20;
}

// Agrupa las verificaciones del input
function validarIngreso(valor) {
  if (verificarCampoVacio(valor)) {
    return {
      valido: false,
      mensaje: "El campo no puede estar vacío."
    };
  }

  if (!verificarNumeroValido(valor)) {
    return {
      valido: false,
      mensaje: "Debés ingresar un número válido."
    };
  }

  if (!verificarMaximo()) {
    return {
      valido: false,
      mensaje: "No podés cargar más de 20 números."
    };
  }

  return {
    valido: true,
    numero: Number(valor)
  };
}

// Actualiza la lista visible en pantalla
function actualizarVista() {
  listaNumeros.innerHTML = "";

  numeros.forEach((numero, index) => {
    const item = document.createElement("li");

    const textoNumero = document.createElement("span");
    textoNumero.textContent = numero;

    const btnEliminar = document.createElement("button");
    btnEliminar.textContent = "X";
    btnEliminar.classList.add("btn-eliminar");

    btnEliminar.addEventListener("click", () => {
      numeros.splice(index, 1);
      actualizarVista();
      mostrarMensaje("Número eliminado correctamente.", "correcto");
    });

    item.addEventListener("dblclick", () => {
      numeros.splice(index, 1);
      actualizarVista();
      mostrarMensaje("Número eliminado con doble click.", "correcto");
    });

    item.appendChild(textoNumero);
    item.appendChild(btnEliminar);

    listaNumeros.appendChild(item);
  });

  contadorNumeros.textContent = numeros.length;

  btnFinalizar.disabled = !verificarMinimo();
  btnAgregar.disabled = !verificarMaximo();
}
// Genera el contenido del archivo TXT
function generarContenidoTxt() {
  return `
Archivo descargado en el dispositivo

Cantidad de números cargados: ${numeros.length}

Números ingresados:
${numeros.map((numero, index) => `${index + 1}. ${numero}`).join("\n")}

Fecha de descarga: ${new Date().toLocaleString("es-AR")}
`;
}

// Descarga el TXT en el dispositivo del usuario
function descargarTxtEnDispositivo() {
  const contenido = generarContenidoTxt();

  const archivo = new Blob([contenido], {
    type: "text/plain"
  });

  const enlace = document.createElement("a");

  enlace.href = URL.createObjectURL(archivo);
  enlace.download = "numeros.txt";

  document.body.appendChild(enlace);
  enlace.click();

  document.body.removeChild(enlace);

  URL.revokeObjectURL(enlace.href);
}

// Evento click para agregar número
btnAgregar.addEventListener("click", () => {
  const resultado = validarIngreso(numeroInput.value);

  if (!resultado.valido) {
    mostrarMensaje(resultado.mensaje, "error");
    return;
  }

  numeros.push(resultado.numero);

  numeroInput.value = "";
  numeroInput.focus();

  actualizarVista();
  mostrarMensaje("Número agregado correctamente.", "correcto");
});

// Evento click para finalizar, guardar en servidor y descargar en dispositivo
btnFinalizar.addEventListener("click", async () => {
  if (!verificarMinimo()) {
    mostrarMensaje("Debés ingresar al menos 10 números para guardar el archivo.", "error");
    return;
  }

  try {
    const respuesta = await fetch("/guardar-txt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ numeros })
    });

    const datos = await respuesta.json();

    if (datos.ok) {
      descargarTxtEnDispositivo();

      mostrarMensaje(
        "Archivo TXT guardado en el servidor y descargado en el dispositivo.",
        "correcto"
      );
    } else {
      mostrarMensaje(datos.mensaje, "error");
    }

  } catch (error) {
    mostrarMensaje("Error al conectar con el servidor.", "error");
  }
});

// Evento click para limpiar la lista
btnLimpiar.addEventListener("click", () => {
  numeros = [];
  actualizarVista();
  mostrarMensaje("Lista limpiada correctamente.", "correcto");
});

// Evento click para cambiar entre modo día y noche
btnTema.addEventListener("click", () => {
  const body = document.body;

  if (body.classList.contains("modo-dia")) {
    body.classList.remove("modo-dia");
    body.classList.add("modo-noche");
    btnTema.textContent = "Modo día";
  } else {
    body.classList.remove("modo-noche");
    body.classList.add("modo-dia");
    btnTema.textContent = "Modo noche";
  }
});

// Permite agregar números presionando Enter
numeroInput.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    btnAgregar.click();
  }
});

// Carga inicial
actualizarVista();