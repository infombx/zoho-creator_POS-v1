// ============================================
// PRODUCT DISPLAY FUNCTIONS (Spreadsheet Style)
// ============================================

async function loadProducts(searchTerm = '') {
    try {
        const container = document.getElementById('productsListContainer');
        container.innerHTML = '<div class="loading">Loading furniture products...</div>';
        
        let criteria = '';
        if (searchTerm && searchTerm.trim() !== '') {
            criteria = `(Product_Name.contains("${searchTerm}") || SKU.contains("${searchTerm}") || Category.contains("${searchTerm}"))`;
        }
        
        // Simulated Zoho Creator API call
        const products = await simulateZohoGetRecords(CONFIG.FORMS.PRODUCTS, criteria);
        
        productsCache = products;
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('productsListContainer').innerHTML = 
            '<div class="empty-state">Error loading products. Please check your connection.</div>';
    }
}

function displayProducts(products) {
    const container = document.getElementById('productsListContainer');
    
    if (!products || products.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🔍</div>
                <div>No furniture products found</div>
                <div style="font-size: 14px; margin-top: 10px;">Try a different search term</div>
            </div>
        `;
        return;
    }
    
    let html = '';
    products.forEach(product => {
        const imageUrl = product.Photo ? product.Photo[0].download_url : 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f1f5f9"/><text x="50" y="50" font-family="Arial" font-size="14" fill="%2364748b" text-anchor="middle" dominant-baseline="middle">🪑</text></svg>';
        
        const stock = product.Quantity || 0;
        let stockClass = 'stock-normal';
        let stockText = `${stock} in stock`;
        
        if (stock === 0) {
            stockClass = 'stock-out';
            stockText = 'Out of Stock';
        } else if (stock <= 5) {
            stockClass = 'stock-low';
            stockText = `Low: ${stock}`;
        }
        
        const price = parseFloat(product.Selling_Price || product.Cost_Price || 0);
        const productId = product.ID || product.id;
        const isOutOfStock = stock === 0;
        
        html += `
            <div class="product-row" onclick="${!isOutOfStock ? `addToCart('${productId}')` : ''}">
                <img src="${imageUrl}" alt="${product.Product_Name}">
                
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
    const searchTerm = document.getElementById('searchInput').value;
    const container = document.getElementById('productsListContainer');
    container.innerHTML = '<div class="loading">Searching products...</div>';
    loadProducts(searchTerm);
}

// Make sure to update the event listener for the search input
document.getElementById('searchInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        searchProducts();
    }
});