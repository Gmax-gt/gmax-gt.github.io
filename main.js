document.addEventListener("DOMContentLoaded", function() {
    // Cargar productos del carrito desde localStorage
    loadCartProducts();

    // Event listener para los botones "Añadir al carrito"
    document.querySelectorAll('.btn-add-cart').forEach(button => {
        button.addEventListener('click', () => {
            const product = button.closest('.item');
            const title = product.querySelector('h5').textContent;
            const price = product.querySelector('.price').textContent;

            // Animación en el botón
            const originalText = button.innerHTML;
            button.innerHTML = '✓ ¡Agregado!';
            button.classList.add('added');
            button.disabled = true;

            // Mostrar modal de éxito
            showSuccessModal(title, price);

            // Restaurar botón después de 2 segundos
            setTimeout(() => {
                button.innerHTML = originalText;
                button.classList.remove('added');
                button.disabled = false;
            }, 2000);

            // Agregar al carrito
            addToCart(title, price);
        });
    });
    
    // Event listener para abrir y cerrar el carrito
    const btnCart = document.querySelector('.container-cart-icon');
    const containerCartProducts = document.querySelector('.container-cart-products');

    if (btnCart && containerCartProducts) {
        btnCart.addEventListener('click', () => {
            containerCartProducts.classList.toggle('hidden-cart');
        });
    }

    // Crear modal de éxito
    createSuccessModal();
    
    // Inicializar sistema de formularios
    initFormSystem();
    
    console.log('🎯 Sistema completo cargado - Sesión temporal');
});

// Variable para almacenar los productos del carrito
let allProducts = [];
// Variable para datos del usuario DURANTE LA VISITA (se pierde al recargar)
let userData = null;

// ====================== FUNCIONES DEL CARRITO (ORIGINAL) ======================

// Función para formatear números con separadores de miles
const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

// Función para mostrar los productos en el carrito
// ====================== FUNCIONES DEL CARRITO ======================

// Función para mostrar los productos en el carrito
const showCartProducts = () => {
    const rowProduct = document.querySelector('.row-product');
    const cartEmpty = document.querySelector('.cart-empty');
    const cartTotal = document.querySelector('.cart-total');
    const valorTotal = document.querySelector('.total-pagar');
    const countProducts = document.querySelector('#contador-productos');

    if (!rowProduct || !cartEmpty || !cartTotal || !valorTotal || !countProducts) return;

    // Limpiar HTML del carrito
    rowProduct.innerHTML = '';

    // Variables para calcular el total y cantidad de productos
    let total = 0;
    let totalOfProducts = 0;

    // Iterar sobre todos los productos en el carrito
    allProducts.forEach((product, index) => {
        const containerProduct = document.createElement('div');
        containerProduct.classList.add('cart-product');
        containerProduct.setAttribute('data-index', index);

        // HTML CON CONTROLES DE CANTIDAD (+ y -)
        containerProduct.innerHTML = `
            <div class="info-cart-product">
                <div class="quantity-controls">
                    <button class="btn-decrease" data-index="${index}" title="Reducir cantidad">
                        -
                    </button>
                    <span class="cantidad-producto-carrito">${product.quantity}</span>
                    <button class="btn-increase" data-index="${index}" title="Aumentar cantidad">
                        +
                    </button>
                </div>
                <p class="titulo-producto-carrito">${product.title}</p>
                <span class="precio-producto-carrito">${product.price}</span>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="icon-close" data-index="${index}" title="Eliminar producto">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
                </svg>
            </div>
        `;

        rowProduct.appendChild(containerProduct);

        // Calcular el total
        const priceString = product.price.replace('$', '').replace(/\./g, '');
        const priceNumber = parseInt(priceString) || 0;
        
        total += product.quantity * priceNumber;
        totalOfProducts += product.quantity;
    });

    // Mostrar o ocultar mensaje de carrito vacío y total
    if (allProducts.length === 0) {
        cartEmpty.classList.remove('hidden');
        rowProduct.classList.add('hidden');
        cartTotal.classList.add('hidden');
    } else {
        cartEmpty.classList.add('hidden');
        rowProduct.classList.remove('hidden');
        cartTotal.classList.remove('hidden');
    }

    // Actualizar total y cantidad de productos en el carrito
    valorTotal.textContent = `$${formatNumber(total)}`;
    countProducts.textContent = totalOfProducts;

    // Configurar eventos para los botones del carrito
    setupCartButtons();
};

// Configurar eventos para los botones del carrito
const setupCartButtons = () => {
    // Botones de eliminar
    document.querySelectorAll('.icon-close').forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            showDeleteConfirmation(index);
        });
    });
    
    // Botones de AUMENTAR cantidad (+)
    document.querySelectorAll('.btn-increase').forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            increaseQuantity(index);
        });
    });
    
    // Botones de DISMINUIR cantidad (-)
    document.querySelectorAll('.btn-decrease').forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            decreaseQuantity(index);
        });
    });
    
    // Botón vaciar carrito
    const emptyCartButton = document.querySelector('.btn-empty-cart');
    if (emptyCartButton) {
        emptyCartButton.addEventListener('click', () => {
            if (allProducts.length === 0) {
                Swal.fire({
                    title: 'Carrito vacío',
                    text: 'No hay productos para vaciar',
                    icon: 'info',
                    confirmButtonText: 'OK'
                });
                return;
            }
            
            Swal.fire({
                title: '¿Vaciar carrito?',
                text: 'Se eliminarán todos los productos del carrito',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Sí, vaciar',
                cancelButtonText: 'Cancelar'
            }).then((result) => {
                if (result.isConfirmed) {
                    allProducts = [];
                    localStorage.setItem('cartProducts', JSON.stringify(allProducts));
                    showCartProducts();
                    
                    Swal.fire(
                        '¡Vaciado!',
                        'El carrito ha sido vaciado',
                        'success'
                    );
                }
            });
        });
    }
    
    // Botón ir a pagar
    const goToPayButton = document.querySelector('.btn-go-to-pay');
    if (goToPayButton) {
        goToPayButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            // Si el carrito está vacío, mostrar mensaje
            if (allProducts.length === 0) {
                Swal.fire({
                    title: '¡Carrito vacío!',
                    text: 'Agrega productos al carrito antes de finalizar',
                    icon: 'warning',
                    confirmButtonText: 'Entendido'
                });
                return;
            }
            
            openOrderForm();
        });
    }
};

// Función para AUMENTAR cantidad
const increaseQuantity = (index) => {
    if (allProducts[index]) {
        allProducts[index].quantity += 1;
        localStorage.setItem('cartProducts', JSON.stringify(allProducts));
        showCartProducts();
    }
};

// Función para DISMINUIR cantidad
const decreaseQuantity = (index) => {
    if (allProducts[index]) {
        if (allProducts[index].quantity > 1) {
            allProducts[index].quantity -= 1;
            localStorage.setItem('cartProducts', JSON.stringify(allProducts));
            showCartProducts();
        } else {
            // Si la cantidad es 1, eliminar producto
            removeFromCart(index);
        }
    }
};

// Función para eliminar producto
const removeFromCart = (index) => {
    if (allProducts[index]) {
        const productName = allProducts[index].title;
        allProducts.splice(index, 1);
        localStorage.setItem('cartProducts', JSON.stringify(allProducts));
        showCartProducts();
        
        Swal.fire(
            'Eliminado',
            `${productName} fue eliminado del carrito`,
            'info'
        );
    }
};

// Función para mostrar confirmación de eliminación
const showDeleteConfirmation = (index) => {
    if (allProducts[index]) {
        const productName = allProducts[index].title;
        
        Swal.fire({
            title: '¿Eliminar producto?',
            text: `¿Quieres eliminar "${productName}" del carrito?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                removeFromCart(index);
            }
        });
    }
};



// Función para agregar producto al carrito
const addToCart = (title, price) => {
    // Asegurarnos de que el precio tenga el formato correcto
    let formattedPrice = price;
    if (!price.startsWith('$')) {
        formattedPrice = '$' + price;
    }
    
    // Buscar si el producto ya existe
    const existingIndex = allProducts.findIndex(product => product.title === title);
    
    if (existingIndex !== -1) {
        // Incrementar la cantidad si el producto ya está en el carrito
        allProducts[existingIndex].quantity += 1;
    } else {
        // Agregar nuevo producto al carrito
        allProducts.push({
            title: title,
            price: formattedPrice,
            quantity: 1
        });
    }

    // Guardar en localStorage
    localStorage.setItem('cartProducts', JSON.stringify(allProducts));

    // Mostrar los productos actualizados en el carrito
    showCartProducts();
};

// Función para cargar productos del carrito desde localStorage al cargar la página
const loadCartProducts = () => {
    const storedProducts = localStorage.getItem('cartProducts');
    if (storedProducts) {
        allProducts = JSON.parse(storedProducts);
        showCartProducts();
    }
};

// ====================== SISTEMA DE USUARIO (TEMPORAL) ======================

// Guardar datos del usuario TEMPORALMENTE (solo en memoria)
const saveUserData = (firstName, lastName) => {
    userData = {
        firstName: firstName,
        lastName: lastName,
        savedAt: new Date().toISOString()
    };
    
    console.log('👤 Datos guardados en memoria:', userData);
    
    // Actualizar botón
    updateLoginButton();
    
    return userData;
};

// Actualizar botón "Mi Cuenta"
const updateLoginButton = () => {
    const loginButton = document.querySelector('.login-btn');
    if (loginButton) {
        if (userData) {
            // Usuario ingresó datos en esta visita
            loginButton.innerHTML = `
                <i class="bi bi-person-check"></i>
                <span>${userData.firstName}</span>
            `;
            loginButton.title = `Hola ${userData.firstName} ${userData.lastName}`;
            loginButton.classList.add('logged-in');
        } else {
            // Sin datos aún
            loginButton.innerHTML = `
                <i class="bi bi-person"></i>
                <span>Mi Cuenta</span>
            `;
            loginButton.title = 'Ingresar datos para comprar';
            loginButton.classList.remove('logged-in');
        }
    }
};

// Pre-llenar formulario si hay datos en memoria
const prefillForm = () => {
    if (userData) {
        const firstNameInput = document.getElementById('firstName');
        const lastNameInput = document.getElementById('lastName');
        
        if (firstNameInput) firstNameInput.value = userData.firstName || '';
        if (lastNameInput) lastNameInput.value = userData.lastName || '';
    }
};

// ====================== MODAL DE ÉXITO ======================

// Crear modal de éxito
const createSuccessModal = () => {
    const modalHTML = `
    <div class="modal fade" id="successModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content text-center" style="border-radius: 50px; overflow: hidden;">
                <!-- Botón de cerrar (X) en la esquina superior derecha -->
                <button type="button" class="btn-close-modal" data-bs-dismiss="modal" aria-label="Close" style="position: absolute; top: 15px; right: 20px; background: none; border: none; font-size: 24px; color: #666; cursor: pointer; z-index: 10;">
                    ×
                </button>
                
                <div class="modal-body p-5">
                    <!-- Tick animado SIMPLE -->
                    <div class="tick-container mb-4">
                        <div class="tick-circle" style="width: 120px; height: 120px; border-radius: 50%; background: linear-gradient(135deg, #28a745, #20c997); margin: 0 auto; display: flex; align-items: center; justify-content: center;">
                            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3">
                                <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </div>
                    </div>
                    
                    <!-- Mensaje -->
                    <h3 class="text-success fw-bold mb-3">¡AGREGADO!</h3>
                    
                    <!-- Producto -->
                    <h5 class="text-dark fw-bold mb-2" id="successProductName"></h5>
                    
                    <!-- Precio -->
                    <div class="price-badge bg-success text-white d-inline-block px-4 py-2 rounded-pill mb-4">
                        <span class="h5 mb-0 fw-bold" id="successProductPrice"></span>
                    </div>
                    
                    <!-- Mensaje pequeño -->
                    <p class="text-muted">
                        ✓ Producto añadido al carrito
                    </p>
                    
                    <!-- Botón para ir al carrito -->
                    <button class="btn-go-to-cart" style="margin-top: 15px; padding: 10px 25px; background: #3498db; color: white; border: none; border-radius: 25px; font-weight: bold; cursor: pointer; transition: all 0.3s;">
                        Ver carrito
                    </button>
                </div>
            </div>
        </div>
    </div>
    `;
    
    // Agregar al body si no existe
    if (!document.getElementById('successModal')) {
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Configurar evento para el botón "Ver carrito"
        setTimeout(() => {
            const goToCartBtn = document.querySelector('.btn-go-to-cart');
            if (goToCartBtn) {
                goToCartBtn.addEventListener('click', () => {
                    const modal = bootstrap.Modal.getInstance(document.getElementById('successModal'));
                    if (modal) modal.hide();
                    
                    // Abrir el carrito
                    const containerCartProducts = document.querySelector('.container-cart-products');
                    if (containerCartProducts) {
                        containerCartProducts.classList.remove('hidden-cart');
                    }
                });
            }
            
            // Configurar evento para el botón de cerrar (X)
            const closeBtn = document.querySelector('.btn-close-modal');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    const modal = bootstrap.Modal.getInstance(document.getElementById('successModal'));
                    if (modal) modal.hide();
                });
            }
        }, 100);
    }
};

// MOSTRAR MODAL DE ÉXITO
const showSuccessModal = (productName, productPrice) => {
    // Actualizar texto del modal
    document.getElementById('successProductName').textContent = productName;
    document.getElementById('successProductPrice').textContent = productPrice;
    
    // Mostrar modal con Bootstrap
    const modalElement = document.getElementById('successModal');
    if (!modalElement) return;
    
    const modal = new bootstrap.Modal(modalElement, {
        backdrop: 'static',
        keyboard: false
    });
    
    modal.show();
    
    // Cerrar automáticamente después de 3.5 segundos
    setTimeout(() => {
        modal.hide();
    }, 3500);
};

// ====================== SISTEMA DE FORMULARIOS ======================

// Número de WhatsApp
const phoneNumber = '3517594332';

// Inicializar sistema de formularios
const initFormSystem = () => {
    console.log('🚀 Inicializando sistema de formularios...');
    
    // Configurar botón "Mi Cuenta"
    const loginButton = document.querySelector('.login-btn');
    if (loginButton) {
        loginButton.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('👤 Botón Mi Cuenta clickeado');
            
            // Siempre abrir formulario (no hay sesión persistente)
            openAccountForm();
        });
        
        // Inicializar botón
        updateLoginButton();
    }
    
    // Configurar evento del formulario de pedido
    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', handleOrderSubmit);
    }
    
    console.log('✅ Sistema de formularios inicializado');
};

// Mostrar perfil del usuario (solo datos actuales en memoria)
const showUserProfile = () => {
    if (!userData) {
        openAccountForm();
        return;
    }
    
    Swal.fire({
        title: '👤 Tus Datos',
        html: `
            <div style="text-align: center; padding: 20px;">
                <div style="font-size: 60px; color: #27ae60; margin-bottom: 20px;">
                    <i class="bi bi-person-circle"></i>
                </div>
                <h3 style="color: #2c3e50; margin-bottom: 10px;">${userData.firstName} ${userData.lastName}</h3>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 10px; margin: 20px 0;">
                    <p style="margin: 0 0 10px 0; color: #666;">
                        <i class="bi bi-info-circle-fill" style="color: #3498db; margin-right: 8px;"></i>
                        Datos guardados durante esta visita
                    </p>
                    <p style="margin: 0; color: #666; font-size: 0.9rem;">
                        Se perderán al recargar la página
                    </p>
                </div>
                <div style="margin-top: 20px;">
                    <button id="editProfileBtn" class="btn btn-outline-primary" style="margin-right: 10px;">
                        <i class="bi bi-pencil"></i> Editar datos
                    </button>
                    <button id="clearDataBtn" class="btn btn-outline-danger">
                        <i class="bi bi-trash"></i> Borrar datos
                    </button>
                </div>
            </div>
        `,
        showConfirmButton: false,
        showCloseButton: true
    }).then(() => {
        // Configurar eventos de los botones
        setTimeout(() => {
            const editBtn = document.getElementById('editProfileBtn');
            const clearBtn = document.getElementById('clearDataBtn');
            
            if (editBtn) {
                editBtn.addEventListener('click', () => {
                    Swal.close();
                    openAccountForm();
                });
            }
            
            if (clearBtn) {
                clearBtn.addEventListener('click', () => {
                    Swal.fire({
                        title: '¿Borrar datos?',
                        text: 'Se eliminarán tus datos de esta visita',
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonColor: '#d33',
                        cancelButtonColor: '#3085d6',
                        confirmButtonText: 'Sí, borrar',
                        cancelButtonText: 'Cancelar'
                    }).then((result) => {
                        if (result.isConfirmed) {
                            userData = null;
                            updateLoginButton();
                            Swal.fire(
                                '¡Datos borrados!',
                                'Tus datos han sido eliminados',
                                'success'
                            );
                        }
                    });
                });
            }
        }, 100);
    });
};

// Abrir formulario de cuenta
const openAccountForm = () => {
    console.log('📝 Abriendo formulario de cuenta...');
    
    // Abrir modal
    const modalElement = document.getElementById('orderFormModal');
    if (modalElement) {
        const modal = new bootstrap.Modal(modalElement, {
            backdrop: 'static',
            keyboard: false
        });
        
        // Cambiar título según si ya hay datos
        const modalTitle = modalElement.querySelector('.modal-title');
        if (modalTitle) {
            modalTitle.textContent = userData ? 'Editar Mis Datos' : 'Completar Información';
        }
        
        // Pre-llenar si hay datos en memoria
        prefillForm();
        
        modal.show();
        
        // Enfocar el primer input
        setTimeout(() => {
            const firstNameInput = document.getElementById('firstName');
            if (firstNameInput) {
                firstNameInput.focus();
                if (!userData) firstNameInput.select();
            }
        }, 500);
    }
};

// Abrir formulario de pedido (desde "Ir a pagar")
const openOrderForm = () => {
    console.log('🛒 Abriendo formulario de pedido...');
    
    // Si el carrito está vacío, mostrar mensaje
    if (allProducts.length === 0) {
        Swal.fire({
            title: '¡Carrito vacío! 🛒',
            html: `
                <div style="text-align: center;">
                    <div style="font-size: 60px; color: #f39c12; margin-bottom: 20px;">
                        <i class="bi bi-cart-x"></i>
                    </div>
                    <p style="font-size: 18px; margin-bottom: 20px;">
                        Agrega productos al carrito antes de finalizar
                    </p>
                </div>
            `,
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#3498db'
        });
        return false;
    }
    
    // Verificar si el usuario ya ingresó datos EN ESTA VISITA
    if (!userData) {
        // Mostrar mensaje y abrir formulario
        Swal.fire({
            title: '📝 Información requerida',
            html: `
                <div style="text-align: center;">
                    <div style="font-size: 50px; color: #3498db; margin-bottom: 20px;">
                        <i class="bi bi-person-plus"></i>
                    </div>
                    <p style="font-size: 16px; color: #2c3e50; margin-bottom: 20px;">
                        Para realizar tu pedido necesitamos tus datos.<br>
                        <small>(Solo para esta compra)</small>
                    </p>
                </div>
            `,
            showCancelButton: false,
            confirmButtonText: 'Continuar',
            confirmButtonColor: '#27ae60'
        }).then(() => {
            // Abrir formulario
            openAccountForm();
        });
    } else {
        // Usuario ya ingresó datos EN ESTA VISITA, ir directo a WhatsApp
        processOrder();
    }
    
    return true;
};

// ====================== PROCESAMIENTO DE PEDIDOS ======================

// Calcular total
const calculateTotal = () => {
    let total = 0;
    allProducts.forEach(product => {
        const priceString = product.price.replace('$', '').replace(/\./g, '');
        const priceNumber = parseInt(priceString) || 0;
        total += product.quantity * priceNumber;
    });
    return formatNumber(total);
};

// Generar mensaje de WhatsApp
const generateWhatsAppMessage = (firstName, lastName) => {
    const cleanName = (str) => {
        return str
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^\w\s]/gi, '');
    };
    
    const cleanFirstName = cleanName(firstName);
    const cleanLastName = cleanName(lastName);
    
    let message = `*PEDIDO YerbAAYOK*\n\n`;
    message += `*Cliente:* ${cleanFirstName} ${cleanLastName}\n`;
    message += `*Fecha:* ${new Date().toLocaleDateString('es-AR')}\n`;
    message += `*Hora:* ${new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}\n\n`;
    
    if (allProducts.length === 0) {
        message += `*Consulta/Contacto*\n`;
        message += `"Hola! Me gustaría consultar sobre sus productos."`;
    } else {
        message += `*Detalle del pedido:*\n`;
        
        let total = 0;
        allProducts.forEach((product, index) => {
            const priceString = product.price.replace('$', '').replace(/\./g, '');
            const priceNumber = parseInt(priceString) || 0;
            const productTotal = product.quantity * priceNumber;
            total += productTotal;
            
            message += `${index + 1}. ${product.title}\n`;
            message += `   Cantidad: ${product.quantity}\n`;
            message += `   Precio: ${product.price}\n`;
            message += `   Subtotal: $${formatNumber(productTotal)}\n\n`;
        });
        
        message += `*RESUMEN:*\n`;
        message += `Total productos: ${allProducts.length}\n`;
        message += `*TOTAL: $${formatNumber(total)}*\n\n`;
        
        message += `"Hola! Quiero realizar este pedido. ¿Podrían indicarme las opciones de envío y pago disponibles?"`;
    }
    
    return encodeURIComponent(message);
};

// Procesar pedido (abrir WhatsApp)
const processOrder = () => {
    if (!userData) {
        console.error('❌ No hay datos de usuario');
        openAccountForm(); // Volver a pedir datos
        return;
    }
    
    console.log('📤 Procesando pedido...');
    
    const message = generateWhatsAppMessage(userData.firstName, userData.lastName);
    const whatsappLink = `https://wa.me/54${phoneNumber}?text=${message}`;
    
    // Mostrar confirmación antes de abrir WhatsApp
    Swal.fire({
        title: '✅ ¡Pedido Listo!',
        html: `
            <div style="text-align: center;">
                <div style="font-size: 80px; color: #25D366; margin-bottom: 20px;">
                    <i class="bi bi-whatsapp"></i>
                </div>
                <h3 style="color: #2c3e50; margin-bottom: 15px;">${userData.firstName} ${userData.lastName}</h3>
                <div style="background: #f8f9fa; 
                        padding: 15px; 
                        border-radius: 10px; 
                        margin: 20px 0;">
                    <p style="margin: 0 0 10px 0; font-weight: bold; color: #27ae60;">
                        Se abrirá WhatsApp automáticamente
                    </p>
                    <p style="margin: 0; color: #666; font-size: 14px;">
                        Productos: ${allProducts.length} | Total: $${calculateTotal()}
                    </p>
                </div>
            </div>
        `,
        showCancelButton: true,
        confirmButtonText: 'Abrir WhatsApp',
        confirmButtonColor: '#25D366',
        cancelButtonText: 'Cancelar',
        cancelButtonColor: '#95a5a6',
        reverseButtons: true
    }).then((result) => {
        if (result.isConfirmed) {
            // Abrir WhatsApp
            window.open(whatsappLink, '_blank');
            
            // Mostrar mensaje de éxito
            Swal.fire({
                title: '¡Redirigiendo!',
                text: 'WhatsApp se ha abierto con tu pedido',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false
            });
            
            // Limpiar carrito después de enviar
            setTimeout(() => {
                allProducts = [];
                localStorage.removeItem('cartProducts');
                showCartProducts();
            }, 1000);
        }
    });
};

// Manejar envío del formulario
const handleOrderSubmit = (e) => {
    e.preventDefault();
    console.log('📝 Enviando formulario...');
    
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const submitBtn = document.querySelector('.btn-submit-premium');
    
    // Validación simple
    if (!firstName || !lastName) {
        Swal.fire({
            icon: 'warning',
            title: '⚠️ Campos requeridos',
            text: 'Por favor completa tu nombre y apellido',
            confirmButtonColor: '#4CAF50'
        });
        return;
    }
    
    // Animación en el botón
    if (submitBtn) {
        const originalHtml = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            <span class="btn-text">Guardando...</span>
            <div class="spinner-border spinner-border-sm" role="status">
                <span class="visually-hidden">Cargando...</span>
            </div>
        `;
    }
    
    // Guardar datos del usuario EN MEMORIA (no en localStorage)
    saveUserData(firstName, lastName);
    
    // Cerrar modal
    const modalElement = document.getElementById('orderFormModal');
    if (modalElement) {
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
            modal.hide();
        }
    }
    
    // Restaurar botón
    setTimeout(() => {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `
                <span class="btn-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 2L11 13"></path>
                        <path d="M22 2l-7 20-4-9-9-4 20-7z"></path>
                    </svg>
                </span>
                <span class="btn-text">Enviar Pedido</span>
                <span class="btn-arrow">→</span>
            `;
        }
        
        // Mostrar mensaje de éxito
        Swal.fire({
            title: '✅ ¡Datos guardados!',
            html: `
                <div style="text-align: center;">
                    <div style="font-size: 60px; color: #27ae60; margin-bottom: 20px;">
                        <i class="bi bi-check-circle"></i>
                    </div>
                    <h3 style="color: #2c3e50; margin-bottom: 15px;">${firstName} ${lastName}</h3>
                    <p style="color: #666; font-size: 16px;">
                        Tus datos han sido guardados para esta visita.
                    </p>
                    ${allProducts.length > 0 ? `
                        <div style="margin-top: 20px;">
                            <button id="continueOrderBtn" class="btn btn-success" style="padding: 10px 30px;">
                                <i class="bi bi-cart-check"></i> Continuar con el pedido
                            </button>
                        </div>
                    ` : ''}
                </div>
            `,
            showConfirmButton: false,
            showCloseButton: true
        }).then(() => {
            // Configurar botón para continuar con el pedido
            setTimeout(() => {
                const continueBtn = document.getElementById('continueOrderBtn');
                if (continueBtn) {
                    continueBtn.addEventListener('click', () => {
                        Swal.close();
                        processOrder();
                    });
                }
            }, 100);
        });
    }, 1000);
};

// ====================== VALIDACIONES MEJORADAS ======================

// Patrones de validación
const validationPatterns = {
    email: /^[a-zA-Z0-9._%+-]+@(gmail\.com|hotmail\.com|yahoo\.com|outlook\.com|icloud\.com|live\.com|yahoo\.es|gmail\.es|hotmail\.es|outlook\.es)$/i,
    phone: /^[0-9]{10,15}$/,
    name: /^[a-zA-ZÁÉÍÓÚáéíóúÑñ\s]{2,50}$/
};

// Función para validar formulario en tiempo real
const setupRealTimeValidation = () => {
    const inputs = document.querySelectorAll('#orderForm input');
    
    inputs.forEach(input => {
        // Validar al perder el foco
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        // Validar mientras escribe
        input.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
};

// Validar un campo específico
const validateField = (input) => {
    const value = input.value.trim();
    const fieldName = input.id;
    const errorElement = document.getElementById(`${fieldName}Error`);
    
    // Limpiar estados previos
    input.classList.remove('error', 'valid');
    
    // Validar según el campo
    let isValid = true;
    let errorMessage = '';
    
    switch(fieldName) {
        case 'firstName':
        case 'lastName':
            if (!value) {
                isValid = false;
                errorMessage = 'Este campo es requerido';
            } else if (!validationPatterns.name.test(value)) {
                isValid = false;
                errorMessage = 'Solo letras y espacios (2-50 caracteres)';
            }
            break;
            
        case 'email':
            if (!value) {
                isValid = false;
                errorMessage = 'El email es requerido';
            } else if (!validationPatterns.email.test(value)) {
                isValid = false;
                errorMessage = 'Email inválido. Usa @gmail.com, @hotmail.com, etc.';
            }
            break;
            
        case 'phone':
            const cleanPhone = value.replace(/\D/g, '');
            if (!cleanPhone) {
                isValid = false;
                errorMessage = 'El teléfono es requerido';
            } else if (!validationPatterns.phone.test(cleanPhone)) {
                isValid = false;
                errorMessage = 'Teléfono inválido (10-15 dígitos)';
            }
            break;
            
        case 'address':
            // Dirección es opcional
            if (value && value.length < 5) {
                isValid = false;
                errorMessage = 'Dirección muy corta (mínimo 5 caracteres)';
            }
            break;
    }
    
    // Mostrar/ocultar error
    if (!isValid) {
        input.classList.add('error');
        if (errorElement) {
            errorElement.textContent = errorMessage;
            errorElement.classList.add('show');
        }
    } else if (value) {
        input.classList.add('valid');
        if (errorElement) {
            errorElement.classList.remove('show');
        }
    }
    
    return isValid;
};

// Limpiar error de un campo
const clearFieldError = (input) => {
    const fieldName = input.id;
    const errorElement = document.getElementById(`${fieldName}Error`);
    
    input.classList.remove('error');
    if (errorElement) {
        errorElement.classList.remove('show');
    }
};

// Validar todo el formulario
const validateForm = () => {
    let isValid = true;
    const requiredFields = ['firstName', 'lastName', 'email', 'phone'];
    
    requiredFields.forEach(fieldId => {
        const input = document.getElementById(fieldId);
        if (!validateField(input)) {
            isValid = false;
        }
    });
    
    // Validar dirección si tiene valor
    const addressInput = document.getElementById('address');
    if (addressInput.value.trim()) {
        validateField(addressInput);
    }
    
    return isValid;
};

// ====================== MANEJAR ENVÍO DEL FORMULARIO MEJORADO ======================

const handleOrderSubmit = (e) => {
    e.preventDefault();
    console.log('📝 Validando formulario...');
    
    // Validar formulario
    if (!validateForm()) {
        Swal.fire({
            icon: 'warning',
            title: '⚠️ Verifica los datos',
            text: 'Hay errores en el formulario. Corrígelos antes de continuar.',
            confirmButtonColor: '#27ae60',
            confirmButtonText: 'Entendido'
        });
        return;
    }
    
    // Obtener valores
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const phone = document.getElementById('phone').value.replace(/\D/g, '');
    const email = document.getElementById('email').value.trim().toLowerCase();
    const address = document.getElementById('address').value.trim();
    const submitBtn = document.querySelector('#orderForm button[type="submit"]');
    
    // Animación del botón
    if (submitBtn) {
        const originalHtml = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
            Guardando...
        `;
        
        // Efecto de carga
        submitBtn.style.opacity = '0.8';
    }
    
    // Guardar datos del usuario
    saveUserData({
        firstName: firstName,
        lastName: lastName,
        phone: phone,
        email: email,
        address: address
    });
    
    // Cerrar modal CORRECTAMENTE
    const modalElement = document.getElementById('orderFormModal');
    if (modalElement) {
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
            modal.hide();
            
            // Limpiar el modal-backdrop manualmente
            setTimeout(() => {
                const backdrop = document.querySelector('.modal-backdrop');
                if (backdrop) {
                    backdrop.remove();
                }
                document.body.classList.remove('modal-open');
                document.body.style.overflow = 'auto';
            }, 300);
        }
    }
    
    // Restaurar botón después de 1 segundo
    setTimeout(() => {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `
                <i class="bi bi-person-check"></i> Iniciar Sesión
            `;
            submitBtn.style.opacity = '1';
        }
        
        // Mostrar mensaje de éxito con efecto
        Swal.fire({
            title: '🎉 ¡Sesión iniciada!',
            html: `
                <div style="text-align: center; padding: 10px;">
                    <div style="font-size: 70px; color: #27ae60; margin-bottom: 15px;">
                        <i class="bi bi-check-circle-fill"></i>
                    </div>
                    <h3 style="color: #2c3e50; margin-bottom: 10px;">¡Hola ${firstName}!</h3>
                    <p style="color: #666; font-size: 16px; margin-bottom: 20px;">
                        Tu sesión ha sido iniciada correctamente.
                    </p>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 10px; margin-top: 15px;">
                        <p style="color: #888; font-size: 14px; margin: 0;">
                            <i class="bi bi-cart-check" style="color: #27ae60;"></i>
                            Ahora puedes proceder con tu compra
                        </p>
                    </div>
                </div>
            `,
            showConfirmButton: true,
            confirmButtonText: 'Continuar comprando',
            confirmButtonColor: '#27ae60',
            timer: 4000,
            timerProgressBar: true,
            allowOutsideClick: false
        });
        
    }, 1000);
};

// ====================== INICIALIZAR SISTEMA ======================

const initFormSystem = () => {
    console.log('🚀 Inicializando sistema de sesión...');
    
    // Configurar botón "Iniciar Sesión"
    const loginButton = document.querySelector('.login-btn');
    if (loginButton) {
        // Inicializar texto
        loginButton.innerHTML = `
            <i class="bi bi-person"></i>
            <span>Iniciar Sesión</span>
        `;
        
        loginButton.addEventListener('click', (e) => {
            e.preventDefault();
            
            if (userData) {
                // Si ya inició sesión, mostrar perfil
                showUserProfile();
            } else {
                // Si no ha iniciado sesión, abrir formulario
                openAccountForm();
            }
        });
        
        // Inicializar botón
        updateLoginButton();
    }
    
    // Configurar formulario
    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', handleOrderSubmit);
        
        // Configurar validación en tiempo real
        setTimeout(() => {
            setupRealTimeValidation();
        }, 500);
    }
    
    // Configurar eventos del modal
    const modalElement = document.getElementById('orderFormModal');
    if (modalElement) {
        // Cruz blanca personalizada
        const closeBtn = modalElement.querySelector('.btn-close-custom');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                const modal = bootstrap.Modal.getInstance(modalElement);
                if (modal) {
                    modal.hide();
                    
                    // Limpiar backdrop
                    setTimeout(() => {
                        const backdrop = document.querySelector('.modal-backdrop');
                        if (backdrop) {
                            backdrop.remove();
                        }
                        document.body.classList.remove('modal-open');
                        document.body.style.overflow = 'auto';
                    }, 300);
                }
            });
        }
        
        // Limpiar formulario al abrir
        modalElement.addEventListener('show.bs.modal', function () {
            if (!userData) {
                document.getElementById('orderForm').reset();
            }
        });
        
        // Asegurar cierre limpio
        modalElement.addEventListener('hidden.bs.modal', function () {
            document.body.style.overflow = 'auto';
            document.body.style.paddingRight = '0';
        });
    }
    
    console.log('✅ Sistema de sesión inicializado');
};