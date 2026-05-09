document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const productGrid = document.getElementById('product-grid');
    const cartToggleBtn = document.getElementById('cart-toggle');
    const closeCartBtn = document.getElementById('close-cart');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCountElement = document.getElementById('cart-count');
    const cartTotalPriceElement = document.getElementById('cart-total-price');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // --- State ---
    let cart = JSON.parse(localStorage.getItem('nexus_cart')) || [];
    let products = [];
    const token = localStorage.getItem('nexus_token');
    const user = JSON.parse(localStorage.getItem('nexus_user'));
    
    if (user && document.getElementById('nav-auth')) {
        document.getElementById('nav-auth').innerHTML = `
            <a href="dashboard.html">Dashboard</a>
            <a href="#" onclick="logout(event)" style="margin-left: 15px; color: #ef4444;">Logout</a>
        `;
    }
    
    window.logout = function(e) {
        if(e) e.preventDefault();
        localStorage.removeItem('nexus_token');
        localStorage.removeItem('nexus_user');
        window.location.href = 'index.html';
    };
    
    // --- Initialize ---
    async function initialize() {
        try {
            const response = await fetch('http://localhost:8000/api/products/');
            products = await response.json();
            renderProducts(products);
            updateCartUI();
        } catch (error) {
            console.error("Error fetching products:", error);
            productGrid.innerHTML = '<p>Error loading products. Please try again later.</p>';
        }
    }
    
    initialize();

    // --- Product Rendering ---
    function renderProducts(productsToRender) {
        productGrid.innerHTML = '';
        
        productsToRender.forEach(product => {
            const card = document.createElement('div');
            card.classList.add('product-card');
            
            // Format price
            const formattedPrice = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD'
            }).format(product.price);
            
            card.innerHTML = `
                <a href="product.html?id=${product.id}" class="product-img-container" style="display:block">
                    <img src="${product.image}" alt="${product.name}" class="product-img">
                </a>
                <div class="product-info">
                    <span class="product-category">${product.category}</span>
                    <a href="product.html?id=${product.id}" style="text-decoration:none; color:inherit;">
                        <h3 class="product-name">${product.name}</h3>
                    </a>
                    <p class="product-desc">${product.description}</p>
                    <div class="product-footer">
                        <span class="product-price">${formattedPrice}</span>
                        <button class="add-to-cart-btn" data-id="${product.id}">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                </div>
            `;
            
            productGrid.appendChild(card);
        });

        // Add event listeners to the new Add to Cart buttons
        const addBtns = document.querySelectorAll('.add-to-cart-btn');
        addBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                addToCart(id);
                
                // Add tiny animation to button
                const icon = btn.querySelector('i');
                icon.classList.remove('fa-plus');
                icon.classList.add('fa-check');
                setTimeout(() => {
                    icon.classList.remove('fa-check');
                    icon.classList.add('fa-plus');
                }, 1000);
            });
        });
    }

    // --- Filtering ---
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from all
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add to clicked
            e.target.classList.add('active');
            
            const filterValue = e.target.getAttribute('data-filter');
            
            if (filterValue === 'all') {
                renderProducts(products);
            } else {
                const filtered = products.filter(p => p.category === filterValue);
                renderProducts(filtered);
            }
        });
    });

    // --- Cart Logic ---
    function addToCart(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        const existingItem = cart.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                ...product,
                quantity: 1
            });
        }

        saveCart();
        updateCartUI();
        
        // Open sidebar to show user it was added
        openCart();
    }

    function removeFromCart(productId) {
        cart = cart.filter(item => item.id !== productId);
        saveCart();
        updateCartUI();
    }

    function changeQuantity(productId, delta) {
        const item = cart.find(i => i.id === productId);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                removeFromCart(productId);
            } else {
                saveCart();
                updateCartUI();
            }
        }
    }

    function saveCart() {
        localStorage.setItem('nexus_cart', JSON.stringify(cart));
    }

    function updateCartUI() {
        // Update count
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountElement.textContent = totalItems;
        
        // Scale animation on count
        cartCountElement.style.transform = 'scale(1.2)';
        setTimeout(() => cartCountElement.style.transform = 'scale(1)', 200);

        // Update items
        cartItemsContainer.innerHTML = '';
        
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-message">Your cart is empty.</div>';
            cartTotalPriceElement.textContent = '$0.00';
            return;
        }

        let totalPrice = 0;

        cart.forEach(item => {
            totalPrice += item.price * item.quantity;
            
            const itemEl = document.createElement('div');
            itemEl.classList.add('cart-item');
            
            const formattedPrice = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD'
            }).format(item.price);

            itemEl.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">${formattedPrice}</div>
                    <div class="cart-item-actions">
                        <button class="qty-btn minus-btn" data-id="${item.id}"><i class="fa-solid fa-minus"></i></button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn plus-btn" data-id="${item.id}"><i class="fa-solid fa-plus"></i></button>
                        <button class="remove-item" data-id="${item.id}"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
            `;
            
            cartItemsContainer.appendChild(itemEl);
        });

        // Format total price
        cartTotalPriceElement.textContent = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(totalPrice);

        // Add event listeners for cart item buttons
        document.querySelectorAll('.minus-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                changeQuantity(id, -1);
            });
        });

        document.querySelectorAll('.plus-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                changeQuantity(id, 1);
            });
        });

        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                removeFromCart(id);
            });
        });
    }

    // --- Sidebar Controls ---
    function openCart() {
        cartSidebar.classList.add('open');
        cartOverlay.classList.add('show');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }

    function closeCart() {
        cartSidebar.classList.remove('open');
        cartOverlay.classList.remove('show');
        document.body.style.overflow = '';
    }

    cartToggleBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(10, 10, 12, 0.95)';
            navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.5)';
        } else {
            navbar.style.background = 'rgba(10, 10, 12, 0.8)';
            navbar.style.boxShadow = 'none';
        }
    });

    // --- Checkout Logic ---
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', async () => {
            if (cart.length === 0) {
                alert('Your cart is empty!');
                return;
            }

            if (!localStorage.getItem('nexus_token')) {
                alert('Please login to checkout.');
                window.location.href = 'login.html';
                return;
            }

            const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

            try {
                checkoutBtn.textContent = 'Processing...';
                checkoutBtn.disabled = true;

                const response = await fetch('http://localhost:8000/api/checkout', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('nexus_token')}`
                    },
                    body: JSON.stringify({ cartItems: cart, totalAmount })
                });

                const result = await response.json();
                
                if (response.ok) {
                    alert(result.message);
                    // Clear cart
                    cart = [];
                    saveCart();
                    updateCartUI();
                    closeCart();
                } else {
                    alert('Checkout failed.');
                }
            } catch (error) {
                console.error('Checkout error:', error);
                alert('An error occurred during checkout.');
            } finally {
                checkoutBtn.textContent = 'Proceed to Checkout';
                checkoutBtn.disabled = false;
            }
        });
    }

    // --- Newsletter Logic ---
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const emailInput = newsletterForm.querySelector('input[type="email"]');
            const email = emailInput.value;
            const submitBtn = newsletterForm.querySelector('button[type="submit"]');

            try {
                submitBtn.disabled = true;
                const response = await fetch('http://localhost:8000/api/newsletter', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email })
                });

                const result = await response.json();

                if (response.ok) {
                    alert(result.message);
                    emailInput.value = '';
                } else {
                    alert(result.error || 'Subscription failed.');
                }
            } catch (error) {
                console.error('Newsletter error:', error);
                alert('An error occurred.');
            } finally {
                submitBtn.disabled = false;
            }
        });
    }
});
