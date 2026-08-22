// ============================================
// SISTEMA DE CARRITO CON LOCALSTORAGE
// ============================================

let carrito = [];
const STORAGE_KEY = 'gorditas_carrito';
const CART_MODAL = document.getElementById('cartModal');

// Cargar carrito del localStorage al iniciar
function cargarCarritoDelStorage() {
    const carritoGuardado = localStorage.getItem(STORAGE_KEY);
    if (carritoGuardado) {
        carrito = JSON.parse(carritoGuardado);
        renderCarrito();
    }
}

// Guardar carrito en localStorage
function guardarCarritoEnStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
}

// ============================================
// UTILIDADES DE PRECIOS
// ============================================

function parsePrice(value) {
    return Number(String(value).replace(/[^0-9]/g, '')) || 0;
}

function formatearPrecio(valor) {
    return new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        maximumFractionDigits: 0
    }).format(valor);
}

// ============================================
// SISTEMA DE NOTIFICACIONES (TOAST)
// ============================================

function mostrarNotificacion(mensaje, tipo = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    toastMessage.textContent = mensaje;
    toast.classList.remove('success', 'warning', 'error');
    toast.classList.add(tipo, 'show');

    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ============================================
// DIÁLOGO DE CONFIRMACIÓN PERSONALIZADO
// ============================================

function mostrarDialogoConfirmacion(titulo, mensaje, callback) {
    // Crear el HTML del diálogo
    const dialogoHTML = `
        <div class="dialogo-fondo" id="dialogoFondo">
            <div class="dialogo-contenedor">
                <div class="dialogo-header">
                    <h3>${titulo}</h3>
                </div>
                <div class="dialogo-body">
                    <p>${mensaje}</p>
                </div>
                <div class="dialogo-footer">
                    <button class="dialogo-btn dialogo-cancelar" id="btnCancelar">No</button>
                    <button class="dialogo-btn dialogo-confirmar" id="btnConfirmar">Sí</button>
                </div>
            </div>
        </div>
    `;

    // Insertar el diálogo en el DOM
    document.body.insertAdjacentHTML('beforeend', dialogoHTML);

    // Obtener referencias a los elementos
    const fondo = document.getElementById('dialogoFondo');
    const btnConfirmar = document.getElementById('btnConfirmar');
    const btnCancelar = document.getElementById('btnCancelar');

    // Función para cerrar el diálogo
    const cerrarDialogo = () => {
        fondo.classList.add('cerrando');
        setTimeout(() => {
            fondo.remove();
        }, 300);
    };

    // Eventos de los botones
    btnConfirmar.addEventListener('click', () => {
        callback();
        cerrarDialogo();
    });

    btnCancelar.addEventListener('click', cerrarDialogo);

    // Cerrar al hacer click fuera del diálogo
    fondo.addEventListener('click', (e) => {
        if (e.target === fondo) {
            cerrarDialogo();
        }
    });

    // Tecla ESC para cerrar
    const handleKeydown = (e) => {
        if (e.key === 'Escape') {
            cerrarDialogo();
            document.removeEventListener('keydown', handleKeydown);
        }
    };
    document.addEventListener('keydown', handleKeydown);

    // Animar entrada
    setTimeout(() => {
        fondo.classList.add('mostrado');
    }, 10);
}

// ============================================
// FUNCIONES DEL CARRITO
// ============================================

function agregarAlCarrito(button) {
    const nombre = button.dataset.product;
    const precio = parsePrice(button.dataset.price);
    const existente = carrito.find(item => item.producto === nombre);

    if (existente) {
        existente.cantidad += 1;
    } else {
        carrito.push({ producto: nombre, precio, cantidad: 1 });
    }

    mostrarNotificacion(`✓ ${nombre} agregado al carrito`);
    guardarCarritoEnStorage();
    renderCarrito();

    // Animación del botón
    button.style.transform = 'scale(0.95)';
    setTimeout(() => {
        button.style.transform = 'scale(1)';
    }, 100);
}

function cambiarCantidad(producto, delta) {
    const item = carrito.find(entry => entry.producto === producto);

    if (!item) return;

    item.cantidad += delta;

    if (item.cantidad <= 0) {
        const index = carrito.findIndex(entry => entry.producto === producto);
        if (index !== -1) carrito.splice(index, 1);
        mostrarNotificacion(`✓ Producto removido del carrito`);
    }

    guardarCarritoEnStorage();
    renderCarrito();
}

function eliminarDelCarrito(button) {
    const nombre = button.dataset.product;
    const index = carrito.findIndex(item => item.producto === nombre);

    if (index !== -1) {
        carrito.splice(index, 1);
        mostrarNotificacion(`✓ ${nombre} removido del carrito`);
        guardasCarritoEnStorage();
        renderCarrito();
    }
}

function vaciarCarrito() {
    if (carrito.length === 0) {
        mostrarNotificacion('El carrito ya está vacío', 'warning');
        return;
    }

    mostrarDialogoConfirmacion(
        '¿Vaciar carrito?',
        '¿Estás seguro de que deseas eliminar todos los productos?',
        () => {
            carrito = [];
            guardarCarritoEnStorage();
            renderCarrito();
            mostrarNotificacion('✓ Carrito vaciado');
        }
    );
}

function renderCarrito() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const cartBadge = document.getElementById('cartBadge');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const clearCartBtn = document.getElementById('clearCartBtn');
    
    const totalCantidad = carrito.reduce((sum, item) => sum + item.cantidad, 0);

    // Actualizar badge
    cartBadge.textContent = totalCantidad;

    // Carrito vacío
    if (carrito.length === 0) {
        cartItems.innerHTML = '<li class="empty-cart">Tu carrito está vacío. ¡Agrega productos!</li>';
        cartTotal.textContent = '$ 0';
        checkoutBtn.disabled = true;
        clearCartBtn.disabled = true;
        return;
    }

    // Renderizar items
    cartItems.innerHTML = carrito.map(item => `
        <li class="cart-item">
            <div class="cart-item-info">
                <span class="cart-product">${item.producto}</span>
                <span class="cart-unit-price">${formatearPrecio(item.precio)} c/u</span>
            </div>
            <div class="qty-box">
                <button class="qty-btn" type="button" aria-label="Disminuir cantidad" onclick="cambiarCantidad('${item.producto}', -1)">−</button>
                <span class="qty-value">${item.cantidad}</span>
                <button class="qty-btn" type="button" aria-label="Aumentar cantidad" onclick="cambiarCantidad('${item.producto}', 1)">+</button>
            </div>
            <span class="cart-price">${formatearPrecio(item.precio * item.cantidad)}</span>
            <button class="remove-item" type="button" data-product="${item.producto}" onclick="eliminarDelCarrito(this)" aria-label="Quitar producto">✕</button>
        </li>
    `).join('');

    // Actualizar total
    const total = carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
    cartTotal.textContent = formatearPrecio(total);

    // Habilitar botones
    checkoutBtn.disabled = false;
    clearCartBtn.disabled = false;
}

function enviarCarrito() {
    if (carrito.length === 0) {
        mostrarNotificacion('⚠️ Agrega productos antes de hacer tu pedido', 'warning');
        return;
    }

    const total = carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
    const detalle = carrito
        .map(item => `${item.cantidad}x ${item.producto} - ${formatearPrecio(item.precio * item.cantidad)}`)
        .join('\n');
    
    const mensaje = encodeURIComponent(
        `🎂 *Nuevo Pedido desde Gorditas Dulces*\n\n${detalle}\n\n💰 *Total: ${formatearPrecio(total)}*\n\n¿Cuál es tu dirección de entrega?`
    );
    
    window.open(`https://wa.me/56957770010?text=${mensaje}`, '_blank');
    
    // Cerrar modal y vaciar carrito
    cerrarCarroModal();
    carrito = [];
    guardarCarritoEnStorage();
    renderCarrito();
    mostrarNotificacion('✓ Pedido enviado a WhatsApp');
}

// ============================================
// GESTIÓN DEL MODAL DEL CARRITO
// ============================================

function abrirCarroModal() {
    CART_MODAL.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function cerrarCarroModal() {
    CART_MODAL.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// ============================================
// FILTRADO DE PRODUCTOS
// ============================================

function inicializarFiltros() {
    const filterButtons = document.querySelectorAll('.filter-btn');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const filter = button.dataset.filter;

            // Actualizar botones activos
            filterButtons.forEach(btn => {
                btn.classList.toggle('active', btn === button);
            });

            // Filtrar tarjetas
            const cards = document.querySelectorAll('.catalog-grid .product-card');
            cards.forEach(card => {
                const shouldShow = filter === 'todos' || card.dataset.category === filter;
                card.style.display = shouldShow ? 'flex' : 'none';

                // Animación de aparición
                if (shouldShow) {
                    card.style.animation = 'fadeInUp 0.3s ease-out';
                }
            });
        });
    });
}

// ============================================
// NAVEGACIÓN SUAVE
// ============================================

function inicializarNavegacion() {
    const navLinks = document.querySelectorAll('.nav-link');
    const navMenu = document.getElementById('navMenu');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');

    // Toggle menu móvil
    mobileMenuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });

    // Cerrar menú al hacer click en un enlace
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });

    // Navegación suave
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#' && document.querySelector(href)) {
                e.preventDefault();
                document.querySelector(href).scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ============================================
// ANIMACIONES EN SCROLL
// ============================================

function inicializarAnimacionesScroll() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observar elementos
    document.querySelectorAll('.product-card, .testimonial-card, .contact-card, .feature-item').forEach(el => {
        observer.observe(el);
    });
}

// ============================================
// NAVBAR STICKY CON EFECTO SCROLL
// ============================================

function inicializarNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    let lastScrollTop = 0;

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;

        if (scrollTop > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScrollTop = scrollTop;
    });
}

// ============================================
// EVENT LISTENERS
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Cargar carrito desde storage
    cargarCarritoDelStorage();

    // Inicializar componentes
    inicializarFiltros();
    inicializarNavegacion();
    inicializarAnimacionesScroll();
    inicializarNavbarScroll();

    // Event listeners del carrito
    const cartBtn = document.getElementById('cartBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');

    cartBtn.addEventListener('click', abrirCarroModal);
    closeCartBtn.addEventListener('click', cerrarCarroModal);

    // Cerrar modal al hacer click fuera
    CART_MODAL.addEventListener('click', (e) => {
        if (e.target === CART_MODAL) {
            cerrarCarroModal();
        }
    });

    // Tecla ESC para cerrar modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            cerrarCarroModal();
        }
    });

    // Renderizar carrito al cargar
    renderCarrito();
});

// ============================================
// UTILITARIOS ADICIONALES
// ============================================

// Función auxiliar para guardar el carrito (corrige el typo)
function guardasCarritoEnStorage() {
    guardarCarritoEnStorage();
}

// Verificar soporte de localStorage
if (typeof(Storage) === "undefined") {
    console.warn("localStorage no está disponible. El carrito no será persistente.");
}