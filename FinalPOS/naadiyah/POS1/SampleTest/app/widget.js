// ============================================
// CONFIGURATION FOR MAURITIUS FURNITURE SHOP
// ============================================

const CONFIG = {
    APP_NAME: "POS - By MetaBox Technology",
    TAX_RATE: 0.15, // Mauritius VAT Rate
    CURRENCY: "Rs",
    COMPANY_INFO: {
        name: "Furni Ltd",
        address: "1st Floor, Devi Court, BF-08 MU, Dr Perreau St, PortLouis 11327",
        phone: "+230 555-5555",
        email: "admin@furni.mu",
        businessId: "B1234567",
        vatNumber: "VAT1234567"
    }
};

// ============================================
// GLOBAL VARIABLES
// ============================================
let currentCart = [];
let currentSession = null;
let currentCashier = null;
let selectedPaymentMethod = 'Cash';
let productsCache = [];
let isScannerActive = false;
let selectedProducts = [];
let productManagementData = {
    categories: ['Beds', 'Tables', 'Wardrobes', 'TV Furniture', 'Kitchen Furniture', 'Doors', 'Outdoor Furniture', 'Office Furniture', 'Bar Furniture', 'Sofas', 'Chairs'],
    suppliers: [],
    stockHistory: {}
};

// CATEGORY FILTERING VARIABLES
let currentCategory = 'all';
let categoryCounts = {};

// Customer Database
let customers = [
    {
        id: 1,
        name: "John Doe",
        phone: "+230 57123456",
        email: "john.doe@email.com",
        address: "123 Main Street, Curepipe",
        loyaltyPoints: 1500,
        totalSpent: 125000,
        firstPurchase: "2023-01-15",
        lastPurchase: "2024-01-20"
    },
    {
        id: 2,
        name: "Marie Chen",
        phone: "+230 57234567",
        email: "marie.chen@email.com",
        address: "456 Ocean View, Grand Baie",
        loyaltyPoints: 2800,
        totalSpent: 225000,
        firstPurchase: "2022-03-10",
        lastPurchase: "2024-01-18"
    },
    {
        id: 3,
        name: "Raj Patel",
        phone: "+230 57345678",
        email: "raj.patel@email.com",
        address: "789 Mountain Road, Quatre Bornes",
        loyaltyPoints: 500,
        totalSpent: 45000,
        firstPurchase: "2023-11-05",
        lastPurchase: "2024-01-15"
    }
];

// Transactions Database
let transactions = [
    {
        id: "INV-20240120001",
        date: "2024-01-20 10:30:00",
        customer: "John Doe",
        cashier: "Sarah Johnson",
        items: 3,
        subtotal: 89000,
        tax: 13350,
        total: 102350,
        paymentMethod: "Card",
        status: "Completed"
    },
    {
        id: "INV-20240119001",
        date: "2024-01-19 14:45:00",
        customer: "Marie Chen",
        cashier: "Mike Williams",
        items: 2,
        subtotal: 65900,
        tax: 9885,
        total: 75785,
        paymentMethod: "Cash",
        status: "Completed"
    },
    {
        id: "INV-20240118001",
        date: "2024-01-18 16:20:00",
        customer: "Walk-in Customer",
        cashier: "Sarah Johnson",
        items: 1,
        subtotal: 29900,
        tax: 4485,
        total: 34385,
        paymentMethod: "Bank Transfer",
        status: "Completed"
    },
    {
        id: "INV-20240117001",
        date: "2024-01-17 11:15:00",
        customer: "Raj Patel",
        cashier: "Mike Williams",
        items: 4,
        subtotal: 125000,
        tax: 18750,
        total: 143750,
        paymentMethod: "Mixed",
        status: "Completed"
    }
];

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // ADD Zoho initialization but don't wait for it
    ZOHO.CREATOR.init().then(() => {
        console.log("Zoho Creator app loaded");
    }).catch(err => {
        console.error("Zoho Creator failed to load:", err);
    });
    
    // Initialize products and category filters
    initializeCategoryFilters();
    loadProducts();
    updateCartDisplay();
    
    // Check for existing session
    const savedSession = localStorage.getItem('sessions');
    if (savedSession) {
        try {
            const sessionData = JSON.parse(savedSession);
            currentSession = sessionData.id;
            currentCashier = sessionData.cashier;
            document.getElementById('cashierInfo').textContent = 
                `Cashier: ${currentCashier} • Session: ${currentSession}`;
            document.getElementById('cashierBtn').textContent = '👤 Close Cashier';
        } catch (e) {
            console.error('Error loading session:', e);
        }
    }
    
    // Add event listener for search input
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchProducts();
        }
    });
    
    // Initialize payment method selection
    document.querySelectorAll('.payment-option')[0].classList.add('selected');
    
    // Initialize date pickers for transactions
    const today = new Date().toISOString().split('T')[0];
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const oneWeekAgoStr = oneWeekAgo.toISOString().split('T')[0];
    
    document.getElementById('startDate').value = oneWeekAgoStr;
    document.getElementById('endDate').value = today;
    
    // Populate cashier filter
    populateCashierFilter();
});

// ============================================
// CATEGORY FILTERING FUNCTIONS
// ============================================

function initializeCategoryFilters() {
    // Set initial active state
    const allBtn = document.querySelector('.category-filter-btn');
    if (allBtn) {
        allBtn.classList.add('active');
    }
}

// Function to filter products by category
function filterByCategory(category) {
    // Update active button
    const buttons = document.querySelectorAll('.category-filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Store current category
    currentCategory = category;
    
    // Filter products
    let filteredProducts;
    if (category === 'all') {
        filteredProducts = productsCache;
    } else {
        filteredProducts = productsCache.filter(product => product.Category === category);
    }
    
    // Display filtered products
    displayProducts(filteredProducts);
    
    // Update product count display
    updateProductCounts();
}

// Function to update product counts for each category
function updateProductCounts() {
    if (productsCache.length === 0) return;
    
    // Count products in each category
    categoryCounts = {
        'all': productsCache.length,
        'Bed': productsCache.filter(p => p.Category === 'Bed').length,
        'Table': productsCache.filter(p => p.Category === 'Table').length,
        'Wardrobe': productsCache.filter(p => p.Category === 'Wardrobe').length,
        'TV Furniture': productsCache.filter(p => p.Category === 'TV Furniture').length,
        'Kitchen Furniture': productsCache.filter(p => p.Category === 'Kitchen Furniture').length,
        'Doors': productsCache.filter(p => p.Category === 'Doors').length,
        'Outdoor Furniture': productsCache.filter(p => p.Category === 'Outdoor Furniture').length,
        'Office Furniture': productsCache.filter(p => p.Category === 'Office Furniture').length,
        'Bar Furniture': productsCache.filter(p => p.Category === 'Bar Furniture').length,
        'Sofa': productsCache.filter(p => p.Category === 'Sofa').length,
        'Chair': productsCache.filter(p => p.Category === 'Chair').length
    };
    
    // Update count display
    for (const [category, count] of Object.entries(categoryCounts)) {
        const countElement = document.getElementById(`${category.toLowerCase()}Count`);
        if (countElement) {
            countElement.textContent = count;
        }
    }
}

// ============================================
// PRODUCT DISPLAY FUNCTIONS (Spreadsheet Style)
// ============================================

async function loadProducts(searchTerm = '') {
    try {
        const container = document.getElementById('productsListContainer');
        const loadingHTML = '<div class="loading">Loading furniture products from Zoho Creator...</div>';
        
        // Show loading state
        if (container) {
            container.innerHTML = loadingHTML;
        }
        
        console.log('Loading products from Zoho Creator...');
        
        // Initialize Zoho Creator SDK
        await ZOHO.CREATOR.init();
        console.log('Zoho Creator SDK initialized successfully');
        
        // Fetch products from Zoho Creator
        const response = await ZOHO.CREATOR.API.getAllRecords({
            appName: "pos-by-metabox-technology", // "POS - By MetaBox Technology"
            reportName: "All_Products" // Your Zoho Creator report name
        });
        
        console.log('Zoho Creator response:', response);
        
        let products = [];
        
        if (response.data && Array.isArray(response.data)) {
            // Transform Zoho records to match your POS structure
            products = response.data.map(record => ({
                ID: record.ID || record.id || '',
                Product_Name: record.Product_Name || record.product_name || '',
                SKU: record.SKU || record.sku || '',
                Category: record.Category || record.category || 'Uncategorized',
                Material: record.Material || record.material || '',
                Description: record.Description || record.description || '',
                
                Price: parseFloat(record.Price || record.price || 0),
                Available_Inventory: parseInt(record.Available_Inventory || record.available_inventory || 0),
                Reorder_Level: parseInt(record.Reorder_Level || record.reorder_level || 5),
                Dimensions: record.Dimensions || record.dimensions || '',
                Photo: record.Photo || record.photo || '',
                // For backward compatibility
                Quantity: parseInt(record.Available_Inventory || record.available_inventory || 0)
            }));
            
            console.log(`Loaded ${products.length} products from Zoho Creator`);
            
            // Update global products cache
            productsCache = products;
            
        } else {
            console.warn('No product data returned from Zoho Creator. Using fallback data.');
            
            // Fallback to simulated data if Zoho returns empty
            products = await simulateZohoGetRecords(searchTerm);
            productsCache = products;
        }
        
        // Update category counts
        updateProductCounts();
        
        // Apply search filter if provided
        let filteredProducts = products;
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filteredProducts = products.filter(product => 
                (product.Product_Name && product.Product_Name.toLowerCase().includes(term)) ||
                (product.SKU && product.SKU.toLowerCase().includes(term)) ||
                (product.Description && product.Description.toLowerCase().includes(term)) ||
                (product.Category && product.Category.toLowerCase().includes(term)) ||
                (product.Material && product.Material.toLowerCase().includes(term))
            );
            console.log(`Search "${searchTerm}" found ${filteredProducts.length} products`);
        }
        
        // Apply category filter
        if (currentCategory && currentCategory !== 'all') {
            filteredProducts = filteredProducts.filter(product => 
                product.Category === currentCategory
            );
            console.log(`Category "${currentCategory}" filtered to ${filteredProducts.length} products`);
        }
        
        // Display products
        if (container) {
            if (filteredProducts.length === 0) {
                if (searchTerm) {
                    container.innerHTML = `
                        <div class="empty-state">
                            <div class="empty-state-icon">🔍</div>
                            <div>No products found for "${searchTerm}"</div>
                            <div style="font-size: 14px; margin-top: 10px;">Try a different search term or category</div>
                        </div>
                    `;
                } else {
                    container.innerHTML = `
                        <div class="empty-state">
                            <div class="empty-state-icon">📦</div>
                            <div>No products available</div>
                            <div style="font-size: 14px; margin-top: 10px;">Add products in Product Management</div>
                        </div>
                    `;
                }
            } else {
                displayProducts(filteredProducts);
            }
        }
        
        // Update product counters in management
        updateProductCounters();
        
        return products;
        
    } catch (error) {
        console.error('Error loading products from Zoho Creator:', error);
        
        const container = document.getElementById('productsListContainer');
        if (container) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">⚠️</div>
                    <div>Error loading products</div>
                    <div style="font-size: 14px; margin-top: 10px;">${error.message || 'Check Zoho Creator connection'}</div>
                    <button class="btn btn-primary" onclick="loadProducts()" style="margin-top: 15px;">
                        🔄 Retry Loading
                    </button>
                </div>
            `;
        }
        
        // Fallback to simulated data
        const fallbackProducts = await simulateZohoGetRecords(searchTerm);
        productsCache = fallbackProducts;
        
        showNotification('Using offline mode. Zoho connection failed.', 'warning');
        
        return fallbackProducts;
    }
}

function displayProducts(products) {
    const container = document.getElementById('productsListContainer');
    
    if (!products || products.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🔍</div>
                <div>No furniture products found</div>
                <div style="font-size: 14px; margin-top: 10px;">Try a different search term or category</div>
            </div>
        `;
        return;
    }
    
    let html = '';
    products.forEach(product => {
        const imageUrl = product.Photo || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f1f5f9"/><text x="50" y="50" font-family="Arial" font-size="14" fill="%2364748b" text-anchor="middle" dominant-baseline="middle">🪑</text></svg>';
        
        const stock = product.Quantity || product.Available_Inventory || 0;
        let stockClass = 'stock-normal';
        let stockText = `${stock} in stock`;
        
        if (stock === 0) {
            stockClass = 'stock-out';
            stockText = 'Out of Stock';
        } else if (stock <= 5) {
            stockClass = 'stock-low';                  
            stockText = `Low: ${stock}`;
        }
        
        const price = parseFloat(product.Price || 0);
        const productId = product.ID || product.id;
        const isOutOfStock = stock === 0;           
        
        html += `
            <div class="product-row" onclick="${!isOutOfStock ? `addToCart('${productId}')` : ''}">
                <div class="product-row-info">
                    <div class="product-row-title">${product.Product_Name}</div>
                    <div class="product-row-details">
                        SKU: ${product.SKU} 
                        ${product.Material ? `• ${product.Material}` : ''}
                        ${product.Dimensions ? `• ${product.Dimensions}` : ''}
                    </div>
                </div>
                
                <div>${product.Category || 'Furniture'}</div>
                
                <div class="product-stock-badge ${stockClass}">
                    ${stockText}
                </div>
                                                                           
                <div class="product-row-price">
                    ${CONFIG.CURRENCY} ${price.toFixed(2)}
                </div>
                
                <button class="add-to-cart-btn" 
                        onclick="event.stopPropagation(); addToCart('${productId}')"
                        ${isOutOfStock ? 'disabled' : ''}>
                    ${isOutOfStock ? 'Out of Stock' : 'Add'}
                </button>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function searchProducts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const container = document.getElementById('productsListContainer');
    container.innerHTML = '<div class="loading">Searching products...</div>';
    
    // Start with all products or current category
    let baseProducts = currentCategory === 'all' 
        ? productsCache 
        : productsCache.filter(product => product.Category === currentCategory);
    
    if (searchTerm) {
        const filteredProducts = baseProducts.filter(product => 
            (product.Product_Name && product.Product_Name.toLowerCase().includes(searchTerm)) ||
            (product.SKU && product.SKU.toLowerCase().includes(searchTerm)) ||
            (product.Description && product.Description.toLowerCase().includes(searchTerm)) ||
            (product.Category && product.Category.toLowerCase().includes(searchTerm))
        );
        displayProducts(filteredProducts);
    } else {
        displayProducts(baseProducts);
    }
}

// ============================================
// BARCODE SCANNING FUNCTIONS
// ============================================

function toggleScanner() {
    const scannerContainer = document.getElementById('scannerContainer');
    if (scannerContainer.style.display === 'block') {
        stopScanner();
        scannerContainer.style.display = 'none';
    } else {
        scannerContainer.style.display = 'block';
        startScanner();
    }
}

function startScanner() {
    if (typeof Quagga === 'undefined') {
        alert('Barcode scanner library not loaded. Please check your internet connection.');
        return;
    }
    
    isScannerActive = true;
    
    Quagga.init({
        inputStream: {
            name: "Live",
            type: "LiveStream",
            target: document.querySelector('#barcode-preview'),
            constraints: {
                facingMode: "environment",
                width: { min: 640 },
                height: { min: 480 }
            }
        },
        decoder: {
            readers: [
                "code_128_reader",
                "ean_reader",
                "ean_8_reader",
                "code_39_reader",
                "code_39_vin_reader",
                "codabar_reader",
                "upc_reader",
                "upc_e_reader",
                "i2of5_reader"
            ],
            multiple: false
        },
        locate: true,
        frequency: 10
    }, function(err) {
        if (err) {
            console.error('Scanner initialization failed:', err);
            alert('Failed to start scanner. Make sure camera permissions are granted.');
            document.getElementById('scannerContainer').style.display = 'none';
            isScannerActive = false;
            return;
        }
        console.log('Scanner initialized successfully');
        Quagga.start();
    });
    
    Quagga.onDetected(async function(result) {
        if (!isScannerActive) return;
        
        const barcode = result.codeResult.code;
        console.log('Barcode detected:', barcode);
        
        // Add visual feedback
        const preview = document.getElementById('barcode-preview');
        preview.style.boxShadow = '0 0 20px green';
        
        setTimeout(() => {
            preview.style.boxShadow = 'none';
        }, 300);
        
        // Stop scanner temporarily
        Quagga.stop();
        
        // Find product by SKU/barcode
        const product = productsCache.find(p => p.SKU === barcode);
        if (product) {
            addToCart(product.ID || product.id);
            // Show success message
            showNotification(`✓ Added ${product.Product_Name} to cart`, 'success');
        } else {
            const searchAgain = confirm(`Product with barcode ${barcode} not found. Search for it?`);
            if (searchAgain) {
                document.getElementById('searchInput').value = barcode;
                searchProducts();
            }
        }
        
        // Restart scanner after delay
        setTimeout(() => {
            if (isScannerActive) {
                Quagga.start();
            }
        }, 1000);
    });
    
    Quagga.onProcessed(function(result) {
        if (result) {
            const drawingCtx = Quagga.canvas.ctx.overlay;
            const drawingCanvas = Quagga.canvas.dom.overlay;
            
            drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
            
            if (result.boxes) {
                result.boxes.filter(function(box) {
                    return box !== result.box;
                }).forEach(function(box) {
                    Quagga.ImageDebug.drawPath(box, {x: 0, y: 1}, drawingCtx, {color: "green", lineWidth: 2});
                });
            }
            
            if (result.box) {
                Quagga.ImageDebug.drawPath(result.box, {x: 0, y: 1}, drawingCtx, {color: "#00F", lineWidth: 2});
            }
            
            if (result.codeResult && result.codeResult.code) {
                Quagga.ImageDebug.drawPath(result.line, {x: 'x', y: 'y'}, drawingCtx, {color: 'red', lineWidth: 3});
            }
        }
    });
}

function stopScanner() {
    isScannerActive = false;
    try {
        Quagga.stop();
        console.log('Scanner stopped');
    } catch (e) {
        console.error('Error stopping scanner:', e);
    }
    document.getElementById('scannerContainer').style.display = 'none';
}

function manualBarcodeEntry() {
    const barcode = prompt('Enter barcode number manually:');
    if (barcode) {
        const product = productsCache.find(p => p.SKU === barcode);
        if (product) {
            addToCart(product.ID || product.id);
            showNotification(`✓ Added ${product.Product_Name} to cart`, 'success');
        } else {
            alert(`No product found with barcode: ${barcode}`);
            const searchAgain = confirm('Would you like to search for this barcode?');
            if (searchAgain) {
                document.getElementById('searchInput').value = barcode;
                searchProducts();
            }
        }
    }
}

// ============================================
// CART FUNCTIONS
// ============================================

async function addToCart(productId) {
    try {
        // Find product in cache
        const product = productsCache.find(p => (p.ID || p.id) === productId);
        if (!product) {
            alert('Product not found!');
            return;
        }
        
        // Check stock
        const stock = product.Quantity || product.Available_Inventory || 0;
        if (stock <= 0) {
            alert('This item is out of stock!');
            return;
        }
        
        // Check if already in cart
        const existingItem = currentCart.find(item => item.productId === productId);
        
        if (existingItem) {
            // Check if we have enough stock
            if (existingItem.quantity >= stock) {
                alert(`Only ${stock} items available in stock!`);
                return;
            }
            existingItem.quantity++;
        } else {
            const price = parseFloat(product.Price || 0);
            
            currentCart.push({
                productId: product.ID || product.id,
                name: product.Product_Name,
                sku: product.SKU,
                price: price,
                quantity: 1,
                image: product.Photo || null,
                stock: stock,
                // newStock:product.updated
                category: product.Category,
                material: product.Material
            });
        }
        
        updateCartDisplay();
        showNotification(`Added ${product.Product_Name} to cart`, 'success');
        
    } catch (error) {
        console.error('Error adding to cart:', error);
        alert('Error adding product to cart');
    }
}

function removeFromCart(productId) {
    currentCart = currentCart.filter(item => item.productId !== productId);
    updateCartDisplay();
}

function updateQuantity(productId, change) {
    const item = currentCart.find(item => item.productId === productId);
    if (!item) return;
    
    const newQuantity = item.quantity + change;
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    // Check stock
    if (newQuantity > item.stock) {
        alert(`Only ${item.stock} items available in stock!`);
        return;
    }
    
    item.quantity = newQuantity;
    updateCartDisplay();
}

function updateCartDisplay() {
    const cartItemsDiv = document.getElementById('cartItems');
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');
    
    if (currentCart.length === 0) {
        cartItemsDiv.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🛒</div>
                <div>Your cart is empty</div>
                <div style="font-size: 14px; margin-top: 10px;">Add products from the left panel</div>
            </div>
        `;
        subtotalEl.textContent = `${CONFIG.CURRENCY} 0.00`;
        taxEl.textContent = `${CONFIG.CURRENCY} 0.00`;
        totalEl.textContent = `${CONFIG.CURRENCY} 0.00`;
        return;
    }
    
    // Calculate totals
    let subtotal = 0;
    currentCart.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    
    const tax = subtotal * CONFIG.TAX_RATE;
    const total = subtotal + tax;
    
    // Update totals display
    subtotalEl.textContent = `${CONFIG.CURRENCY} ${subtotal.toFixed(2)}`;
    taxEl.textContent = `${CONFIG.CURRENCY} ${tax.toFixed(2)}`;
    totalEl.textContent = `${CONFIG.CURRENCY} ${total.toFixed(2)}`;
    
    // Update cart items
    let html = '';
    currentCart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        const imageUrl = item.image || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f1f5f9"/><text x="50" y="50" font-family="Arial" font-size="14" fill="%2364748b" text-anchor="middle" dominant-baseline="middle">🪑</text></svg>';
        
        html += `
            <div class="cart-item">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">
                        ${CONFIG.CURRENCY} ${item.price.toFixed(2)} × ${item.quantity} = ${CONFIG.CURRENCY} ${itemTotal.toFixed(2)}
                    </div>
                    <div style="font-size: 12px; color: #94a3b8; margin-top: 3px;">
                        ${item.category ? item.category + ' • ' : ''}${item.material || ''}
                    </div>
                </div>
                <div class="quantity-controls">
                    <button class="qty-btn" onclick="updateQuantity('${item.productId}', -1)">-</button>
                    <span class="qty-display">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity('${item.productId}', 1)">+</button>
                </div>
                <button class="remove-btn" onclick="removeFromCart('${item.productId}')" title="Remove item">✕</button>
            </div>
        `;
    });
    
    cartItemsDiv.innerHTML = html;
}

function clearCart() {
    if (currentCart.length === 0) return;
    
    if (confirm('Are you sure you want to clear all items from the cart?')) {
        currentCart = [];
        updateCartDisplay();
    }
}

// ============================================
// CHECKOUT FUNCTIONS
// ============================================

function openCheckoutModal() {
    if (!currentUser) {
        alert('Please login first!');
        showLogin();
        return;
    }
    
    if (currentCart.length === 0) {
        alert('Cart is empty! Add some furniture products first.');
        return;
    }
    
    if (!currentSession) {
        alert('Please open a cashier session first!');
        openCashierManagement();
        return;
    }
    
    // Update modal totals
    const subtotal = currentCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * CONFIG.TAX_RATE;
    const total = subtotal + tax;
    
    document.getElementById('modalSubtotal').textContent = `${CONFIG.CURRENCY} ${subtotal.toFixed(2)}`;
    document.getElementById('modalTax').textContent = `${CONFIG.CURRENCY} ${tax.toFixed(2)}`;
    document.getElementById('modalTotal').textContent = `${CONFIG.CURRENCY} ${total.toFixed(2)}`;
    
    // Set default payment amount
    document.getElementById('amountPaid').value = total.toFixed(2);
    calculateChange();
    
    // Clear customer fields
    document.getElementById('customerName').value = '';
    document.getElementById('customerPhone').value = '';
    document.getElementById('customerAddress').value = '';
    
    // Show modal
    document.getElementById('checkoutModal').style.display = 'flex';
}

function closeCheckoutModal() {
    document.getElementById('checkoutModal').style.display = 'none';
}

function selectPayment(method) {
    selectedPaymentMethod = method;
    
    // Update UI
    document.querySelectorAll('.payment-option').forEach(el => {
        el.classList.remove('selected');
    });
    event.target.classList.add('selected');
    
    // Show/hide mixed payment section
    document.getElementById('mixedPaymentSection').style.display = 
        method === 'Mixed' ? 'block' : 'none';
}

function calculateChange() {
    const amountPaid = parseFloat(document.getElementById('amountPaid').value) || 0;
    const total = parseFloat(document.getElementById('modalTotal').textContent.replace(/[^0-9.]/g, ''));
    const change = amountPaid - total;
    
    const changeEl = document.getElementById('changeAmount');
    if (change > 0) {
        changeEl.innerHTML = `💰 <strong>Change to return:</strong> ${CONFIG.CURRENCY} ${change.toFixed(2)}`;
        changeEl.style.color = '#065f46';
        changeEl.style.background = '#d1fae5';
        changeEl.style.border = '2px solid #a7f3d0';
    } else if (change < 0) {
        changeEl.innerHTML = `⚠️ <strong>Balance due:</strong> ${CONFIG.CURRENCY} ${Math.abs(change).toFixed(2)}`;
        changeEl.style.color = '#991b1b';
        changeEl.style.background = '#fee2e2';
        changeEl.style.border = '2px solid #fca5a5';
    } else {
        changeEl.innerHTML = `✅ <strong>Exact amount paid</strong>`;
        changeEl.style.color = '#1e40af';
        changeEl.style.background = '#dbeafe';
        changeEl.style.border = '2px solid #93c5fd';
    }
}

async function processCheckout() {
    try {
        const customerName = document.getElementById('customerName').value || 'Walk-in Customer';
        const customerPhone = document.getElementById('customerPhone').value;
        const customerAddress = document.getElementById('customerAddress').value;
        const amountPaid = parseFloat(document.getElementById('amountPaid').value) || 0;
        
        const subtotal = currentCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * CONFIG.TAX_RATE;
        const total = subtotal + tax;
        
        // Validate payment
        if (amountPaid < total && selectedPaymentMethod !== 'Mixed') {
            alert(`Amount paid (${CONFIG.CURRENCY} ${amountPaid.toFixed(2)}) is less than total (${CONFIG.CURRENCY} ${total.toFixed(2)})`);
            return;
        }
        
        // Validate mixed payment
        if (selectedPaymentMethod === 'Mixed') {
            const cashAmount = parseFloat(document.getElementById('cashAmount').value) || 0;
            const cardAmount = parseFloat(document.getElementById('cardAmount').value) || 0;
            const bankAmount = parseFloat(document.getElementById('bankAmount').value) || 0;
            const mixedTotal = cashAmount + cardAmount + bankAmount;
            
            if (Math.abs(mixedTotal - total) > 0.01) {
                alert(`Mixed payment total (${CONFIG.CURRENCY} ${mixedTotal.toFixed(2)}) must equal sale total (${CONFIG.CURRENCY} ${total.toFixed(2)})`);
                return;
            }
        }
        
        // Create sale record
        const saleData = {
            Customer: customerName,
            Subtotal: subtotal,
            Tax: tax,
            Total: total,
            Payment_Mode: selectedPaymentMethod,
            Amount_Paid: amountPaid,
            Change_Returned: Math.max(0, amountPaid - total),
            Cashier: currentCashier,
            Invoice_Date: new Date().toISOString(),
            Customer_Phone: customerPhone,
            Delivery_Address: customerAddress
        };
        
        // Generate invoice ID
        const invoiceId = 'INV-' + new Date().getTime().toString().slice(-6);
        
        // Add to transactions
        const newTransaction = {
            id: invoiceId,
            date: new Date().toISOString(),
            customer: customerName,
            cashier: currentCashier,
            items: currentCart.length,
            subtotal: subtotal,
            tax: tax,
            total: total,
            paymentMethod: selectedPaymentMethod,
            status: 'Completed',
            cartItems: [...currentCart]
        };
        
        transactions.unshift(newTransaction);
        
        // Update product stock (simulated)
        for (const item of currentCart) {
            await updateProductStock(item.productId, item.quantity);
        }
        
        // Add to customer if new
        if (customerPhone && !customers.find(c => c.phone === customerPhone)) {
            const newCustomer = {
                id: customers.length + 1,
                name: customerName,
                phone: customerPhone,
                email: '',
                address: customerAddress || '',
                loyaltyPoints: 100, // Welcome points
                totalSpent: total,
                firstPurchase: new Date().toISOString().split('T')[0],
                lastPurchase: new Date().toISOString().split('T')[0]
            };
            customers.push(newCustomer);
        } else if (customerPhone) {
            // Update existing customer
            const existingCustomer = customers.find(c => c.phone === customerPhone);
            if (existingCustomer) {
                existingCustomer.loyaltyPoints += Math.floor(total / 100); // 1 point per Rs 100
                existingCustomer.totalSpent += total;
                existingCustomer.lastPurchase = new Date().toISOString().split('T')[0];
            }
        }
        
        // Clear cart
        currentCart = [];
        updateCartDisplay();
        
        // Generate receipt
        generateReceipt(newTransaction, saleData);
        closeCheckoutModal();
        
        // Show success message
        showNotification(`✅ Sale completed! Invoice #${invoiceId}`, 'success');
        
    } catch (error) {
        console.error('Error processing checkout:', error);
        alert('❌ Error processing sale. Please try again.');
    }
}

// ============================================
// RECEIPT FUNCTIONS
// ============================================

function generateReceipt(saleRecord, saleData) {
    const receiptDiv = document.getElementById('receiptContent');
    const now = new Date();
    const invoiceNumber = saleRecord.id;
    
    let itemsHtml = '';
    saleRecord.cartItems.forEach(item => {
        itemsHtml += `
            <div class="receipt-item">
                <span>${item.name} (${item.quantity} × ${CONFIG.CURRENCY}${item.price.toFixed(2)})</span>
                <span>${CONFIG.CURRENCY} ${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `;
    });
    
    const receiptHtml = `
        <div class="receipt-header">
            <div class="receipt-title">${CONFIG.COMPANY_INFO.name}</div>
            <div>${CONFIG.COMPANY_INFO.address}</div>
            <div>Tel: ${CONFIG.COMPANY_INFO.phone} • Email: ${CONFIG.COMPANY_INFO.email}</div>
            <div>Business ID: ${CONFIG.COMPANY_INFO.businessId} • VAT: ${CONFIG.COMPANY_INFO.vatNumber}</div>
            <div>================================</div>
        </div>
        
        <div style="text-align: center; margin: 10px 0;">
            <strong>SALES INVOICE</strong><br>
            Invoice #: ${invoiceNumber}<br>
            Date: ${now.toLocaleDateString('en-MU')}<br>
            Time: ${now.toLocaleTimeString('en-MU', {hour: '2-digit', minute:'2-digit'})}<br>
            Cashier: ${saleData.Cashier}
        </div>
        
        <div>================================</div>
        
        <div class="receipt-items">
            ${itemsHtml}
        </div>
        
        <div class="receipt-divider"></div>
        
        <div class="receipt-item">
            <span>Subtotal:</span>
            <span>${CONFIG.CURRENCY} ${saleData.Subtotal.toFixed(2)}</span>
        </div>
        <div class="receipt-item">
            <span>VAT (15%):</span>
            <span>${CONFIG.CURRENCY} ${saleData.Tax.toFixed(2)}</span>
        </div>
        <div class="receipt-item receipt-total">
            <span>TOTAL:</span>
            <span>${CONFIG.CURRENCY} ${saleData.Total.toFixed(2)}</span>
        </div>
        
        <div class="receipt-divider"></div>
        
        <div style="margin-top: 15px;">
            <div><strong>Payment Details:</strong></div>
            <div>Method: ${saleData.Payment_Mode}</div>
            <div>Amount Paid: ${CONFIG.CURRENCY} ${saleData.Amount_Paid.toFixed(2)}</div>
            ${saleData.Change_Returned > 0 ? `<div>Change: ${CONFIG.CURRENCY} ${saleData.Change_Returned.toFixed(2)}</div>` : ''}
        </div>
        
        <div style="margin-top: 15px; text-align: center;">
            <div>Thank you for your purchase!</div>
            <div>Goods sold are not returnable unless defective</div>
            <div>Delivery: 3-5 working days</div>
            <div>** This is a computer generated receipt **</div>
        </div>
    `;
    
    receiptDiv.innerHTML = receiptHtml;
    
    // Show receipt modal
    document.getElementById('receiptModal').style.display = 'flex';
}

function printReceipt() {
    const receiptContent = document.getElementById('receiptContent').innerHTML;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Receipt - ${CONFIG.COMPANY_INFO.name}</title>
                <style>
                    body { font-family: 'Courier New', monospace; padding: 20px; }
                    .receipt { max-width: 400px; margin: 0 auto; }
                </style>
            </head>
            <body>
                <div class="receipt">${receiptContent}</div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(function() { window.close(); }, 1000);
                    }
                <\/script>
            </body>
        </html>
    `);
    printWindow.document.close();
}

function closeReceiptModal() {
    document.getElementById('receiptModal').style.display = 'none';
}

function sendReceiptSMS() {
    const phone = document.getElementById('customerPhone').value;
    if (!phone) {
        alert('Please enter customer phone number to send SMS');
        return;
    }
    
    alert(`SMS receipt would be sent to ${phone} in production.`);
}

// ============================================
// PRODUCT MANAGEMENT FUNCTIONS
// ============================================
async function loadProductsForManagement() {
    try {
        const grid = document.getElementById('productsManagementGrid');
        grid.innerHTML = '<div class="loading">Loading products from Zoho Creator...</div>';
        
        // Load products directly from Zoho Creator
        await ZOHO.CREATOR.init();
        
        const response = await ZOHO.CREATOR.API.getAllRecords({
            appName: "pos-by-metabox-technology",
            reportName: "All_Products" // Your Zoho Creator report name
        });
        
        if (response.data) {
            // Update products cache
            productsCache = response.data.map(item => ({
                ID: item.ID,
                Product_Name: item.Product_Name,
                SKU: item.SKU,
                Category: item.Category,
                Material: item.Material,
                Description: item.Description,
               
               Price: parseFloat(item.Price) || 0,
                Available_Inventory: parseInt(item.Available_Inventory) || 0,
                Reorder_Level: parseInt(item.Reorder_Level) || 5,
                Dimensions: item.Dimensions,
                Photo: item.Photo,
                Quantity: parseInt(item.Available_Inventory) || 0
            }));
            
            // Display products (rest of your existing display code)
            // ... your existing display code here ...
            
            updateProductCounters();
        }
        
    } catch (error) {
        console.error('Error loading products from Zoho:', error);
        // Fallback to local cache
        showNotification('Using cached products. Zoho connection failed.', 'warning');
    }
}
function openProductManagement() {
    document.getElementById('productManagementModal').style.display = 'flex';
    switchProductTab('all-products');
    loadProductsForManagement();
    loadCategories();
    loadSuppliers();
    loadAnalytics();
}

function closeProductManagement() {
    document.getElementById('productManagementModal').style.display = 'none';
    selectedProducts = [];
}

function switchProductTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.product-tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    // Update active tab button
    document.querySelectorAll('.product-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Find the clicked tab and activate it
    const tabs = document.querySelectorAll('.product-tab');
    for (let i = 0; i < tabs.length; i++) {
        const tabText = tabs[i].textContent;
        if (tabText.includes('All Products') && tabName === 'all-products' ||
            tabText.includes('Add New Product') && tabName === 'add-product' ||
            tabText.includes('Stock Management') && tabName === 'stock-management' ||
            tabText.includes('Categories') && tabName === 'categories' ||
            tabText.includes('Bulk Operations') && tabName === 'bulk-operations' ||
            tabText.includes('Suppliers') && tabName === 'suppliers' ||
            tabText.includes('Analytics') && tabName === 'analytics') {
            tabs[i].classList.add('active');
            break;
        }
    }
    
    // Show/hide search filter
    document.getElementById('productSearchFilter').style.display = 
        (tabName === 'all-products') ? 'block' : 'none';
}

// ============================================
// PRODUCT LIST MANAGEMENT
// ============================================

async function loadProductsForManagement() {
    try {
        const grid = document.getElementById('productsManagementGrid');
        grid.innerHTML = '<div class="loading">Loading products...</div>';
        
        const products = await simulateZohoGetRecords('');
        
        let html = '';
        products.forEach(product => {
            const imageUrl = product.Photo || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f1f5f9"/><text x="50" y="50" font-family="Arial" font-size="14" fill="%2364748b" text-anchor="middle" dominant-baseline="middle">🪑</text></svg>';
            const stock = product.Quantity || product.Available_Inventory || 0;
            const price = parseFloat(product.Price || 0);
            const cost = parseFloat(product.Cost_Price || 0);
            const profit = price - cost;
            const margin = cost > 0 ? ((profit / cost) * 100).toFixed(1) : 0;
            
            html += `
                <div class="product-management-card" id="product-card-${product.ID}">
                    <div style="position: absolute; top: 10px; right: 10px;">
                        <input type="checkbox" 
                               class="product-select-checkbox" 
                               onchange="toggleProductSelection('${product.ID}')"
                               style="transform: scale(1.2);">
                    </div>
                    
                  
                    
                    <div class="product-management-info">
                        <div class="product-management-name">${product.Product_Name}</div>
                        <div class="product-management-sku">${product.SKU}</div>
                        <div class="product-management-price">${CONFIG.CURRENCY} ${price.toFixed(2)}</div>
                        <div style="font-size: 12px; color: #64748b;">
                            Cost: ${CONFIG.CURRENCY} ${cost.toFixed(2)} | Margin: ${margin}%
                        </div>
                        
                        <div class="product-management-stock">
                            <div class="product-stock-badge ${stock === 0 ? 'stock-out' : stock <= 5 ? 'stock-low' : 'stock-normal'}">
                                ${stock === 0 ? 'Out of Stock' : stock <= 5 ? `Low: ${stock}` : `${stock} in stock`}
                            </div>
                            <span style="font-size: 12px; color: #64748b;">
                                ${product.Category || 'Uncategorized'}
                            </span>
                        </div>
                    </div>
                    
                    <div class="product-management-actions">
                        <button class="btn btn-primary" onclick="editProduct('${product.ID}')" style="font-size: 11px;">
                            ✏️ Edit
                        </button>
                        <button class="btn btn-secondary" onclick="duplicateProduct('${product.ID}')" style="font-size: 11px;">
                            📋 Duplicate
                        </button>
                        <button class="btn btn-danger" onclick="deleteProduct('${product.ID}')" style="font-size: 11px;">
                            🗑️ Delete
                        </button>
                    </div>
                </div>
            `;
        });
        
        grid.innerHTML = html;
        updateProductCounters();
        
    } catch (error) {
        console.error('Error loading products for management:', error);
        document.getElementById('productsManagementGrid').innerHTML = 
            '<div class="empty-state">Error loading products</div>';
    }
}

function toggleProductSelection(productId) {             
    const index = selectedProducts.indexOf(productId);
    const card = document.getElementById(`product-card-${productId}`);
    
    if (index > -1) {
        selectedProducts.splice(index, 1);
        card.classList.remove('selected');
    } else {                                        
        selectedProducts.push(productId);
        card.classList.add('selected');
    }
}

function searchProductsInManagement() {
    const searchTerm = document.getElementById('productSearchInput').value.toLowerCase();
    const cards = document.querySelectorAll('.product-management-card');
    
    cards.forEach(card => {
        const name = card.querySelector('.product-management-name').textContent.toLowerCase();
        const sku = card.querySelector('.product-management-sku').textContent.toLowerCase();
        const category = card.querySelector('.product-management-stock span').textContent.toLowerCase();
        
        if (name.includes(searchTerm) || sku.includes(searchTerm) || category.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }    
    });
}

function filterProductsByCategory() {
    const category = document.getElementById('categoryFilter').value;                  
    const cards = document.querySelectorAll('.product-management-card');
    
    cards.forEach(card => {
        const cardCategory = card.querySelector('.product-management-stock span').textContent;
        
        if (!category || cardCategory === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function filterProductsByStock() {
    const filter = document.getElementById('stockFilter').value;
    const cards = document.querySelectorAll('.product-management-card');
    
    cards.forEach(card => {
        const badge = card.querySelector('.product-stock-badge');
        const stockText = badge.textContent;
        let show = true;
        
        switch(filter) {
            case 'in-stock':
                show = !badge.classList.contains('stock-out');
                break;
            case 'low-stock':
                show = badge.classList.contains('stock-low');
                break;
            case 'out-of-stock':
                show = badge.classList.contains('stock-out');
                break;
        }
        
        card.style.display = show ? 'block' : 'none';
    });
}

function refreshProductsList() {
    loadProductsForManagement();
    showNotification('Product list refreshed', 'success');
}

// ============================================
// PRODUCT CRUD OPERATIONS
// ============================================

async function saveNewProduct() {
    try {
        const productData = {
            Product_Name: document.getElementById('newProductName').value,
            SKU: document.getElementById('newProductSKU').value,
            Category: document.getElementById('newProductCategory').value,
            Material: document.getElementById('newProductMaterial').value,
            Description: document.getElementById('newProductDescription').value,
            Cost_Price: parseFloat(document.getElementById('newProductCostPrice').value) || 0,
           Price: parseFloat(document.getElementById('newProductSellingPrice').value) || 0,
            Available_Inventory: parseInt(document.getElementById('newProductStock').value) || 0,
            Reorder_Level: parseInt(document.getElementById('newProductReorderLevel').value) || 5,
            Dimensions: document.getElementById('newProductDimensions').value,
            Photo: document.getElementById('newProductImageUrl').value
        };
        
        // Validation
        if (!productData.Product_Name || !productData.SKU || !productData.Category) {
            alert('Please fill in all required fields (Name, SKU, Category)');
            return;
        }
        
        // Initialize Zoho SDK
        await ZOHO.CREATOR.init();
        
        // Prepare data for Zoho Creator (matching your form fields exactly)
        const zohoProductData = {
            "appName": CONFIG.APP_NAME, // "POS - By MetaBox Technology"
            "formName": "Products", // Your Zoho Creator form name
            "data": {
                "data": {
                    "Product_Name": productData.Product_Name,
                    "SKU": productData.SKU,
                    "Category": productData.Category,
                    "Material": productData.Material || "",
                    "Description": productData.Description || "",
                    "Cost_Price": productData.Cost_Price,
                    "Price": productData.Price,
                    "Available_Inventory": productData.Available_Inventory,
                    "Reorder_Level": productData.Reorder_Level,
                    "Dimensions": productData.Dimensions || "",
                    "Photo": productData.Photo || ""
                }
            }
        };
        
        console.log('Saving to Zoho Creator:', zohoProductData);
        
        // Save to Zoho Creator
        const response = await ZOHO.CREATOR.API.addRecord(zohoProductData);
        
        if (response.code === 3000) {
            // Success - add to local cache with Zoho ID
            const newProduct = {
                ID: response.ID || response.id || 'REC' + Date.now(),
                ...productData,
                // Map Available_Inventory to Quantity for compatibility
                Quantity: productData.Available_Inventory
            };
            
            productsCache.push(newProduct);
            
            // Update category counts
            updateProductCounts();
            
            // Clear form
            clearProductForm();
            
            // Refresh product list
            loadProductsForManagement();
            loadProducts(); // Refresh main POS product list
            
            // Show success message
            showNotification('Product saved successfully to Zoho Creator!', 'success');
            
            // Switch back to all products tab
            switchProductTab('all_products');
            
        } else {
            console.error('Zoho Creator error:', response);
            throw new Error(response.message || 'Failed to save to Zoho Creator');
        }
        
    } catch (error) {
        console.error('Error saving product:', error);
        alert('Error saving product to Zoho Creator. Please check console for details.');
    }
}

function clearProductForm() {
    document.getElementById('newProductName').value = '';
    document.getElementById('newProductSKU').value = '';
    document.getElementById('newProductMaterial').value = '';
    document.getElementById('newProductDescription').value = '';
    document.getElementById('newProductCostPrice').value = '';
    document.getElementById('newProductSellingPrice').value = '';
    document.getElementById('newProductStock').value = '';
    document.getElementById('newProductReorderLevel').value = '5';
    document.getElementById('newProductDimensions').value = '';
    document.getElementById('newProductImageUrl').value = '';
    document.getElementById('imagePreview').innerHTML = 'Image Preview';
    
    // Reset button to "Save Product"
    const submitBtn = document.querySelector('#add-product-tab .btn-success');
    if (submitBtn) {
        submitBtn.textContent = '💾 Save Product';
        submitBtn.onclick = saveNewProduct;
    }
}

async function editProduct(productId) {
    const product = productsCache.find(p => p.ID === productId);
    if (!product) return;
    
    // Fill form with product data (existing code)
    document.getElementById('newProductName').value = product.Product_Name;
    document.getElementById('newProductSKU').value = product.SKU;
    document.getElementById('newProductCategory').value = product.Category;
    document.getElementById('newProductMaterial').value = product.Material || '';
    document.getElementById('newProductDescription').value = product.Description || '';
    document.getElementById('newProductCostPrice').value = product.Cost_Price || 0;
    document.getElementById('newProductSellingPrice').value = product.Price || 0;
    document.getElementById('newProductStock').value = product.Quantity || product.Available_Inventory || 0;
    document.getElementById('newProductReorderLevel').value = product.Reorder_Level || 5;
    document.getElementById('newProductDimensions').value = product.Dimensions || '';
    document.getElementById('newProductImageUrl').value = product.Photo || '';
    
    // Change button to "Update Product"
    const submitBtn = document.querySelector('#add-product-tab .btn-success');
    if (submitBtn) {
        submitBtn.textContent = '💾 Update Product';
        submitBtn.onclick = function() { updateProductInZoho(productId); };
    }
    
    // Switch to add product tab
    switchProductTab('add-product');
    showNotification('Editing product: ' + product.Product_Name, 'info');
}

async function updateProductInZoho(productId) {
    try {
        const product = productsCache.find(p => p.ID === productId);
        if (!product) return;
        
        const updatedData = {
            Product_Name: document.getElementById('newProductName').value,
            SKU: document.getElementById('newProductSKU').value,
            Category: document.getElementById('newProductCategory').value,
            Material: document.getElementById('newProductMaterial').value,
            Description: document.getElementById('newProductDescription').value,
            Cost_Price: parseFloat(document.getElementById('newProductCostPrice').value) || 0,
           Price: parseFloat(document.getElementById('newProductSellingPrice').value) || 0,
            Available_Inventory: parseInt(document.getElementById('newProductStock').value) || 0,
            Reorder_Level: parseInt(document.getElementById('newProductReorderLevel').value) || 5,
            Dimensions: document.getElementById('newProductDimensions').value,
            Photo: document.getElementById('newProductImageUrl').value
        };
        
        // Initialize Zoho SDK
        await ZOHO.CREATOR.init();
        
        // Update in Zoho Creator
        const updateConfig = {
            "appName": CONFIG.APP_NAME,
            "formName": "Products",
            "recordId": productId, // Zoho Creator record ID
            "data": {
                "data": {
                    "Product_Name": updatedData.Product_Name,
                    "SKU": updatedData.SKU,
                    "Category": updatedData.Category,
                    "Material": updatedData.Material || "",
                    "Description": updatedData.Description || "",
                    "Cost_Price": updatedData.Cost_Price,
                    "Price": updatedData.Price,
                    "Available_Inventory": updatedData.Available_Inventory,
                    "Reorder_Level": updatedData.Reorder_Level,
                    "Dimensions": updatedData.Dimensions || "",
                    "Photo": updatedData.Photo || ""
                }
            }
        };
        
        const response = await ZOHO.CREATOR.API.updateRecord(updateConfig);
        
        if (response.code === 3000) {
            // Update local cache
            Object.assign(product, updatedData);
            product.Quantity = updatedData.Available_Inventory;
            
            // Update category counts
            updateProductCounts();
            
            // Clear form and reset button
            clearProductForm();
            const submitBtn = document.querySelector('#add-product-tab .btn-success');
            if (submitBtn) {
                submitBtn.textContent = '💾 Save Product';
                submitBtn.onclick = saveNewProduct;
            }
            
            // Refresh lists
            loadProductsForManagement();
            loadProducts();
            
            showNotification('Product updated in Zoho Creator!', 'success');
            switchProductTab('all_products');
        } else {
            throw new Error(response.message || 'Update failed');
        }
        
    } catch (error) {
        console.error('Error updating product:', error);
        alert('Error updating product in Zoho Creator');
    }
}

async function duplicateProduct(productId) {
    const product = productsCache.find(p => p.ID === productId);
    if (!product) return;
    
    const confirmDuplicate = confirm(`Duplicate "${product.Product_Name}"?`);
    if (!confirmDuplicate) return;
    
    const duplicateData = {
        ...product,
        Product_Name: product.Product_Name + ' (Copy)',
        SKU: product.SKU + '-COPY',
        ID: 'REC' + Date.now() // Generate new ID
    };
    
    try {
        // Add to cache
        productsCache.push(duplicateData);
        
        // Update category counts
        updateProductCounts();
        
        loadProductsForManagement();
        showNotification('Product duplicated successfully', 'success');
    } catch (error) {
        console.error('Error duplicating product:', error);
        alert('Error duplicating product');
    }
}

async function deleteProduct(productId) {
    const product = productsCache.find(p => p.ID === productId);
    if (!product) return;
    
    const confirmDelete = confirm(`Are you sure you want to delete "${product.Product_Name}"? This will delete it from Zoho Creator too.`);
    if (!confirmDelete) return;
    
    try {
        // Initialize Zoho SDK
        await ZOHO.CREATOR.init();
        
        // Delete from Zoho Creator
        const deleteConfig = {
            "appName": CONFIG.APP_NAME,
            "formName": "Products",
            "recordId": productId
        };
        
        const response = await ZOHO.CREATOR.API.deleteRecord(deleteConfig);
        
        if (response.code === 3000) {
            // Remove from cache
            productsCache = productsCache.filter(p => p.ID !== productId);
            
            // Update category counts
            updateProductCounts();
            
            // Refresh list
            loadProductsForManagement();
            
            showNotification('Product deleted from Zoho Creator', 'success');
        } else {
            throw new Error(response.message || 'Delete failed');
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        alert('Error deleting product from Zoho Creator');
    }
}

// ============================================
// STOCK MANAGEMENT
// ============================================

function populateStockProductDropdown() {
    const select = document.getElementById('stockProductSelect');
    select.innerHTML = '<option value="">Select a product...</option>';
    
    productsCache.forEach(product => {
        select.innerHTML += `
            <option value="${product.ID}">
                ${product.Product_Name} (${product.SKU}) - Stock: ${product.Quantity || 0}
            </option>
        `;
    });
}

async function loadProductStockInfo() {
    const productId = document.getElementById('stockProductSelect').value;
    if (!productId) return;
    
    const product = productsCache.find(p => p.ID === productId);
    if (!product) return;
    
    document.getElementById('currentStockDisplay').textContent = product.Quantity || 0;
    
    // Load stock history
    loadStockHistory(productId);
}

async function adjustStock(action) {
    const productId = document.getElementById('stockProductSelect').value;
    const quantity = parseInt(document.getElementById('stockAdjustmentQty').value) || 0;
    const reason = document.getElementById('stockAdjustmentReason').value || 'Manual adjustment';
    
    if (!productId) {
        alert('Please select a product first');
        return;
    }
    
    if (quantity <= 0) {
        alert('Please enter a valid quantity');
        return;
    }
    
    const product = productsCache.find(p => p.ID === productId);
    if (!product) return;
    
    const currentStock = product.Quantity || product.Available_Inventory || 0;
    let newStock = currentStock;
    
    if (action === 'increase') {
        newStock = currentStock + quantity;
    } else if (action === 'decrease') {
        if (currentStock < quantity) {
            alert(`Cannot remove ${quantity} items. Only ${currentStock} in stock.`);
            return;
        }
        newStock = currentStock - quantity;
    }
    
    try {
        // Update in Zoho Creator
        await ZOHO.CREATOR.init();
        
        const updateConfig = {
            "appName": CONFIG.APP_NAME,
            "formName": "Products",
            "recordId": productId,
            "data": {
                "data": {
                    "Available_Inventory": newStock
                }
            }
        };
        
        const response = await ZOHO.CREATOR.API.updateRecord(updateConfig);
        
        if (response.code === 3000) {
            // Update local cache
            product.Quantity = newStock;
            product.Available_Inventory = newStock;
            
            // Update display
            document.getElementById('currentStockDisplay').textContent = newStock;
            
            // Add to stock history
            addStockHistory(productId, action, quantity, newStock, reason);
            
            // Clear inputs
            document.getElementById('stockAdjustmentQty').value = '1';
            document.getElementById('stockAdjustmentReason').value = '';
            
            // Refresh main product list
            loadProducts();
            
            showNotification(`Stock ${action}d by ${quantity} units and synced to Zoho Creator`, 'success');
            
        } else {
            throw new Error(response.message || 'Stock update failed');
        }
        
    } catch (error) {
        console.error('Error adjusting stock:', error);
        alert('Error updating stock in Zoho Creator');
    }
}

function addStockHistory(productId, type, quantity, newTotal, reason) {
    if (!productManagementData.stockHistory[productId]) {
        productManagementData.stockHistory[productId] = [];
    }
    
    const historyEntry = {
        date: new Date().toLocaleString(),
        type: type,
        quantity: quantity,
        newTotal: newTotal,
        reason: reason
    };
    
    productManagementData.stockHistory[productId].unshift(historyEntry);
    
    // Update history table
    loadStockHistory(productId);
}

function loadStockHistory(productId) {
    const tbody = document.getElementById('stockHistoryBody');
    const history = productManagementData.stockHistory[productId] || [];
    
    if (history.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 20px; color: #94a3b8;">
                    No stock history available
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    history.forEach(entry => {
        const typeIcon = entry.type === 'increase' ? '➕' : '➖';
        const typeColor = entry.type === 'increase' ? '#10b981' : '#ef4444';
        
        html += `
            <tr>
                <td>${entry.date}</td>
                <td><span style="color: ${typeColor}">${typeIcon} ${entry.type}</span></td>
                <td>${entry.quantity}</td>
                <td>${entry.newTotal}</td>
                <td>${entry.reason}</td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

// ============================================
// CATEGORY MANAGEMENT
// ============================================

function loadCategories() {
    const categoryList = document.getElementById('categoryList');
    let html = '';
    
    productManagementData.categories.forEach(category => {
        // Count products in this category
        const productCount = productsCache.filter(p => p.Category === category).length;
        
        html += `
            <div class="category-tag">
                ${category}
                <span style="background: white; color: #2c3e50; padding: 2px 6px; border-radius: 10px; font-size: 10px;">
                    ${productCount}
                </span>
                <span onclick="removeCategory('${category}')" style="cursor: pointer; color: #ef4444; margin-left: 5px;">
                    ×
                </span>
            </div>
        `;
    });
    
    categoryList.innerHTML = html;
    updateCategoryStats();
}

function addNewCategory() {
    const newCategory = document.getElementById('newCategoryName').value.trim();
    if (!newCategory) return;
    
    if (productManagementData.categories.includes(newCategory)) {
        alert('Category already exists');
        return;
    }
    
    productManagementData.categories.push(newCategory);
    loadCategories();
    document.getElementById('newCategoryName').value = '';
    
    // Also update the category dropdown in add product form
    updateCategoryDropdowns();
    
    showNotification(`Category "${newCategory}" added`, 'success');
}

function removeCategory(category) {
    if (!confirm(`Remove category "${category}"? Products in this category won't be deleted.`)) return;
    
    productManagementData.categories = productManagementData.categories.filter(c => c !== category);
    loadCategories();
    updateCategoryDropdowns();
    showNotification(`Category "${category}" removed`, 'success');
}

function updateCategoryDropdowns() {
    // Update category filter
    const filterSelect = document.getElementById('categoryFilter');
    filterSelect.innerHTML = '<option value="">All Categories</option>';
    productManagementData.categories.forEach(category => {
        filterSelect.innerHTML += `<option value="${category}">${category}</option>`;
    });
    
    // Update add product category dropdown
    const addProductSelect = document.getElementById('newProductCategory');
    addProductSelect.innerHTML = '';
    productManagementData.categories.forEach(category => {
        addProductSelect.innerHTML += `<option value="${category}">${category}</option>`;
    });
    addProductSelect.innerHTML += '<option value="Other">Other</option>';
}

function updateCategoryStats() {
    const statsDiv = document.getElementById('categoryStats');
    let html = '<div style="background: #f8fafc; padding: 15px; border-radius: 10px;">';
    
    productManagementData.categories.forEach(category => {
        const productsInCategory = productsCache.filter(p => p.Category === category);
        const totalStock = productsInCategory.reduce((sum, p) => sum + (p.Quantity || 0), 0);
        const totalValue = productsInCategory.reduce((sum, p) => {
            return sum + ((p.Quantity || 0) * (p.Cost_Price || 0));
        }, 0);
        
        html += `
            <div style="margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid #e2e8f0;">
                <div style="font-weight: 700; color: #2c3e50;">${category}</div>
                <div style="font-size: 13px; color: #64748b; margin-top: 5px;">
                    Products: ${productsInCategory.length} | 
                    Stock: ${totalStock} units | 
                    Value: ${CONFIG.CURRENCY} ${totalValue.toFixed(2)}
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    statsDiv.innerHTML = html;
}

// ============================================
// BULK OPERATIONS 
// ============================================

function openBulkPriceUpdate() {
    if (selectedProducts.length === 0) {
        alert('Please select products first by checking the boxes');
        return;
    }
    
    const percentage = prompt('Enter percentage increase/decrease (e.g., 10 for 10% increase, -5 for 5% decrease):');
    if (percentage === null) return;
    
    const percent = parseFloat(percentage);
    if (isNaN(percent)) {
        alert('Please enter a valid number');
        return;
    }
    
    const confirmUpdate = confirm(`Update prices by ${percent}% for ${selectedProducts.length} selected products?`);
    if (!confirmUpdate) return;
    
    selectedProducts.forEach(productId => {
        const product = productsCache.find(p => p.ID === productId);
        if (product && product.Price) {
            const newPrice = product.Price * (1 + percent/100);
            product.Price = Math.round(newPrice * 100) / 100;
        }
    });
    
    loadProductsForManagement();
    showNotification(`Updated prices for ${selectedProducts.length} products`, 'success');
}

function openBulkStockUpdate() {
    if (selectedProducts.length === 0) {
        alert('Please select products first by checking the boxes');
        return;
    }
    
    const action = prompt('Enter:\n"+" followed by number to add stock (e.g., +10)\n"-" followed by number to remove stock (e.g., -5)\nOr just number to set stock (e.g., 25):');
    if (action === null) return;
    
    let amount = 0;
    let operation = 'set';
    
    if (action.startsWith('+')) {
        operation = 'add';
        amount = parseInt(action.substring(1));
    } else if (action.startsWith('-')) {
        operation = 'remove';
        amount = parseInt(action.substring(1));
    } else {
        operation = 'set';
        amount = parseInt(action);
    }
    
    if (isNaN(amount) || amount < 0) {
        alert('Please enter a valid number');
        return;
    }
    
    const confirmUpdate = confirm(`${operation.charAt(0).toUpperCase() + operation.slice(1)} stock by ${amount} for ${selectedProducts.length} selected products?`);
    if (!confirmUpdate) return;
    
    selectedProducts.forEach(productId => {
        const product = productsCache.find(p => p.ID === productId);
        if (product) {
            if (operation === 'add') {
                product.Quantity = (product.Quantity || 0) + amount;
            } else if (operation === 'remove') {
                product.Quantity = Math.max(0, (product.Quantity || 0) - amount);
            } else {
                product.Quantity = amount;
            }
        }
    });
    
    loadProductsForManagement();
    showNotification(`Updated stock for ${selectedProducts.length} products`, 'success');
}


function importProductsFromCSV() {
    alert('CSV import feature would open a file selector and parse CSV data.\n\nIn production, this would upload to your Zoho Creator.');
    
    // Simulate CSV import
    const csvData = `Product Name,SKU,Category,Cost Price,Selling Price,Stock
New Sofa,SOFA-NEW01,Sofa,15000,21000,10
New Table,TABLE-NEW01,Table,8000,12000,15`;
    
    console.log('CSV import simulation:', csvData);
}

function exportProductsToCSV() {
    let csv = 'Product Name,SKU,Category,Material,Cost Price,Selling Price,Stock,Dimensions\n';
    
    productsCache.forEach(product => {
        csv += `"${product.Product_Name}","${product.SKU}","${product.Category}","${product.Material || ''}",`;
        csv += `${product.Cost_Price || 0},${product.Price || 0},${product.Quantity || 0},"${product.Dimensions || ''}"\n`;
    });
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `products_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification('Products exported to CSV', 'success');
}

// ============================================
// SUPPLIER MANAGEMENT
// ============================================

function loadSuppliers() {
    const suppliersList = document.getElementById('suppliersList');
    
    // Sample suppliers data
    const suppliers = [
        {
            id: 1,
            name: 'WoodCraft Suppliers Ltd',
            contact: 'Mr. Raj Patel',
            phone: '+230 5XX-XXXX',
            email: 'raj@woodcraft.mu',
            products: ['Mahogany Wood', 'Teak Wood', 'Pine Wood']
        },
        {
            id: 2,
            name: 'Fabric World Mauritius',
            contact: 'Ms. Marie Chen',
            phone: '+230 5XX-XXXX',
            email: 'marie@fabricworld.mu',
            products: ['Velvet Fabric', 'Leather', 'Cotton']
        },
        {
            id: 3,
            name: 'Metal Works Co.',
            contact: 'Mr. Ahmed Khan',
            phone: '+230 5XX-XXXX',
            email: 'ahmed@metalworks.mu',
            products: ['Steel Frames', 'Glass Panels', 'Metal Fixtures']
        }
    ];
    
    productManagementData.suppliers = suppliers;
    
    let html = '';
    suppliers.forEach(supplier => {
        html += `
            <div class="supplier-card">
                <div class="supplier-header">
                    <div class="supplier-name">${supplier.name}</div>
                    <div>
                        <button class="btn btn-secondary" style="padding: 5px 10px; font-size: 12px;" onclick="editSupplier(${supplier.id})">
                            Edit
                        </button>
                    </div>
                </div>
                <div class="supplier-contact">
                    📞 ${supplier.phone} | ✉️ ${supplier.email}
                </div>
                <div style="font-size: 13px; color: #2c3e50; margin: 10px 0;">
                    <strong>Contact:</strong> ${supplier.contact}
                </div>
                <div style="font-size: 13px; color: #64748b;">
                    <strong>Supplies:</strong> ${supplier.products.join(', ')}
                </div>
            </div>
        `;
    });
    
    suppliersList.innerHTML = html;
}

function openAddSupplierModal() {
    const name = prompt('Enter supplier name:');
    if (!name) return;
    
    const contact = prompt('Enter contact person:');
    const phone = prompt('Enter phone number:');
    const email = prompt('Enter email:');
    const products = prompt('Enter products supplied (comma separated):');
    
    if (name && contact && phone) {
        const newSupplier = {
            id: productManagementData.suppliers.length + 1,
            name: name,
            contact: contact,
            phone: phone,
            email: email || '',
            products: products ? products.split(',').map(p => p.trim()) : []
        };
        
        productManagementData.suppliers.push(newSupplier);
        loadSuppliers();
        showNotification('Supplier added successfully', 'success');
    }
}

function editSupplier(supplierId) {
    const supplier = productManagementData.suppliers.find(s => s.id === supplierId);
    if (!supplier) return;
    
    alert(`Edit supplier: ${supplier.name}\n\nIn production, this would open an edit form.`);
}

// ============================================
// ANALYTICS 
// ============================================

function loadAnalytics() {
    // Calculate statistics
    const totalProducts = productsCache.length;
    const totalStockValue = productsCache.reduce((sum, p) => {
        return sum + ((p.Quantity || 0) * (p.Cost_Price || 0));
    }, 0);
    
    const lowStockItems = productsCache.filter(p => (p.Quantity || 0) <= 3 && (p.Quantity || 0) > 0).length;
    const outOfStockItems = productsCache.filter(p => (p.Quantity || 0) === 0).length;
    
    // Update counters
    document.getElementById('totalProductsCount').textContent = totalProducts;
    document.getElementById('totalStockValue').textContent = `${CONFIG.CURRENCY} ${totalStockValue.toFixed(2)}`;
    document.getElementById('lowStockCount').textContent = lowStockItems;
    document.getElementById('outOfStockCount').textContent = outOfStockItems;
    
    // Load best selling products (simulated)
    loadBestSellingProducts();
}

function loadBestSellingProducts() {
    const bestSellingDiv = document.getElementById('bestSellingProducts');
    
    // Simulate best selling products
    const bestSellers = [
        { name: 'King Size Bed - Mahogany', sales: 42, revenue: 1087800 },
        { name: 'L-Shaped Sofa - Velvet', sales: 28, revenue: 1285200 },
        { name: 'Dining Table - Teak Wood', sales: 35, revenue: 1046500 },
        { name: 'Office Chair - Executive', sales: 51, revenue: 657900 },
        { name: 'Wardrobe - 3 Door', sales: 19, revenue: 758100 }
    ];
    
    let html = '<div style="background: #f8fafc; padding: 20px; border-radius: 10px;">';
    
    bestSellers.forEach((product, index) => {
        const revenuePerUnit = product.revenue / product.sales;
        
        html += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; border-bottom: 1px solid #e2e8f0;">
                <div>
                    <div style="font-weight: 700; color: #2c3e50;">${index + 1}. ${product.name}</div>
                    <div style="font-size: 13px; color: #64748b; margin-top: 3px;">
                        ${product.sales} units sold • ${CONFIG.CURRENCY} ${(product.revenue).toLocaleString()} total
                    </div>
                </div>
                <div style="font-weight: 700; color: #00b09b;">
                    ${CONFIG.CURRENCY} ${revenuePerUnit.toFixed(0)}/unit
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    bestSellingDiv.innerHTML = html;
}

// ============================================
// LOW STOCK MANAGEMENT
// ============================================


function viewLowStock() {
    const lowStockProducts = productsCache.filter(p => (p.Quantity || 0) <= 3 && (p.Quantity || 0) > 0);
    const outOfStockProducts = productsCache.filter(p => (p.Quantity || 0) === 0);
    
    if (lowStockProducts.length === 0 && outOfStockProducts.length === 0) {
        alert('No low stock or out of stock items found.');
        return;
    }
    
    document.getElementById('lowStockModal').style.display = 'flex';
    loadLowStockItems();
}

function loadLowStockItems() {
    const lowStockProducts = productsCache.filter(p => (p.Quantity || 0) <= 3 && (p.Quantity || 0) > 0);
    const outOfStockProducts = productsCache.filter(p => (p.Quantity || 0) === 0);
    
    let html = '<div style="margin-bottom: 20px;">';
    
    if (lowStockProducts.length > 0) {
        html += `<h3 style="color: #ed8936; margin-bottom: 15px;">⚠️ Low Stock Items (${lowStockProducts.length})</h3>`;
        lowStockProducts.forEach(product => {
            const imageUrl = product.Photo || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f1f5f9"/><text x="50" y="50" font-family="Arial" font-size="14" fill="%2364748b" text-anchor="middle" dominant-baseline="middle">🪑</text></svg>';
            
            html += `
                <div class="low-stock-item">
                   
                    <div class="low-stock-details">
                        <div class="low-stock-name">${product.Product_Name}</div>
                        <div class="low-stock-info">
                            SKU: ${product.SKU} | Category: ${product.Category} | Current Stock: ${product.Quantity}
                        </div>
                        <div style="margin-top: 8px;">
                            <input type="number" id="restock-${product.ID}" 
                                   placeholder="Restock quantity" 
                                   style="padding: 8px; border: 2px solid #e2e8f0; border-radius: 8px; width: 120px; margin-right: 10px;">
                            <button class="btn btn-primary" style="padding: 8px 16px; font-size: 12px;" 
                                    onclick="restockProduct('${product.ID}')">
                                ➕ Add Stock
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
    }
    
    if (outOfStockProducts.length > 0) {
        html += `<h3 style="color: #f56565; margin: 20px 0 15px 0;">🚨 Out of Stock Items (${outOfStockProducts.length})</h3>`;
        outOfStockProducts.forEach(product => {
            const imageUrl = product.Photo || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f1f5f9"/><text x="50" y="50" font-family="Arial" font-size="14" fill="%2364748b" text-anchor="middle" dominant-baseline="middle">🪑</text></svg>';
            
            html += `
                <div class="low-stock-item critical">
                   
                    <div class="low-stock-details">
                        <div class="low-stock-name">${product.Product_Name}</div>
                        <div class="low-stock-info">
                            SKU: ${product.SKU} | Category: ${product.Category} | Status: OUT OF STOCK
                        </div>
                        <div style="margin-top: 8px;">
                            <input type="number" id="restock-${product.ID}" 
                                   placeholder="Restock quantity" 
                                   style="padding: 8px; border: 2px solid #fecaca; border-radius: 8px; width: 120px; margin-right: 10px;">
                            <button class="btn btn-danger" style="padding: 8px 16px; font-size: 12px;" 
                                    onclick="restockProduct('${product.ID}')">
                                🚨 Urgent Restock
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
    }
    
    html += '</div>';
    
    document.getElementById('lowStockContent').innerHTML = html;
}

function restockProduct(productId) {
    const quantityInput = document.getElementById(`restock-${productId}`);
    const quantity = parseInt(quantityInput.value) || 0;
    
    if (quantity <= 0) {
        alert('Please enter a valid quantity');
        return;
    }
    
    const product = productsCache.find(p => p.ID === productId);
    if (!product) return;
    
    product.Quantity = (product.Quantity || 0) + quantity;
    
    // Update stock history
    if (!productManagementData.stockHistory[productId]) {
        productManagementData.stockHistory[productId] = [];
    }
    
    productManagementData.stockHistory[productId].unshift({
        date: new Date().toLocaleString(),
        type: 'increase',
        quantity: quantity,
        newTotal: product.Quantity,
        reason: 'Restock from low stock alert'
    });
    
    showNotification(`Restocked ${product.Product_Name} with ${quantity} units`, 'success');
    loadLowStockItems();
    
    // Refresh products list
    loadProducts();
}

function generateRestockOrder() {
    const lowStockProducts = productsCache.filter(p => (p.Quantity || 0) <= 5);
    
    if (lowStockProducts.length === 0) {
        alert('No items need restocking');
        return;
    }
    
    let orderContent = `📋 RESTOCK ORDER\n`;
    orderContent += `Date: ${new Date().toLocaleDateString('en-MU')}\n`;
    orderContent += `Generated by: ${currentCashier || 'System'}\n`;
    orderContent += `================================\n\n`;
    
    lowStockProducts.forEach(product => {
        const suggestedQty = product.Category === 'Bed' ? 10 : 
                           product.Category === 'Sofa' ? 8 : 
                           product.Category === 'Table' ? 12 : 15;
        
        orderContent += `${product.Product_Name}\n`;
        orderContent += `  SKU: ${product.SKU}\n`;
        orderContent += `  Current: ${product.Quantity} | Suggested: ${suggestedQty}\n`;
        orderContent += `  Category: ${product.Category}\n`;
        orderContent += `--------------------------------\n`;
    });
    
    orderContent += `\nTotal Items: ${lowStockProducts.length}`;
    
    // Create print window
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Restock Order - ${CONFIG.COMPANY_INFO.name}</title>
                <style>
                    body { font-family: 'Courier New', monospace; padding: 30px; }
                    pre { font-family: 'Courier New', monospace; }
                </style>
            </head>
            <body>
                <pre>${orderContent}</pre>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(function() { window.close(); }, 1000);
                    }
                <\/script>
            </body>
        </html>
    `);
    printWindow.document.close();
    
    showNotification('Restock order generated', 'success');
}

function exportLowStockList() {
    const lowStockProducts = productsCache.filter(p => (p.Quantity || 0) <= 5);
    
    if (lowStockProducts.length === 0) {
        alert('No low stock items to export');
        return;
    }
    
    let csv = 'Product Name,SKU,Category,Current Stock,Reorder Level,Supplier\n';
    
    lowStockProducts.forEach(product => {
        csv += `"${product.Product_Name}","${product.SKU}","${product.Category}",`;
        csv += `${product.Quantity || 0},5,"Auto-generated"\n`;
    });
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `low_stock_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification('Low stock list exported', 'success');
}

function closeLowStockModal() {
    document.getElementById('lowStockModal').style.display = 'none';
}

// ============================================
// DAILY REPORTS
// ============================================

function openDailyReports() {
    document.getElementById('dailyReportsModal').style.display = 'flex';
    document.getElementById('reportDateTitle').textContent = `Date: ${new Date().toLocaleDateString('en-MU')}`;
    switchReportTab('sales');
    loadSalesSummary();
}

function closeDailyReportsModal() {
    document.getElementById('dailyReportsModal').style.display = 'none';
}

function switchReportTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.report-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab
    event.target.classList.add('active');
    
    // Load appropriate content
    switch(tabName) {
        case 'sales':
            loadSalesSummary();
            break;
        case 'products':
            loadTopProductsReport();
            break;
        case 'payment':
            loadPaymentMethodsReport();
            break;
        case 'cashier':
            loadCashierPerformance();
            break;
    }
}

function loadSalesSummary() {
    const today = new Date().toISOString().split('T')[0];
    const todayTransactions = transactions.filter(t => 
        t.date.split('T')[0] === today
    );
    
    const totalSales = todayTransactions.reduce((sum, t) => sum + t.total, 0);
    const totalTransactions = todayTransactions.length;
    const averageSale = totalTransactions > 0 ? totalSales / totalTransactions : 0;
    const totalItems = todayTransactions.reduce((sum, t) => sum + t.items, 0);
    
    let html = `
        <div class="report-summary-grid">
            <div class="report-summary-card">
                <div class="report-summary-label">Total Sales</div>
                <div class="report-summary-value">${CONFIG.CURRENCY} ${totalSales.toLocaleString()}</div>
            </div>
            <div class="report-summary-card">
                <div class="report-summary-label">Transactions</div>
                <div class="report-summary-value">${totalTransactions}</div>
            </div>
            <div class="report-summary-card">
                <div class="report-summary-label">Average Sale</div>
                <div class="report-summary-value">${CONFIG.CURRENCY} ${averageSale.toFixed(2)}</div>
            </div>
            <div class="report-summary-card">
                <div class="report-summary-label">Items Sold</div>
                <div class="report-summary-value">${totalItems}</div>
            </div>
        </div>
        
        <h3 style="margin: 20px 0 15px 0;">Today's Transactions</h3>
    `;
    
    if (todayTransactions.length === 0) {
        html += '<div class="empty-state">No transactions today</div>';
    } else {
        html += '<div style="max-height: 300px; overflow-y: auto;">';
        todayTransactions.forEach(transaction => {
            html += `
                <div class="transaction-item">
                    <div class="transaction-details">
                        <div class="transaction-id">${transaction.id}</div>
                        <div class="transaction-customer">
                            ${transaction.customer} • ${transaction.date.split(' ')[1]} • ${transaction.items} items
                        </div>
                    </div>
                    <div class="transaction-amount">
                        ${CONFIG.CURRENCY} ${transaction.total.toFixed(2)}
                    </div>
                </div>
            `;
        });
        html += '</div>';
    }
    
    document.getElementById('dailyReportContent').innerHTML = html;
}

function loadTopProductsReport() {
    // Simulate product sales data
    const productSales = [
        { name: 'King Size Bed - Mahogany', sales: 3, revenue: 77700 },
        { name: 'L-Shaped Sofa - Velvet', sales: 2, revenue: 91800 },
        { name: 'Dining Table - Teak Wood', sales: 4, revenue: 119600 },
        { name: 'Office Chair - Executive', sales: 5, revenue: 64500 },
        { name: 'Wardrobe - 3 Door', sales: 1, revenue: 39900 }
    ];
    
    let html = '<h3 style="margin-bottom: 15px;">Top Selling Products Today</h3>';
    html += '<div style="max-height: 400px; overflow-y: auto;">';
    
    productSales.forEach((product, index) => {
        html += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; border-bottom: 1px solid #e2e8f0;">
                <div>
                    <div style="font-weight: 700; color: #2c3e50;">${index + 1}. ${product.name}</div>
                    <div style="font-size: 13px; color: #64748b; margin-top: 3px;">
                        ${product.sales} units sold • ${CONFIG.CURRENCY} ${product.revenue.toLocaleString()} total
                    </div>
                </div>
                <div style="font-weight: 700; color: #00b09b;">
                    ${CONFIG.CURRENCY} ${(product.revenue / product.sales).toFixed(0)}/unit
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    document.getElementById('dailyReportContent').innerHTML = html;
}

function loadPaymentMethodsReport() {
    const paymentMethods = {
        'Cash': 125000,
        'Card': 89000,
        'Bank Transfer': 45000,
        'Mixed': 0
    };
    
    // Calculate totals
    const total = Object.values(paymentMethods).reduce((a, b) => a + b, 0);
    
    let html = '<h3 style="margin-bottom: 15px;">Payment Methods Distribution</h3>';
    html += '<div style="margin-bottom: 20px;">';
    
    Object.entries(paymentMethods).forEach(([method, amount]) => {
        if (amount > 0) {
            const percentage = ((amount / total) * 100).toFixed(1);
            html += `
                <div style="margin-bottom: 15px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                        <span style="font-weight: 600;">${method}</span>
                        <span>${percentage}%</span>
                    </div>
                    <div style="background: #e2e8f0; height: 20px; border-radius: 10px; overflow: hidden;">
                        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                                    height: 100%; width: ${percentage}%; border-radius: 10px;"></div>
                    </div>
                    <div style="text-align: right; font-size: 13px; color: #64748b; margin-top: 3px;">
                        ${CONFIG.CURRENCY} ${amount.toLocaleString()}
                    </div>
                </div>
            `;
        }
    });
    
    html += `
        </div>
        <div style="background: #f8fafc; padding: 15px; border-radius: 10px; text-align: center;">
            <div style="font-size: 24px; font-weight: 800; color: #2c3e50;">
                ${CONFIG.CURRENCY} ${total.toLocaleString()}
            </div>
            <div style="color: #64748b;">Total Processed Today</div>
        </div>
    `;
    
    document.getElementById('dailyReportContent').innerHTML = html;
}

function loadCashierPerformance() {
    const cashierStats = {
        'Sarah Johnson': { sales: 136735, transactions: 2, items: 4 },
        'Mike Williams': { sales: 179535, transactions: 2, items: 6 }
    };
    
    let html = '<h3 style="margin-bottom: 15px;">Cashier Performance Today</h3>';
    html += '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px;">';
    
    Object.entries(cashierStats).forEach(([cashier, stats]) => {
        const averageSale = stats.transactions > 0 ? stats.sales / stats.transactions : 0;
        
        html += `
            <div style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 20px;">
                <div style="font-weight: 800; font-size: 18px; color: #2c3e50; margin-bottom: 15px;">
                    ${cashier}
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <div style="text-align: center;">
                        <div style="font-size: 24px; font-weight: 800; color: #667eea;">
                            ${stats.transactions}
                        </div>
                        <div style="font-size: 12px; color: #64748b;">Transactions</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 24px; font-weight: 800; color: #48bb78;">
                            ${stats.items}
                        </div>
                        <div style="font-size: 12px; color: #64748b;">Items Sold</div>
                    </div>
                </div>
                <div style="margin-top: 15px; text-align: center;">
                    <div style="font-size: 20px; font-weight: 800; color: #2c3e50;">
                        ${CONFIG.CURRENCY} ${stats.sales.toLocaleString()}
                    </div>
                    <div style="font-size: 13px; color: #64748b;">
                        Total Sales • Avg: ${CONFIG.CURRENCY} ${averageSale.toFixed(2)}
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    document.getElementById('dailyReportContent').innerHTML = html;
}

function printDailyReport() {
    const reportContent = document.getElementById('dailyReportContent').innerHTML;
    const reportTitle = document.querySelector('.modal-title').textContent;
    const reportDate = document.querySelector('.modal-subtitle').textContent;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>${reportTitle}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 30px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .report-title { font-size: 24px; font-weight: bold; }
                    .report-date { color: #666; margin-top: 10px; }
                    .report-content { margin-top: 20px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="report-title">${reportTitle}</div>
                    <div class="report-date">${reportDate}</div>
                </div>
                <div class="report-content">${reportContent}</div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(function() { window.close(); }, 1000);
                    }
                <\/script>
            </body>
        </html>
    `);
    printWindow.document.close();
}

function exportReportToExcel() {
    // Create a simple CSV export for the daily report
    const today = new Date().toISOString().split('T')[0];
    const todayTransactions = transactions.filter(t => 
        t.date.split('T')[0] === today
    );
    
    let csv = 'Date,Transaction ID,Customer,Items,Subtotal,Tax,Total,Payment Method,Cashier\n';
    
    todayTransactions.forEach(transaction => {
        csv += `${transaction.date},${transaction.id},${transaction.customer},`;
        csv += `${transaction.items},${transaction.subtotal},${transaction.tax},`;
        csv += `${transaction.total},${transaction.paymentMethod},${transaction.cashier}\n`;
    });
    
    // Add summary
    const totalSales = todayTransactions.reduce((sum, t) => sum + t.total, 0);
    const totalTransactions = todayTransactions.length;
    
    csv += `\nSummary\n`;
    csv += `Total Sales,${totalSales}\n`;
    csv += `Total Transactions,${totalTransactions}\n`;
    csv += `Average Sale,${totalTransactions > 0 ? totalSales / totalTransactions : 0}\n`;
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily_report_${today}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification('Daily report exported to CSV', 'success');
}

// ============================================
// CUSTOMER MANAGEMENT
// ============================================

function openCustomerManagement() {
    document.getElementById('customerManagementModal').style.display = 'flex';
    switchCustomerTab('all-customers');
    loadAllCustomers();
}

function closeCustomerManagement() {
    document.getElementById('customerManagementModal').style.display = 'none';
}

function switchCustomerTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.customer-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab
    event.target.classList.add('active');
    
    // Load appropriate content
    switch(tabName) {
        case 'all-customers':
            loadAllCustomers();
            break;
        case 'add-customer':
            loadAddCustomerForm();
            break;
        case 'loyalty':
            loadLoyaltyProgram();
            break;
        case 'segments':
            loadCustomerSegments();
            break;
    }
}

function loadAllCustomers() {
    let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div>
                <input type="text" id="customerSearch" class="form-input" 
                       placeholder="Search customers..." 
                       style="width: 300px;"
                       onkeyup="searchCustomers()">
            </div>
            <div>
                <span style="color: #64748b; font-size: 14px;">
                    Total Customers: ${customers.length}
                </span>
            </div>
        </div>
    `;
    
    if (customers.length === 0) {
        html += '<div class="empty-state">No customers found</div>';
    } else {
        html += '<div style="max-height: 400px; overflow-y: auto;">';
        customers.forEach(customer => {
            const initials = customer.name.split(' ').map(n => n[0]).join('').toUpperCase();
            const totalSpentFormatted = customer.totalSpent.toLocaleString();
            const loyaltyTier = customer.loyaltyPoints >= 2000 ? 'Gold' : 
                              customer.loyaltyPoints >= 1000 ? 'Silver' : 'Bronze';
            
            html += `
                <div class="customer-card">
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <div class="customer-avatar">
                            ${initials}
                        </div>
                        <div style="flex: 1;">
                            <div style="font-weight: 700; font-size: 16px; color: #2c3e50;">
                                ${customer.name}
                            </div>
                            <div style="font-size: 13px; color: #64748b; margin-top: 3px;">
                                📞 ${customer.phone} | ✉️ ${customer.email}
                            </div>
                            <div style="display: flex; gap: 20px; margin-top: 10px;">
                                <div>
                                    <div style="font-size: 12px; color: #64748b;">Total Spent</div>
                                    <div style="font-weight: 700; color: #2c3e50;">
                                        ${CONFIG.CURRENCY} ${totalSpentFormatted}
                                    </div>
                                </div>
                                <div>
                                    <div style="font-size: 12px; color: #64748b;">Loyalty Points</div>
                                    <div style="font-weight: 700; color: #ed8936;">
                                        ${customer.loyaltyPoints} (${loyaltyTier})
                                    </div>
                                </div>
                                <div>
                                    <div style="font-size: 12px; color: #64748b;">Last Purchase</div>
                                    <div style="font-weight: 700; color: #2c3e50;">
                                        ${customer.lastPurchase}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div>
                            <button class="btn btn-primary" style="padding: 8px 16px; font-size: 12px;" 
                                    onclick="editCustomer(${customer.id})">
                                Edit
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
    }
    
    document.getElementById('customerManagementContent').innerHTML = html;
}

function searchCustomers() {
    const searchTerm = document.getElementById('customerSearch').value.toLowerCase();
    const customerCards = document.querySelectorAll('.customer-card');
    
    customerCards.forEach(card => {
        const name = card.querySelector('div[style*="font-weight: 700"]').textContent.toLowerCase();
        const phone = card.textContent.toLowerCase();
        
        if (name.includes(searchTerm) || phone.includes(searchTerm)) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

function loadAddCustomerForm() {
    const html = `
        <div class="customer-form">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                <div>
                    <label class="form-label">Full Name *</label>
                    <input type="text" id="newCustomerName" class="form-input" placeholder="John Doe">
                </div>
                <div>
                    <label class="form-label">Phone Number *</label>
                    <input type="tel" id="newCustomerPhone" class="form-input" placeholder="+230 5XX-XXXX">
                </div>
                <div>
                    <label class="form-label">Email Address</label>
                    <input type="email" id="newCustomerEmail" class="form-input" placeholder="john@example.com">
                </div>
                <div>
                    <label class="form-label">Address</label>
                    <input type="text" id="newCustomerAddress" class="form-input" placeholder="123 Main Street">
                </div>
            </div>
            
            <div style="margin-top: 30px;">
                <h3 style="margin-bottom: 15px;">Loyalty Program</h3>
                <div style="background: #f8fafc; padding: 20px; border-radius: 10px;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <div style="font-weight: 700; color: #2c3e50;">Welcome Bonus</div>
                            <div style="font-size: 14px; color: #64748b; margin-top: 5px;">
                                New customers receive 100 loyalty points
                            </div>
                        </div>
                        <div style="font-size: 24px; font-weight: 800; color: #ed8936;">
                            100 pts
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="modal-actions" style="margin-top: 30px;">
                <button class="btn btn-secondary" onclick="switchCustomerTab('all-customers')">
                    Cancel
                </button>
                <button class="btn btn-success" onclick="saveNewCustomer()">
                    💾 Save Customer
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('customerManagementContent').innerHTML = html;
}

function saveNewCustomer() {
    const name = document.getElementById('newCustomerName').value.trim();
    const phone = document.getElementById('newCustomerPhone').value.trim();
    const email = document.getElementById('newCustomerEmail').value.trim();
    const address = document.getElementById('newCustomerAddress').value.trim();
    
    if (!name || !phone) {
        alert('Please fill in all required fields (Name and Phone)');
        return;
    }
    
    // Check if customer already exists
    if (customers.find(c => c.phone === phone)) {
        alert('Customer with this phone number already exists');
        return;
    }
    
    const newCustomer = {
        id: customers.length + 1,
        name: name,
        phone: phone,
        email: email,
        address: address,
        loyaltyPoints: 100, // Welcome bonus
        totalSpent: 0,
        firstPurchase: new Date().toISOString().split('T')[0],
        lastPurchase: ''
    };
    
    customers.push(newCustomer);
    
    // Clear form
    document.getElementById('newCustomerName').value = '';
    document.getElementById('newCustomerPhone').value = '';
    document.getElementById('newCustomerEmail').value = '';
    document.getElementById('newCustomerAddress').value = '';
    
    showNotification(`Customer ${name} added successfully`, 'success');
    switchCustomerTab('all-customers');
}

function editCustomer(customerId) {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return;
    
    const newName = prompt('Edit customer name:', customer.name);
    if (newName !== null) {
        customer.name = newName;
    }
    
    const newPhone = prompt('Edit phone number:', customer.phone);
    if (newPhone !== null) {
        customer.phone = newPhone;
    }
    
    const newEmail = prompt('Edit email:', customer.email);
    if (newEmail !== null) {
        customer.email = newEmail;
    }
    
    loadAllCustomers();
    showNotification('Customer updated successfully', 'success');
}

function loadLoyaltyProgram() {
    // Sort customers by loyalty points
    const topCustomers = [...customers].sort((a, b) => b.loyaltyPoints - a.loyaltyPoints).slice(0, 10);
    
    let html = `
        <div style="background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%); 
                    color: white; padding: 25px; border-radius: 15px; margin-bottom: 20px;">
            <div style="font-size: 24px; font-weight: 800; margin-bottom: 10px;">🏆 Loyalty Program</div>
            <div style="font-size: 15px; opacity: 0.9;">
                Earn 1 point for every Rs 100 spent. Redeem points for discounts and special offers!
            </div>
        </div>
        
        <h3 style="margin-bottom: 15px;">Tier Benefits</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 30px;">
            <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); 
                        padding: 20px; border-radius: 12px; text-align: center;">
                <div style="font-size: 18px; font-weight: 700; color: #92400e; margin-bottom: 10px;">🥉 Bronze</div>
                <div style="color: #92400e; font-size: 13px;">0-999 points</div>
                <div style="margin-top: 10px; font-size: 12px; color: #92400e;">
                    • 5% birthday discount<br>
                    • Monthly newsletter
                </div>
            </div>
            <div style="background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%); 
                        padding: 20px; border-radius: 12px; text-align: center;">
                <div style="font-size: 18px; font-weight: 700; color: #475569; margin-bottom: 10px;">🥈 Silver</div>
                <div style="color: #475569; font-size: 13px;">1000-1999 points</div>
                <div style="margin-top: 10px; font-size: 12px; color: #475569;">
                    • 10% birthday discount<br>
                    • Early access to sales<br>
                    • Free delivery
                </div>
            </div>
            <div style="background: linear-gradient(135deg, #fef3c7 0%, #fbbf24 100%); 
                        padding: 20px; border-radius: 12px; text-align: center;">
                <div style="font-size: 18px; font-weight: 700; color: #92400e; margin-bottom: 10px;">🥇 Gold</div>
                <div style="color: #92400e; font-size: 13px;">2000+ points</div>
                <div style="margin-top: 10px; font-size: 12px; color: #92400e;">
                    • 15% birthday discount<br>
                    • VIP event invitations<br>
                    • Priority customer service<br>
                    • Special gifts
                </div>
            </div>
        </div>
        
        <h3 style="margin-bottom: 15px;">Top Loyalty Members</h3>
    `;
    
    if (topCustomers.length === 0) {
        html += '<div class="empty-state">No loyalty members yet</div>';
    } else {
        html += '<div style="max-height: 300px; overflow-y: auto;">';
        topCustomers.forEach((customer, index) => {
            const tier = customer.loyaltyPoints >= 2000 ? 'Gold' : 
                        customer.loyaltyPoints >= 1000 ? 'Silver' : 'Bronze';
            const tierColor = tier === 'Gold' ? '#f59e0b' : 
                            tier === 'Silver' ? '#94a3b8' : '#d97706';
            
            html += `
                <div style="display: flex; justify-content: space-between; align-items: center; 
                            padding: 12px; border-bottom: 1px solid #e2e8f0;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div style="font-weight: 700; color: #64748b; min-width: 30px;">${index + 1}.</div>
                        <div>
                            <div style="font-weight: 700; color: #2c3e50;">${customer.name}</div>
                            <div style="font-size: 13px; color: #64748b;">
                                ${customer.phone} • Total Spent: ${CONFIG.CURRENCY} ${customer.totalSpent.toLocaleString()}
                            </div>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-weight: 800; color: ${tierColor}; font-size: 18px;">
                            ${customer.loyaltyPoints} pts
                        </div>
                        <div style="font-size: 12px; color: ${tierColor}; font-weight: 600;">
                            ${tier} Member
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
    }
    
    document.getElementById('customerManagementContent').innerHTML = html;
}

function loadCustomerSegments() {
    // Calculate segments
    const goldMembers = customers.filter(c => c.loyaltyPoints >= 2000).length;
    const silverMembers = customers.filter(c => c.loyaltyPoints >= 1000 && c.loyaltyPoints < 2000).length;
    const bronzeMembers = customers.filter(c => c.loyaltyPoints < 1000).length;
    
    const highValue = customers.filter(c => c.totalSpent >= 100000).length;
    const mediumValue = customers.filter(c => c.totalSpent >= 50000 && c.totalSpent < 100000).length;
    const lowValue = customers.filter(c => c.totalSpent < 50000).length;
    
    const recentCustomers = customers.filter(c => {
        const lastPurchase = new Date(c.lastPurchase);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return lastPurchase >= thirtyDaysAgo;
    }).length;
    
    let html = `
        <h3 style="margin-bottom: 20px;">Customer Segments</h3>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; margin-bottom: 30px;">
            <div style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 20px; text-align: center;">
                <div style="font-size: 32px; font-weight: 800; color: #f59e0b; margin-bottom: 10px;">
                    ${goldMembers}
                </div>
                <div style="font-weight: 700; color: #2c3e50;">Gold Members</div>
                <div style="font-size: 13px; color: #64748b; margin-top: 5px;">
                    ${((goldMembers / customers.length) * 100).toFixed(1)}% of total
                </div>
            </div>
            
            <div style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 20px; text-align: center;">
                <div style="font-size: 32px; font-weight: 800; color: #94a3b8; margin-bottom: 10px;">
                    ${silverMembers}
                </div>
                <div style="font-weight: 700; color: #2c3e50;">Silver Members</div>
                <div style="font-size: 13px; color: #64748b; margin-top: 5px;">
                    ${((silverMembers / customers.length) * 100).toFixed(1)}% of total
                </div>
            </div>
            
            <div style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 20px; text-align: center;">
                <div style="font-size: 32px; font-weight: 800; color: #d97706; margin-bottom: 10px;">
                    ${bronzeMembers}
                </div>
                <div style="font-weight: 700; color: #2c3e50;">Bronze Members</div>
                <div style="font-size: 13px; color: #64748b; margin-top: 5px;">
                    ${((bronzeMembers / customers.length) * 100).toFixed(1)}% of total
                </div>
            </div>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div>
                <h4 style="margin-bottom: 15px;">Customer Value Segments</h4>
                <div style="background: #f8fafc; padding: 15px; border-radius: 10px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span>High Value (Rs 100,000+)</span>
                        <span style="font-weight: 700;">${highValue}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span>Medium Value (Rs 50,000 - 99,999)</span>
                        <span style="font-weight: 700;">${mediumValue}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>Low Value (Below Rs 50,000)</span>
                        <span style="font-weight: 700;">${lowValue}</span>
                    </div>
                </div>
            </div>
            
            <div>
                <h4 style="margin-bottom: 15px;">Customer Activity</h4>
                <div style="background: #f8fafc; padding: 15px; border-radius: 10px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span>Active (Last 30 days)</span>
                        <span style="font-weight: 700; color: #48bb78;">${recentCustomers}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span>Inactive (30+ days)</span>
                        <span style="font-weight: 700; color: #f56565;">${customers.length - recentCustomers}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>Total Customers</span>
                        <span style="font-weight: 700;">${customers.length}</span>
                    </div>
                </div>
            </div>
        </div>
        
        <div style="margin-top: 30px;">
            <button class="btn btn-primary" onclick="sendMarketingCampaign()">
                📧 Send Marketing Campaign
            </button>
        </div>
    `;
    
    document.getElementById('customerManagementContent').innerHTML = html;
}

function sendMarketingCampaign() {
    const segment = prompt('Select segment to target:\n1. All Customers\n2. Gold Members\n3. Inactive Customers\n\nEnter choice (1-3):');
    
    if (!segment) return;
    
    let targetCustomers = [];
    let campaignName = '';
    
    switch(segment) {
        case '1':
            targetCustomers = customers;
            campaignName = 'All Customers Campaign';
            break;
        case '2':
            targetCustomers = customers.filter(c => c.loyaltyPoints >= 2000);
            campaignName = 'Gold Members Exclusive';
            break;
        case '3':
            targetCustomers = customers.filter(c => {
                const lastPurchase = new Date(c.lastPurchase);
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                return lastPurchase < thirtyDaysAgo;
            });
            campaignName = 'Win Back Campaign';
            break;
        default:
            alert('Invalid choice');
            return;
    }
    
    if (targetCustomers.length === 0) {
        alert('No customers in selected segment');
        return;
    }
    
    alert(`Marketing campaign "${campaignName}" would be sent to ${targetCustomers.length} customers.\n\nIn production, this would trigger email/SMS campaign.`);
}

function exportCustomersToCSV() {
    if (customers.length === 0) {
        alert('No customers to export');
        return;
    }
    
    let csv = 'ID,Name,Phone,Email,Address,Loyalty Points,Total Spent,First Purchase,Last Purchase\n';
    
    customers.forEach(customer => {
        csv += `${customer.id},"${customer.name}","${customer.phone}","${customer.email}","${customer.address}",`;
        csv += `${customer.loyaltyPoints},${customer.totalSpent},${customer.firstPurchase},${customer.lastPurchase}\n`;
    });
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification('Customers exported to CSV', 'success');
}

// ============================================
// TRANSACTIONS MANAGEMENT
// ============================================

function openTransactions() {
    document.getElementById('transactionsModal').style.display = 'flex';
    loadTransactions();
}

function closeTransactions() {
    document.getElementById('transactionsModal').style.display = 'none';
}

function populateCashierFilter() {
    const filter = document.getElementById('cashierFilter');
    const uniqueCashiers = [...new Set(transactions.map(t => t.cashier))];
    
    uniqueCashiers.forEach(cashier => {
        filter.innerHTML += `<option value="${cashier}">${cashier}</option>`;
    });
}

function loadTransactions() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const cashierFilter = document.getElementById('cashierFilter').value;
    
    let filteredTransactions = transactions.filter(transaction => {
        const transactionDate = transaction.date.split(' ')[0];
        const dateMatch = (!startDate || transactionDate >= startDate) && 
                         (!endDate || transactionDate <= endDate);
        const cashierMatch = !cashierFilter || transaction.cashier === cashierFilter;
        
        return dateMatch && cashierMatch;
    });
    
    // Sort by date (newest first)
    filteredTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    displayTransactions(filteredTransactions);
}

function displayTransactions(transactionsList) {
    const container = document.getElementById('transactionsContent');
    
    if (transactionsList.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">💰</div>
                <div>No transactions found</div>
                <div style="font-size: 14px; margin-top: 10px;">Try adjusting your filters</div>
            </div>
        `;
        return;
    }
    
    // Calculate summary
    const totalSales = transactionsList.reduce((sum, t) => sum + t.total, 0);
    const totalTransactions = transactionsList.length;
    const averageSale = totalTransactions > 0 ? totalSales / totalTransactions : 0;
    const totalItems = transactionsList.reduce((sum, t) => sum + t.items, 0);
    
    let html = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 20px;">
            <div style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 15px; text-align: center;">
                <div style="font-size: 24px; font-weight: 800; color: #2c3e50;">
                    ${totalTransactions}
                </div>
                <div style="font-size: 13px; color: #64748b;">Total Transactions</div>
            </div>
            <div style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 15px; text-align: center;">
                <div style="font-size: 24px; font-weight: 800; color: #48bb78;">
                    ${CONFIG.CURRENCY} ${totalSales.toLocaleString()}
                </div>
                <div style="font-size: 13px; color: #64748b;">Total Sales</div>
            </div>
            <div style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 15px; text-align: center;">
                <div style="font-size: 24px; font-weight: 800; color: #667eea;">
                    ${CONFIG.CURRENCY} ${averageSale.toFixed(2)}
                </div>
                <div style="font-size: 13px; color: #64748b;">Average Sale</div>
            </div>
            <div style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 15px; text-align: center;">
                <div style="font-size: 24px; font-weight: 800; color: #ed8936;">
                    ${totalItems}
                </div>
                <div style="font-size: 13px; color: #64748b;">Items Sold</div>
            </div>
        </div>
        
        <h3 style="margin-bottom: 15px;">Transaction List</h3>
        <div style="max-height: 400px; overflow-y: auto;">
    `;
    
    transactionsList.forEach(transaction => {
        const date = new Date(transaction.date);
        const formattedDate = date.toLocaleDateString('en-MU') + ' ' + date.toLocaleTimeString('en-MU', {hour: '2-digit', minute:'2-digit'});
        
        html += `
            <div class="transaction-item" onclick="viewTransactionDetails('${transaction.id}')" style="cursor: pointer;">
                <div class="transaction-details">
                    <div class="transaction-id">${transaction.id}</div>
                    <div class="transaction-customer">
                        ${transaction.customer} • ${formattedDate} • ${transaction.items} items
                        <span style="margin-left: 10px; font-size: 12px; padding: 2px 8px; 
                                     background: #e2e8f0; border-radius: 10px;">
                            ${transaction.paymentMethod}
                        </span>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 15px;">
                    <div class="transaction-amount">
                        ${CONFIG.CURRENCY} ${transaction.total.toFixed(2)}
                    </div>
                    <div style="color: #64748b; font-size: 12px;">
                        ${transaction.cashier}
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

function viewTransactionDetails(transactionId) {
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;
    
    const date = new Date(transaction.date);
    const formattedDate = date.toLocaleDateString('en-MU') + ' ' + 
                         date.toLocaleTimeString('en-MU', {hour: '2-digit', minute:'2-digit'});
    
    let itemsHtml = '';
    if (transaction.cartItems) {
        transaction.cartItems.forEach(item => {
            itemsHtml += `
                <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
                    <span>${item.name} (${item.quantity} × ${CONFIG.CURRENCY}${item.price.toFixed(2)})</span>
                    <span>${CONFIG.CURRENCY} ${(item.price * item.quantity).toFixed(2)}</span>
                </div>
            `;
        });
    }
    
    const detailsHtml = `
        <div style="background: #f8fafc; padding: 20px; border-radius: 12px; margin: 20px 0;">
            <h3 style="margin-bottom: 15px; color: #2c3e50;">Transaction Details</h3>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                <div>
                    <div style="font-size: 12px; color: #64748b;">Transaction ID</div>
                    <div style="font-weight: 700; color: #2c3e50;">${transaction.id}</div>
                </div>
                <div>
                    <div style="font-size: 12px; color: #64748b;">Date & Time</div>
                    <div style="font-weight: 700; color: #2c3e50;">${formattedDate}</div>
                </div>
                <div>
                    <div style="font-size: 12px; color: #64748b;">Customer</div>
                    <div style="font-weight: 700; color: #2c3e50;">${transaction.customer}</div>
                </div>
                <div>
                    <div style="font-size: 12px; color: #64748b;">Cashier</div>
                    <div style="font-weight: 700; color: #2c3e50;">${transaction.cashier}</div>
                </div>
            </div>
            
            <div style="margin-top: 20px;">
                <h4 style="margin-bottom: 10px; color: #2c3e50;">Items Purchased</h4>
                ${itemsHtml || '<div>No item details available</div>'}
            </div>
            
            <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #e2e8f0;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span>Subtotal:</span>
                    <span>${CONFIG.CURRENCY} ${transaction.subtotal.toFixed(2)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span>VAT (15%):</span>
                    <span>${CONFIG.CURRENCY} ${transaction.tax.toFixed(2)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; font-weight: 700; color: #2c3e50;">
                    <span>Total:</span>
                    <span>${CONFIG.CURRENCY} ${transaction.total.toFixed(2)}</span>
                </div>
            </div>
            
            <div style="margin-top: 15px; padding: 10px; background: white; border-radius: 8px;">
                <div style="font-size: 12px; color: #64748b;">Payment Method</div>
                <div style="font-weight: 700; color: #2c3e50;">${transaction.paymentMethod}</div>
            </div>
        </div>
    `;
    
    const modalContent = document.getElementById('transactionsContent');
    const originalContent = modalContent.innerHTML;
    
    modalContent.innerHTML = detailsHtml + 
        `<button class="btn btn-secondary" onclick="document.getElementById('transactionsContent').innerHTML = originalContent">← Back to List</button>`;
}

function exportTransactions() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const cashierFilter = document.getElementById('cashierFilter').value;
    
    let filteredTransactions = transactions.filter(transaction => {
        const transactionDate = transaction.date.split(' ')[0];
        const dateMatch = (!startDate || transactionDate >= startDate) && 
                         (!endDate || transactionDate <= endDate);
        const cashierMatch = !cashierFilter || transaction.cashier === cashierFilter;
        
        return dateMatch && cashierMatch;
    });
    
    if (filteredTransactions.length === 0) {
        alert('No transactions to export');
        return;
    }
    
    let csv = 'Transaction ID,Date,Customer,Items,Subtotal,VAT,Total,Payment Method,Cashier\n';
    
    filteredTransactions.forEach(transaction => {
        csv += `${transaction.id},${transaction.date},${transaction.customer},`;
        csv += `${transaction.items},${transaction.subtotal},${transaction.tax},`;
        csv += `${transaction.total},${transaction.paymentMethod},${transaction.cashier}\n`;
    });
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${startDate}_to_${endDate}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification('Transactions exported to CSV', 'success');
}

function printTransactionReport() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    const reportTitle = `Transaction Report: ${startDate} to ${endDate}`;
    const reportContent = document.getElementById('transactionsContent').innerHTML;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>${reportTitle}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 30px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .report-title { font-size: 24px; font-weight: bold; }
                    .report-date { color: #666; margin-top: 10px; }
                    .transaction-item { 
                        display: flex; justify-content: space-between; 
                        padding: 10px; border-bottom: 1px solid #eee; 
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="report-title">${reportTitle}</div>
                    <div class="report-date">Generated: ${new Date().toLocaleDateString('en-MU')}</div>
                </div>
                <div>${reportContent}</div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(function() { window.close(); }, 1000);
                    }
                <\/script>
            </body>
        </html>
    `);
    printWindow.document.close();
}

// ============================================
// QUICK ACTIONS
// ============================================

function printQuote() {
    if (currentCart.length === 0) {
        alert('Cart is empty! Add items to create a quote.');
        return;
    }
    
    const quoteNumber = 'QUOTE-' + Date.now().toString().slice(-6);
    const now = new Date();
    
    let itemsHtml = '';
    let subtotal = 0;
    currentCart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        itemsHtml += `
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span>${item.name} (${item.quantity} × ${CONFIG.CURRENCY}${item.price.toFixed(2)})</span>
                <span>${CONFIG.CURRENCY} ${itemTotal.toFixed(2)}</span>
            </div>
        `;
    });
    
    const tax = subtotal * CONFIG.TAX_RATE;
    const total = subtotal + tax;
    
    const quoteWindow = window.open('', '_blank');
    quoteWindow.document.write(`
        <html>
            <head>
                <title>Quote ${quoteNumber}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 30px; max-width: 800px; margin: 0 auto; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .quote-title { font-size: 28px; font-weight: bold; color: #2c3e50; }
                    .company-info { color: #666; margin-top: 10px; }
                    .section { margin: 25px 0; }
                    .total-row { border-top: 2px solid #333; padding-top: 10px; margin-top: 10px; font-weight: bold; }
                    .footer { margin-top: 40px; color: #666; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="quote-title">QUOTATION</div>
                    <div class="company-info">
                        ${CONFIG.COMPANY_INFO.name}<br>
                        ${CONFIG.COMPANY_INFO.address}<br>
                        Tel: ${CONFIG.COMPANY_INFO.phone} | Email: ${CONFIG.COMPANY_INFO.email}
                    </div>
                </div>
                
                <div class="section">
                    <div><strong>Quote #:</strong> ${quoteNumber}</div>
                    <div><strong>Date:</strong> ${now.toLocaleDateString('en-MU')}</div>
                    <div><strong>Valid Until:</strong> ${new Date(now.getTime() + 30*24*60*60*1000).toLocaleDateString('en-MU')}</div>
                    <div><strong>Prepared By:</strong> ${currentCashier || 'Sales Staff'}</div>
                </div>
                
                <div class="section">
                    <h3>Items Quoted:</h3>
                    ${itemsHtml}
                </div>
                
                <div class="section">
                    <div style="display: flex; justify-content: space-between;">
                        <span>Subtotal:</span>
                        <span>${CONFIG.CURRENCY} ${subtotal.toFixed(2)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>VAT (15%):</span>
                        <span>${CONFIG.CURRENCY} ${tax.toFixed(2)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;" class="total-row">
                        <span>TOTAL:</span>
                        <span>${CONFIG.CURRENCY} ${total.toFixed(2)}</span>
                    </div>
                </div>
                
                <div class="footer">
                    <p><strong>Terms & Conditions:</strong></p>
                    <ul>
                        <li>Prices are in Mauritian Rupees (Rs)</li>
                        <li>Quote valid for 30 days from date of issue</li>
                        <li>Delivery time: 3-5 working days after order confirmation</li>
                        <li>Payment: 50% advance, 50% on delivery</li>
                        <li>Prices include VAT at 15%</li>
                        <li>Installation charges extra if applicable</li>
                    </ul>
                    <p style="text-align: center; margin-top: 40px;">
                        Thank you for your interest in our furniture products!<br>
                        For any queries, please contact ${CONFIG.COMPANY_INFO.phone}
                    </p>
                </div>
                
                <script>
                    window.onload = function() {
                        window.print();
                    }
                <\/script>
            </body>
        </html>
    `);
    quoteWindow.document.close();
}

function openCashierManagement() {
    if (!currentCashier) {
        openSession();
    } else {
        if (confirm('Do you want to close the current cashier session?')) {
            closeSession();
        }
    }
}

// ============================================
// SESSION MANAGEMENT 
// ============================================

function openSession() {
    const cashierName = prompt('Enter cashier name:');
    if (!cashierName) return;
    
    const sessionId = 'SESS-' + Date.now().toString().slice(-8);
    currentSession = sessionId;
    currentCashier = cashierName;
    
    // Save to localStorage
    const sessionData = {
        id: sessionId,
        cashier: cashierName,
        opened: new Date().toISOString()
    };
    localStorage.setItem('mauritius_pos_session', JSON.stringify(sessionData));
    
    document.getElementById('cashierInfo').textContent = 
        `Cashier: ${cashierName} • Session: ${sessionId}`;
    
    document.getElementById('cashierBtn').textContent = '👤 Close Cashier';
    
    alert(`Session ${sessionId} opened for ${cashierName}`);
}

function closeSession() {
    currentSession = null;
    currentCashier = null;
    localStorage.removeItem('mauritius_pos_session');
    
    document.getElementById('cashierInfo').textContent = 
        `Cashier: Not signed in • Session: Not started`;
    
    document.getElementById('cashierBtn').textContent = '👤 Open Cashier';
    
    alert('Cashier session closed.');
}

// ============================================
// HELPER FUNCTIONS 
// ============================================

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 10px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    `;
    
    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(135deg, #f56565 0%, #e53e3e 100%)';
    } else {
        notification.style.background = 'linear-gradient(135deg, #4299e1 0%, #3182ce 100%)';
    }
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

function updateProductCounters() {
    const totalProducts = productsCache.length;
    const lowStock = productsCache.filter(p => (p.Quantity || 0) <= 3 && (p.Quantity || 0) > 0).length;
    const outOfStock = productsCache.filter(p => (p.Quantity || 0) === 0).length;
    
    console.log(`Products: ${totalProducts}, Low Stock: ${lowStock}, Out of Stock: ${outOfStock}`);
}

// ============================================
// DATABASE SIMULATION FUNCTIONS 
// ============================================

async function simulateZohoGetRecords(searchTerm = '') {
    try {
        // Initialize Zoho Creator
        await ZOHO.CREATOR.init();
        
        // Fetch from Zoho Creator - EXACT SAME CODE FROM YOUR EXAMPLE
        const res = await ZOHO.CREATOR.API.getAllRecords({
            appName: "pos-by-metabox-technology",
            reportName: "All_Products",
        });

        const records = res.data;
        
        // Transform Zoho records to match our POS structure
        const products = records.map(r => ({
            ID: r.ID || r.ID.toString(),
            Product_Name: r.Product_Name || "",
            SKU: r.SKU || "",
            Available_Inventory: parseInt(r.Available_Inventory) || 0,
            Reorder_Level: parseInt(r.Reorder_Level) || 5,
            // Add other fields your POS needs
            Price: parseFloat(r.Price) || 0,
            Category: r.Category,
            Photo: r.Photo || "",
            Material: r.Material || "",
            Dimensions: r.Dimensions || "",
            Description: r.Description || "",
            // Map Available_Inventory to Quantity for compatibility
            Quantity: parseInt(r.Available_Inventory) || 0
        }));

        // Keep search functionality
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            return products.filter(p => 
                p.Product_Name.toLowerCase().includes(term) || 
                p.SKU.toLowerCase().includes(term) ||
                (p.Category && p.Category.toLowerCase().includes(term)) ||
                (p.Material && p.Material.toLowerCase().includes(term))
            );
        }
        
        return products;
        
    } catch (err) {
        console.log(err);
        // Return empty array if API fails
        return [];
    }
}

async function simulateZohoCreateRecord(formName, data) {
    // Simulate API response
    return {
        id: "REC" + Date.now(),
        Invoice_Number: "INV-" + Math.floor(100000 + Math.random() * 900000),
        ...data
    };
}

async function updateProductStock(productId, quantitySold) {
    try {
        // Find product in cache
        const product = productsCache.find(p => (p.ID || p.id) === productId);
        if (!product) {
            console.error(`Product ${productId} not found in cache`);
            return false;
        }
        
        // Calculate new stock
        const currentStock = product.Quantity || product.Available_Inventory || 0;
        const newStock = Math.max(0, currentStock - quantitySold);
        
        console.log(`Updating stock for ${product.Product_Name}: ${currentStock} - ${quantitySold} = ${newStock}`);
        
        // Update local cache
        product.Quantity = newStock;
        product.Available_Inventory = newStock;
        
        // Update in Zoho Creator
        await ZOHO.CREATOR.init();
        
        const updateConfig = {
            "appName": CONFIG.APP_NAME,
            "formName": "Products",
            "recordId": productId,
            "data": {
                "data": {
                    "Available_Inventory": newStock
                }
            }
        };
        
        const response = await ZOHO.CREATOR.API.updateRecord(updateConfig);
        
        if (response.code === 3000) {
            console.log(`Stock updated in Zoho Creator for ${product.Product_Name}`);
            
            // Add to stock history
            addStockHistory(productId, 'decrease', quantitySold, newStock, 'Sale transaction');
            
            return true;
        } else {
            console.error('Zoho Creator update failed:', response);
            return false;
        }
        
    } catch (error) {
        console.error('Error updating product stock:', error);
        return false;
    }
}
// ============================================
// ENHANCED CASHIER MANAGEMENT SYSTEM
// ============================================

// Login attempts tracking
let loginAttempts = {};
const MAX_LOGIN_ATTEMPTS = 3;
const LOCKOUT_TIME = 15 * 60 * 1000; // 15 minutes in milliseconds

// Enhanced initialization
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Zoho
    ZOHO.CREATOR.init().then(() => {
        console.log("Zoho Creator app loaded");
    }).catch(err => {
        console.error("Zoho Creator failed to load:", err);
    });
    
    // Check for existing session with enhanced validation
    checkExistingSession();
    
    // Initialize other components
    initializeCategoryFilters();
    loadProducts();
    updateCartDisplay();
    
    // Add event listeners
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') searchProducts();
    });
    
    // Initialize payment method selection
    document.querySelectorAll('.payment-option')[0]?.classList.add('selected');
    
    // Initialize date pickers
    initializeDatePickers();
    
    // Populate cashier filter
    populateCashierFilter();
});

// Enhanced session checking
function checkExistingSession() {
    const sessionData = getStoredSession();
    
    if (sessionData && sessionData.cashierId) {
        // Verify session is still valid
        if (isSessionValid(sessionData)) {
            currentCashier = sessionData.cashierName;
            currentSession = sessionData.sessionId;
            updateCashierDisplay();
            
            // Record session activity
            recordSessionActivity('resume');
            
            showNotification(`Welcome back, ${currentCashier}!`, 'success');
        } else {
            // Session expired, force logout
            forceLogout();
            showLoginModal();
        }
    } else {
        // No active session, show login modal
        showLoginModal();
    }
}

// Enhanced login modal
function showLoginModal() {
    const modalHTML = `
        <div class="modal-overlay" id="loginModal" style="display: flex;">
            <div class="modal-content" style="max-width: 400px;">
                <div class="modal-header">
                    <button class="modal-close-btn" onclick="closeLoginModal()">×</button>
                    <div class="modal-title">🔐 Cashier Login</div>
                    <div class="modal-subtitle">Enter your credentials to access the POS system</div>
                </div>
                
                <div class="login-form">
                    <div class="form-group">
                        <label class="form-label">Email / Username</label>
                        <input type="text" 
                               id="loginUsername" 
                               class="form-input" 
                               placeholder="Enter email or username"
                               autocomplete="username">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Password</label>
                        <input type="password" 
                               id="loginPin" 
                               class="form-input" 
                               placeholder="Enter password"
                               autocomplete="current-password">
                    </div>
                    
                    <div id="loginError" class="error-message" style="display: none; color: #ef4444; margin: 10px 0; padding: 10px; background: #fee2e2; border-radius: 5px;">
                        <!-- Error message will appear here -->
                    </div>
                    
                    <div class="modal-actions">
                        <button class="btn btn-secondary" onclick="closeLoginModal()">
                            Cancel
                        </button>
                        <button class="btn btn-primary login-btn" onclick="processLogin()">
                            🔓 Login
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if any
    const existingModal = document.getElementById('loginModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Focus on username input and add enter key support
    setTimeout(() => {
        const usernameInput = document.getElementById('loginUsername');
        const passwordInput = document.getElementById('loginPin');
        
        if (usernameInput) {
            usernameInput.focus();
            
            // Add enter key support
            passwordInput?.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') processLogin();
            });
        }
    }, 100);
}
    //
    async function validateSessionWithZoho(sessionData) {
    try {
        await ZOHO.CREATOR.init();
        
        // Check if cashier still exists and is active
        const response = await ZOHO.CREATOR.API.getAllRecords({
            appName: "pos-by-metabox-technology",
            reportName: "All_Cashiers1",
            recordId: sessionData.zohoRecordId || sessionData.cashierId
        });
        
        if (!response.data) {
            return false; // Cashier no longer exists
        }
        
        const cashierData = response.data;
        
        // Check if cashier is still active
        if (cashierData.Status && cashierData.Status !== 'Active') {
            return false; // Cashier is inactive
        }
        
        return true;
        
    } catch (error) {
        console.error('Error validating session with Zoho:', error);
        return false; // On error, assume invalid
    }
}

// Update the checkExistingSession function:
async function checkExistingSession() {
    const sessionData = getStoredSession();
    
    if (sessionData && sessionData.cashierId) {
        // Verify session is still valid locally
        if (isSessionValid(sessionData)) {
            // Validate with Zoho
            const isValid = await validateSessionWithZoho(sessionData);
            
            if (isValid) {
                currentCashier = sessionData.cashierName;
                currentSession = sessionData.sessionId;
                updateCashierDisplay();
                
                // Record session activity
                recordSessionActivity('resume');
                
                showNotification(`Welcome back, ${currentCashier}!`, 'success');
                return;
            }
        }
        
        // Session expired or invalid, force logout
        forceLogout();
    }
    
    // No valid session, show login modal
    showLoginModal();
}
    
// added
// Function to get all cashiers from Zoho (for admin use)
async function getAllCashiers() {
    try {
        await ZOHO.CREATOR.init();
        
        const response = await ZOHO.CREATOR.API.getAllRecords({
            appName: "pos-by-metabox-technology",
            formName: "Cashier"
        });
        
        return response.data || [];
        
    } catch (error) {
        console.error('Error fetching cashiers:', error);
        return [];
    }
}

// Function to add a new cashier (admin only)
async function addCashier(cashierData) {
    try {
        await ZOHO.CREATOR.init();
        
        const response = await ZOHO.CREATOR.API.addRecord({
            appName: "pos-by-metabox-technology",
            formName: "Cashier",
            data: {
                data: {
                    First_Name: cashierData.firstName,
                    Last_Name: cashierData.lastName,
                    Username: cashierData.username,
                    Password: cashierData.password,
                    Role: cashierData.role || 'Cashier',
                    Status: cashierData.status || 'Active',
                    Email: cashierData.email || '',
                    Phone: cashierData.phone || '',
                    Shift: cashierData.shift || 'Day Shift'
                }
            }
        });
        
        return response;
        
    } catch (error) {
        console.error('Error adding cashier:', error);
        throw error;
    }
}
    // Remove existing modal if any
    const existingModal = document.getElementById('loginModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Focus on username input
    setTimeout(() => {
        document.getElementById('loginUsername')?.focus();
    }, 100);
    
    // Add enter key support
    document.getElementById('loginPin')?.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') processLogin();
    });

function closeLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.remove();
    }
}

// Enhanced login processing
// Remove the hardcoded cashierDatabase array
// Keep only loginAttempts and security variables

async function processLogin() {
    const username = document.getElementById('loginUsername')?.value.trim();
    const password = document.getElementById('loginPin')?.value;
    
    // Validate inputs
    if (!username || !password) {
        showLoginError('Please enter username and password');
        return;
    }
    
    // Check for lockout
    if (isUserLocked(username)) {
        showLoginError(`Account locked. Try again in ${getLockoutTimeRemaining(username)} minutes.`);
        return;
    }
    
    // Show loading state
    const loginBtn = document.querySelector('.login-btn');
    const originalText = loginBtn.textContent;
    loginBtn.textContent = '🔐 Authenticating...';
    loginBtn.disabled = true;
    
    try {
        // Initialize Zoho Creator
        await ZOHO.CREATOR.init();
        
        // Query Zoho Creator for cashier by username
        const response = await ZOHO.CREATOR.API.getAllRecords({
            appName: "pos-by-metabox-technology",
            reportName: "All_Cashiers1", // Or your cashier form/report name
            criteria: `(Email == "${username}")` // Adjust field names as needed
        });
        
        console.log('Zoho Creator response:', response);
        
        if (!response.data || response.data.length === 0) {
            recordLoginAttempt(username, false);
            showLoginError('User not found');
            return;
        }
        
        const cashierData = response.data[0];
        
        // Check if password matches
        // Note: In production, you should hash passwords or use a different field
        const storedPassword = cashierData.Password || cashierData.password;
        if (!storedPassword || storedPassword !== password) {
            recordLoginAttempt(username, false);
            showLoginError('Invalid password');
            
            // Check if max attempts reached
            if (loginAttempts[username]?.attempts >= MAX_LOGIN_ATTEMPTS) {
                lockUser(username);
                showLoginError(`Account locked for 15 minutes. Too many failed attempts.`);
            }
            return;
        }
        
        // Successful login
        recordLoginAttempt(username, true);
        
        // Format cashier name
        const firstName = cashierData.First_Name || cashierData['First Name'] || '';
        const lastName = cashierData.Last_Name || cashierData['Last Name'] || '';
        const cashierName = `${firstName} ${lastName}`.trim() || username;
        
        // Create cashier object from Zoho data
        const cashier = {
            id: cashierData.ID || cashierData.id,
            name: cashierName,
            username: cashierData.Email || cashierData.Username || username,
            role: cashierData.Role || cashierData.role || 'Cashier',
            email: cashierData.Email || cashierData.email || '',
            lastLogin: new Date().toISOString()
        };
        
        // Create session
        await createSession(cashier);
        
        // Close login modal
        closeLoginModal();
        
        // Show welcome notification
        showNotification(`✅ Welcome, ${cashier.name}! Session started.`, 'success');
        
    } catch (error) {
        console.error('Login error:', error);
        showLoginError('Login failed. Please try again.');
        
        // Check for specific Zoho errors
        if (error.message?.includes('reportName')) {
            showLoginError('Login form not found. Contact administrator.');
        } else if (error.message?.includes('appName')) {
            showLoginError('POS application not found in Zoho Creator.');
        }
    } finally {
        // Restore button state
        loginBtn.textContent = originalText;
        loginBtn.disabled = false;
    }
}
function getPermissionsFromRole(role) {
    const rolePermissions = {
        'Manager': ['all'],
        'Admin': ['all'],
        'Supervisor': ['sales', 'view_reports', 'manage_products'],
        'Cashier': ['sales', 'view_reports'],
        'Trainee': ['sales']
    };
    
    return rolePermissions[role] || ['sales'];
}


// Helper function to determine permissions based on role
function getPermissionsFromRole(role) {
    const rolePermissions = {
        'Manager': ['all'],
        'Admin': ['all'],
        'Supervisor': ['sales', 'view_reports', 'manage_products'],
        'Cashier': ['sales', 'view_reports'],
        'Trainee': ['sales']
    };
    
    return rolePermissions[role] || ['sales'];
}

function showLoginError(message) {
    const errorDiv = document.getElementById('loginError');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        
        // Shake animation
        errorDiv.style.animation = 'none';
        setTimeout(() => {
            errorDiv.style.animation = 'shake 0.5s ease-in-out';
        }, 10);
    }
}

// Session management functions
async function createSession(cashier) {
    const sessionId = 'SESS-' + Date.now().toString().slice(-8) + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
    currentSession = sessionId;
    currentCashier = cashier.name;
    
    // Store session data
    const sessionData = {
        sessionId: sessionId,
        cashierId: cashier.id,
        cashierName: cashier.name,
        cashierRole: cashier.role,
        cashierUsername: cashier.username,
        loginTime: new Date().toISOString(),
        shift: cashier.shift,
        permissions: cashier.permissions,
        zohoRecordId: cashier.id // Store Zoho record ID
    };
    //added
    async function logSessionInZoho(sessionData) {
    try {
        await ZOHO.CREATOR.init();
        
        // Create a session log record if you have a "Sessions" form
        await ZOHO.CREATOR.API.addRecord({
            appName: "pos-by-metabox-technology",
            formName: "Sessions", // Create this form if needed
            data: {
                data: {
                    Cashier_ID: sessionData.cashierId,
                    Cashier_Name: sessionData.cashierName,
                    Session_ID: sessionData.sessionId,
                    Login_Time: sessionData.loginTime,
                    Status: 'Active'
                }
            }
        });
    } catch (error) {
        console.error('Error logging session to Zoho:', error);
        // Don't throw error - session can continue
    }
}
    // Store in localStorage
    localStorage.setItem('pos_session', JSON.stringify(sessionData));
    
    // Store in sessionStorage for security
    sessionStorage.setItem('pos_auth_token', generateAuthToken(sessionId, cashier.id));
    
    // Update display
    updateCashierDisplay();
    
    // Record session start
    recordSessionActivity('login');
    
    // Optional: Log session in Zoho
    try {
        await logSessionInZoho(sessionData);
    } catch (logError) {
        console.log('Could not log session to Zoho:', logError);
    }
}

function getStoredSession() {
    try {
        const sessionData = localStorage.getItem('pos_session');
        return sessionData ? JSON.parse(sessionData) : null;
    } catch (e) {
        console.error('Error reading session data:', e);
        return null;
    }
}

function isSessionValid(sessionData) {
    if (!sessionData || !sessionData.loginTime) return false;
    
    const loginTime = new Date(sessionData.loginTime);
    const now = new Date();
    const sessionAge = now - loginTime;
    
    // Session expires after 8 hours
    const MAX_SESSION_AGE = 8 * 60 * 60 * 1000;
    
    return sessionAge < MAX_SESSION_AGE;
}

function updateCashierDisplay() {
    const sessionData = getStoredSession();
    
    if (sessionData && currentCashier) {
        const initials = getInitials(currentCashier);
        const currentShift = sessionData.shift || 'Day Shift';
        const loginTime = new Date(sessionData.loginTime).toLocaleTimeString('en-MU', {hour: '2-digit', minute:'2-digit'});
        
        document.getElementById('cashierInfo').innerHTML = `
            <div class="cashier-info-enhanced">
                <div class="cashier-avatar">${initials}</div>
                <div>
                    <div style="font-weight: 700; color: var(--primary-color);">${currentCashier}</div>
                    <div style="font-size: 12px; color: var(--text-muted);">
                        ${sessionData.cashierRole} • ${currentShift} • Logged in: ${loginTime}
                    </div>
                </div>
                <div class="cashier-status status-active">
                    <span style="width: 8px; height: 8px; background: #10b981; border-radius: 50%;"></span>
                    Active
                </div>
            </div>
        `;
        
        document.getElementById('cashierBtn').innerHTML = `
            👤 ${currentCashier.split(' ')[0]}
        `;
    } else {
        document.getElementById('cashierInfo').textContent = `Cashier: Not signed in • Session: Not started`;
        document.getElementById('cashierBtn').textContent = '👤 Open Cashier';
    }
}

// Enhanced logout
function openCashierManagement() {
    if (!currentCashier) {
        showLoginModal();
    } else {
        showLogoutConfirmation();
    }
}

function showLogoutConfirmation() {
    const sessionData = getStoredSession();
    const loginTime = new Date(sessionData?.loginTime);
    const sessionDuration = Math.floor((new Date() - loginTime) / (1000 * 60)); // minutes
    
    const modalHTML = `
        <div class="modal-overlay" id="logoutModal" style="display: flex;">
            <div class="modal-content" style="max-width: 400px;">
                <div class="modal-header">
                    <button class="modal-close-btn" onclick="closeLogoutModal()">×</button>
                    <div class="modal-title">👋 End Session</div>
                    <div class="modal-subtitle">Are you sure you want to logout?</div>
                </div>
                
                <div class="logout-confirm">
                    <div class="logout-warning">⚠️</div>
                    <div style="font-weight: 700; margin-bottom: 10px;">${currentCashier}</div>
                    <div style="color: #64748b; font-size: 14px; margin-bottom: 15px;">
                        Session duration: ${sessionDuration} minutes<br>
                        Active since: ${loginTime.toLocaleTimeString('en-MU', {hour: '2-digit', minute:'2-digit'})}
                    </div>
                </div>
                
                <div style="margin-top: 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <button class="btn btn-secondary" onclick="closeLogoutModal()">
                        Cancel
                    </button>
                    <button class="btn btn-danger" onclick="processLogout()">
                        🔓 Logout
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if any
    const existingModal = document.getElementById('logoutModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeLogoutModal() {
    const modal = document.getElementById('logoutModal');
    if (modal) {
        modal.remove();
    }
}

function processLogout() {
    // Record session end
    recordSessionActivity('logout');
    
    // Clear session data
    clearSession();
    
    // Update display
    updateCashierDisplay();
    
    // Close modal
    closeLogoutModal();
    
    // Show login modal
    setTimeout(() => {
        showLoginModal();
    }, 500);
    
    showNotification('✅ Session ended successfully', 'success');
}

function forceLogout() {
    recordSessionActivity('force_logout');
    clearSession();
    updateCashierDisplay();
}

function clearSession() {
    currentSession = null;
    currentCashier = null;
    
    // Clear all session storage
    localStorage.removeItem('pos_session');
    sessionStorage.removeItem('pos_auth_token');
    
    // Clear cart
    currentCart = [];
    updateCartDisplay();
}

// Helper functions
function getInitials(name) {
    return name.split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
}

function generateAuthToken(sessionId, cashierId) {
    return btoa(`${sessionId}:${cashierId}:${Date.now()}`).replace(/=/g, '');
}

function recordLoginAttempt(username, success) {
    if (!loginAttempts[username]) {
        loginAttempts[username] = {
            attempts: 0,
            lastAttempt: null,
            lockedUntil: null
        };
    }
    
    loginAttempts[username].attempts = success ? 0 : loginAttempts[username].attempts + 1;
    loginAttempts[username].lastAttempt = new Date();
    
    if (!success && loginAttempts[username].attempts >= MAX_LOGIN_ATTEMPTS) {
        loginAttempts[username].lockedUntil = new Date(Date.now() + LOCKOUT_TIME);
    }
}

function isUserLocked(username) {
    const userAttempts = loginAttempts[username];
    if (!userAttempts || !userAttempts.lockedUntil) return false;
    
    return new Date() < new Date(userAttempts.lockedUntil);
}

function getLockoutTimeRemaining(username) {
    const userAttempts = loginAttempts[username];
    if (!userAttempts || !userAttempts.lockedUntil) return 0;
    
    const remaining = new Date(userAttempts.lockedUntil) - new Date();
    return Math.ceil(remaining / (60 * 1000));
}

function lockUser(username) {
    if (!loginAttempts[username]) {
        loginAttempts[username] = {
            attempts: 0,
            lastAttempt: null,
            lockedUntil: null
        };
    }
    
    loginAttempts[username].lockedUntil = new Date(Date.now() + LOCKOUT_TIME);
    
    // Log security event
    console.warn(`User ${username} locked out due to too many failed attempts`);
}

function recordSessionActivity(action) {
    const sessionData = getStoredSession();
    if (!sessionData) return;
    
    const activity = {
        action: action,
        cashierId: sessionData.cashierId,
        cashierName: sessionData.cashierName,
        timestamp: new Date().toISOString(),
        sessionId: sessionData.sessionId
    };
    
    // In production, this would be sent to a server
    console.log('Session Activity:', activity);
}

function switchCashier() {
    closeLogoutModal();
    clearSession();
    setTimeout(() => {
        showLoginModal();
    }, 300);
}

// Enhanced security check for all actions
function checkCashierPermission(requiredPermission) {
    console.log('Checking permission:', requiredPermission);
    
    if (!currentCashier) {
        console.log('No cashier logged in');
        showLoginModal();
        return false;
    }
    
    const sessionData = getStoredSession();
    if (!sessionData) {
        console.log('No session data found');
        forceLogout();
        showLoginModal();
        return false;
    }
    
    // Check if session is still valid
    if (!isSessionValid(sessionData)) {
        console.log('Session expired');
        forceLogout();
        showNotification('Session expired. Please login again.', 'warning');
        showLoginModal();
        return false;
    }
    
    // Get permissions from session
    const permissions = sessionData.permissions || [];
    
    // Check if user has required permission
    if (permissions.includes('all')) {
        return true; // Admin/Manager has all permissions
    }
    
    if (permissions.includes(requiredPermission)) {
        return true;
    }
    
    
}

// Wrap existing functions with permission checks
function openCheckoutModal() {
    console.log('openCheckoutModal called');
    console.log('Cart items:', currentCart.length);
    
    // Check if cart is empty
    if (currentCart.length === 0) {
        alert('Cart is empty! Add some furniture products first.');
        return;
    }
    
    // Check if cashier is logged in
    if (!currentCashier) {
        alert('Please login first!');
        showLoginModal();
        return;
    }
    
    console.log('Opening checkout modal...');
    
    // Calculate totals
    const subtotal = currentCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * CONFIG.TAX_RATE;
    const total = subtotal + tax;
    
    console.log('Totals:', { subtotal, tax, total });
    
    // Update modal totals
    document.getElementById('modalSubtotal').textContent = `${CONFIG.CURRENCY} ${subtotal.toFixed(2)}`;
    document.getElementById('modalTax').textContent = `${CONFIG.CURRENCY} ${tax.toFixed(2)}`;
    document.getElementById('modalTotal').textContent = `${CONFIG.CURRENCY} ${total.toFixed(2)}`;
    
    // Set default payment amount
    document.getElementById('amountPaid').value = total.toFixed(2);
    
    // Calculate initial change
    calculateChange();
    
    // Clear customer fields
    document.getElementById('customerName').value = '';
    document.getElementById('customerPhone').value = '';
    document.getElementById('customerAddress').value = '';
    
    // Reset payment method to Cash
    selectedPaymentMethod = 'Cash';
    document.querySelectorAll('.payment-option').forEach(el => {
        el.classList.remove('selected');
    });
    // Select Cash payment by default
    document.querySelectorAll('.payment-option')[0]?.classList.add('selected');
    document.getElementById('mixedPaymentSection').style.display = 'none';
    
    // Show modal
    document.getElementById('checkoutModal').style.display = 'flex';
    console.log('Checkout modal displayed');
}
function openProductManagement() {
    if (!checkCashierPermission('manage_products')) return;

    //cashier permission
    function checkCashierPermission(requiredPermission) {
    console.log('Checking permission:', requiredPermission);
    
    if (!currentCashier) {
        console.log('No cashier logged in');
        showLoginModal();
        return false;
    }
    
    const sessionData = getStoredSession();
    if (!sessionData) {
        console.log('No session data found');
        forceLogout();
        showLoginModal();
        return false;
    }
    
    // Check if session is still valid
    if (!isSessionValid(sessionData)) {
        console.log('Session expired');
        forceLogout();
        showNotification('Session expired. Please login again.', 'warning');
        showLoginModal();
        return false;
    }
    
    // For sales permission, check if cashier has access
    if (requiredPermission === 'sales') {
        const permissions = sessionData.permissions || [];
        if (permissions.includes('all') || permissions.includes('sales')) {
            console.log('Sales permission granted');
            return true;
        } else {
            console.log('Sales permission denied');
            showNotification('You don\'t have permission to process sales', 'warning');
            return false;
        }
    }
    
    return true;
}
    
    // Original openProductManagement code...
    document.getElementById('productManagementModal').style.display = 'flex';
    switchProductTab('all-products');
    loadProductsForManagement();
    loadCategories();
    loadSuppliers();
    loadAnalytics();
}

function viewLowStock() {
    if (!checkCashierPermission('view_reports')) return;
    
    // Original viewLowStock code...
    const lowStockProducts = productsCache.filter(p => (p.Quantity || 0) <= 3 && (p.Quantity || 0) > 0);
    const outOfStockProducts = productsCache.filter(p => (p.Quantity || 0) === 0);
    
    if (lowStockProducts.length === 0 && outOfStockProducts.length === 0) {
        alert('No low stock or out of stock items found.');
        return;
    }
    
    document.getElementById('lowStockModal').style.display = 'flex';
    loadLowStockItems();
}

function openDailyReports() {
    
    // Original openDailyReports code...
    document.getElementById('dailyReportsModal').style.display = 'flex';
    document.getElementById('reportDateTitle').textContent = `Date: ${new Date().toLocaleDateString('en-MU')}`;
    switchReportTab('sales');
    loadSalesSummary();
}

// Add shake animation to CSS
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
`;
document.head.appendChild(shakeStyle);
// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;

document.head.appendChild(style);
