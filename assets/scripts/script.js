// Variables globales
var productos = [];
var carrito = [];
var notificacionesCorreo = [];

// Cargar productos desde JSON
function cargarProductos() {
    fetch('assets/data/productos.json')
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            productos = data;
            renderizarProductos();
        })
        .catch(function(error) {
            console.error('Error al cargar productos:', error);
        });
}

// Formatear precio
function formatearPrecio(precio) {
    return '$' + precio.toLocaleString('es-CL');
}

// Obtener mensaje de stock
function obtenerMensajeStock(stock) {
    if (stock === 0) {
        return {
            mensaje: 'AGOTADO',
            clase: 'stock-agotado'
        };
    } else if (stock === 1) {
        return {
            mensaje: 'Ultimo producto en inventario',
            clase: 'stock-ultimo'
        };
    } else if (stock < 4) {
        return {
            mensaje: 'Quedan ' + stock + ' unidades',
            clase: 'stock-bajo'
        };
    } else {
        return {
            mensaje: 'Stock: ' + stock + ' unidades',
            clase: 'stock-normal'
        };
    }
}

// Renderizar productos
function renderizarProductos() {
    var grid = document.getElementById('productosGrid');
    grid.innerHTML = '';

    for (var i = 0; i < productos.length; i++) {
        var producto = productos[i];
        var infoStock = obtenerMensajeStock(producto.stock);
        var card = document.createElement('div');
        card.className = 'producto-card' + (producto.stock === 0 ? ' agotado' : '');

        var inputId = 'cantidad-' + producto.id;
        var btnId = 'btn-' + producto.id;

        card.innerHTML =
            '<img src="' + producto.imagen + '" alt="' + producto.nombre + '" class="producto-imagen">' +
            '<div class="producto-nombre">' + producto.nombre + '</div>' +
            '<div class="producto-descripcion">' + producto.descripcion + '</div>' +
            '<div class="producto-precio">' + formatearPrecio(producto.precio) + '</div>' +
            '<div class="producto-stock ' + infoStock.clase + '">' + infoStock.mensaje + '</div>' +
            '<div class="producto-compra">' +
                '<input type="number" id="' + inputId + '" min="1" max="' + producto.stock + '" value="1" ' + (producto.stock === 0 ? 'disabled' : '') + '>' +
                '<button class="btn btn-primary" id="' + btnId + '" onclick="agregarAlCarrito(' + producto.id + ')" ' + (producto.stock === 0 ? 'disabled' : '') + '>Agregar</button>' +
            '</div>';

        grid.appendChild(card);
    }
}

// Buscar producto por ID
function buscarProducto(id) {
    for (var i = 0; i < productos.length; i++) {
        if (productos[i].id === id) {
            return productos[i];
        }
    }
    return null;
}

// Agregar al carrito
function agregarAlCarrito(productoId) {
    var producto = buscarProducto(productoId);
    if (!producto) return;

    var cantidadInput = document.getElementById('cantidad-' + productoId);
    var cantidad = parseInt(cantidadInput.value);

    if (cantidad <= 0 || isNaN(cantidad)) {
        alert('Ingrese una cantidad valida');
        return;
    }

    if (cantidad > producto.stock) {
        alert('No hay suficiente stock disponible');
        return;
    }

    var itemCarrito = null;
    for (var i = 0; i < carrito.length; i++) {
        if (carrito[i].id === productoId) {
            itemCarrito = carrito[i];
            break;
        }
    }

    if (itemCarrito) {
        var nuevaCantidad = itemCarrito.cantidad + cantidad;
        if (nuevaCantidad > producto.stock) {
            alert('No hay suficiente stock disponible. Stock actual: ' + producto.stock + ', ya tiene ' + itemCarrito.cantidad + ' en el carrito');
            return;
        }
        itemCarrito.cantidad = nuevaCantidad;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: cantidad
        });
    }

    cantidadInput.value = 1;
    renderizarCarrito();
}

// Renderizar carrito
function renderizarCarrito() {
    var carritoVacio = document.getElementById('carritoVacio');
    var carritoContenido = document.getElementById('carritoContenido');
    var carritoItems = document.getElementById('carritoItems');

    if (carrito.length === 0) {
        carritoVacio.style.display = 'block';
        carritoContenido.style.display = 'none';
        return;
    }

    carritoVacio.style.display = 'none';
    carritoContenido.style.display = 'block';

    carritoItems.innerHTML = '';
    var total = 0;

    for (var i = 0; i < carrito.length; i++) {
        var item = carrito[i];
        var subtotal = item.precio * item.cantidad;
        total += subtotal;

        var producto = buscarProducto(item.id);
        var maxStock = producto ? producto.stock : 0;

        var tr = document.createElement('tr');
        tr.innerHTML =
            '<td>' + item.nombre + '</td>' +
            '<td>' + formatearPrecio(item.precio) + '</td>' +
            '<td>' +
                '<input type="number" class="cantidad-input" value="' + item.cantidad + '" min="1" max="' + maxStock + '" onchange="modificarCantidad(' + item.id + ', this.value)">' +
            '</td>' +
            '<td>' + formatearPrecio(subtotal) + '</td>' +
            '<td>' +
                '<button class="btn btn-danger btn-sm" onclick="eliminarDelCarrito(' + item.id + ')">Eliminar</button>' +
            '</td>';

        carritoItems.appendChild(tr);
    }

    document.getElementById('totalCarrito').textContent = formatearPrecio(total);
}

// Modificar cantidad en carrito
function modificarCantidad(productoId, nuevaCantidad) {
    var cantidad = parseInt(nuevaCantidad);
    var producto = buscarProducto(productoId);

    if (!producto) return;

    if (cantidad <= 0 || isNaN(cantidad)) {
        alert('Ingrese una cantidad valida');
        renderizarCarrito();
        return;
    }

    if (cantidad > producto.stock) {
        alert('No hay suficiente stock disponible. Stock actual: ' + producto.stock);
        renderizarCarrito();
        return;
    }

    for (var i = 0; i < carrito.length; i++) {
        if (carrito[i].id === productoId) {
            carrito[i].cantidad = cantidad;
            break;
        }
    }

    renderizarCarrito();
}

// Eliminar del carrito
function eliminarDelCarrito(productoId) {
    var nuevoCarrito = [];
    for (var i = 0; i < carrito.length; i++) {
        if (carrito[i].id !== productoId) {
            nuevoCarrito.push(carrito[i]);
        }
    }
    carrito = nuevoCarrito;
    renderizarCarrito();
}

// Limpiar carrito
function limpiarCarrito() {
    if (carrito.length === 0) {
        alert('El carrito ya esta vacio');
        return;
    }

    if (confirm('Esta seguro de que desea vaciar el carrito?')) {
        carrito = [];
        renderizarCarrito();
    }
}

// Simular envio de correo
function simularEnvioCorreo(producto) {
    var correo = {
        para: 'responsable@tecnochile.cl',
        asunto: 'Alerta: Producto sin stock',
        mensaje: 'El producto "' + producto.nombre + '" (ID: ' + producto.id + ') se encuentra sin stock despues de una venta.',
        fecha: new Date().toLocaleString('es-CL')
    };

    notificacionesCorreo.push(correo);
    mostrarNotificaciones();

    console.log('CORREO SIMULADO ENVIADO:');
    console.log('Para: ' + correo.para);
    console.log('Asunto: ' + correo.asunto);
    console.log('Mensaje: ' + correo.mensaje);
    console.log('Fecha: ' + correo.fecha);
    console.log('------------------------');
}

// Mostrar notificaciones
function mostrarNotificaciones() {
    if (notificacionesCorreo.length === 0) {
        document.getElementById('notificacionesCorreo').style.display = 'none';
        return;
    }

    document.getElementById('notificacionesCorreo').style.display = 'block';
    var lista = document.getElementById('listaNotificaciones');
    lista.innerHTML = '';

    for (var i = 0; i < notificacionesCorreo.length; i++) {
        var correo = notificacionesCorreo[i];
        var item = document.createElement('div');
        item.className = 'notificacion-item';
        item.innerHTML =
            '<strong>Para:</strong> ' + correo.para + '<br>' +
            '<strong>Asunto:</strong> ' + correo.asunto + '<br>' +
            '<strong>Mensaje:</strong> ' + correo.mensaje + '<br>' +
            '<strong>Fecha:</strong> ' + correo.fecha;
        lista.appendChild(item);
    }
}

// Realizar compra
function realizarCompra() {
    if (carrito.length === 0) {
        alert('El carrito esta vacio');
        return;
    }

    if (!confirm('Confirma la compra de ' + carrito.length + ' producto(s)?')) {
        return;
    }

    var productosAgotados = [];

    for (var i = 0; i < carrito.length; i++) {
        var itemCarrito = carrito[i];

        for (var j = 0; j < productos.length; j++) {
            if (productos[j].id === itemCarrito.id) {
                if (itemCarrito.cantidad > productos[j].stock) {
                    alert('Error: No hay suficiente stock de ' + productos[j].nombre);
                    return;
                }

                productos[j].stock -= itemCarrito.cantidad;

                if (productos[j].stock === 0) {
                    productosAgotados.push(productos[j]);
                }
                break;
            }
        }
    }

    for (var k = 0; k < productosAgotados.length; k++) {
        simularEnvioCorreo(productosAgotados[k]);
    }

    alert('Compra realizada exitosamente!');

    carrito = [];
    renderizarProductos();
    renderizarCarrito();
}

// Inicializar aplicacion
window.onload = function() {
    cargarProductos();
};
