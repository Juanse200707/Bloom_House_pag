// ============================================================
//  ARCHIVO PRINCIPAL DE JAVASCRIPT - BLOOM HOUSE
// ============================================================
//  ¿Qué hace este archivo? Es el "cerebro" compartido de todas
//  las páginas. Se encarga de:
//    1. Guardar los datos de la tienda (usuarios, productos, pedidos...)
//    2. Simular una base de datos usando el navegador (localStorage)
//    3. Manejar el inicio de sesión
//    4. Manejar el carrito de compras
//    5. Dibujar el menú, el pie de página y las ventanas emergentes
//    6. Traducir la página a inglés con Google Translate
//
//  Idea clave: localStorage es una "cajita" que el navegador
//  tiene para guardar información, aunque cierres la página.
// ============================================================


// ============================================================
//  PARTE 1: DATOS INICIALES (nuestra "base de datos" de ejemplo)
// ============================================================
//  Son los datos con los que arranca la tienda la primera vez.
//  Cada lista (usuarios, empresas, productos...) es como una
//  tabla de Excel: cada línea { ... } es una fila.
// ============================================================
const datosIniciales = {

  // ---- USUARIOS: las personas que pueden entrar a la página ----
  // rol puede ser: "admin" (administrador), "empresa" (floristería) o "cliente".
  // password NO es la contraseña real: es una versión "revuelta"
  // Estas cuentas de ejemplo traen SHA-256 antiguo; al iniciar sesión se convierten automáticamente a Argon2id.
  // empresaId: indica a qué floristería pertenece un usuario "empresa".
  usuarios: [
    { id: 1, nombre: "Laura Ramirez", email: "laura.ramirez@bloomhouse.com", password: "4d8fcd038af46e9c783a8b3f39a8ee1c40ce91e107066420506a0c0408af8823", rol: "admin" },
    { id: 2, nombre: "Carlos Mendoza", email: "carlos.mendoza@bloomhouse.com", password: "314bae9d371415d8d6a71e5de39c828ce068001814bf7b94c22de4ff73eadbc7", rol: "empresa", empresaId: 1 },
    { id: 3, nombre: "Marta Gonzalez", email: "marta.gonzalez@bloomhouse.com", password: "8c4627beee9205c0584b4581e01a8335c3216a8de54017e8bd3caf79767c83e7", rol: "empresa", empresaId: 2 },
    { id: 4, nombre: "Andres Rojas", email: "andres.rojas@bloomhouse.com", password: "27668e2edbc083c0e0437373526f3eb9f2da756ff63d573f3a3a132be1760523", rol: "empresa", empresaId: 3 },
    { id: 5, nombre: "Camila Torres", email: "camila.torres@correo.com", password: "bcccd093c88423736c6356ad54e9002c2fb7e5423b83a29719acf2f23d2abcf9", rol: "cliente" },
    { id: 6, nombre: "Santiago Perez", email: "santiago.perez@correo.com", password: "2cf967d40957b69f3a67fdf7e32a383a675f490f861b008221c88603e930fe7d", rol: "cliente" },
    { id: 7, nombre: "Valentina Gomez", email: "valentina.gomez@correo.com", password: "1a947815f6e96cb905a694ad9b40b90cab28bf764916d38fcedf887c0eb1a7fb", rol: "cliente" },
    { id: 8, nombre: "Daniel Castro", email: "daniel.castro@correo.com", password: "83a9d822af1cfb147a451d063d57e31c6454d6f67d772fe61333f438466a3d67", rol: "cliente" },
    { id: 9, nombre: "Mariana Lopez", email: "mariana.lopez@correo.com", password: "a9825684e4802cde7d1d5f2368d2a7d10456bcea0e3759a540e5771d895ba99e", rol: "cliente" },
    { id: 10, nombre: "Felipe Vargas", email: "felipe.vargas@correo.com", password: "6f66c87bb972efab443257c977175e963fbcacd4004893c2242b646369cb6cd0", rol: "cliente" },
    { id: 11, nombre: "Natalia Ortiz", email: "natalia.ortiz@correo.com", password: "ea07e460a469bc5eae3d0c9fc5cb2ad447c3c2bd472dae79c999322890efa8de", rol: "cliente" },
    { id: 12, nombre: "Jorge Salazar", email: "jorge.salazar@correo.com", password: "a03da7f4f951af7b82d8148dc2aea84a6bcbc02e24d24d3361ea292ed0c29949", rol: "cliente" }
  ],

  // ---- EMPRESAS: las floristerías aliadas que venden en la plataforma ----
  // whatsapp: número para contactarlas. imagen: ruta del logo.
  empresas: [
    { id: 1, nombre: "Flores del Valle", localidad: "Kennedy", ciudad: "Bogotá", especialidades: [], desde: null, verificada: true, whatsapp: "573101234501", imagen: "imagenes/FloresdelValle.png" },
    { id: 2, nombre: "Jardin de Aurora", localidad: "Kennedy", ciudad: "Bogotá", especialidades: [], desde: null, verificada: true, whatsapp: "573101234502", imagen: "imagenes/JardinAurora.png" },
    { id: 3, nombre: "Petalos y Colores", localidad: "Kennedy", ciudad: "Bogotá", especialidades: [], desde: null, verificada: true, whatsapp: "573101234503", imagen: "imagenes/PetalosColores.png" }
  ],

  // ---- PRODUCTOS: lo que se vende en la tienda ----
  // empresaId: de qué floristería es el producto (se relaciona con "empresas").
  // precioAnterior: precio antes de un descuento (0 = sin descuento).
  // stock: cuántas unidades quedan disponibles.
  // activo: true = se muestra en la tienda, false = oculto.
  productos: [
    { id: 1, nombre: "Ramo de 12 rosas rojas", empresaId: 1, categoria: "Ramos", tipo: "Rosas", localidad: "Kennedy", precio: 85000, precioAnterior: 0, etiqueta: "", stock: 20, activo: true, descripcion: "Docena de rosas rojas frescas con follaje y papel kraft", imagen: "imagenes/Ramo12rosasrojas.png" },
    { id: 2, nombre: "Ramo de girasoles", empresaId: 1, categoria: "Ramos", tipo: "Girasoles", localidad: "Kennedy", precio: 60000, precioAnterior: 0, etiqueta: "", stock: 15, activo: true, descripcion: "Seis girasoles grandes con gypsophila y lazo amarillo", imagen: "imagenes/Ramogirasoles.png" },
    { id: 3, nombre: "Caja de tulipanes", empresaId: 1, categoria: "Arreglos florales", tipo: "Tulipanes", localidad: "Kennedy", precio: 95000, precioAnterior: 0, etiqueta: "", stock: 8, activo: true, descripcion: "Caja redonda con diez tulipanes de colores mezclados", imagen: "imagenes/CajaTulipanes.png" },
    { id: 4, nombre: "Orquidea phalaenopsis", empresaId: 1, categoria: "Plantas", tipo: "Orquídeas", localidad: "Kennedy", precio: 120000, precioAnterior: 0, etiqueta: "", stock: 6, activo: true, descripcion: "Orquidea blanca de dos varas en matera de ceramica", imagen: "imagenes/Orquideaphalaenopsis.png" },
    { id: 5, nombre: "Corona de claveles", empresaId: 1, categoria: "Eventos y duelo", tipo: "Claveles", localidad: "Kennedy", precio: 150000, precioAnterior: 0, etiqueta: "", stock: 0, activo: true, descripcion: "Corona funebre de claveles blancos y rojos con cinta", imagen: "imagenes/Coronaclaveles.png" },
    { id: 6, nombre: "Bouquet de lirios blancos", empresaId: 2, categoria: "Ramos", tipo: "Lirios", localidad: "Kennedy", precio: 78000, precioAnterior: 0, etiqueta: "", stock: 12, activo: true, descripcion: "Ramo de lirios blancos con eucalipto", imagen: "imagenes/Bouquetliriosblancos.png" },
    { id: 7, nombre: "Caja de rosas y margaritas", empresaId: 2, categoria: "Arreglos florales", tipo: "Mixtas", localidad: "Kennedy", precio: 88000, precioAnterior: 0, etiqueta: "", stock: 10, activo: true, descripcion: "Caja rectangular con rosas rosadas y margaritas", imagen: "imagenes/Cajarosasmargaritas.png" },
    { id: 8, nombre: "Suculenta decorativa", empresaId: 2, categoria: "Plantas", tipo: "Suculenta", localidad: "Kennedy", precio: 25000, precioAnterior: 0, etiqueta: "", stock: 30, activo: true, descripcion: "Suculenta en matera pequena de barro", imagen: "imagenes/Suculentadecorativa.png" },
    { id: 9, nombre: "Arreglo de gerberas", empresaId: 2, categoria: "Arreglos florales", tipo: "Gerberas", localidad: "Kennedy", precio: 70000, precioAnterior: 0, etiqueta: "", stock: 14, activo: true, descripcion: "Arreglo multicolor de gerberas en canasta", imagen: "imagenes/Arreglogerberas.png" },
    { id: 10, nombre: "Centro de mesa para eventos", empresaId: 2, categoria: "Eventos y duelo", tipo: "Mixtas", localidad: "Kennedy", precio: 110000, precioAnterior: 0, etiqueta: "", stock: 5, activo: true, descripcion: "Centro de mesa con flores mixtas para ocho personas", imagen: "imagenes/Centromesaparaeventos.png" },
    { id: 11, nombre: "Ramo de margaritas", empresaId: 3, categoria: "Ramos", tipo: "Margaritas", localidad: "Kennedy", precio: 45000, precioAnterior: 0, etiqueta: "", stock: 25, activo: true, descripcion: "Ramo de margaritas blancas con papel de colores", imagen: "imagenes/Ramomargaritas.png" },
    { id: 12, nombre: "Hortensias azules en canasta", empresaId: 3, categoria: "Arreglos florales", tipo: "Hortensias", localidad: "Kennedy", precio: 98000, precioAnterior: 0, etiqueta: "", stock: 7, activo: true, descripcion: "Canasta con tres hortensias azules", imagen: "imagenes/Hortensiasazulescanasta.png" },
    { id: 13, nombre: "Ramo mixto primaveral", empresaId: 3, categoria: "Ramos", tipo: "Mixtas", localidad: "Kennedy", precio: 65000, precioAnterior: 0, etiqueta: "", stock: 18, activo: true, descripcion: "Ramo con flores de temporada en tonos pastel", imagen: "imagenes/Ramomixtoprimaveral.png" },
    { id: 14, nombre: "Anturio rojo", empresaId: 3, categoria: "Plantas", tipo: "Anturio", localidad: "Kennedy", precio: 55000, precioAnterior: 0, etiqueta: "", stock: 0, activo: false, descripcion: "Anturio rojo en matera plastica decorada", imagen: "imagenes/Anturiorojo.png" },
    { id: 15, nombre: "Arreglo navideno", empresaId: 3, categoria: "Arreglos florales", tipo: "Mixtas", localidad: "Kennedy", precio: 105000, precioAnterior: 0, etiqueta: "", stock: 12, activo: true, descripcion: "Arreglo de rosas rojas y pino para la temporada decembrina", imagen: "imagenes/Arreglonavideno.png" }
  ],

  // ---- RESEÑAS: opiniones de los clientes sobre los productos ----
  // productoId: a qué producto corresponde. estrellas: calificación de 1 a 5.
  resenas: [
    { id: 1, productoId: 1, usuario: "Camila Torres", estrellas: 5, texto: "Las rosas llegaron frescas y bien empacadas" },
    { id: 2, productoId: 2, usuario: "Camila Torres", estrellas: 4, texto: "Muy bonitos los girasoles, duraron una semana" },
    { id: 3, productoId: 7, usuario: "Santiago Perez", estrellas: 5, texto: "La caja llego perfecta, justo como en la foto" },
    { id: 4, productoId: 11, usuario: "Valentina Gomez", estrellas: 4, texto: "Buen precio y las margaritas llegaron frescas" },
    { id: 5, productoId: 6, usuario: "Valentina Gomez", estrellas: 5, texto: "Los lirios huelen delicioso, muy recomendados" },
    { id: 6, productoId: 4, usuario: "Daniel Castro", estrellas: 5, texto: "La orquidea es hermosa y llego muy bien cuidada" },
    { id: 7, productoId: 9, usuario: "Mariana Lopez", estrellas: 3, texto: "Bonitas, pero algunas gerberas llegaron muy abiertas" }
  ],

  // ---- PEDIDOS: las compras que han hecho los clientes ----
  // usuarioId: quién compró. items: lista de productos del pedido
  //   (cant = cantidad comprada).
  // estado puede ser: registrado, en proceso, listo, entregado o cancelado.
  pedidos: [
    { id: 1, usuarioId: 5, items: [{ productoId: 1, nombre: "Ramo de 12 rosas rojas", empresaId: 1, cant: 1, precio: 85000 }, { productoId: 2, nombre: "Ramo de girasoles", empresaId: 1, cant: 1, precio: 60000 }], total: 145000, pago: "Contra entrega", estado: "entregado", fecha: "2026-10-05T10:15:00" },
    { id: 2, usuarioId: 6, items: [{ productoId: 7, nombre: "Caja de rosas y margaritas", empresaId: 2, cant: 1, precio: 88000 }], total: 88000, pago: "Contra entrega", estado: "entregado", fecha: "2026-10-09T15:40:00" },
    { id: 3, usuarioId: 7, items: [{ productoId: 11, nombre: "Ramo de margaritas", empresaId: 3, cant: 2, precio: 45000 }, { productoId: 6, nombre: "Bouquet de lirios blancos", empresaId: 2, cant: 1, precio: 78000 }], total: 168000, pago: "Contra entrega", estado: "entregado", fecha: "2026-10-14T09:20:00" },
    { id: 4, usuarioId: 8, items: [{ productoId: 4, nombre: "Orquidea phalaenopsis", empresaId: 1, cant: 1, precio: 120000 }], total: 120000, pago: "Contra entrega", estado: "entregado", fecha: "2026-10-20T11:05:00" },
    { id: 5, usuarioId: 9, items: [{ productoId: 9, nombre: "Arreglo de gerberas", empresaId: 2, cant: 2, precio: 70000 }], total: 140000, pago: "Contra entrega", estado: "entregado", fecha: "2026-10-27T16:30:00" },
    { id: 6, usuarioId: 10, items: [{ productoId: 12, nombre: "Hortensias azules en canasta", empresaId: 3, cant: 1, precio: 98000 }, { productoId: 8, nombre: "Suculenta decorativa", empresaId: 2, cant: 1, precio: 25000 }], total: 123000, pago: "Contra entrega", estado: "listo", fecha: "2026-11-03T13:10:00" },
    { id: 7, usuarioId: 11, items: [{ productoId: 10, nombre: "Centro de mesa para eventos", empresaId: 2, cant: 1, precio: 110000 }], total: 110000, pago: "Contra entrega", estado: "en proceso", fecha: "2026-11-08T08:45:00" },
    { id: 8, usuarioId: 12, items: [{ productoId: 13, nombre: "Ramo mixto primaveral", empresaId: 3, cant: 2, precio: 65000 }], total: 130000, pago: "Contra entrega", estado: "registrado", fecha: "2026-11-12T17:25:00" },
    { id: 9, usuarioId: 5, items: [{ productoId: 3, nombre: "Caja de tulipanes", empresaId: 1, cant: 1, precio: 95000 }], total: 95000, pago: "Contra entrega", estado: "cancelado", fecha: "2026-11-14T10:00:00" },
    { id: 10, usuarioId: 6, items: [{ productoId: 15, nombre: "Arreglo navideno", empresaId: 3, cant: 1, precio: 105000 }, { productoId: 11, nombre: "Ramo de margaritas", empresaId: 3, cant: 1, precio: 45000 }], total: 150000, pago: "Contra entrega", estado: "registrado", fecha: "2026-11-16T12:30:00" }
  ],

  // ---- MENSAJES: empieza vacío, se llena cuando alguien escribe ----
  mensajes: []
};


// ============================================================
//  PARTE 2: BASE DE DATOS EN EL NAVEGADOR
// ============================================================

// Esta función "abre" la base de datos.
// - Si ya hay datos guardados en localStorage, los usa.
// - Si no hay (primera vez que se abre la página), guarda los
//   datosIniciales y los devuelve.
function obtenerBaseDatos() {
  const clave = "bloomHouseDatos_v4"; // nombre de la "cajita" donde se guarda todo
  const guardada = localStorage.getItem(clave);
  if (guardada) {
    // JSON.parse convierte el texto guardado de vuelta en datos que JavaScript entiende.
    // try/catch evita que la página se dañe si el texto guardado está corrupto.
    try { return JSON.parse(guardada); } catch { /* ignorar */ }
  }
  // JSON.stringify convierte los datos en texto para poder guardarlos.
  localStorage.setItem(clave, JSON.stringify(datosIniciales));
  // Devolvemos una copia para no modificar los datos originales.
  return JSON.parse(JSON.stringify(datosIniciales));
}

// Guarda los datos actualizados (por ejemplo, después de crear un pedido).
function guardarBaseDatos(datos) {
  localStorage.setItem("bloomHouseDatos_v4", JSON.stringify(datos));
}

// ------------------------------------------------------------
//  Simulador de API
// ------------------------------------------------------------
//  Una "API" es como un mesero: tú le pides algo ("dame los
//  productos") y él lo busca y te lo trae. Esta función hace
//  ese papel, pero usando localStorage en vez de un servidor
//  real (antes se usaba json-server).
//
//  Se usa así:
//    llamarApi('/productos')                      -> trae todos los productos
//    llamarApi('/productos/3')                    -> trae solo el producto 3
//    llamarApi('/productos?activo=true')          -> trae los productos activos
//    llamarApi('/pedidos', {method:'POST', body}) -> crea un pedido nuevo
//    llamarApi('/productos/3', {method:'PATCH', body}) -> modifica el producto 3
//    llamarApi('/productos/3', {method:'DELETE'}) -> borra el producto 3
// ------------------------------------------------------------
async function llamarApi(ruta, opciones = {}) {
  // Qué acción se pide: GET (leer), POST (crear), PATCH (modificar) o DELETE (borrar).
  // Si no se indica, se asume GET.
  const metodo = (opciones.method || "GET").toUpperCase();
  const datos = obtenerBaseDatos();

  // Separamos la ruta de los filtros. Ejemplo:
  // "/productos?activo=true"  ->  ruta: "/productos"  y  filtros: "activo=true"
  const [rutaLimpia, queryString] = ruta.split("?");
  const partes = rutaLimpia.split("/").filter(Boolean);
  const coleccion = partes[0];                      // por ejemplo "productos"
  const id = partes[1] ? Number(partes[1]) : null;  // por ejemplo 3 (si lo hay)

  // Si la colección no existe todavía, la creamos vacía.
  if (!datos[coleccion]) datos[coleccion] = [];

  // ---------- GET: LEER datos ----------
  if (metodo === "GET") {
    let lista = datos[coleccion];

    // Si pidieron un id específico, buscamos solo ese elemento.
    if (id) {
      const encontrado = lista.find(item => item.id === id);
      if (!encontrado) throw new Error("No encontrado");
      return encontrado;
    }

    // Filtros simples tipo ?activo=true&empresaId=1
    // Solo dejamos los elementos que cumplan TODOS los filtros.
    if (queryString) {
      const params = new URLSearchParams(queryString);
      lista = lista.filter(item => {
        for (const [clave, valor] of params.entries()) {
          const valorItem = item[clave];
          if (valor === "true") return valorItem === true;
          if (valor === "false") return valorItem === false;
          if (String(valorItem) !== valor) return false;
        }
        return true;
      });
    }
    return lista;
  }

  // ---------- POST: CREAR un elemento nuevo ----------
  if (metodo === "POST") {
    const nuevo = opciones.body || {};
    // Buscamos el id más alto que existe y le sumamos 1 para el nuevo.
    const maxId = datos[coleccion].reduce((max, item) => Math.max(max, item.id || 0), 0);
    nuevo.id = maxId + 1;
    datos[coleccion].push(nuevo);
    guardarBaseDatos(datos);
    return nuevo;
  }

  // ---------- PATCH: MODIFICAR un elemento existente ----------
  if (metodo === "PATCH" && id) {
    const indice = datos[coleccion].findIndex(item => item.id === id);
    if (indice === -1) throw new Error("No encontrado");
    // Mezclamos los datos viejos con los nuevos (los nuevos pisan a los viejos).
    datos[coleccion][indice] = { ...datos[coleccion][indice], ...opciones.body };
    guardarBaseDatos(datos);
    return datos[coleccion][indice];
  }

  // ---------- DELETE: BORRAR un elemento ----------
  if (metodo === "DELETE" && id) {
    // Nos quedamos con todos los elementos MENOS el que tiene ese id.
    datos[coleccion] = datos[coleccion].filter(item => item.id !== id);
    guardarBaseDatos(datos);
    return { ok: true };
  }

  // Si la acción no es ninguna de las anteriores, avisamos del error.
  throw new Error("Método o ruta no soportada");
}


// ============================================================
//  PARTE 3: UTILIDADES GENERALES
// ============================================================
//  Funciones pequeñas que se reutilizan en toda la página.
// ============================================================

// Atajo para buscar un elemento en la página por su selector CSS.
// Ejemplo: buscarElemento('#nav') encuentra el elemento con id="nav".
const buscarElemento = selector => document.querySelector(selector);
const categoriasDisponibles = ['Ramos', 'Arreglos florales', 'Plantas', 'Detalles y regalos', 'Eventos y duelo'];
const tiposDeFlores = ['Rosas', 'Girasoles', 'Tulipanes', 'Orquídeas', 'Claveles', 'Lirios', 'Gerberas', 'Margaritas', 'Hortensias', 'Mixtas', 'Suculenta', 'Anturio'];
const localidades = ['Kennedy'];

const formatearMoneda = cantidad => '$' + Number(cantidad).toLocaleString('es-CO');

// Número de factura a partir del número de pedido (ej: BH-00011)
const formatearNumeroFactura = id => 'BH-' + String(id).padStart(5, '0');

// Nombres de los estados del pedido (lo que ve el usuario)
const etiquetasEstado = {
  'registrado': 'Pedido encargado',
  'en proceso': 'Alistando pedido',
  'listo': 'Listo para entregar',
  'entregado': 'Entregado',
  'cancelado': 'Cancelado'
};
const nombreEstado = estado => etiquetasEstado[estado] || estado;

// Evita que un texto escrito por un usuario rompa el HTML
const escaparHtml = texto => String(texto).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const crearImagenPlaceholder = texto => 'data:image/svg+xml,' + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">
    <rect width="100%" height="100%" fill="#dee2e6"/>
    <text x="50%" y="50%" text-anchor="middle" fill="#6c757d" font-size="20">${texto || 'Imagen'}</text>
  </svg>
`);

const obtenerTokenGuardado = () => localStorage.getItem('jwt');

const codificarBase64Url = objeto => {
  return btoa(unescape(encodeURIComponent(JSON.stringify(objeto))))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
};

const generarTokenAcceso = usuario => {
  const cabecera = codificarBase64Url({ alg: 'HS256', typ: 'JWT' });
  const cuerpo = codificarBase64Url({
    sub: usuario.id,
    nombre: usuario.nombre,
    rol: usuario.rol,
    empresaId: usuario.empresaId,
    exp: Date.now() / 1000 + 3600
  });
  return cabecera + '.' + cuerpo + '.firma-simulada';
};

const leerSesionActual = () => {
  try {
    const token = obtenerTokenGuardado();
    if (!token) return null;
    const parte = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const datos = JSON.parse(decodeURIComponent(escape(atob(parte))));
    if (datos.exp < Date.now() / 1000) throw new Error();
    return datos;
  } catch {
    localStorage.removeItem('jwt');
    return null;
  }
};

// ------------------------------------------------------------
//  CONTRASEÑAS CON ARGON2id
// ------------------------------------------------------------
//  Usa la librería hash-wasm (global "hashwasm"), que debe cargarse
//  en el HTML ANTES de este archivo (ver autenticacion.html).
//  Formato guardado (PHC): $argon2id$v=19$m=19456,t=2,p=1$<sal>$<hash>
// ------------------------------------------------------------
const hashearContrasena = async texto => {
  return hashwasm.argon2id({
    password: texto,
    salt: crypto.getRandomValues(new Uint8Array(16)),
    parallelism: 1,
    iterations: 2,
    memorySize: 19456,   // en KiB (≈ 19 MiB)
    hashLength: 32,
    outputType: 'encoded'
  });
};

// Hash SHA-256 antiguo. Ya NO se usa para guardar contraseñas nuevas;
// solo sirve para reconocer cuentas creadas antes de Argon2.
const hashSha256Legado = async texto => {
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return [...new Uint8Array(buffer)].map(b => b.toString(16).padStart(2, '0')).join('');
};

const esHashLegado = almacenado => /^[0-9a-f]{64}$/i.test(almacenado || '');

// Comprueba si la contraseña escrita corresponde a la guardada.
// Acepta Argon2id (lo normal) y SHA-256 (cuentas antiguas).
const verificarContrasena = async (texto, almacenado) => {
  if (!almacenado) return false;
  if (esHashLegado(almacenado)) return (await hashSha256Legado(texto)) === almacenado.toLowerCase();
  try {
    return await hashwasm.argon2Verify({ password: texto, hash: almacenado });
  } catch {
    return false;   // hash guardado con formato inválido
  }
};

const cerrarSesion = () => {
  localStorage.removeItem('jwt');
  location.href = 'index.html';
};

const mostrarAviso = (mensaje, tipo = 'success') => {
  const aviso = document.createElement('aside');
  aviso.className = `alert alert-${tipo} position-fixed top-0 end-0 m-3 shadow`;
  aviso.style.zIndex = 2000;
  aviso.textContent = mensaje;
  document.body.append(aviso);
  setTimeout(() => aviso.remove(), 2500);
};

const textoEstrellas = lista => {
  if (!lista.length) return 'Sin reseñas';
  const promedio = lista.reduce((s, r) => s + r.estrellas, 0) / lista.length;
  return `<i class="bi bi-star-fill estrella"></i> ${promedio.toFixed(1)} (${lista.length})`;
};

// Carrito
const leerCarrito = () => JSON.parse(localStorage.getItem('carrito') || '[]');

const guardarCarrito = carrito => {
  localStorage.setItem('carrito', JSON.stringify(carrito));
  refrescarCarrito();
};

function agregarProductoCarrito(producto, nombreEmpresa) {
  // Las floristerías y el administrador no compran
  const sesion = leerSesionActual();
  if (sesion && sesion.rol !== 'cliente') {
    mostrarAviso('Solo los clientes pueden hacer pedidos. Ingresa con una cuenta de cliente.', 'warning');
    return;
  }

  const carrito = leerCarrito();
  const existente = carrito.find(item => item.id === producto.id);
  if (existente) {
    if (existente.cantidad < producto.stock) existente.cantidad++;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      empresa: nombreEmpresa,
      empresaId: producto.empresaId,
      precio: producto.precio,
      stock: producto.stock,
      cantidad: 1,
      imagen: producto.imagen || ''
    });
  }
  guardarCarrito(carrito);
  mostrarAviso('Producto agregado al carrito');
}

const modificarCantidad = (idProducto, cambio) => {
  const carrito = leerCarrito();
  const item = carrito.find(el => el.id === idProducto);
  if (item) item.cantidad = Math.min(item.stock, item.cantidad + cambio);
  guardarCarrito(carrito.filter(el => el.cantidad > 0));
};

const sacarDelCarrito = idProducto => {
  guardarCarrito(leerCarrito().filter(el => el.id !== idProducto));
};

function refrescarCarrito() {
  const carrito = leerCarrito();
  const total = carrito.reduce((s, item) => s + item.cantidad * item.precio, 0);

  const contador = buscarElemento('#contadorCarrito');
  if (contador) contador.textContent = carrito.reduce((s, item) => s + item.cantidad, 0);

  const contenedor = buscarElemento('#contenidoCarrito');
  if (contenedor) {
    contenedor.innerHTML = carrito.map(item => `
      <article class="card mb-2">
        <section class="card-body d-flex gap-2">
          <img src="${item.imagen || crearImagenPlaceholder('')}" width="60" class="rounded" alt="">
          <section class="flex-grow-1">
            <p class="fw-semibold mb-0">${item.nombre}</p>
            <small class="text-muted">${item.empresa}</small>
            <footer class="d-flex justify-content-between align-items-center mt-1">
              <span class="btn-group btn-group-sm">
                <button class="btn btn-outline-secondary" onclick="modificarCantidad(${item.id}, -1)">−</button>
                <span class="btn disabled">${item.cantidad}</span>
                <button class="btn btn-outline-secondary" onclick="modificarCantidad(${item.id}, 1)">+</button>
              </span>
              <b>${formatearMoneda(item.precio * item.cantidad)}</b>
              <button class="btn btn-sm text-danger" onclick="sacarDelCarrito(${item.id})"><i class="bi bi-trash3"></i></button>
            </footer>
          </section>
        </section>
      </article>
    `).join('') || '<p class="text-muted">Tu carrito está vacío.</p>';
  }

  const sub = buscarElemento('#subtotalCarrito');
  const tot = buscarElemento('#totalCarrito');
  if (sub) sub.textContent = formatearMoneda(total);
  if (tot) tot.textContent = formatearMoneda(total);
}

// ============================================================
//  Pedido: confirmación, factura y pago contra entrega
// ============================================================

// Tiempo estimado de entrega en minutos (cámbialo aquí si quieres otro tiempo)
const MINUTOS_ENTREGA = 60;

const horaCorta = fecha => fecha.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });

// Paso 1: el cliente pulsa "Finalizar pedido" -> se abre la ventana de confirmación
function enviarPedido() {
  const sesion = leerSesionActual();
  const carrito = leerCarrito();
  if (!carrito.length) return;

  // Las floristerías y el administrador NO pueden hacer pedidos
  if (sesion && sesion.rol !== 'cliente') {
    mostrarAviso('Solo los clientes pueden hacer pedidos. Ingresa con una cuenta de cliente.', 'warning');
    return;
  }

  // Cierra el carrito lateral y, cuando termina de cerrarse, abre la ventana indicada
  const panel = buscarElemento('#carritoLateral');
  const cerrarCarritoYMostrar = idModal => {
    const mostrar = () => bootstrap.Modal.getOrCreateInstance(buscarElemento(idModal)).show();
    const off = bootstrap.Offcanvas.getInstance(panel);
    if (off && panel.classList.contains('show')) {
      panel.addEventListener('hidden.bs.offcanvas', mostrar, { once: true });
      off.hide();
    } else {
      mostrar();
    }
  };

  // Si no ha iniciado sesión, se le pide que acceda
  if (!sesion) {
    cerrarCarritoYMostrar('#modalCuenta');
    return;
  }

  const total = carrito.reduce((s, item) => s + item.cantidad * item.precio, 0);
  buscarElemento('#resumenConfirmacion').innerHTML = `
    <p class="mb-2">Revisa tu pedido antes de confirmar:</p>
    <ul class="list-group mb-3">
      ${carrito.map(item => `
        <li class="list-group-item d-flex justify-content-between">
          <span>${item.cantidad} × ${escaparHtml(item.nombre)}</span>
          <span>${formatearMoneda(item.precio * item.cantidad)}</span>
        </li>`).join('')}
    </ul>
    <p class="d-flex justify-content-between mb-0"><span>${t("domicilio")}</span><span class="text-success">${t("gratis")}</span></p>
    <p class="d-flex justify-content-between fw-bold fs-5 my-2"><span>${t("total")}</span><span>${formatearMoneda(total)}</span></p>

    <hr>
    <p class="fw-semibold mb-2">Datos de entrega</p>
    <label class="form-label">Dirección de entrega *</label>
    <input id="direccionEntrega" class="form-control mb-2" placeholder="Ej: Calle 38 Sur #78-20, Kennedy">
    <label class="form-label">Teléfono de contacto *</label>
    <input id="telefonoEntrega" type="tel" class="form-control mb-2" placeholder="Ej: 3001234567">
    <label class="form-label">Indicaciones (opcional)</label>
    <textarea id="notasEntrega" rows="2" class="form-control mb-3" placeholder="Ej: Torre 2, apartamento 301"></textarea>

    <p class="d-flex gap-2 p-2 rounded-3 bg-light small mb-0">
      <i class="bi bi-cash-coin text-warning fs-5"></i>
      <span><b>Pago contra entrega:</b> pagas cuando recibas tu pedido.</span>
    </p>`;

  // Recuerda la última dirección y teléfono usados por este cliente
  const guardados = JSON.parse(localStorage.getItem('datosEntrega_' + sesion.sub) || '{}');
  buscarElemento('#direccionEntrega').value = guardados.direccion || '';
  buscarElemento('#telefonoEntrega').value = guardados.telefono || '';

  cerrarCarritoYMostrar('#modalConfirmar');
}

// Si el cliente NO confirma: se cierra la ventana y vuelve a abrirse el carrito
function cancelarConfirmacion() {
  const ventana = buscarElemento('#modalConfirmar');
  ventana.addEventListener('hidden.bs.modal', () => {
    bootstrap.Offcanvas.getOrCreateInstance(buscarElemento('#carritoLateral')).show();
  }, { once: true });
  bootstrap.Modal.getInstance(ventana).hide();
}

// Paso 2: el cliente confirma -> se guarda el pedido y se muestra la factura
async function confirmarPedido() {
  const sesion = leerSesionActual();
  const carrito = leerCarrito();
  if (!sesion || sesion.rol !== 'cliente' || !carrito.length) return;

  // Datos de entrega obligatorios
  const direccion = buscarElemento('#direccionEntrega').value.trim();
  const telefono = buscarElemento('#telefonoEntrega').value.trim();
  const notas = buscarElemento('#notasEntrega').value.trim();
  if (!direccion || !telefono) {
    mostrarAviso('Escribe la dirección y el teléfono de entrega', 'warning');
    return;
  }
  localStorage.setItem('datosEntrega_' + sesion.sub, JSON.stringify({ direccion, telefono }));

  const boton = buscarElemento('#botonConfirmar');
  boton.disabled = true; // evita enviar el pedido dos veces

  const total = carrito.reduce((s, item) => s + item.cantidad * item.precio, 0);
  const ahora = new Date();
  const entrega = new Date(ahora.getTime() + MINUTOS_ENTREGA * 60000);

  // El pedido queda en estado "registrado" = "Pedido encargado" para las floristerías
  const pedido = await llamarApi('/pedidos', {
    method: 'POST',
    body: {
      usuarioId: sesion.sub,
      clienteNombre: sesion.nombre,
      telefono: telefono,
      direccion: direccion,
      notas: notas,
      items: carrito.map(item => ({
        productoId: item.id,
        nombre: item.nombre,
        empresaId: item.empresaId,
        empresa: item.empresa,
        cant: item.cantidad,
        precio: item.precio
      })),
      total: total,
      pago: 'Contra entrega',
      estado: 'registrado',
      fecha: ahora.toISOString(),
      entregaEstimada: entrega.toISOString()
    }
  });

  // Descuenta el stock de cada producto comprado
  for (const item of carrito) {
    const producto = await llamarApi('/productos/' + item.id);
    await llamarApi('/productos/' + item.id, {
      method: 'PATCH',
      body: { stock: Math.max(0, producto.stock - item.cantidad) }
    });
  }

  guardarCarrito([]);

  // Arma la factura
  buscarElemento('#contenidoFactura').innerHTML = `
    <header class="d-flex justify-content-between mb-3">
      <p class="mb-0"><small class="text-muted d-block">Factura</small><b>${formatearNumeroFactura(pedido.id)}</b></p>
      <p class="text-end mb-0"><small class="text-muted d-block">Fecha</small><b>${ahora.toLocaleDateString('es-CO')} · ${horaCorta(ahora)}</b></p>
    </header>
    <p class="mb-2"><small class="text-muted d-block">Cliente</small><b>${escaparHtml(sesion.nombre)}</b></p>
    <p class="mb-3"><small class="text-muted d-block">Dirección de entrega</small><b>${escaparHtml(direccion)}</b><br><small>Tel. ${escaparHtml(telefono)}</small></p>
    <table class="table table-sm align-middle">
      <thead><tr><th>Producto</th><th class="text-center">Cant.</th><th class="text-end">Valor</th></tr></thead>
      <tbody>
        ${carrito.map(item => `
          <tr>
            <td>${escaparHtml(item.nombre)}<br><small class="text-muted">${formatearMoneda(item.precio)} c/u</small></td>
            <td class="text-center">${item.cantidad}</td>
            <td class="text-end">${formatearMoneda(item.precio * item.cantidad)}</td>
          </tr>`).join('')}
      </tbody>
    </table>
    <p class="d-flex justify-content-between mb-0"><span>${t("subtotal")}</span><span>${formatearMoneda(total)}</span></p>
    <p class="d-flex justify-content-between mb-0"><span>${t("domicilio")}</span><span class="text-success">${t("gratis")}</span></p>
    <p class="d-flex justify-content-between fw-bold fs-5 my-2"><span>Total a pagar</span><span>${formatearMoneda(total)}</span></p>
    <p class="d-flex gap-2 p-2 mb-2 rounded-3 bg-light small">
      <i class="bi bi-cash-coin text-warning fs-5"></i>
      <span><b>Pago contra entrega:</b> pagarás ${formatearMoneda(total)} cuando recibas tu pedido.</span>
    </p>
    <p class="d-flex gap-2 p-2 rounded-3 bg-light small mb-0">
      <i class="bi bi-clock text-warning fs-5"></i>
      <span><b>Tiempo estimado de entrega:</b> aproximadamente ${MINUTOS_ENTREGA} minutos (hacia las ${horaCorta(entrega)}).</span>
    </p>`;

  // Cierra la confirmación y, al terminar, abre la factura
  const confirmacion = buscarElemento('#modalConfirmar');
  confirmacion.addEventListener('hidden.bs.modal', () => {
    const factura = buscarElemento('#modalFactura');
    factura.addEventListener('hidden.bs.modal', () => location.reload(), { once: true });
    bootstrap.Modal.getOrCreateInstance(factura).show();
  }, { once: true });
  bootstrap.Modal.getInstance(confirmacion).hide();
  boton.disabled = false;
}

// ============================================================
//  Notificaciones (cambian según el rol)
// ============================================================
async function cargarNotificaciones(sesion) {
  if (!sesion) return [];
  const [pedidos, productos, usuarios] = await Promise.all([
    llamarApi('/pedidos').catch(() => []),
    llamarApi('/productos').catch(() => []),
    llamarApi('/usuarios').catch(() => [])
  ]);
  const alertas = [];
  const nombreCliente = p => p.clienteNombre || (usuarios.find(u => u.id === p.usuarioId) || {}).nombre || 'Un cliente';

  if (sesion.rol === 'cliente') {
    // El cliente ve en qué estado va cada uno de sus pedidos
    pedidos.filter(p => p.usuarioId == sesion.sub)
      .forEach(p => alertas.push(['Pedido #' + p.id, 'Estado: ' + nombreEstado(p.estado)]));
  } else {
    const esPropio = id => sesion.rol === 'admin' || id === sesion.empresaId;

    // Pedidos nuevos "encargados" que la floristería debe alistar
    pedidos.filter(p => p.estado === 'registrado' && p.items.some(i => esPropio(i.empresaId)))
      .forEach(p => {
        const propios = p.items.filter(i => esPropio(i.empresaId));
        const unidades = propios.reduce((s, i) => s + i.cant, 0);
        const valor = propios.reduce((s, i) => s + i.cant * i.precio, 0);
        alertas.push([
          sesion.rol === 'admin' ? 'Nuevo pedido recibido' : 'Pedido encargado',
          `Pedido #${p.id} de ${nombreCliente(p)}: ${unidades} unidad(es) por alistar — ${formatearMoneda(valor)}`
        ]);
      });

    productos.filter(p => esPropio(p.empresaId) && p.stock <= 5)
      .forEach(p => alertas.push(['Alerta de stock mínimo', `${p.nombre}: ${p.stock} unidades.`]));
  }
  return alertas.reverse();
}

async function montarInterfazComun() {
  const sesion = leerSesionActual();
  const notificaciones = await cargarNotificaciones(sesion).catch(() => []);
  const activa = archivo => location.pathname.endsWith(archivo) ? 'active' : '';

  const enlace = (href, texto) =>
    `<li class="nav-item"><a class="nav-link ${activa(href)}" href="${href}">${texto}</a></li>`;

  const nav = buscarElemento('#nav');
  if (nav) {
    nav.innerHTML = `
      <nav class="navbar navbar-expand-lg bg-body-tertiary border-bottom sticky-top">
        <section class="container">
          <a class="navbar-brand d-flex align-items-center gap-2" href="index.html"><img src="imagenes/logo.png" alt="" class="logo-marca" onerror="this.style.display='none'"> Bloom House</a>
          <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#menuNav">
            <span class="navbar-toggler-icon"></span>
          </button>
          <section class="collapse navbar-collapse" id="menuNav">
            <ul class="navbar-nav mx-auto">
              ${enlace('index.html', t('marketplace'))}
              ${enlace('floristerias.html', t('floristerias'))}
              ${enlace('nosotros.html', t('nosotros'))}
            </ul>
            <ul class="d-flex align-items-center gap-2 list-unstyled mb-0">
              <li><a class="btn btn-sm" href="index.html#buscar"><i class="bi bi-search"></i></a></li>
              <li class="dropdown">
                <button class="btn btn-sm dropdown-toggle" data-bs-toggle="dropdown">
                  <i class="bi bi-globe2"></i> <span id="idiomaActual">${localStorage.getItem('idioma') === 'en' ? 'EN' : 'ES'}</span>
                </button>
                <ul class="dropdown-menu">
                  <li><button class="dropdown-item" onclick="cambiarIdioma('es')">Español</button></li>
                  <li><button class="dropdown-item" onclick="cambiarIdioma('en')">English</button></li>
                </ul>
              </li>
              <li class="dropdown">
                <button class="btn btn-sm position-relative" data-bs-toggle="dropdown">
                 <i class="bi bi-bell"></i> ${notificaciones.length ? `<span class="badge rounded-pill bg-danger position-absolute top-0 start-100 translate-middle">${notificaciones.length}</span>` : ''}
                </button>
                <section class="dropdown-menu dropdown-menu-end p-0" style="min-width:300px">
                  <header class="p-2 fw-semibold border-bottom">${t("notificaciones")} <span class="badge bg-primary">${notificaciones.length}</span></header>
                  ${notificaciones.slice(0, 5).map(n => `
                    <article class="p-2 border-bottom">
                      <p class="fw-semibold small mb-0">${n[0]}</p>
                      <p class="small text-muted mb-0">${n[1]}</p>
                    </article>
                  `).join('') || '<p class="p-2 small mb-0">${t("sinNotificaciones")}</p>'}
                  <a class="d-block text-center small p-2" href="${sesion && sesion.rol !== 'cliente' ? 'panel.html' : '#'}">${t("verTodas")}</a>
                </section>
              </li>
              ${sesion && sesion.rol !== 'cliente' ? '' : `
              <li><button class="btn btn-sm position-relative" data-bs-toggle="offcanvas" data-bs-target="#carritoLateral">
               <i class="bi bi-cart3"></i> <span id="contadorCarrito" class="badge rounded-pill bg-warning text-dark position-absolute top-0 start-100 translate-middle">0</span>
              </button></li>
              `}
              ${sesion ? `
                <li class="dropdown">
                  <button class="btn btn-primary btn-sm rounded-pill dropdown-toggle" data-bs-toggle="dropdown">${sesion.nombre}</button>
                  <ul class="dropdown-menu dropdown-menu-end">
                    ${sesion.rol !== 'cliente' ? '<li><a class="dropdown-item" href="panel.html">Mi panel</a></li>' : '<li><button class="dropdown-item" onclick="mostrarMisPedidos()">Mis pedidos</button></li>'}
                    <li><button class="dropdown-item" onclick="cerrarSesion()">${t('cerrarSesion')}</button></li>
                  </ul>
                </li>
              ` : `
                <li><button class="btn btn-primary btn-sm rounded-pill" data-bs-toggle="modal" data-bs-target="#modalCuenta">${t('miCuenta')}</button></li>
              `}
            </ul>
          </section>
        </section>
      </nav>
    `;
  }

  const pie = buscarElemento('#pie');
  if (pie) {
    pie.innerHTML = `
      <footer class="bg-dark text-white-50 mt-5 py-4">
        <section class="container">
          <section class="row g-3">
            <section class="col-md-3">
             <h5 class="text-white d-flex align-items-center gap-2"><img src="imagenes/logo.png" alt="" class="logo-marca" onerror="this.style.display='none'"> Bloom House</h5>
              <small>Marketplace y red de distribución floral colombiana.</small>
            </section>
            <nav class="col-6 col-md-3">
              <h6 class="text-warning">${t("plataforma")}</h6>
              <ul class="list-unstyled small">
                <li><a class="link-light" href="index.html">Marketplace</a></li>
                <li><a class="link-light" href="floristerias.html">Floristerías aliadas</a></li>
                <li><a class="link-light" href="panel.html">Panel de gestión</a></li>
                <li><a class="link-light" href="nosotros.html">Nosotros</a></li>
              </ul>
            </nav>
            <nav class="col-6 col-md-3">
              <h6 class="text-warning">${t("institucional")}</h6>
              <ul class="list-unstyled small">
                <li><a class="link-light" href="terminos.html">Términos y condiciones</a></li>
                <li><a class="link-light" href="terminos.html">Política de datos personales</a></li>
                <li><a class="link-light" href="terminos.html">Cancelación y devoluciones</a></li>
                <li>Preguntas frecuentes</li>
              </ul>
            </nav>
            <section class="col-md-3">
              <h6 class="text-warning">${t("contacto")}</h6>
              <ul class="list-unstyled small">
                <li>+57 300 123 4567</li>
                <li>hola@bloomhouse.co</li>
                <li>Lun-Vie 8:00–18:00 COT</li>
              </ul>
            </section>
          </section>
          <hr>
          <small>© 2026 Bloom House S.A.S. · Bogotá, Colombia</small>
        </section>
      </footer>
    `;
  }

  document.body.insertAdjacentHTML('beforeend', `
    <section class="modal fade" id="modalCuenta">
      <section class="modal-dialog modal-dialog-centered">
        <article class="modal-content">
          <header class="modal-header">
            <h5 class="modal-title">${t("acceder")}</h5>
            <button class="btn-close" data-bs-dismiss="modal"></button>
          </header>
          <section class="modal-body">
            <p class="text-muted">Selecciona tu tipo de cuenta para continuar</p>
            <nav class="list-group">
              <a class="list-group-item list-group-item-action" href="autenticacion.html?tipo=cliente"><b>${t("cliente")}</b><br><small>Compra flores y realiza pedidos a domicilio</small></a>
              <a class="list-group-item list-group-item-action" href="autenticacion.html?tipo=empresa"><b>${t("floristeria")}</b><br><small>Gestiona tu tienda y catálogo de productos</small></a>
              <a class="list-group-item list-group-item-action" href="autenticacion.html?tipo=admin"><b>${t("admin")}</b><br><small>Acceso completo al sistema de gestión</small></a>
            </nav>
          </section>
        </article>
      </section>
    </section>
    <aside class="offcanvas offcanvas-end" id="carritoLateral">
      <header class="offcanvas-header">
        <h5>${t('carrito')}</h5>
        <button class="btn-close" data-bs-dismiss="offcanvas"></button>
      </header>
      <section class="offcanvas-body" id="contenidoCarrito"></section>
      <footer class="p-3 border-top">
        <p class="d-flex justify-content-between mb-0"><span>${t("subtotal")}</span><span id="subtotalCarrito"></span></p>
        <p class="d-flex justify-content-between mb-0"><span>${t("domicilio")}</span><span class="text-success">${t("gratis")}</span></p>
        <p class="d-flex justify-content-between fw-bold my-2"><span>${t("total")}</span><span id="totalCarrito"></span></p>
        <p class="d-flex gap-2 p-2 mb-2 rounded-3 bg-white small">
          <i class="bi bi-cash-coin text-warning fs-5"></i>
          <span><b>Pago contra entrega:</b> pagas cuando recibas tu pedido.</span>
        </p>
        <button class="btn btn-primary w-100" onclick="enviarPedido()">${t('finalizar')}</button>
      </footer>
    </aside>
    <section class="modal fade" id="modalConfirmar" tabindex="-1">
      <section class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <article class="modal-content">
          <header class="modal-header">
            <h5 class="modal-title">Confirmar pedido</h5>
            <button class="btn-close" data-bs-dismiss="modal"></button>
          </header>
          <section class="modal-body" id="resumenConfirmacion"></section>
          <footer class="modal-footer">
            <button class="btn btn-outline-secondary" onclick="cancelarConfirmacion()">No, volver al carrito</button>
            <button class="btn btn-primary" id="botonConfirmar" onclick="confirmarPedido()">Sí, confirmar pedido</button>
          </footer>
        </article>
      </section>
    </section>
    <section class="modal fade" id="modalFactura" tabindex="-1" data-bs-backdrop="static" data-bs-keyboard="false">
      <section class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <article class="modal-content">
          <header class="modal-header">
            <h5 class="modal-title"><i class="bi bi-check-circle-fill text-success"></i> ¡Pedido confirmado!</h5>
          </header>
          <section class="modal-body" id="contenidoFactura"></section>
          <footer class="modal-footer">
            <button class="btn btn-primary w-100" data-bs-dismiss="modal">Entendido</button>
          </footer>
        </article>
      </section>
    </section>
  `);

  refrescarCarrito();
}

document.addEventListener('DOMContentLoaded', montarInterfazComun);

// ------------------------------------------------------------
//  TRADUCTOR AUTOMÁTICO DE GOOGLE
// ------------------------------------------------------------

// Devuelve el idioma actual ('EN' o 'ES') leyendo una cookie.
// Una cookie es un pequeño dato que el navegador recuerda.
// Google guarda ahí el idioma con el formato "googtrans=/es/en".
const idiomaActual = () => document.cookie.includes('googtrans=/es/en') ? 'EN' : 'ES';

// Carga el traductor de Google en la página.
// Carga el traductor de Google de forma más confiable
// ============================================================
//  IDIOMA CON localStorage (sin Google Translate)
// ============================================================
const textos = {
  es: {
    marketplace: 'Marketplace',
    floristerias: 'Floristerías',
    nosotros: 'Nosotros',
    miCuenta: 'Mi Cuenta',
    cerrarSesion: 'Cerrar sesión',
    miPanel: 'Mi panel',
    carrito: 'Mi Carrito',
    finalizar: 'Finalizar pedido',
    buscar: 'Buscar flores, floristerías...',
    pedidos: 'Pedidos',
    verDetalle: 'Ver detalle',
    contraEntrega: 'Contra entrega',
    notificaciones: 'Notificaciones',
    verTodas: 'Ver todas',
    sinNotificaciones: 'Sin notificaciones',
    subtotal: 'Subtotal',
    domicilio: 'Domicilio',
    total: 'Total',
    gratis: 'Gratis',
    plataforma: 'Plataforma',
    institucional: 'Institucional',
    contacto: 'Contacto',
    terminos: 'Términos y Condiciones',
    acceder: 'Acceder a Bloom House',
    cliente: 'Cliente',
    floristeria: 'Floristería Aliada',
    admin: 'Administrador'
  },
  en: {
    marketplace: 'Marketplace',
    floristerias: 'Florists',
    nosotros: 'About Us',
    miCuenta: 'My Account',
    cerrarSesion: 'Log out',
    miPanel: 'My Panel',
    carrito: 'My Cart',
    finalizar: 'Place Order',
    buscar: 'Search flowers, florists...',
    pedidos: 'Orders',
    verDetalle: 'View Details',
    contraEntrega: 'Cash on Delivery',
    notificaciones: 'Notifications',
    verTodas: 'View All',
    sinNotificaciones: 'No notifications',
    subtotal: 'Subtotal',
    domicilio: 'Delivery',
    total: 'Total',
    gratis: 'Free',
    plataforma: 'Platform',
    institucional: 'Institutional',
    contacto: 'Contact',
    terminos: 'Terms and Conditions',
    acceder: 'Access Bloom House',
    cliente: 'Customer',
    floristeria: 'Partner Florist',
    admin: 'Administrator'
  }
};

function obtenerIdioma() {
  return localStorage.getItem('idioma') || 'es';
}

function cambiarIdioma(codigo) {
  localStorage.setItem('idioma', codigo);
  location.reload();
}

function t(clave) {
  const idioma = obtenerIdioma();
  return (textos[idioma] && textos[idioma][clave]) || textos.es[clave] || clave;
}

function aplicarTraduccion() {
  const idioma = obtenerIdioma();
  const span = document.getElementById('idiomaActual');
  if (span) span.textContent = idioma === 'en' ? 'EN' : 'ES';

  // Traduce elementos que tengan el atributo data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const clave = el.getAttribute('data-i18n');
    if (textos[idioma] && textos[idioma][clave]) {
      el.textContent = textos[idioma][clave];
    }
  });
}

// Llamar al cargar
document.addEventListener('DOMContentLoaded', aplicarTraduccion);


// ============================================================
//  MIS PEDIDOS (cliente)
// ============================================================
async function mostrarMisPedidos() {
  const sesion = leerSesionActual();
  if (!sesion || sesion.rol !== 'cliente') return;

  const pedidos = await llamarApi('/pedidos?usuarioId=' + sesion.sub).catch(() => []);
  const estadosCancelables = ['registrado', 'en proceso'];

  const filas = pedidos.map(p => {
    const puedeCancelar = estadosCancelables.includes(p.estado);
    return `
      <tr>
        <td>#${p.id}</td>
        <td>${new Date(p.fecha).toLocaleDateString('es-CO')}</td>
        <td>${formatearMoneda(p.total)}</td>
        <td>${p.estado}</td>
        <td>
          ${puedeCancelar ? `<button class="btn btn-sm btn-outline-danger" onclick="cancelarPedidoCliente(${p.id})">Cancelar</button>` : '—'}
        </td>
      </tr>`;
  }).join('') || '<tr><td colspan="5">No tienes pedidos</td></tr>';

  const html = `
    <section class="modal fade" id="modalMisPedidos" tabindex="-1">
      <section class="modal-dialog modal-lg">
        <article class="modal-content">
          <header class="modal-header">
            <h5 class="modal-title">Mis pedidos</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </header>
          <section class="modal-body">
            <table class="table table-sm">
              <thead><tr><th>#</th><th>Fecha</th><th>Total</th><th>Estado</th><th></th></tr></thead>
              <tbody>${filas}</tbody>
            </table>
            <p class="small text-muted">Puedes cancelar un pedido mientras esté en estado "registrado" o "en proceso". Los productos florales son perecederos (Ley 1480 de 2011, art. 47).</p>
          </section>
        </article>
      </section>
    </section>`;

  // Remove previous if exists
  const anterior = document.getElementById('modalMisPedidos');
  if (anterior) anterior.remove();
  document.body.insertAdjacentHTML('beforeend', html);
  const modal = new bootstrap.Modal(document.getElementById('modalMisPedidos'));
  modal.show();
}

async function cancelarPedidoCliente(idPedido) {
  if (!confirm('¿Cancelar este pedido? El stock se liberará.')) return;
  const pedido = await llamarApi('/pedidos/' + idPedido);
  if (!['registrado', 'en proceso'].includes(pedido.estado)) {
    mostrarAviso('Este pedido ya no puede cancelarse', 'warning');
    return;
  }
  // Restore stock
  for (const item of pedido.items) {
    const prod = await llamarApi('/productos/' + item.productoId);
    await llamarApi('/productos/' + item.productoId, {
      method: 'PATCH',
      body: { stock: prod.stock + item.cant }
    });
  }
  await llamarApi('/pedidos/' + idPedido, {
    method: 'PATCH',
    body: { estado: 'cancelado' }
  });
  mostrarAviso('Pedido cancelado');
  // Refresh modal
  const modalEl = document.getElementById('modalMisPedidos');
  if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();
  setTimeout(mostrarMisPedidos, 300);
}
