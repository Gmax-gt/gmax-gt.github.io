document.addEventListener("DOMContentLoaded", function() {
    console.log("🟢 Script productos.js cargado");
    
    // PRIMERO: Cargar productos desde CSV
    loadProductsFromCSV();
    
    // SEGUNDO: Configurar carrito
    setupCartForProducts();
    
    // Crear modal
    createSuccessModal();
});

const setupCartForProducts = () => {
    // Cargar carrito existente
    const storedProducts = localStorage.getItem('cartProducts');
    if (storedProducts) {
        window.allProducts = JSON.parse(storedProducts);
        showCartProducts();
    } else {
        window.allProducts = [];
    }
    
    // Configurar eventos del carrito
    const btnCart = document.querySelector('.container-cart-icon');
    const containerCartProducts = document.querySelector('.container-cart-products');
    
    if (btnCart && containerCartProducts) {
        btnCart.addEventListener('click', () => {
            containerCartProducts.classList.toggle('hidden-cart');
        });
    }
    
    // Botón vaciar carrito
    const emptyCartButton = document.querySelector('.btn-empty-cart');
    if (emptyCartButton) {
        emptyCartButton.addEventListener('click', () => {
            window.allProducts = [];
            localStorage.setItem('cartProducts', JSON.stringify(window.allProducts));
            showCartProducts();
        });
    }
    
    // Botón ir a pagar
    const goToPayButton = document.querySelector('.btn-go-to-pay');
    if (goToPayButton) {
        goToPayButton.addEventListener('click', () => {
            window.location.href = 'formulario.html';
        });
    }
}
const loadProductsFromCSV = () => {
    fetch('productos.csv')
        .then(response => {
            if (!response.ok) throw new Error('Error cargando CSV');
            return response.text();
        })
        .then(data => processCSVData(data))
        .catch(error => {
            console.error("Error cargando CSV:", error);
            loadFallbackProducts();
        });
};

const processCSVData = (csvText) => {
    const rows = csvText.split('\n').filter(row => row.trim() !== '');
    
    if (rows.length < 2) {
        loadFallbackProducts();
        return;
    }
    
    const products = [];
    
    for (let i = 1; i < rows.length; i++) {
        const cols = rows[i].split(',').map(col => col.trim());
        
        if (cols.length >= 5) {
            // IMPORTANTE: Ahora formateamos el precio con puntos
            const precioNumero = parseInt(cols[2]) || 0;
            const precioFormateado = formatNumber(precioNumero);
            
            const product = {
                nombre: cols[1] || "Producto sin nombre",
                precio: "$" + precioFormateado, // Formateado con puntos
                imagen: cols[3] || "",
                peso: cols[4] || "500g"
            };
            products.push(product);
        }
    }
    
    if (products.length === 0) {
        loadFallbackProducts();
        return;
    }
    
    displayProducts(products);
};

const loadFallbackProducts = () => {
    const fallbackProducts = [
        {
            nombre: "Yerba Canarias Clasica",
            precio: "$6.000", // Ya formateado con puntos
            imagen: "imagenes/yerba-mate-canarias-500g.v636946333893674250.webp",
            peso: "500g"
        },
        {
            nombre: "Yerba Baldo tradicional", 
            precio: "$10.500", // Ya formateado con puntos
            imagen: "imagenes/yerba-baldo.png",
            peso: "1 kg"
        }
    ];
    
    displayProducts(fallbackProducts);
};

const displayProducts = (products) => {
    const container = document.querySelector('.container-items');
    if (!container) return;
    
    container.innerHTML = '';
    
    products.forEach(producto => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'item';
        
        itemDiv.innerHTML = `
            <figure class="img-container">
                <img src="${producto.imagen}" 
                     alt="${producto.nombre}" 
                     class="producto-img"
                     onerror="this.onerror=null; this.src='https://via.placeholder.com/200x200/e0e0e0/333333?text=Imagen'">
            </figure>
            <div class="info-product">
                <h5>${producto.nombre}</h5>
                <p class="peso">${producto.peso}</p>
                <p class="price">${producto.precio}</p>
                <button class="btn-add-cart">
                    Añadir al carrito
                </button>
            </div>
        `;
        
        container.appendChild(itemDiv);
    });
    
    // Configurar eventos para los botones recién creados
    setTimeout(() => setupProductButtons(), 100);
};

const setupProductButtons = () => {
    const buttons = document.querySelectorAll('.btn-add-cart');
    
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            const product = this.closest('.item');
            const title = product.querySelector('h5').textContent;
            const price = product.querySelector('.price').textContent;
            
            // Animación en el botón
            const originalText = this.innerHTML;
            this.innerHTML = '✓ ¡Agregado!';
            this.classList.add('added');
            this.disabled = true;
            
            // Mostrar modal
            showSuccessModal(title, price);
            
            // Restaurar botón después de 2 segundos
            setTimeout(() => {
                this.innerHTML = originalText;
                this.classList.remove('added');
                this.disabled = false;
            }, 2000);
            
            // Agregar al carrito
            addProductToCart(title, price);
        });
    });
};

const addProductToCart = (title, price) => {
    // El precio ya viene formateado con puntos desde displayProducts
    let formattedPrice = price;
    if (!price.startsWith('$')) {
        formattedPrice = '$' + price;
    }
    
    const exists = window.allProducts.some(product => product.title === title);
    
    if (exists) {
        window.allProducts = window.allProducts.map(product => {
            if (product.title === title) {
                return { ...product, quantity: product.quantity + 1 };
            } else {
                return product;
            }
        });
    } else {
        window.allProducts.push({
            title: title,
            price: formattedPrice, // Ya está con puntos
            quantity: 1
        });
    }
    
    localStorage.setItem('cartProducts', JSON.stringify(window.allProducts));
    
    // Actualizar carrito visible
    showCartProducts();
};

const showCartProducts = () => {
    const rowProduct = document.querySelector('.row-product');
    const cartEmpty = document.querySelector('.cart-empty');
    const cartTotal = document.querySelector('.cart-total');
    const valorTotal = document.querySelector('.total-pagar');
    const countProducts = document.querySelector('#contador-productos');
    
    if (!rowProduct || !cartEmpty || !cartTotal || !valorTotal || !countProducts) return;
    
    rowProduct.innerHTML = '';
    
    let total = 0;
    let totalOfProducts = 0;
    
    window.allProducts.forEach((product, index) => {
        const containerProduct = document.createElement('div');
        containerProduct.classList.add('cart-product');
        
        containerProduct.innerHTML = `
            <div class="info-cart-product">
                <div class="quantity-controls">
                    <button class="btn-decrease" data-index="${index}">-</button>
                    <span class="cantidad-producto-carrito">${product.quantity}</span>
                    <button class="btn-increase" data-index="${index}">+</button>
                </div>
                <p class="titulo-producto-carrito">${product.title}</p>
                <span class="precio-producto-carrito">${product.price}</span>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="icon-close" data-index="${index}">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
        `;
        
        rowProduct.appendChild(containerProduct);
        
        // CALCULO CORREGIDO:
        // Quitar $ y puntos para calcular
        const cleanPrice = product.price.replace('$', '').replace(/\./g, '');
        const priceNumber = parseInt(cleanPrice) || 0;
        
        total += product.quantity * priceNumber;
        totalOfProducts += product.quantity;
    });
    
    if (window.allProducts.length === 0) {
        cartEmpty.classList.remove('hidden');
        rowProduct.classList.add('hidden');
        cartTotal.classList.add('hidden');
    } else {
        cartEmpty.classList.add('hidden');
        rowProduct.classList.remove('hidden');
        cartTotal.classList.remove('hidden');
    }
    
    // Formatear el total con puntos
    valorTotal.textContent = `$${formatNumber(total)}`;
    countProducts.textContent = totalOfProducts;
    
    // Configurar eventos para los botones del carrito
    setupCartButtons();
};
// FUNCIÓN CLAVE: Formatear números con puntos
const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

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
    
    setTimeout(() => {
        modal.hide();
    }, 3000);
};

// Configurar eventos para los botones del carrito
const setupCartButtons = () => {
    // Botones de aumentar cantidad
    document.querySelectorAll('.btn-increase').forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            increaseQuantity(index);
        });
    });

    // Botones de disminuir cantidad
    document.querySelectorAll('.btn-decrease').forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            decreaseQuantity(index);
        });
    });

    // Botones de eliminar
    document.querySelectorAll('.icon-close').forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            showDeleteConfirmation(index);
        });
    });
};

// Función para aumentar cantidad
const increaseQuantity = (index) => {
    if (window.allProducts[index]) {
        window.allProducts[index].quantity += 1;
        localStorage.setItem('cartProducts', JSON.stringify(window.allProducts));
        showCartProducts();
    }
};

// Función para disminuir cantidad con SweetAlert
const decreaseQuantity = (index) => {
    if (window.allProducts[index]) {
        if (window.allProducts[index].quantity > 1) {
            window.allProducts[index].quantity -= 1;
            localStorage.setItem('cartProducts', JSON.stringify(window.allProducts));
            showCartProducts();
        } else {
            // Si la cantidad es 1, mostrar SweetAlert para eliminar
            const productName = window.allProducts[index].title;
            
            Swal.fire({
                title: '¿Estás seguro?',
                text: `¿Quieres eliminar "${productName}" del carrito?`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Sí, eliminar',
                cancelButtonText: 'Cancelar',
                reverseButtons: true
            }).then((result) => {
                if (result.isConfirmed) {
                    removeFromCart(index);
                    Swal.fire(
                        '¡Eliminado!',
                        `"${productName}" fue eliminado del carrito.`,
                        'success'
                    );
                }
            });
        }
    }
};

// Función para eliminar producto
const removeFromCart = (index) => {
    if (window.allProducts[index]) {
        window.allProducts.splice(index, 1);
        localStorage.setItem('cartProducts', JSON.stringify(window.allProducts));
        showCartProducts();
    }
};

// Función para mostrar confirmación de eliminación con SweetAlert
const showDeleteConfirmation = (index) => {
    if (window.allProducts[index]) {
        const productName = window.allProducts[index].title;
        
        Swal.fire({
            title: '¿Estás seguro?',
            text: `¿Quieres eliminar "${productName}" del carrito?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            reverseButtons: true
        }).then((result) => {
            if (result.isConfirmed) {
                removeFromCart(index);
                Swal.fire(
                    '¡Eliminado!',
                    `"${productName}" fue eliminado del carrito.`,
                    'success'
                );
            }
        });
    }
};