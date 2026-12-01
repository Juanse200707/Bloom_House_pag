// Validar sesión
const sesionActual = leerSesionActual();

if (!sesionActual || sesionActual.rol === 'cliente') {
    location.href = 'autenticacion.html';
    throw new Error('Acceso no autorizado');
}

// Cargar opciones de los formularios
["categoria", "tipo", "localidad"].forEach(nombreCampo => {
    const select = buscarElemento("[name=" + nombreCampo + "]");
    if (select) {
        const opciones = nombreCampo === "categoria" ? categoriasDisponibles :
                         nombreCampo === "tipo" ? tiposDeFlores :
                         localidades;
        select.innerHTML = opciones.map(opcion => `<option>${opcion}</option>`).join("");
    }
});

// Variables del panel
const esAdministrador = sesionActual.rol === 'admin';
let productoEnEdicion = null;
let modalProducto;

// Cargar información del panel
async function cargarPanel() {
    const titulo = buscarElemento('#titulo');
    if (titulo) {
        titulo.textContent = esAdministrador
            ? 'Panel de administración'
            : 'Panel de mi floristería';
    }

    const filtroEmpresa = esAdministrador ? '' : '?empresaId=' + sesionActual.empresaId;

    const [productos, pedidos, empresas, usuarios] = await Promise.all([
        llamarApi('/productos' + filtroEmpresa),
        llamarApi('/pedidos'),
        llamarApi('/empresas'),
        llamarApi('/usuarios')
    ]);

    // Filtrar pedidos según el rol
    const misPedidos = pedidos.filter(pedido =>
        esAdministrador || pedido.items.some(item => item.empresaId === sesionActual.empresaId)
    );

    // Calcular ventas
    const totalVentas = misPedidos.reduce((suma, pedido) =>
        suma + pedido.items
            .filter(item => esAdministrador || item.empresaId === sesionActual.empresaId)
            .reduce((subtotal, item) => subtotal + item.cant * item.precio, 0),
        0
    );

    // Generar tarjetas del informe
    const crearTarjeta = (tituloTarjeta, valor) => `
        <div class="col-6 col-md-3">
            <div class="card text-center">
                <div class="card-body">
                    <small>${tituloTarjeta}</small>
                    <h4>${valor}</h4>
                </div>
            </div>
        </div>
    `;

    const informe = buscarElemento('#informe');
    if (informe) {
        informe.innerHTML =
            crearTarjeta('Ventas', formatearMoneda(totalVentas)) +
            crearTarjeta('Pedidos', misPedidos.length) +
            crearTarjeta('Unidades en stock', productos.reduce((suma, producto) => suma + producto.stock, 0)) +
            crearTarjeta(esAdministrador ? 'Empresas' : 'Productos', esAdministrador ? empresas.length : productos.length);
    }

    // Mostrar productos
    const tablaProductos = buscarElemento('#tp');
    if (tablaProductos) {
        tablaProductos.innerHTML = productos.map(producto => `
            <tr>
                <td>${producto.nombre}</td>
                <td class="small">${producto.categoria} · ${producto.tipo} · ${producto.localidad}</td>
                <td>${formatearMoneda(producto.precio)}</td>
                <td>
                    <input
                        type="number"
                        min="0"
                        value="${producto.stock}"
                        class="form-control form-control-sm"
                        style="width:80px"
                        onchange="actualizarProducto(${producto.id}, {stock: +this.value})"
                    >
                </td>
                <td>
                    <span class="badge bg-${producto.activo ? 'success' : 'secondary'}">
                        ${producto.activo ? 'Activo' : 'Deshabilitado'}
                    </span>
                </td>
                <td class="text-nowrap">
                    <button
                        class="btn btn-sm btn-outline-primary"
                        onclick='abrirFormularioProducto(${JSON.stringify(producto)})'
                    >
                        Editar
                    </button>
                    <button
                        class="btn btn-sm btn-outline-secondary"
                        onclick="actualizarProducto(${producto.id}, {activo: ${!producto.activo}})"
                    >
                        ${producto.activo ? 'Deshabilitar' : 'Habilitar'}
                    </button>
                    <button
                        class="btn btn-sm btn-outline-danger"
                        onclick="eliminarProducto(${producto.id})"
                    >
                        Eliminar
                    </button>
                </td>
            </tr>
        `).join('');
    }

    // Mostrar pedidos (los más nuevos primero) con todos los datos para alistarlos
    const tablaPedidos = buscarElemento('#tped');
    if (tablaPedidos) {
        const estadosPedido = ['registrado', 'en proceso', 'listo', 'entregado', 'cancelado'];

        tablaPedidos.innerHTML = [...misPedidos].reverse().map(pedido => {
            // La floristería solo ve sus propios productos; el administrador ve todos
            const itemsVisibles = pedido.items.filter(item =>
                esAdministrador || item.empresaId === sesionActual.empresaId
            );
            const subtotal = itemsVisibles.reduce((suma, item) => suma + item.cant * item.precio, 0);
            const unidades = itemsVisibles.reduce((suma, item) => suma + item.cant, 0);

            const clienteRegistrado = usuarios.find(usuario => usuario.id === pedido.usuarioId);
            const nombreCliente = pedido.clienteNombre || (clienteRegistrado ? clienteRegistrado.nombre : 'Cliente');
            const fechaPedido = new Date(pedido.fecha);
            const fechaEntrega = pedido.entregaEstimada ? new Date(pedido.entregaEstimada) : null;

            return `
            <tr>
                <td>
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                        <div>
                            <b>Pedido #${pedido.id}</b>
                            <small class="text-muted">· Factura ${formatearNumeroFactura(pedido.id)}</small>
                        </div>
                        <select
                            class="form-select form-select-sm w-auto"
                            onchange="actualizarEstadoPedido(${pedido.id}, this.value)"
                        >
                            ${estadosPedido.map(estado => `
                                <option value="${estado}" ${estado === pedido.estado ? 'selected' : ''}>
                                    ${nombreEstado(estado)}
                                </option>
                            `).join('')}
                        </select>
                    </div>

                    <div class="row g-2 small mb-3">
                        <div class="col-md-4">
                            <small class="text-muted d-block">Cliente</small>
                            <b>${escaparHtml(nombreCliente)}</b>
                        </div>
                        <div class="col-md-4">
                            <small class="text-muted d-block">Teléfono</small>
                            ${pedido.telefono ? escaparHtml(pedido.telefono) : 'No registrado'}
                        </div>
                        <div class="col-md-4">
                            <small class="text-muted d-block">Dirección de entrega</small>
                            ${pedido.direccion ? escaparHtml(pedido.direccion) : 'No registrada'}
                        </div>
                        <div class="col-md-4">
                            <small class="text-muted d-block">Fecha del pedido</small>
                            ${fechaPedido.toLocaleDateString('es-CO')} · ${fechaPedido.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div class="col-md-4">
                            <small class="text-muted d-block">Entrega estimada</small>
                            ${fechaEntrega ? fechaEntrega.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : 'Por definir'}
                        </div>
                        <div class="col-md-4">
                            <small class="text-muted d-block">Pago</small>
                            Contra entrega: cobrar <b>${formatearMoneda(subtotal)}</b>
                        </div>
                        ${pedido.notas ? `
                        <div class="col-12">
                            <small class="text-muted d-block">Indicaciones del cliente</small>
                            ${escaparHtml(pedido.notas)}
                        </div>` : ''}
                    </div>

                    <table class="table table-sm align-middle mb-0">
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th class="text-center">Cantidad</th>
                                <th class="text-end">Precio unit.</th>
                                <th class="text-end">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsVisibles.map(item => {
                                const floristeria = empresas.find(empresa => empresa.id === item.empresaId);
                                return `
                                <tr>
                                    <td>
                                        ${escaparHtml(item.nombre)}
                                        ${esAdministrador && floristeria ? `<br><small class="text-muted">${escaparHtml(floristeria.nombre)}</small>` : ''}
                                    </td>
                                    <td class="text-center">${item.cant}</td>
                                    <td class="text-end">${formatearMoneda(item.precio)}</td>
                                    <td class="text-end">${formatearMoneda(item.cant * item.precio)}</td>
                                </tr>`;
                            }).join('')}
                            <tr>
                                <td><b>Total (${unidades} unidad${unidades === 1 ? '' : 'es'})</b></td>
                                <td></td>
                                <td></td>
                                <td class="text-end"><b>${formatearMoneda(subtotal)}</b></td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </tr>`;
        }).join('') || '<tr><td>Sin pedidos</td></tr>';
    }

    // Mostrar opciones de administración
    if (esAdministrador) {
        const seccionAdmin = buscarElemento('#adm');
        if (seccionAdmin) seccionAdmin.classList.remove('d-none');

        const tablaUsuarios = buscarElemento('#tu');
        if (tablaUsuarios) {
            tablaUsuarios.innerHTML = usuarios.map(usuario => `
                <tr>
                    <td>${usuario.nombre}</td>
                    <td>${usuario.email}</td>
                    <td>${usuario.rol}</td>
                    <td>
                        ${usuario.rol !== 'admin' ? `
                            <button
                                class="btn btn-sm btn-outline-danger"
                                onclick="eliminarUsuario(${usuario.id})"
                            >
                                Eliminar
                            </button>
                        ` : ''}
                    </td>
                </tr>
            `).join('');
        }
    }
}

// Actualizar producto
async function actualizarProducto(idProducto, datos) {
    await llamarApi('/productos/' + idProducto, {
        method: 'PATCH',
        body: datos
    });
    cargarPanel();
}

// Eliminar producto
async function eliminarProducto(idProducto) {
    if (confirm('¿Eliminar producto?')) {
        await llamarApi('/productos/' + idProducto, {
            method: 'DELETE'
        });
        cargarPanel();
    }
}

// Eliminar usuario
async function eliminarUsuario(idUsuario) {
    if (confirm('¿Eliminar usuario?')) {
        await llamarApi('/usuarios/' + idUsuario, {
            method: 'DELETE'
        });
        cargarPanel();
    }
}

// Actualizar estado del pedido
async function actualizarEstadoPedido(idPedido, nuevoEstado) {
    await llamarApi('/pedidos/' + idPedido, {
        method: 'PATCH',
        body: { estado: nuevoEstado }
    });
    mostrarAviso('Estado actualizado');
}

// Abrir formulario de producto
function abrirFormularioProducto(producto) {
    productoEnEdicion = producto;
    if (!modalProducto) {
        modalProducto = new bootstrap.Modal(buscarElemento('#mf'));
    }

    const formulario = buscarElemento('#f');
    if (formulario) {
        formulario.reset();
        if (producto) {
            for (const campo in producto) {
                if (formulario[campo]) {
                    formulario[campo].value = producto[campo];
                }
            }
        }
    }

    modalProducto.show();
}

// Botón para crear un producto
const botonNuevo = buscarElemento('#nuevo');
if (botonNuevo) {
    botonNuevo.onclick = () => abrirFormularioProducto(null);
}

// Guardar producto
const formularioProducto = buscarElemento('#f');
if (formularioProducto) {
    formularioProducto.onsubmit = async function (evento) {
        evento.preventDefault();

        const datosFormulario = Object.fromEntries(new FormData(evento.target));
        datosFormulario.precio = +datosFormulario.precio;
        datosFormulario.stock = +datosFormulario.stock;

        if (productoEnEdicion) {
            await llamarApi('/productos/' + productoEnEdicion.id, {
                method: 'PATCH',
                body: datosFormulario
            });
        } else {
            await llamarApi('/productos', {
                method: 'POST',
                body: {
                    ...datosFormulario,
                    empresaId: sesionActual.empresaId || 1,
                    activo: true
                }
            });
        }

        if (modalProducto) modalProducto.hide();
        cargarPanel();
    };
}

// Iniciar panel
cargarPanel();
