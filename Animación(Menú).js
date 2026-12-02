// ==========================================
// 1. MENÚ DESPLEGABLE
// ==========================================

const menuLateral = document.getElementById("menuLateral");
const fondoMenu = document.getElementById("fondoMenu");
const btnMenu = document.getElementById("btnMenu");
const menuDesplegable = document.querySelector(".menu-desplegable");

// Abrir menú
function abrirMenu() {
    menuLateral.classList.add("activo");
    fondoMenu.classList.add("activo");
    btnMenu.classList.add("activo");
    menuDesplegable.classList.add("abierto");

    document.body.style.overflow = "hidden";
}

// Cerrar menú
function cerrarMenu() {
    menuLateral.classList.remove("activo");
    fondoMenu.classList.remove("activo");
    btnMenu.classList.remove("activo");
    menuDesplegable.classList.remove("abierto");

    document.body.style.overflow = "";
}

// Alternar entre abrir y cerrar
function toggleMenu() {
    if (menuLateral.classList.contains("activo")) {
        cerrarMenu();
    } else {
        abrirMenu();
    }
}

// OCULTAR / MOSTRAR MENÚ CON EL SCROLL

let ultimoScroll = window.scrollY;

window.addEventListener("scroll", function () {

    const scrollActual = window.scrollY;

    // Si el panel lateral está abierto, mantener visible la X
    if (menuLateral.classList.contains("activo")) {
        menuDesplegable.classList.remove("oculto");
        ultimoScroll = scrollActual;
        return;
    }

    // Si estamos en el inicio de la página, mostrar menú
    if (scrollActual <= 40) {
        menuDesplegable.classList.remove("oculto");
        ultimoScroll = scrollActual;
        return;
    }

    // Ignorar movimientos pequeños del scroll
    if (Math.abs(scrollActual - ultimoScroll) < 5) {
        return;
    }

    // Bajando: ocultar menú
    if (scrollActual > ultimoScroll) {
        menuDesplegable.classList.add("oculto");
    }

    // Subiendo: mostrar menú
    else {
        menuDesplegable.classList.remove("oculto");
    }

    ultimoScroll = scrollActual;

}, { passive: true });

// ==========================================
// 2. ANIMACIÓN DE CLIC EN BOTONES
// ==========================================

document.querySelectorAll('button').forEach(boton => {
    ['pointerdown', 'touchstart'].forEach(evento => {
        boton.addEventListener(evento, function() {
            this.classList.remove('animar-click');
            void this.offsetWidth;
            this.classList.add('animar-click');
        });
    });
});
// ==========================================
// 4. LÓGICA DEL CARRITO DE COMPRAS Y MODAL
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Cargar carrito desde localStorage o iniciar vacío
    let carrito = JSON.parse(localStorage.getItem('carrito_global')) || [];

    const btnVerCarrito = document.getElementById('btn-ver-carrito');
    const modalCarrito = document.getElementById('modal-carrito');
    const btnCerrarCarrito = document.getElementById('btn-cerrar-carrito');
    const listaCarrito = document.getElementById('lista-carrito');
    const totalPrecioSpan = document.getElementById('total-precio');
    const cantCarritoSpan = document.getElementById('cant-carrito');
    const formPedido = document.getElementById('form-pedido');

    // Guardar en localStorage y actualizar pantalla
    function actualizarCarrito() {
        localStorage.setItem('carrito_global', JSON.stringify(carrito));
        
        // Contar total de ítems (si el contador existe en el HTML actual)
        if (cantCarritoSpan) {
            const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
            cantCarritoSpan.textContent = totalItems;
        }

        // Renderizar lista en el modal (si la lista existe)
        if (listaCarrito && totalPrecioSpan) {
            listaCarrito.innerHTML = '';
            let totalGeneral = 0;

            if (carrito.length === 0) {
                listaCarrito.innerHTML = '<p>El carrito está vacío.</p>';
            } else {
                carrito.forEach((item, index) => {
                    const subtotal = item.precio * item.cantidad;
                    totalGeneral += subtotal;

                    const div = document.createElement('div');
                    div.classList.add('item-carrito');
                    div.innerHTML = `
                        <div>
                            <strong>${item.nombre}</strong><br>
                            ${item.cantidad}x Gs. ${item.precio.toLocaleString('es-PY')}
                        </div>
                        <button class="btn-eliminar" data-index="${index}">X</button>
                    `;
                    listaCarrito.appendChild(div);
                });
            }

            totalPrecioSpan.textContent = totalGeneral.toLocaleString('es-PY');
        }
    }

    // Evento: Agregar producto al carrito
    document.querySelectorAll('.btn-agregar').forEach(boton => {
        boton.addEventListener('click', () => {
            const nombre = boton.getAttribute('data-nombre');
            const precio = parseInt(boton.getAttribute('data-precio'));

            if (!nombre || isNaN(precio)) return;

            const itemExistente = carrito.find(item => item.nombre === nombre);

            if (itemExistente) {
                itemExistente.cantidad++;
            } else {
                carrito.push({ nombre, precio, cantidad: 1 });
            }

            actualizarCarrito();
           mostrarNotificacion(`${nombre} `);
        });
    });

    // Evento: Eliminar producto individual
    if (listaCarrito) {
        listaCarrito.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-eliminar')) {
                const index = e.target.getAttribute('data-index');
                carrito.splice(index, 1);
                actualizarCarrito();
            }
        });
    }

    // Abrir / Cerrar Modal
    if (btnVerCarrito && modalCarrito) {
        btnVerCarrito.addEventListener('click', () => modalCarrito.classList.remove('oculto'));
    }

    if (btnCerrarCarrito && modalCarrito) {
        btnCerrarCarrito.addEventListener('click', () => modalCarrito.classList.add('oculto'));
    }

    // Evento: Enviar Pedido a WhatsApp con validación estricta y detallada
    if (formPedido) {
        formPedido.addEventListener('submit', (e) => {
            e.preventDefault();

            const mensajeError = document.getElementById('error-pedido');

            if (carrito.length === 0) {
                if (mensajeError) {
                    mensajeError.textContent = "⚠️ Tu carrito está vacío.";
                    mensajeError.style.display = "block";
                } else {
                    alert('Tu carrito está vacío.');
                }
                return;
            }

            const nombre = document.getElementById('nombre-cliente').value.trim();
            const telefono = document.getElementById('tel-cliente').value.trim();

            // 1. Si no completa ninguno de los dos campos
            if (nombre === "" && telefono === "") {
                if (mensajeError) {
                    mensajeError.textContent = "⚠️ Completa los campos obligatorios para continuar.";
                    mensajeError.style.display = "block";
                }
                return;
            }

            // 2. Si no completa el nombre
            if (nombre === "") {
                if (mensajeError) {
                    mensajeError.textContent = "⚠️ Agrega tu nombre para continuar con el pedido.";
                    mensajeError.style.display = "block";
                }
                return;
            }

            // 3. Si no completa el número de teléfono
            if (telefono === "") {
                if (mensajeError) {
                    mensajeError.textContent = "⚠️ Agrega tu número de contacto para continuar.";
                    mensajeError.style.display = "block";
                }
                return;
            }

            // 4. Validar que el teléfono tenga exactamente 9 dígitos y sean solo números
            const regexTelefono = /^[0-9]{9}$/;
            if (!regexTelefono.test(telefono)) {
                if (mensajeError) {
                    mensajeError.textContent = "⚠️ Agrega un número válido de 9 dígitos para poder continuar.";
                    mensajeError.style.display = "block";
                }
                return;
            }

            // Si pasa todas las validaciones, ocultamos cualquier error previo
            if (mensajeError) {
                mensajeError.style.display = "none";
            }

            // Armar el mensaje para WhatsApp
            let mensaje = `*Nuevo Pedido - Global Ediciones M&E*\n\n`;
            mensaje += `*Cliente:* ${nombre}\n`;
            mensaje += `*Teléfono:* ${telefono}\n\n`;
            mensaje += `*Detalle del Pedido:*\n`;

            let total = 0;
            carrito.forEach(item => {
                const subtotal = item.precio * item.cantidad;
                total += subtotal;
                mensaje += `• ${item.cantidad}x ${item.nombre} = Gs. ${subtotal.toLocaleString('es-PY')}\n`;
            });

            mensaje += `\n*Total a pagar:* Gs. ${total.toLocaleString('es-PY')}`;

            // Número de destino en Paraguay
            const numeroWhatsApp = "595981465154"; 
            const url = `https://api.whatsapp.com/send?phone=${numeroWhatsApp}&text=${encodeURIComponent(mensaje)}`;

            // Limpiar carrito tras enviar exitosamente
            carrito = [];
            actualizarCarrito();
            if (modalCarrito) modalCarrito.classList.add('oculto');
            formPedido.reset();

            // Redirigir a WhatsApp
            window.open(url, '_blank');
        });
    }

    // Ocultar el mensaje de error automáticamente cuando el usuario empiece a escribir
    document.querySelectorAll('#nombre-cliente, #tel-cliente').forEach(input => {
        input.addEventListener('input', () => {
            const mensajeError = document.getElementById('error-pedido');
            if (mensajeError) {
                mensajeError.style.display = 'none';
            }
        });
    });

    // Inicializar al cargar la página
    actualizarCarrito();
});

// Mensaje de agregar al carrito, al realizar las compras:
function mostrarNotificacion(nombreProducto) {
  let toast = document.getElementById('toast-notificacion');
  
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-notificacion';
    toast.className = 'toast-notificacion';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `
    <div class="toast-icono">✓</div>
    <div class="toast-texto">
      <strong>${nombreProducto}</strong>
      <span>Agregado al carrito</span>
    </div>
  `;

  toast.classList.add('visible');

  setTimeout(() => {
    toast.classList.remove('visible');
  }, 1000);
}
// ==========================================
// 6.MINI MODAL OPCIONES (CATÁLOGO)
// ==========================================
function abrirModal(idModal) {
  const modal = document.getElementById(idModal);
  if (modal) {
    modal.classList.remove('oculto');
  }
}

function cerrarModal(idModal) {
  const modal = document.getElementById(idModal);
  if (modal) {
    modal.classList.add('oculto');
  }
}
// ==========================================
// 7. FILTRACIÓN DE NAVEGACIÓN
// ==========================================
// Función para mover la línea indicadora
function moverIndicador(elemento) {
  const indicador = document.querySelector('.indicador-linea');
  if (!indicador || !elemento) return;

  // Calculamos la posición y ancho exacto de la pestaña
  const posicionIzquierda = elemento.offsetLeft;
  const anchoElemento = elemento.offsetWidth;

  // Asignamos las nuevas dimensiones a la línea
  indicador.style.left = `${posicionIzquierda}px`;
  indicador.style.width = `${anchoElemento}px`;
}

// Función principal de filtrado con el desplazamiento integrado
function filtrarCatalogo(ciclo, elementoClickeado) {
  // 1. Quitar la clase active de todos los enlaces
  const enlaces = document.querySelectorAll('.navegación a');
  enlaces.forEach(enlace => enlace.classList.remove('active'));

  // 2. Activar la pestaña seleccionada
  if (elementoClickeado) {
    elementoClickeado.classList.add('active');
    // 3. Mover la línea subrayada al elemento seleccionado
    moverIndicador(elementoClickeado);
  }

  // 4. Filtrar tarjetas de productos usando tu clase correcta: .sección-producto
  const tarjetas = document.querySelectorAll('.sección-producto');
  
  tarjetas.forEach(tarjeta => {
    const cicloTarjeta = tarjeta.getAttribute('data-ciclo');

    if (ciclo === 'todos' || cicloTarjeta === ciclo) {
      tarjeta.style.display = ''; // Limpia el estilo en línea para que respete tu CSS (flex o grid)
    } else {
      tarjeta.style.display = 'none'; // Oculta la tarjeta
    }
  });
}

// Posicionar la línea en "Todos" cuando cargue la página
window.addEventListener('DOMContentLoaded', () => {
  const activoInicial = document.querySelector('.navegación a.active');
  if (activoInicial) {
    setTimeout(() => {
      moverIndicador(activoInicial);
    }, 50);
  }
});

// Reajustar la línea si se gira el celular o se cambia el tamaño de pantalla
window.addEventListener('resize', () => {
  const activoActual = document.querySelector('.navegación a.active');
  if (activoActual) {
    moverIndicador(activoActual);
  }
});



document.addEventListener("DOMContentLoaded", () => {
  // Selecciona todas las imágenes de los productos (puedes cambiar la clase según tus necesidades)
  const imagenes = document.querySelectorAll(".imagen-producto");

  imagenes.forEach((imagen) => {
    imagen.addEventListener("click", () => {
      // Opcional: Remueve el zoom de otras imágenes abiertas
      imagenes.forEach((img) => {
        if (img !== imagen) img.classList.remove("zoom");
      });

      // Alterna el efecto de acercamiento en la imagen presionada
      imagen.classList.toggle("zoom");
    });
  });
});
