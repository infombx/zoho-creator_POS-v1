// ============================================
// ZOHO CREATOR INTEGRATION
// ============================================

const ZOHO_CONFIG = {
    APP_NAME: "pos-by-metabox-technology",
    FORMS: {
        MANAGERS: "Managers",
        CASHIERS: "Cashiers",
        SESSIONS: "Sessions"
    }
};

// Initialize Zoho Creator SDK
// Initialize Zoho Creator SDK
let zohoInitialized = false;

function initZohoCreator() {
    return new Promise((resolve, reject) => {
        if (zohoInitialized) {
            console.log('Zoho Creator already initialized');
            resolve(true);
            return;
        }
        
        // Check if ZOHO exists
        if (typeof ZOHO === 'undefined') {
            console.error('Zoho SDK not loaded. Check if script is included.');
            reject(new Error('Zoho SDK not loaded'));
            return;
        }
        
        console.log('Initializing Zoho Creator Widget SDK...');
        
        try {
            // Widget SDK initialization - different from regular SDK
            ZOHO.CREATOR.init().then((data) => {
                console.log('✅ Zoho Creator Widget SDK initialized successfully');
                console.log('Initialization data:', data);
                zohoInitialized = true;
                resolve(true);
            }).catch((error) => {
                console.error('❌ Error initializing Zoho Creator Widget SDK:', error);
                reject(error);
            });
        } catch (error) {
            console.error('❌ Zoho Creator Widget SDK init failed:', error);
            reject(error);
        }
    });
}

// DATABASE SIMULATION (LocalStorage) with Zoho Sync
class Database {
    static STORAGE_KEYS = {
        PRODUCTS: 'furniture_pos_products',
        SALES: 'furniture_pos_sales',
        CUSTOMERS: 'furniture_pos_customers',
        CURRENT_SESSION: 'furniture_pos_current_session',
        CART: 'furniture_pos_cart',
        CURRENT_USER: 'furniture_pos_current_user',
        CASHIERS_CACHE: 'furniture_pos_cashiers_cache',
        SESSIONS_CACHE: 'furniture_pos_sessions_cache',
        CASHIER_SESSIONS: 'furniture_pos_cashier_sessions'
    };

    // Products (Local only - for demonstration)
    static saveProducts(products) {
        localStorage.setItem(this.STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    }

    static getProducts() {
        const data = localStorage.getItem(this.STORAGE_KEYS.PRODUCTS);
        return data ? JSON.parse(data) : this.getDefaultProducts();
    }

    static getDefaultProducts() {
        return [
            {
                id: '1',
                name: 'King Size Bed - Mahogany',
                sku: 'BED-KS-MH01',
                category: 'Beds',
                material: 'Solid Mahogany',
                cost: 18500,
                price: 25900,
                stock: 12,
                lowStock: 5,
                description: 'Premium king size bed made from solid mahogany',
                image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=400&h=300&fit=crop'
            },
            {
                id: '2',
                name: 'L-Shaped Sofa - Velvet',
                sku: 'SOFA-L-VL02',
                category: 'Sofas',
                material: 'Velvet Fabric',
                cost: 32500,
                price: 45900,
                stock: 8,
                lowStock: 3,
                description: 'Modern L-shaped velvet sofa',
                image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=300&fit=crop'
            },
            {
                id: '3',
                name: 'Dining Table - Teak Wood',
                sku: 'DTABLE-TK03',
                category: 'Dining',
                material: 'Teak Wood',
                cost: 21500,
                price: 29900,
                stock: 15,
                lowStock: 5,
                description: '6-seater teak wood dining table',
                image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400&h=300&fit=crop'
            },
            {
                id: '4',
                name: 'Office Chair - Executive',
                sku: 'CHAIR-OE04',
                category: 'Chairs',
                material: 'Leather',
                cost: 8500,
                price: 12900,
                stock: 3,
                lowStock: 2,
                description: 'Executive leather office chair',
                image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop'
            },
            {
                id: '5',
                name: 'Wardrobe - 3 Door',
                sku: 'WARD-3D05',
                category: 'Storage',
                material: 'Engineered Wood',
                cost: 28900,
                price: 39900,
                stock: 6,
                lowStock: 3,
                description: '3-door wardrobe with mirror',
                image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=400&h=300&fit=crop'
            },
            {
                id: '6',
                name: 'Coffee Table - Glass Top',
                sku: 'CTABLE-GL06',
                category: 'Tables',
                material: 'Glass & Metal',
                cost: 6500,
                price: 8900,
                stock: 22,
                lowStock: 5,
                description: 'Modern glass coffee table',
                image: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?w=400&h=300&fit=crop'
            },
            {
                id: '7',
                name: 'Bookshelf - 5 Tier',
                sku: 'SHELF-5T07',
                category: 'Storage',
                material: 'Pine Wood',
                cost: 12500,
                price: 17900,
                stock: 9,
                lowStock: 3,
                description: '5-tier wooden bookshelf',
                image: 'https://images.unsplash.com/photo-1499933374294-4584851497cc?w=400&h=300&fit=crop'
            },
            {
                id: '8',
                name: 'TV Unit - Modern',
                sku: 'TVUNIT-MD08',
                category: 'Entertainment',
                material: 'MDF & Laminate',
                cost: 14500,
                price: 20900,
                stock: 11,
                lowStock: 3,
                description: 'Modern TV entertainment unit',
                image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400&h=300&fit=crop'
            }
        ];
    }
    // Alternative login function using searchParams
static async loginManagerAlternative(email, password) {
    try {
        await initZohoCreator();
        
        console.log('🔍 LOGIN ATTEMPT (Alternative): Email =', email);
        
        // Try using searchParams instead of criteria
        const config = {
            appName: ZOHO_CONFIG.APP_NAME,
            formName: ZOHO_CONFIG.FORMS.MANAGERS,
            searchParams: {
                "Email": email
            },
            limit: 1  // Only get 1 record
        };

        console.log('📤 Sending to Zoho with searchParams:', config.searchParams);
        
        const response = await ZOHO.CREATOR.API.getRecords(config);
        
        console.log('📥 ZOHO RESPONSE (Alternative):', response);
        
        if (response && response.length > 0) {
            const manager = response[0];
            console.log('✅ MANAGER FOUND (Alternative):', manager);
            
            // Password check
            const passwordField = manager.Password || manager.password;
            if (passwordField === password) {
                return {
                    id: manager.ID,
                    firstName: manager.First_Name,
                    lastName: manager.Last_Name,
                    email: manager.Email,
                    role: manager.Role || "Manager"
                };
            }
        }
        return null;
    } catch (error) {
        console.error('🚨 ALTERNATIVE LOGIN ERROR:', error);
        return null;
    }
}

    static addProduct(product) {
        const products = this.getProducts();
        product.id = Date.now().toString();
        products.push(product);
        this.saveProducts(products);
        return product;
    }

    static updateProduct(productId, updates) {
        const products = this.getProducts();
        const index = products.findIndex(p => p.id === productId);
        if (index !== -1) {
            products[index] = { ...products[index], ...updates };
            this.saveProducts(products);
            return true;
        }
        return false;
    }

    static deleteProduct(productId) {
        const products = this.getProducts();
        const filtered = products.filter(p => p.id !== productId);
        if (filtered.length !== products.length) {
            this.saveProducts(filtered);
            return true;
        }
        return false;
    }

    // User Management with Zoho
    static async saveManager(managerData) {
        try {
            await initZohoCreator();
            
            const config = {
                appName: ZOHO_CONFIG.APP_NAME,
                formName: ZOHO_CONFIG.FORMS.MANAGERS,
                data: {
                    data: {
                        "First_Name": managerData.firstName,
                        "Last_Name": managerData.lastName,
                        "Email": managerData.email,
                        "Password": managerData.password,
                        "Role": "Manager"
                    }
                }
            };

            return await ZOHO.CREATOR.API.addRecord(config);
        } catch (error) {
            console.error('Error saving manager to Zoho:', error);
            throw error;
        }
    }

static async loginManager(email, password) {
    try {
        await initZohoCreator();
        
        console.log('🔍 LOGIN ATTEMPT: Email =', email);
        console.log('Password length:', password.length);
        
        // Widget SDK doesn't have waitForLoad, but we can check if API is ready
        if (!ZOHO.CREATOR.API) {
            console.error('Zoho Creator API not available');
            return null;
        }
        
        // Widget SDK uses different config structure
        const config = {
            appName: ZOHO_CONFIG.APP_NAME,
            formName: ZOHO_CONFIG.FORMS.MANAGERS,
            criteria: `Email == "${email}"`  // Simplified criteria for widget SDK
        };

        console.log('📤 Sending to Zoho with criteria:', config.criteria);
        
        // Widget SDK returns promise directly
        const response = await ZOHO.CREATOR.API.getRecords(config);
        
        console.log('📥 ZOHO RESPONSE:', response);
        
        // Widget SDK response structure may be different
        if (response && response.length > 0) {
            const manager = response[0];  // Widget SDK returns array directly
            console.log('✅ MANAGER FOUND IN ZOHO:', manager);
            
            // Debug: Log all fields
            console.log('📋 ALL FIELDS IN MANAGER RECORD:');
            Object.keys(manager).forEach(key => {
                console.log(`  ${key}: ${manager[key]}`);
            });
            
            // IMPORTANT: Widget SDK field names might be different
            // Try common field name variations
            const passwordField = manager.Password || manager.password || manager.Pass || manager['Password'];
            console.log('🔑 PASSWORD FIELD VALUE:', passwordField ? 'Found' : 'Not found');
            console.log('🔑 ENTERED PASSWORD:', password);
            
            // Check for manager's email in various field names
            const managerEmail = manager.Email || manager.email || manager['Email Address'] || manager['Email'];
            console.log('📧 MANAGER EMAIL FROM RECORD:', managerEmail);
            
            if (passwordField && passwordField.toString() === password.toString()) {
                console.log('🎉 PASSWORD MATCHES! Login successful.');
                return {
                    id: manager.ID || manager.Id || manager.RecordID,
                    firstName: manager.First_Name || manager['First Name'] || manager.firstName || manager.FirstName,
                    lastName: manager.Last_Name || manager['Last Name'] || manager.lastName || manager.LastName,
                    email: managerEmail,
                    role: manager.Role || "Manager"
                };
            } else {
                console.log('❌ PASSWORD MISMATCH');
                console.log('Password comparison:', {
                    stored: passwordField,
                    entered: password,
                    match: passwordField && passwordField.toString() === password.toString()
                });
                return null;
            }
        } else {
            console.log('❌ NO MANAGER FOUND with email:', email);
            console.log('Response was empty or null');
            return null;
        }
    } catch (error) {
        console.error('🚨 LOGIN ERROR:', error);
        console.error('Error details:', {
            name: error.name,
            message: error.message,
            stack: error.stack
        });
        return null;
    }
}

    // Cashiers Management with Zoho
    static async saveCashier(cashierData, managerId) {
        try {
            await initZohoCreator();
            
            const config = {
                appName: ZOHO_CONFIG.APP_NAME,
                formName: ZOHO_CONFIG.FORMS.CASHIERS,
                data: {
                    data: {
                        "First_Name": cashierData.firstName,
                        "Last_Name": cashierData.lastName,
                        "Username": cashierData.username,
                        "Password": cashierData.password,
                        "Status": cashierData.status || "Active",
                        "Manager": managerId
                    }
                }
            };

            return await ZOHO.CREATOR.API.addRecord(config);
        } catch (error) {
            console.error('Error saving cashier to Zoho:', error);
            throw error;
        }
    }

    static async getCashiers() {
        try {
            await initZohoCreator();
            
            const config = {
                appName: ZOHO_CONFIG.APP_NAME,
                formName: ZOHO_CONFIG.FORMS.CASHIERS,
                limit: 100
            };

            const response = await ZOHO.CREATOR.API.getRecords(config);
            
            if (response.data) {
                const cashiers = response.data.map(cashier => ({
                    id: cashier.ID,
                    firstName: cashier.First_Name,
                    lastName: cashier.Last_Name,
                    username: cashier.Username,
                    status: cashier.Status,
                    managerId: cashier.Manager_ID
                }));
                
                // Cache locally
                localStorage.setItem(this.STORAGE_KEYS.CASHIERS_CACHE, JSON.stringify(cashiers));
                return cashiers;
            }
            return [];
        } catch (error) {
            console.error('Error fetching cashiers:', error);
            // Try to get from cache
            const cached = localStorage.getItem(this.STORAGE_KEYS.CASHIERS_CACHE);
            return cached ? JSON.parse(cached) : [];
        }
    }

    static async getCashierByUsername(username) {
        try {
            const cashiers = await this.getCashiers();
            return cashiers.find(c => c.username === username);
        } catch (error) {
            console.error('Error getting cashier by username:', error);
            return null;
        }
    }

    static async verifyCashier(username, password) {
        try {
            await initZohoCreator();
            
            const config = {
                appName: ZOHO_CONFIG.APP_NAME,
                formName: ZOHO_CONFIG.FORMS.CASHIERS,
                searchParams: {
                    "Email": email
                }
            };

            const response = await ZOHO.CREATOR.API.getRecords(config);
            
            if (response.data && response.data.length > 0) {
                const cashier = response.data[0];
                return {
                    id: cashier.ID,
                    firstName: cashier.First_Name,
                    lastName: cashier.Last_Name,
                    username: cashier.Username,
                    status: cashier.Status
                };
            }
            return null;
        } catch (error) {
            console.error('Error verifying cashier:', error);
            return null;
        }
    }

    // Sessions Management with Zoho
    static async saveSession(sessionData) {
        try {
            await initZohoCreator();
            
            const config = {
                appName: ZOHO_CONFIG.APP_NAME,
                formName: ZOHO_CONFIG.FORMS.SESSIONS,
                data: {
                    data: {
                        "Cashier": sessionData.cashierId,
                        "Start_Time": sessionData.startTime,
                        "End_Time": sessionData.endTime || "",
                        "Opening_Cash": sessionData.openingCash,
                        "Closing_Cash": sessionData.closingCash || 0,
                        "Notes": sessionData.notes || ""
                    }
                }
            };

            return await ZOHO.CREATOR.API.addRecord(config);
        } catch (error) {
            console.error('Error saving session to Zoho:', error);
            throw error;
        }
    }

    static async getSessions(dateFrom = null, dateTo = null) {
        try {
            await initZohoCreator();
            
            let config = {
                appName: ZOHO_CONFIG.APP_NAME,
                formName: ZOHO_CONFIG.FORMS.SESSIONS,
                limit: 100
            };

            const response = await ZOHO.CREATOR.API.getRecords(config);
            
            if (response.data) {
                let sessions = response.data.map(session => ({
                    id: session.ID,
                    cashierId: session.Cashier_ID,
                    cashierName: session.Cashier_Display_Name,
                    startTime: session.Start_Time,
                    endTime: session.End_Time,
                    openingCash: parseFloat(session.Opening_Cash || 0),
                    closingCash: parseFloat(session.Closing_Cash || 0),
                    notes: session.Notes,
                    status: session.End_Time ? 'Closed' : 'Open'
                }));

                // Filter by date if provided
                if (dateFrom && dateTo) {
                    sessions = sessions.filter(session => {
                        const sessionDate = new Date(session.startTime);
                        return sessionDate >= dateFrom && sessionDate <= dateTo;
                    });
                }

                // Cache locally
                localStorage.setItem(this.STORAGE_KEYS.SESSIONS_CACHE, JSON.stringify(sessions));
                return sessions;
            }
            return [];
        } catch (error) {
            console.error('Error fetching sessions:', error);
            // Try to get from cache
            const cached = localStorage.getItem(this.STORAGE_KEYS.SESSIONS_CACHE);
            return cached ? JSON.parse(cached) : [];
        }
    }

    // Sales (Local only - for demonstration)
    static saveSale(sale) {
        const sales = this.getSales();
        sale.id = Date.now().toString();
        sale.invoiceNumber = 'INV-' + Math.floor(100000 + Math.random() * 900000);
        sale.date = new Date().toISOString();
        sales.push(sale);
        localStorage.setItem(this.STORAGE_KEYS.SALES, JSON.stringify(sales));
        
        // Update product stock
        sale.items.forEach(item => {
            this.adjustStock(item.productId, -item.quantity);
        });
        
        return sale;
    }

    static getSales() {
        const data = localStorage.getItem(this.STORAGE_KEYS.SALES);
        return data ? JSON.parse(data) : [];
    }

    static getSalesByDate(fromDate, toDate) {
        const sales = this.getSales();
        return sales.filter(sale => {
            const saleDate = new Date(sale.date);
            return saleDate >= fromDate && saleDate <= toDate;
        });
    }

    static getTodaySales() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return this.getSalesByDate(today, tomorrow);
    }

    // Customers
    static saveCustomer(customer) {
        const customers = this.getCustomers();
        customer.id = Date.now().toString();
        customer.dateAdded = new Date().toISOString();
        customer.loyaltyPoints = customer.loyaltyPoints || 0;
        customers.push(customer);
        localStorage.setItem(this.STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
        return customer;
    }

    static getCustomers() {
        const data = localStorage.getItem(this.STORAGE_KEYS.CUSTOMERS);
        return data ? JSON.parse(data) : [];
    }

    static updateCustomer(customerId, updates) {
        const customers = this.getCustomers();
        const index = customers.findIndex(c => c.id === customerId);
        if (index !== -1) {
            customers[index] = { ...customers[index], ...updates };
            localStorage.setItem(this.STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
            return true;
        }
        return false;
    }

    // Cashier Sessions (Local - for backward compatibility)
    static saveCashierSession(session) {
        const sessions = this.getCashierSessions();
        session.id = Date.now().toString();
        session.date = new Date().toISOString();
        sessions.push(session);
        localStorage.setItem(this.STORAGE_KEYS.CASHIER_SESSIONS, JSON.stringify(sessions));
        return session;
    }

    static getCashierSessions() {
        const data = localStorage.getItem(this.STORAGE_KEYS.CASHIER_SESSIONS);
        return data ? JSON.parse(data) : [];
    }

    static getLastSession() {
        const sessions = this.getCashierSessions();
        return sessions.length > 0 ? sessions[sessions.length - 1] : null;
    }

    // Local storage management
    static setCurrentUser(user) {
        localStorage.setItem(this.STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    }

    static getCurrentUser() {
        const data = localStorage.getItem(this.STORAGE_KEYS.CURRENT_USER);
        return data ? JSON.parse(data) : null;
    }

    static clearCurrentUser() {
        localStorage.removeItem(this.STORAGE_KEYS.CURRENT_USER);
    }

    static setCurrentSession(session) {
        localStorage.setItem(this.STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(session));
    }

    static getCurrentSession() {
        const data = localStorage.getItem(this.STORAGE_KEYS.CURRENT_SESSION);
        return data ? JSON.parse(data) : null;
    }

    static clearCurrentSession() {
        localStorage.removeItem(this.STORAGE_KEYS.CURRENT_SESSION);
    }

    // Cart
    static saveCart(cart) {
        localStorage.setItem(this.STORAGE_KEYS.CART, JSON.stringify(cart));
    }

    static getCart() {
        const data = localStorage.getItem(this.STORAGE_KEYS.CART);
        return data ? JSON.parse(data) : [];
    }

    static clearCart() {
        localStorage.removeItem(this.STORAGE_KEYS.CART);
    }

    // Stock Management
    static adjustStock(productId, quantity) {
        const products = this.getProducts();
        const product = products.find(p => p.id === productId);
        if (product) {
            product.stock += quantity;
            if (product.stock < 0) product.stock = 0;
            this.saveProducts(products);
            return true;
        }
        return false;
    }

    static getLowStockProducts() {
        const products = this.getProducts();
        return products.filter(p => p.stock <= p.lowStock && p.stock > 0);
    }

    static getOutOfStockProducts() {
        const products = this.getProducts();
        return products.filter(p => p.stock === 0);
    }
}

// CONFIGURATION
const CONFIG = {
    APP_NAME: "Furniture POS Mauritius",
    TAX_RATE: 0.15,
    CURRENCY: "Rs",
    COMPANY_INFO: {
        name: "Royal Furniture Mauritius",
        address: "Royal Road, Port Louis, Mauritius",
        phone: "+230 5XX-XXXX",
        email: "sales@royalfurniture.mu",
        businessId: "B1234567",
        vatNumber: "VAT1234567"
    }
};

// GLOBAL VARIABLES
let currentCart = [];
let currentSession = null;
let currentUser = null;
let selectedPaymentMethod = 'Cash';
let productsCache = [];
let customersCache = [];
let cashiersCache = [];

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', async function() {
    try {
        // Initialize Zoho Creator
        await initZohoCreator();
        
        // Check for existing user session
        const savedUser = Database.getCurrentUser();
        if (savedUser) {
            currentUser = savedUser;
            showApp();
        } else {
            showLogin();
        }
        
        // Initialize local databases
        if (!localStorage.getItem(Database.STORAGE_KEYS.PRODUCTS)) {
            Database.saveProducts(Database.getDefaultProducts());
        }
        
        // Load data
        loadProducts();
        loadCustomers();
        updateCartDisplay();
        
        // Check for existing session
        const savedSession = Database.getCurrentSession();
        if (savedSession) {
            currentSession = savedSession;
            updateCashierInfo();
            document.getElementById('cashierBtn').innerHTML = '🔒 Close Cashier';
            document.getElementById('cashierBtn').className = 'btn btn-warning';
        }
        
        // Load cart from storage
        const savedCart = Database.getCart();
        if (savedCart.length > 0) {
            currentCart = savedCart;
            updateCartDisplay();
        }
        
        // Set default dates
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('reportDate').value = today;
        document.getElementById('transactionsFrom').value = today;
        document.getElementById('transactionsTo').value = today;
        document.getElementById('sessionsFrom').value = today;
        document.getElementById('sessionsTo').value = today;
        
        // Initialize payment method selection
        document.querySelectorAll('.payment-option')[0]?.classList.add('selected');
        
        // Event Listeners
        document.getElementById('searchInput')?.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchProducts();
            }
        });
        
        document.getElementById('amountPaid')?.addEventListener('input', calculateChange);
        
        // Form submissions
        document.getElementById('addProductForm')?.addEventListener('submit', function(e) {
            e.preventDefault();
            saveProduct();
        });
        
        document.getElementById('addCustomerForm')?.addEventListener('submit', function(e) {
            e.preventDefault();
            saveCustomer();
        });
        
        document.getElementById('addCashierForm')?.addEventListener('submit', function(e) {
            e.preventDefault();
            saveCashierToZoho();
        });
        
        document.getElementById('registerForm')?.addEventListener('submit', function(e) {
            e.preventDefault();
            registerManager();
        });
        
    } catch (error) {
        console.error('Initialization error:', error);
        // Fallback to local mode if Zoho fails
        showApp();
        alert('Running in local mode. Some features may be limited.');
    }
});

// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================
function showLogin() {
    document.getElementById('loginModal').style.display = 'flex';
    document.getElementById('appContainer').style.display = 'none';
    showLoginForm();
}

function showApp() {
    document.getElementById('loginModal').style.display = 'none';
    document.getElementById('appContainer').style.display = 'flex';
    updateUserInfo();
    
    // Check for existing session
    const savedSession = Database.getCurrentSession();
    if (savedSession) {
        currentSession = savedSession;
        updateCashierInfo();
        document.getElementById('cashierBtn').innerHTML = '🔒 Close Cashier';
        document.getElementById('cashierBtn').className = 'btn btn-warning';
    }
}

function showLoginForm() {
    document.getElementById('loginTab').classList.add('active');
    document.getElementById('registerTab').classList.remove('active');
}

function showRegisterForm() {
    document.getElementById('loginTab').classList.remove('active');
    document.getElementById('registerTab').classList.add('active');
}

async function loginUser() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        alert('Please enter email and password');
        return;
    }
    
    console.log('🔄 STARTING LOGIN PROCESS...');
    console.log('Email:', email);
    
    const loginBtn = document.querySelector('#loginTab .btn-success');
    const originalText = loginBtn.innerHTML;
    loginBtn.innerHTML = '🔐 Authenticating...';
    loginBtn.disabled = true;
    
    try {
        // Test if Zoho is available
        console.log('Checking Zoho SDK...');
        if (typeof ZOHO === 'undefined') {
            throw new Error('Zoho SDK not loaded. Check console for errors.');
        }
        
        console.log('ZOHO object exists:', !!ZOHO);
        console.log('ZOHO.CREATOR exists:', !!ZOHO.CREATOR);
        console.log('ZOHO.CREATOR.API exists:', !!ZOHO.CREATOR.API);
        
        // Try to initialize
        await initZohoCreator();
        console.log('✅ Zoho initialized successfully');
        
        // Try main method
        console.log('🚀 Attempting main login method...');
        let user = await Database.loginManager(email, password);
        
        if (!user) {
            console.log('🔄 Main method failed, trying alternative...');
            user = await Database.loginManagerAlternative(email, password);
        }
        
        if (user) {
            console.log('✅ LOGIN SUCCESS! User:', user);
            currentUser = user;
            Database.setCurrentUser(user);
            showApp();
            alert(`Welcome back, ${user.firstName}!`);
        } else {
            console.log('❌ LOGIN FAILED - All methods failed');
            alert('Invalid email or password. Check console (F12) for details.');
        }
    } catch (error) {
        console.error('🚨 LOGIN PROCESS ERROR:', error);
        
        // More detailed error info
        if (error.message.includes('Zoho SDK not loaded')) {
            alert('Zoho SDK not loaded. Make sure:\n1. You are running in Zoho Creator\n2. Widget SDK script is loaded\n3. No browser extensions blocking scripts');
        } else {
            alert('Login error: ' + error.message + '\n\nCheck browser console (F12) for more details.');
        }
    } finally {
        loginBtn.innerHTML = originalText;
        loginBtn.disabled = false;
    }
}

async function registerManager() {
    const firstName = document.getElementById('regFirstName').value;
    const lastName = document.getElementById('regLastName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    
    if (!firstName || !lastName || !email || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
    }
    
    try {
        const managerData = { firstName, lastName, email, password };
        const response = await Database.saveManager(managerData);
        
        if (response.code === 3000) {
            alert('Manager registered successfully! You can now login.');
            showLoginForm();
            document.getElementById('registerForm').reset();
        } else {
            alert('Error registering manager. Please try again.');
        }
    } catch (error) {
        console.error('Registration error:', error);
        alert('Error registering manager. Please try again.');
    }
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        if (currentSession) {
            alert('Please close the cashier session before logging out.');
            return;
        }
        
        currentUser = null;
        Database.clearCurrentUser();
        currentCart = [];
        Database.clearCart();
        showLogin();
    }
}

function updateUserInfo() {
    if (currentUser) {
        const userInfoDiv = document.getElementById('userInfo');
        if (userInfoDiv) {
            userInfoDiv.textContent = `${currentUser.firstName} ${currentUser.lastName} (${currentUser.role})`;
        }
    }
}

// ============================================
// PRODUCT FUNCTIONS
// ============================================
function loadProducts(searchTerm = '') {
    try {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;
        
        productsGrid.innerHTML = '<div class="loading">Loading furniture products...</div>';
        
        // Get products from database
        let allProducts = Database.getProducts();
        
        // Apply search filter
        if (searchTerm && searchTerm.trim() !== '') {
            const term = searchTerm.toLowerCase();
            allProducts = allProducts.filter(p => 
                p.name.toLowerCase().includes(term) ||
                p.sku.toLowerCase().includes(term) ||
                p.category.toLowerCase().includes(term)
            );
        }
        
        productsCache = allProducts;
        displayProducts(allProducts);
    } catch (error) {
        console.error('Error loading products:', error);
        const productsGrid = document.getElementById('productsGrid');
        if (productsGrid) {
            productsGrid.innerHTML = '<div class="empty-state">Error loading products.</div>';
        }
    }
}
async function testZohoConnection() {
    console.log('🧪 Testing Zoho Creator connection...');
    
    try {
        // Check if Zoho SDK is loaded
        console.log('1. Checking ZOHO object:', typeof ZOHO);
        console.log('2. Checking ZOHO.CREATOR:', typeof ZOHO?.CREATOR);
        console.log('3. Checking ZOHO.CREATOR.API:', typeof ZOHO?.CREATOR?.API);
        
        // Try to initialize
        console.log('4. Attempting initialization...');
        await initZohoCreator();
        console.log('✅ Zoho Creator initialized successfully');
        
        // Test a simple API call
        console.log('5. Testing API with getRecords...');
        const testConfig = {
            appName: ZOHO_CONFIG.APP_NAME,
            formName: ZOHO_CONFIG.FORMS.MANAGERS,
            limit: 1
        };
        
        const testResponse = await ZOHO.CREATOR.API.getRecords(testConfig);
        console.log('✅ API test response:', testResponse);
        console.log('✅ Number of records found:', testResponse?.length || 0);
        
        if (testResponse && testResponse.length > 0) {
            console.log('✅ First record fields:', Object.keys(testResponse[0]));
        }
        
        return true;
    } catch (error) {
        console.error('❌ Zoho connection test failed:', error);
        console.error('Error stack:', error.stack);
        return false;
    }
}

function displayProducts(products) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    if (!products || products.length === 0) {
        grid.innerHTML = `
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
        const stock = product.stock || 0;
        let stockClass = 'product-stock';
        let stockText = `Stock: ${stock}`;
        
        if (stock === 0) {
            stockClass = 'out-of-stock';
            stockText = 'Out of Stock';
        } else if (stock <= product.lowStock) {
            stockClass = 'low-stock';
            stockText = `Low Stock: ${stock}`;
        }
        
        html += `
            <div class="product-card" onclick="addToCart('${product.id}')">
                <img src="${product.image || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" fill="%23f0a46a"/><text x="150" y="100" font-family="Arial" font-size="18" fill="white" text-anchor="middle" dominant-baseline="middle">${product.category}</text></svg>'}" 
                     alt="${product.name}" class="product-image">
                <div class="product-name">${product.name}</div>
                <div class="product-details">
                    SKU: ${product.sku}<br>
                    Category: ${product.category}<br>
                    ${product.material ? 'Material: ' + product.material + '<br>' : ''}
                    ${product.description ? product.description.substring(0, 60) + '...' : ''}
                </div>
                <div class="product-price">${CONFIG.CURRENCY} ${parseFloat(product.price).toFixed(2)}</div>
                <div class="${stockClass}">${stockText}</div>
                <button class="btn btn-primary" style="margin-top: 10px;" 
                        onclick="event.stopPropagation(); addToCart('${product.id}')"
                        ${stock === 0 ? 'disabled style="opacity: 0.5;"' : ''}>
                    ➕ Add to Cart
                </button>
            </div>
        `;
    });
    
    grid.innerHTML = html;
}

function searchProducts() {
    const searchTerm = document.getElementById('searchInput').value;
    loadProducts(searchTerm);
}

// ============================================
// CART FUNCTIONS
// ============================================
function addToCart(productId) {
    try {
        if (!currentUser) {
            alert('Please login first!');
            showLogin();
            return;
        }
        
        if (!currentSession) {
            alert('Please open a cashier session first!');
            openCashierManagement();
            return;
        }
        
        // Find product
        const product = productsCache.find(p => p.id === productId);
        if (!product) {
            alert('Product not found!');
            return;
        }
        
        // Check stock
        if (product.stock <= 0) {
            alert('This item is out of stock!');
            return;
        }
        
        // Check if already in cart
        const existingItem = currentCart.find(item => item.productId === productId);
        
        if (existingItem) {
            // Check stock
            if (existingItem.quantity >= product.stock) {
                alert(`Only ${product.stock} items available in stock!`);
                return;
            }
            existingItem.quantity++;
        } else {
            currentCart.push({
                productId: product.id,
                name: product.name,
                sku: product.sku,
                price: parseFloat(product.price),
                quantity: 1,
                category: product.category,
                image: product.image
            });
        }
        
        updateCartDisplay();
        Database.saveCart(currentCart);
        
    } catch (error) {
        console.error('Error adding to cart:', error);
        alert('Error adding product to cart');
    }
}

function removeFromCart(productId) {
    currentCart = currentCart.filter(item => item.productId !== productId);
    updateCartDisplay();
    Database.saveCart(currentCart);
}

function updateQuantity(productId, change) {
    const item = currentCart.find(item => item.productId === productId);
    if (!item) return;
    
    const product = productsCache.find(p => p.id === productId);
    if (!product) return;
    
    const newQuantity = item.quantity + change;
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    // Check stock
    if (newQuantity > product.stock) {
        alert(`Only ${product.stock} items available in stock!`);
        return;
    }
    
    item.quantity = newQuantity;
    updateCartDisplay();
    Database.saveCart(currentCart);
}

function updateCartDisplay() {
    const cartItemsDiv = document.getElementById('cartItems');
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');
    
    if (!cartItemsDiv || !subtotalEl || !taxEl || !totalEl) return;
    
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
    
    // Update totals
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
                <img src="${imageUrl}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">
                        ${CONFIG.CURRENCY} ${item.price.toFixed(2)} × ${item.quantity} = ${CONFIG.CURRENCY} ${itemTotal.toFixed(2)}
                    </div>
                    <div style="font-size: 12px; color: #94a3b8; margin-top: 3px;">
                        SKU: ${item.sku}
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
        Database.clearCart();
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
    
    // Load customers
    loadCustomerSelect();
    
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
    
    // Reset payment method
    document.querySelectorAll('.payment-option').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('.payment-option')[0]?.classList.add('selected');
    selectedPaymentMethod = 'Cash';
    
    // Show modal
    document.getElementById('checkoutModal').style.display = 'flex';
}

function closeCheckoutModal() {
    document.getElementById('checkoutModal').style.display = 'none';
}

function loadCustomerSelect() {
    const select = document.getElementById('customerSelect');
    if (!select) return;
    
    select.innerHTML = '<option value="">Select Customer or Enter New</option>';
    
    customersCache.forEach(customer => {
        select.innerHTML += `<option value="${customer.id}">${customer.name} - ${customer.phoneNumber}</option>`;
    });
}

function fillCustomerDetails() {
    const customerId = document.getElementById('customerSelect').value;
    if (!customerId) return;
    
    const customer = customersCache.find(c => c.id === customerId);
    if (customer) {
        document.getElementById('customerName').value = customer.name;
        document.getElementById('customerPhone').value = customer.phoneNumber;
        document.getElementById('customerEmail').value = customer.email || '';
        document.getElementById('customerAddress').value = customer.address || '';
    }
}

function selectPayment(method) {
    selectedPaymentMethod = method;
    
    // Update UI
    document.querySelectorAll('.payment-option').forEach(el => {
        el.classList.remove('selected');
    });
    event.target.classList.add('selected');
    
    // Show/hide mixed payment section
    const mixedSection = document.getElementById('mixedPaymentSection');
    if (mixedSection) {
        mixedSection.style.display = method === 'Mixed' ? 'block' : 'none';
    }
}

function calculateChange() {
    const amountPaid = parseFloat(document.getElementById('amountPaid').value) || 0;
    const totalText = document.getElementById('modalTotal').textContent;
    const total = parseFloat(totalText.replace(/[^0-9.]/g, ''));
    const change = amountPaid - total;
    
    const changeEl = document.getElementById('changeAmount');
    if (!changeEl) return;
    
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

function processCheckout() {
    try {
        const customerName = document.getElementById('customerName').value;
        const customerPhone = document.getElementById('customerPhone').value;
        const customerAddress = document.getElementById('customerAddress').value;
        const amountPaid = parseFloat(document.getElementById('amountPaid').value) || 0;
        
        if (!customerName || !customerPhone) {
            alert('Please enter customer name and phone number');
            return;
        }
        
        const subtotal = currentCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * CONFIG.TAX_RATE;
        const total = subtotal + tax;
        
        // Validate payment
        if (amountPaid < total && selectedPaymentMethod !== 'Mixed') {
            alert(`Amount paid (${CONFIG.CURRENCY} ${amountPaid.toFixed(2)}) is less than total (${CONFIG.CURRENCY} ${total.toFixed(2)})`);
            return;
        }
        
        // Validate mixed payment
        let cashAmount = 0, cardAmount = 0, bankAmount = 0;
        if (selectedPaymentMethod === 'Mixed') {
            cashAmount = parseFloat(document.getElementById('cashAmount').value) || 0;
            cardAmount = parseFloat(document.getElementById('cardAmount').value) || 0;
            bankAmount = parseFloat(document.getElementById('bankAmount').value) || 0;
            const mixedTotal = cashAmount + cardAmount + bankAmount;
            
            if (Math.abs(mixedTotal - total) > 0.01) {
                alert(`Mixed payment total (${CONFIG.CURRENCY} ${mixedTotal.toFixed(2)}) must equal sale total (${CONFIG.CURRENCY} ${total.toFixed(2)})`);
                return;
            }
        } else {
            if (selectedPaymentMethod === 'Cash') cashAmount = amountPaid;
            if (selectedPaymentMethod === 'Card') cardAmount = amountPaid;
            if (selectedPaymentMethod === 'Mauritius Bank') bankAmount = amountPaid;
        }
        
        // Create sale record
        const sale = {
            invoiceNumber: '',
            date: new Date().toISOString(),
            customer: {
                name: customerName,
                phone: customerPhone,
                address: customerAddress
            },
            items: currentCart.map(item => ({
                productId: item.productId,
                name: item.name,
                sku: item.sku,
                price: item.price,
                quantity: item.quantity,
                total: item.price * item.quantity
            })),
            subtotal: subtotal,
            tax: tax,
            total: total,
            payment: {
                method: selectedPaymentMethod,
                cash: cashAmount,
                card: cardAmount,
                bank: bankAmount,
                amountPaid: amountPaid,
                change: Math.max(0, amountPaid - total)
            },
            cashier: currentSession.cashierName,
            sessionId: currentSession.id,
            managerId: currentUser.id
        };
        
        // Save to database
        const savedSale = Database.saveSale(sale);
        
        // Update cashier session totals
        currentSession.totalSales += total;
        currentSession.transactionCount++;
        currentSession.cashTotal += cashAmount;
        currentSession.cardTotal += cardAmount;
        currentSession.bankTotal += bankAmount;
        Database.setCurrentSession(currentSession);
        
        // Clear cart
        currentCart = [];
        updateCartDisplay();
        Database.clearCart();
        
        // Generate receipt
        generateReceipt(savedSale);
        closeCheckoutModal();
        
        // Update customer loyalty points
        updateCustomerLoyalty(customerPhone, total);
        
        // Show success
        alert(`✅ Sale completed successfully!\nInvoice #: ${savedSale.invoiceNumber}\nTotal: ${CONFIG.CURRENCY} ${total.toFixed(2)}`);
        
    } catch (error) {
        console.error('Error processing checkout:', error);
        alert('❌ Error processing sale. Please try again.');
    }
}

function updateCustomerLoyalty(phone, amount) {
    const customers = Database.getCustomers();
    const customer = customers.find(c => c.phoneNumber === phone);
    if (customer) {
        // Add 1 point for every Rs 1000 spent
        const points = Math.floor(amount / 1000);
        customer.loyaltyPoints = (customer.loyaltyPoints || 0) + points;
        Database.updateCustomer(customer.id, { loyaltyPoints: customer.loyaltyPoints });
    }
}

// ============================================
// CASHIER MANAGEMENT
// ============================================
async function openCashierManagement() {
    if (!currentUser) {
        alert('Please login first');
        return;
    }
    
    if (currentSession) {
        // Already have a session, show close session tab
        switchCashierTab('close');
        loadCurrentSessionInfo();
    } else {
        // No session, show open session tab
        switchCashierTab('open');
        await loadCashiersForSelection();
        loadPreviousSessionInfo();
    }
    document.getElementById('cashierModal').style.display = 'flex';
}

function closeCashierModal() {
    document.getElementById('cashierModal').style.display = 'none';
}

function switchCashierTab(tabName) {
    // Update tabs
    document.querySelectorAll('#cashierTabs .tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Show selected content
    document.querySelectorAll('#cashierModal .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName + 'SessionTab').classList.add('active');
}

async function loadCashiersForSelection() {
    try {
        const cashiers = await Database.getCashiers();
        cashiersCache = cashiers;
        
        const select = document.getElementById('cashierSelect');
        if (!select) return;
        
        select.innerHTML = '<option value="">Select Cashier</option>';
        
        const activeCashiers = cashiers.filter(c => c.status === 'Active');
        activeCashiers.forEach(cashier => {
            select.innerHTML += `<option value="${cashier.username}">${cashier.firstName} ${cashier.lastName} (${cashier.username})</option>`;
        });
    } catch (error) {
        console.error('Error loading cashiers:', error);
        alert('Error loading cashiers. Please try again.');
    }
}

function loadCashierDetails() {
    const username = document.getElementById('cashierSelect').value;
    const cashier = cashiersCache.find(c => c.username === username);
    
    if (cashier) {
        document.getElementById('cashierPassword').value = '';
        document.getElementById('cashierPassword').focus();
    }
}

async function openCashierSession() {
    const username = document.getElementById('cashierSelect').value;
    const password = document.getElementById('cashierPassword').value;
    const startingCash = parseFloat(document.getElementById('startingCash').value) || 0;
    
    if (!username || !password) {
        alert('Please select cashier and enter password');
        return;
    }
    
    try {
        const cashier = await Database.verifyCashier(username, password);
        
        if (!cashier) {
            alert('Invalid cashier credentials or cashier is not active');
            return;
        }
        
        currentSession = {
            id: 'SESS-' + Date.now().toString().slice(-8),
            cashierId: cashier.id,
            cashierName: `${cashier.firstName} ${cashier.lastName}`,
            username: cashier.username,
            date: new Date().toISOString(),
            startingCash: startingCash,
            totalSales: 0,
            transactionCount: 0,
            cashTotal: 0,
            cardTotal: 0,
            bankTotal: 0,
            managerId: currentUser.id
        };
        
        Database.setCurrentSession(currentSession);
        updateCashierInfo();
        closeCashierModal();
        
        // Update button
        document.getElementById('cashierBtn').innerHTML = '🔒 Close Cashier';
        document.getElementById('cashierBtn').className = 'btn btn-warning';
        
        alert(`Cashier session opened for ${currentSession.cashierName}`);
        
    } catch (error) {
        console.error('Error opening session:', error);
        alert('Error opening cashier session. Please try again.');
    }
}

async function closeCashierSession() {
    const endingCash = parseFloat(document.getElementById('endingCash').value);
    const notes = document.getElementById('closingNotes').value;
    
    if (isNaN(endingCash)) {
        alert('Please enter ending cash amount');
        return;
    }
    
    try {
        // Save session to Zoho
        const sessionData = {
            cashierId: currentSession.cashierId,
            startTime: currentSession.date,
            endTime: new Date().toISOString(),
            openingCash: currentSession.startingCash,
            closingCash: endingCash,
            notes: notes
        };
        
        await Database.saveSession(sessionData);
        
        // Also save locally for backward compatibility
        const closedSession = {
            ...currentSession,
            endingCash: endingCash,
            expectedCash: currentSession.startingCash + currentSession.cashTotal,
            difference: endingCash - (currentSession.startingCash + currentSession.cashTotal),
            closingNotes: notes,
            closedAt: new Date().toISOString()
        };
        
        Database.saveCashierSession(closedSession);
        Database.clearCurrentSession();
        
        // Clear current session
        currentSession = null;
        updateCashierInfo();
        closeCashierModal();
        
        // Update button
        document.getElementById('cashierBtn').innerHTML = '👤 Open Cashier';
        document.getElementById('cashierBtn').className = 'btn btn-success';
        
        // Show success message
        alert('✅ Cashier session closed successfully!');
        
    } catch (error) {
        console.error('Error closing session:', error);
        alert('Error closing cashier session. Please try again.');
    }
}

function loadPreviousSessionInfo() {
    const lastSession = Database.getLastSession();
    const div = document.getElementById('previousSessionInfo');
    if (!div) return;
    
    if (lastSession) {
        const date = new Date(lastSession.date).toLocaleDateString('en-MU');
        div.innerHTML = `
            <div>Date: ${date}</div>
            <div>Cashier: ${lastSession.cashierName}</div>
            <div>Total Sales: ${CONFIG.CURRENCY} ${lastSession.totalSales.toFixed(2)}</div>
            <div>Transactions: ${lastSession.transactionCount}</div>
        `;
    } else {
        div.innerHTML = 'No previous session found';
    }
}

function loadCurrentSessionInfo() {
    const div = document.getElementById('currentSessionInfo');
    if (!div || !currentSession) return;
    
    const date = new Date(currentSession.date).toLocaleDateString('en-MU', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const expectedCash = currentSession.startingCash + currentSession.cashTotal;
    
    div.innerHTML = `
        <div style="background: #f8fafc; padding: 15px; border-radius: 10px;">
            <strong>Current Session:</strong>
            <div>Cashier: ${currentSession.cashierName}</div>
            <div>Started: ${date}</div>
            <div>Total Sales: ${CONFIG.CURRENCY} ${currentSession.totalSales.toFixed(2)}</div>
            <div>Transactions: ${currentSession.transactionCount}</div>
            <div>Starting Cash: ${CONFIG.CURRENCY} ${currentSession.startingCash.toFixed(2)}</div>
            <div>Expected Cash in Drawer: ${CONFIG.CURRENCY} ${expectedCash.toFixed(2)}</div>
        </div>
    `;
    
    // Update closing summary
    const summary = document.getElementById('closingSummary');
    if (summary) {
        summary.innerHTML = `
            <div>Total Sales: ${CONFIG.CURRENCY} ${currentSession.totalSales.toFixed(2)}</div>
            <div>Cash Sales: ${CONFIG.CURRENCY} ${currentSession.cashTotal.toFixed(2)}</div>
            <div>Card Sales: ${CONFIG.CURRENCY} ${currentSession.cardTotal.toFixed(2)}</div>
            <div>Bank Sales: ${CONFIG.CURRENCY} ${currentSession.bankTotal.toFixed(2)}</div>
            <div>Starting Cash: ${CONFIG.CURRENCY} ${currentSession.startingCash.toFixed(2)}</div>
            <div>Expected Cash: ${CONFIG.CURRENCY} ${expectedCash.toFixed(2)}</div>
        `;
    }
}

function showSessionReport(session) {
    switchCashierTab('report');
    const content = document.getElementById('sessionReportContent');
    if (!content) return;
    
    const duration = Math.round((new Date(session.closedAt) - new Date(session.date)) / 60000); // minutes
    
    content.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px;">
            <h3>Session Closed Successfully</h3>
            <div style="color: #64748b;">Session ID: ${session.id}</div>
        </div>
        
        <div style="background: #f8fafc; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div>
                    <div style="font-size: 12px; color: #64748b;">Cashier</div>
                    <div style="font-weight: 600;">${session.cashierName}</div>
                </div>
                <div>
                    <div style="font-size: 12px; color: #64748b;">Duration</div>
                    <div style="font-weight: 600;">${duration} minutes</div>
                </div>
                <div>
                    <div style="font-size: 12px; color: #64748b;">Transactions</div>
                    <div style="font-weight: 600;">${session.transactionCount}</div>
                </div>
                <div>
                    <div style="font-size: 12px; color: #64748b;">Total Sales</div>
                    <div style="font-weight: 600;">${CONFIG.CURRENCY} ${session.totalSales.toFixed(2)}</div>
                </div>
            </div>
        </div>
        
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px; margin-bottom: 20px;">
            <h4 style="margin-bottom: 15px;">Cash Reconciliation</h4>
            <table style="width: 100%;">
                <tr>
                    <td style="padding: 8px 0;">Starting Cash:</td>
                    <td style="padding: 8px 0; text-align: right; font-weight: 600;">${CONFIG.CURRENCY} ${session.startingCash.toFixed(2)}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;">Cash Sales:</td>
                    <td style="padding: 8px 0; text-align: right; font-weight: 600;">+ ${CONFIG.CURRENCY} ${session.cashTotal.toFixed(2)}</td>
                </tr>
                <tr style="border-top: 2px solid #e2e8f0;">
                    <td style="padding: 8px 0; font-weight: 600;">Expected Cash:</td>
                    <td style="padding: 8px 0; text-align: right; font-weight: 600;">${CONFIG.CURRENCY} ${session.expectedCash.toFixed(2)}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;">Actual Cash:</td>
                    <td style="padding: 8px 0; text-align: right; font-weight: 600;">${CONFIG.CURRENCY} ${session.endingCash.toFixed(2)}</td>
                </tr>
                <tr style="border-top: 2px solid ${session.difference === 0 ? '#10b981' : session.difference > 0 ? '#f59e0b' : '#ef4444'};">
                    <td style="padding: 8px 0; font-weight: 600; color: ${session.difference === 0 ? '#10b981' : session.difference > 0 ? '#f59e0b' : '#ef4444'}">
                        Difference:
                    </td>
                    <td style="padding: 8px 0; text-align: right; font-weight: 600; color: ${session.difference === 0 ? '#10b981' : session.difference > 0 ? '#f59e0b' : '#ef4444'}">
                        ${session.difference > 0 ? '+' : ''}${CONFIG.CURRENCY} ${session.difference.toFixed(2)}
                    </td>
                </tr>
            </table>
        </div>
        
        ${session.closingNotes ? `
            <div style="background: #fef3c7; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                <strong>Notes:</strong>
                <div>${session.closingNotes}</div>
            </div>
        ` : ''}
        
        <div style="background: #f8fafc; padding: 15px; border-radius: 10px;">
            <strong>Payment Breakdown:</strong>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px;">
                <div>Cash Sales:</div>
                <div style="text-align: right; font-weight: 600;">${CONFIG.CURRENCY} ${session.cashTotal.toFixed(2)}</div>
                <div>Card Sales:</div>
                <div style="text-align: right; font-weight: 600;">${CONFIG.CURRENCY} ${session.cardTotal.toFixed(2)}</div>
                <div>Bank Sales:</div>
                <div style="text-align: right; font-weight: 600;">${CONFIG.CURRENCY} ${session.bankTotal.toFixed(2)}</div>
            </div>
        </div>
    `;
}

function printSessionReport() {
    const content = document.getElementById('sessionReportContent')?.innerHTML;
    if (!content) return;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Cashier Session Report</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    h1 { color: #2c3e50; text-align: center; }
                    .info { margin-bottom: 20px; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    td, th { padding: 10px; border-bottom: 1px solid #ddd; }
                    .total { font-weight: bold; border-top: 2px solid #000; }
                </style>
            </head>
            <body>
                <h1>Cashier Session Report</h1>
                ${content}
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

function updateCashierInfo() {
    const infoDiv = document.getElementById('cashierInfo');
    if (!infoDiv) return;
    
    if (currentSession) {
        const date = new Date(currentSession.date).toLocaleTimeString('en-MU', {hour: '2-digit', minute:'2-digit'});
        infoDiv.textContent = `Cashier: ${currentSession.cashierName} • Session: ${currentSession.id} • Started: ${date}`;
    } else {
        infoDiv.textContent = 'Cashier: Not signed in • Session: Not started';
    }
}

// ============================================
// CASHIER MANAGEMENT PANEL
// ============================================
async function openCashierManagementPanel() {
    if (!currentUser) {
        alert('Please login first');
        return;
    }
    
    switchCashierManagementTab('view');
    await loadCashiersList();
    await loadCashiersForFilter();
    document.getElementById('cashierManagementModal').style.display = 'flex';
}

function closeCashierManagementModal() {
    document.getElementById('cashierManagementModal').style.display = 'none';
}

function switchCashierManagementTab(tabName) {
    // Update tabs
    document.querySelectorAll('#cashierManagementTabs .tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Show selected content
    document.querySelectorAll('#cashierManagementModal .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName + 'CashierTab').classList.add('active');
}

async function saveCashierToZoho() {
    const firstName = document.getElementById('cashierFirstName').value;
    const lastName = document.getElementById('cashierLastName').value;
    const username = document.getElementById('cashierUsername').value;
    const password = document.getElementById('cashierPasswordNew').value;
    const status = document.getElementById('cashierStatus').value;
    
    if (!firstName || !lastName || !username || !password) {
        alert('Please fill in all required fields');
        return;
    }
    
    if (password.length < 4) {
        alert('Password must be at least 4 characters long');
        return;
    }
    
    try {
        const cashierData = {
            firstName,
            lastName,
            username,
            password,
            status
        };
        
        const response = await Database.saveCashier(cashierData, currentUser.id);
        
        if (response.code === 3000) {
            alert('✅ Cashier added successfully!');
            document.getElementById('addCashierForm').reset();
            await loadCashiersList();
            await loadCashiersForSelection();
            await loadCashiersForFilter();
        } else {
            alert('Error adding cashier. Please try again.');
        }
    } catch (error) {
        console.error('Error saving cashier:', error);
        alert('Error adding cashier. Please try again.');
    }
}

async function loadCashiersList() {
    try {
        const cashiers = await Database.getCashiers();
        cashiersCache = cashiers;
        
        const container = document.getElementById('cashiersList');
        if (!container) return;
        
        if (cashiers.length === 0) {
            container.innerHTML = '<div style="text-align: center; padding: 40px; color: #64748b;">No cashiers found</div>';
            return;
        }
        
        let html = '';
        cashiers.forEach(cashier => {
            html += `
                <div class="cashier-list-item">
                    <div>
                        <div style="font-weight: 600;">${cashier.firstName} ${cashier.lastName}</div>
                        <div style="font-size: 14px; color: #64748b;">
                            Username: ${cashier.username} | 
                            Status: <span class="cashier-info-small ${cashier.status === 'Active' ? 'status-active' : 'status-disabled'}">${cashier.status}</span>
                        </div>
                    </div>
                    <div>
                        <button class="btn btn-secondary" onclick="editCashier('${cashier.id}')" style="padding: 8px 12px; font-size: 14px;">
                            ✏️ Edit
                        </button>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    } catch (error) {
        console.error('Error loading cashiers list:', error);
        const container = document.getElementById('cashiersList');
        if (container) {
            container.innerHTML = '<div style="text-align: center; padding: 40px; color: #ef4444;">Error loading cashiers</div>';
        }
    }
}

async function loadCashiersForFilter() {
    try {
        const cashiers = await Database.getCashiers();
        const select = document.getElementById('sessionCashierFilter');
        if (!select) return;
        
        select.innerHTML = '<option value="">All Cashiers</option>';
        
        cashiers.forEach(cashier => {
            select.innerHTML += `<option value="${cashier.id}">${cashier.firstName} ${cashier.lastName}</option>`;
        });
    } catch (error) {
        console.error('Error loading cashiers for filter:', error);
    }
}

function searchCashiers() {
    const term = document.getElementById('cashierSearch').value.toLowerCase();
    const container = document.getElementById('cashiersList');
    if (!container) return;
    
    if (!cashiersCache.length) {
        container.innerHTML = '<div style="text-align: center; padding: 40px; color: #64748b;">No cashiers found</div>';
        return;
    }
    
    const filtered = cashiersCache.filter(c => 
        c.firstName.toLowerCase().includes(term) ||
        c.lastName.toLowerCase().includes(term) ||
        c.username.toLowerCase().includes(term)
    );
    
    if (filtered.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 40px; color: #64748b;">No cashiers found</div>';
        return;
    }
    
    let html = '';
    filtered.forEach(cashier => {
        html += `
            <div class="cashier-list-item">
                <div>
                    <div style="font-weight: 600;">${cashier.firstName} ${cashier.lastName}</div>
                    <div style="font-size: 14px; color: #64748b;">
                        Username: ${cashier.username} | 
                        Status: <span class="cashier-info-small ${cashier.status === 'Active' ? 'status-active' : 'status-disabled'}">${cashier.status}</span>
                    </div>
                </div>
                <div>
                    <button class="btn btn-secondary" onclick="editCashier('${cashier.id}')" style="padding: 8px 12px; font-size: 14px;">
                        ✏️ Edit
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function editCashier(cashierId) {
    const cashier = cashiersCache.find(c => c.id === cashierId);
    if (!cashier) return;
    
    // Fill form
    document.getElementById('cashierFirstName').value = cashier.firstName;
    document.getElementById('cashierLastName').value = cashier.lastName;
    document.getElementById('cashierUsername').value = cashier.username;
    document.getElementById('cashierStatus').value = cashier.status;
    
    // Change form to update mode
    const form = document.getElementById('addCashierForm');
    form.onsubmit = function(e) {
        e.preventDefault();
        
        // Note: Updating records in Zoho requires updateRecord API
        // For simplicity, we'll just show a message
        alert('Update functionality requires Zoho Creator updateRecord API implementation.');
    };
    
    switchCashierManagementTab('add');
}

// ============================================
// SESSION REPORTS
// ============================================
async function openSessionReports() {
    if (!currentUser) {
        alert('Please login first');
        return;
    }
    
    document.getElementById('sessionReportsModal').style.display = 'flex';
    await loadSessionReports();
}

function closeSessionReportsModal() {
    document.getElementById('sessionReportsModal').style.display = 'none';
}

async function loadSessionReports() {
    const fromDate = document.getElementById('sessionsFrom').value;
    const toDate = document.getElementById('sessionsTo').value;
    
    if (!fromDate || !toDate) return;
    
    const from = new Date(fromDate);
    const to = new Date(toDate);
    to.setHours(23, 59, 59, 999);
    
    try {
        const sessions = await Database.getSessions(from, to);
        const cashierId = document.getElementById('sessionCashierFilter').value;
        
        let filteredSessions = sessions;
        if (cashierId) {
            filteredSessions = sessions.filter(s => s.cashierId === cashierId);
        }
        
        const container = document.getElementById('sessionReportsContent');
        if (!container) return;
        
        if (filteredSessions.length === 0) {
            container.innerHTML = '<div style="text-align: center; padding: 40px; color: #64748b;">No sessions found</div>';
            return;
        }
        
        let html = `
            <div style="margin-bottom: 20px;">
                <div style="font-weight: 600; font-size: 14px; color: #64748b;">
                    Found ${filteredSessions.length} sessions
                </div>
            </div>
        `;
        
        filteredSessions.forEach(session => {
            const startTime = new Date(session.startTime);
            const endTime = session.endTime ? new Date(session.endTime) : null;
            const duration = endTime ? Math.round((endTime - startTime) / 60000) : null;
            
            html += `
                <div class="session-report-item">
                    <div class="session-report-header">
                        <div class="session-id">Session #${session.id}</div>
                        <div class="session-status ${session.status === 'Open' ? 'session-open' : 'session-closed'}">
                            ${session.status}
                        </div>
                    </div>
                    
                    <div style="font-size: 14px; color: #64748b; margin-bottom: 10px;">
                        Cashier: ${session.cashierName}
                    </div>
                    
                    <div class="session-details">
                        <div>
                            <div style="font-size: 12px; color: #64748b;">Start Time</div>
                            <div style="font-weight: 600;">${startTime.toLocaleDateString()} ${startTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                        </div>
                        
                        ${endTime ? `
                            <div>
                                <div style="font-size: 12px; color: #64748b;">End Time</div>
                                <div style="font-weight: 600;">${endTime.toLocaleDateString()} ${endTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                            </div>
                            <div>
                                <div style="font-size: 12px; color: #64748b;">Duration</div>
                                <div style="font-weight: 600;">${duration} minutes</div>
                            </div>
                        ` : `
                            <div>
                                <div style="font-size: 12px; color: #64748b;">Status</div>
                                <div style="font-weight: 600; color: #3b82f6;">Currently Open</div>
                            </div>
                        `}
                    </div>
                    
                    <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #e2e8f0;">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
                            <div>Opening Cash:</div>
                            <div style="text-align: right; font-weight: 600;">${CONFIG.CURRENCY} ${session.openingCash.toFixed(2)}</div>
                            
                            ${session.closingCash > 0 ? `
                                <div>Closing Cash:</div>
                                <div style="text-align: right; font-weight: 600;">${CONFIG.CURRENCY} ${session.closingCash.toFixed(2)}</div>
                            ` : ''}
                            
                            ${session.notes ? `
                                <div colspan="2" style="grid-column: 1 / -1; margin-top: 10px;">
                                    <div style="font-size: 12px; color: #64748b;">Notes:</div>
                                    <div style="background: #f8fafc; padding: 10px; border-radius: 6px; margin-top: 5px;">${session.notes}</div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    } catch (error) {
        console.error('Error loading session reports:', error);
        const container = document.getElementById('sessionReportsContent');
        if (container) {
            container.innerHTML = '<div style="text-align: center; padding: 40px; color: #ef4444;">Error loading session reports</div>';
        }
    }
}

function exportSessionReports() {
    alert('Export functionality would generate a CSV file of all sessions.');
    // Implementation would be similar to exportTransactions()
}

// ============================================
// PRODUCT MANAGEMENT
// ============================================
function openProductManagement() {
    if (!currentUser) {
        alert('Please login first!');
        showLogin();
        return;
    }
    
    switchProductTab('add');
    document.getElementById('productModal').style.display = 'flex';
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
}

function switchProductTab(tabName) {
    // Update tabs
    document.querySelectorAll('#productTabs .tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Show selected content
    document.querySelectorAll('#productModal .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName + 'ProductTab').classList.add('active');
    
    // Load data if needed
    if (tabName === 'edit') {
        loadProductsList();
    } else if (tabName === 'stock') {
        loadStockList();
    }
}

function previewProductImage(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.getElementById('productImagePreview');
            if (preview) {
                preview.src = e.target.result;
                preview.style.display = 'block';
            }
        };
        reader.readAsDataURL(file);
    }
}

function saveProduct() {
    const product = {
        name: document.getElementById('newProductName').value,
        sku: document.getElementById('newProductSKU').value,
        category: document.getElementById('newProductCategory').value,
        material: document.getElementById('newProductMaterial').value,
        cost: parseFloat(document.getElementById('newProductCost').value),
        price: parseFloat(document.getElementById('newProductPrice').value),
        stock: parseInt(document.getElementById('newProductStock').value),
        lowStock: parseInt(document.getElementById('newProductLowStock').value) || 5,
        description: document.getElementById('newProductDescription').value,
        image: document.getElementById('productImagePreview')?.src || null
    };
    
    // Validate
    if (!product.name || !product.sku || !product.category || !product.price || isNaN(product.stock)) {
        alert('Please fill in all required fields');
        return;
    }
    
    // Save product
    Database.addProduct(product);
    
    // Reset form
    document.getElementById('addProductForm').reset();
    const preview = document.getElementById('productImagePreview');
    if (preview) {
        preview.style.display = 'none';
        preview.src = '';
    }
    
    // Refresh products
    loadProducts();
    alert('✅ Product added successfully!');
}

function loadProductsList() {
    const products = Database.getProducts();
    const container = document.getElementById('productsList');
    if (!container) return;
    
    let html = '';
    products.forEach(product => {
        html += `
            <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <div style="font-weight: 600;">${product.name}</div>
                    <div style="font-size: 14px; color: #64748b;">
                        SKU: ${product.sku} | Category: ${product.category} | Stock: ${product.stock}
                    </div>
                </div>
                <div>
                    <button class="btn btn-secondary" onclick="editProduct('${product.id}')" style="padding: 8px 12px; font-size: 14px;">
                        ✏️ Edit
                    </button>
                    <button class="btn btn-danger" onclick="deleteProduct('${product.id}')" style="padding: 8px 12px; font-size: 14px; margin-left: 5px;">
                        🗑️ Delete
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html || '<div style="text-align: center; padding: 20px; color: #64748b;">No products found</div>';
}

function searchProductsList() {
    const term = document.getElementById('productSearch').value.toLowerCase();
    const products = Database.getProducts();
    const container = document.getElementById('productsList');
    if (!container) return;
    
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term)
    );
    
    let html = '';
    filtered.forEach(product => {
        html += `
            <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <div style="font-weight: 600;">${product.name}</div>
                    <div style="font-size: 14px; color: #64748b;">
                        SKU: ${product.sku} | Category: ${product.category} | Stock: ${product.stock}
                    </div>
                </div>
                <div>
                    <button class="btn btn-secondary" onclick="editProduct('${product.id}')" style="padding: 8px 12px; font-size: 14px;">
                        ✏️ Edit
                    </button>
                    <button class="btn btn-danger" onclick="deleteProduct('${product.id}')" style="padding: 8px 12px; font-size: 14px; margin-left: 5px;">
                        🗑️ Delete
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html || '<div style="text-align: center; padding: 20px; color: #64748b;">No products found</div>';
}

function editProduct(productId) {
    const product = Database.getProducts().find(p => p.id === productId);
    if (!product) return;
    
    // Fill form
    document.getElementById('newProductName').value = product.name;
    document.getElementById('newProductSKU').value = product.sku;
    document.getElementById('newProductCategory').value = product.category;
    document.getElementById('newProductMaterial').value = product.material || '';
    document.getElementById('newProductCost').value = product.cost;
    document.getElementById('newProductPrice').value = product.price;
    document.getElementById('newProductStock').value = product.stock;
    document.getElementById('newProductLowStock').value = product.lowStock;
    document.getElementById('newProductDescription').value = product.description || '';
    
    if (product.image) {
        const preview = document.getElementById('productImagePreview');
        if (preview) {
            preview.src = product.image;
            preview.style.display = 'block';
        }
    }
    
    // Change form to update mode
    const form = document.getElementById('addProductForm');
    form.onsubmit = function(e) {
        e.preventDefault();
        
        const updates = {
            name: document.getElementById('newProductName').value,
            sku: document.getElementById('newProductSKU').value,
            category: document.getElementById('newProductCategory').value,
            material: document.getElementById('newProductMaterial').value,
            cost: parseFloat(document.getElementById('newProductCost').value),
            price: parseFloat(document.getElementById('newProductPrice').value),
            stock: parseInt(document.getElementById('newProductStock').value),
            lowStock: parseInt(document.getElementById('newProductLowStock').value) || 5,
            description: document.getElementById('newProductDescription').value,
            image: document.getElementById('productImagePreview')?.src || null
        };
        
        Database.updateProduct(productId, updates);
        loadProducts();
        loadProductsList();
        switchProductTab('edit');
        
        // Reset form
        form.reset();
        const preview = document.getElementById('productImagePreview');
        if (preview) {
            preview.style.display = 'none';
            preview.src = '';
        }
        
        alert('✅ Product updated successfully!');
    };
    
    switchProductTab('add');
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        Database.deleteProduct(productId);
        loadProducts();
        loadProductsList();
        alert('✅ Product deleted successfully!');
    }
}

function loadStockList() {
    const products = Database.getProducts();
    const container = document.getElementById('stockList');
    if (!container) return;
    
    let html = '';
    products.forEach(product => {
        const isLowStock = product.stock <= product.lowStock;
        const isOutOfStock = product.stock === 0;
        
        html += `
            <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <div>
                        <div style="font-weight: 600;">${product.name}</div>
                        <div style="font-size: 14px; color: #64748b;">SKU: ${product.sku}</div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 18px; font-weight: 600; color: ${isOutOfStock ? '#ef4444' : isLowStock ? '#f59e0b' : '#10b981'}">
                            Stock: ${product.stock}
                        </div>
                        <div style="font-size: 12px; color: #64748b;">Low stock alert: ${product.lowStock}</div>
                    </div>
                </div>
                <div style="display: flex; gap: 10px;">
                    <input type="number" id="adjust-${product.id}" class="form-input" placeholder="Adjustment amount" style="flex: 1;">
                    <button class="btn btn-primary" onclick="adjustStock('${product.id}')" style="padding: 8px 16px;">
                        Update Stock
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html || '<div style="text-align: center; padding: 20px; color: #64748b;">No products found</div>';
}

function searchStockProducts() {
    const term = document.getElementById('stockSearch').value.toLowerCase();
    const products = Database.getProducts();
    const container = document.getElementById('stockList');
    if (!container) return;
    
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term)
    );
    
    let html = '';
    filtered.forEach(product => {
        const isLowStock = product.stock <= product.lowStock;
        const isOutOfStock = product.stock === 0;
        
        html += `
            <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <div>
                        <div style="font-weight: 600;">${product.name}</div>
                        <div style="font-size: 14px; color: #64748b;">SKU: ${product.sku}</div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 18px; font-weight: 600; color: ${isOutOfStock ? '#ef4444' : isLowStock ? '#f59e0b' : '#10b981'}">
                            Stock: ${product.stock}
                        </div>
                        <div style="font-size: 12px; color: #64748b;">Low stock alert: ${product.lowStock}</div>
                    </div>
                </div>
                <div style="display: flex; gap: 10px;">
                    <input type="number" id="adjust-${product.id}" class="form-input" placeholder="Adjustment amount" style="flex: 1;">
                    <button class="btn btn-primary" onclick="adjustStock('${product.id}')" style="padding: 8px 16px;">
                        Update Stock
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html || '<div style="text-align: center; padding: 20px; color: #64748b;">No products found</div>';
}

function adjustStock(productId) {
    const input = document.getElementById(`adjust-${productId}`);
    if (!input) return;
    
    const adjustment = parseInt(input.value);
    
    if (isNaN(adjustment)) {
        alert('Please enter a valid number');
        return;
    }
    
    Database.adjustStock(productId, adjustment);
    loadProducts();
    loadStockList();
    input.value = '';
    
    alert(`✅ Stock updated successfully!`);
}

// ============================================
// CUSTOMER MANAGEMENT
// ============================================
function openCustomerManagement() {
    if (!currentUser) {
        alert('Please login first!');
        showLogin();
        return;
    }
    
    switchCustomerTab('add');
    document.getElementById('customerModal').style.display = 'flex';
}

function closeCustomerModal() {
    document.getElementById('customerModal').style.display = 'none';
}

function switchCustomerTab(tabName) {
    // Update tabs
    document.querySelectorAll('#customerTabs .tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Show selected content
    document.querySelectorAll('#customerModal .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName + 'CustomerTab').classList.add('active');
    
    // Load data if needed
    if (tabName === 'view') {
        loadCustomersList();
    } else if (tabName === 'loyalty') {
        loadLoyaltyPoints();
    }
}

function loadCustomers() {
    customersCache = Database.getCustomers();
}

function saveCustomer() {
    const customer = {
        name: document.getElementById('customerFullName').value,
        phoneNumber: document.getElementById('customerPhoneNumber').value,
        email: document.getElementById('customerEmail').value || '',
        address: document.getElementById('customerAddress').value || '',
        type: document.getElementById('customerType').value,
        notes: document.getElementById('customerNotes').value || '',
        loyaltyPoints: 0
    };
    
    // Validate
    if (!customer.name || !customer.phoneNumber) {
        alert('Please fill in all required fields');
        return;
    }
    
    // Save customer
    Database.saveCustomer(customer);
    
    // Reset form
    document.getElementById('addCustomerForm').reset();
    
    // Refresh customers
    loadCustomers();
    alert('✅ Customer added successfully!');
}

function loadCustomersList() {
    const customers = Database.getCustomers();
    const container = document.getElementById('customersList');
    if (!container) return;
    
    let html = '';
    customers.forEach(customer => {
        html += `
            <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div>
                        <div style="font-weight: 600;">${customer.name}</div>
                        <div style="font-size: 14px; color: #64748b;">
                            📱 ${customer.phoneNumber} 
                            ${customer.email ? `| ✉️ ${customer.email}` : ''}
                        </div>
                        ${customer.address ? `<div style="font-size: 14px; color: #64748b; margin-top: 5px;">📍 ${customer.address}</div>` : ''}
                        <div style="margin-top: 10px;">
                            <span style="padding: 2px 8px; border-radius: 12px; background: ${customer.type === 'VIP' ? '#fef3c7' : customer.type === 'Corporate' ? '#dbeafe' : '#d1fae5'}; 
                                        color: ${customer.type === 'VIP' ? '#92400e' : customer.type === 'Corporate' ? '#1e40af' : '#065f46'}; 
                                        font-size: 12px;">
                                ${customer.type}
                            </span>
                            <span style="padding: 2px 8px; border-radius: 12px; background: #f3e8ff; color: #5b21b6; font-size: 12px; margin-left: 5px;">
                                Points: ${customer.loyaltyPoints || 0}
                            </span>
                        </div>
                    </div>
                    <button class="btn btn-secondary" onclick="editCustomer('${customer.id}')" style="padding: 8px 12px; font-size: 14px;">
                        ✏️ Edit
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html || '<div style="text-align: center; padding: 20px; color: #64748b;">No customers found</div>';
}

function searchCustomers() {
    const term = document.getElementById('customerSearch').value.toLowerCase();
    const customers = Database.getCustomers();
    const container = document.getElementById('customersList');
    if (!container) return;
    
    const filtered = customers.filter(c => 
        c.name.toLowerCase().includes(term) ||
        c.phoneNumber.toLowerCase().includes(term) ||
        (c.email && c.email.toLowerCase().includes(term))
    );
    
    let html = '';
    filtered.forEach(customer => {
        html += `
            <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div>
                        <div style="font-weight: 600;">${customer.name}</div>
                        <div style="font-size: 14px; color: #64748b;">
                            📱 ${customer.phoneNumber} 
                            ${customer.email ? `| ✉️ ${customer.email}` : ''}
                        </div>
                        ${customer.address ? `<div style="font-size: 14px; color: #64748b; margin-top: 5px;">📍 ${customer.address}</div>` : ''}
                        <div style="margin-top: 10px;">
                            <span style="padding: 2px 8px; border-radius: 12px; background: ${customer.type === 'VIP' ? '#fef3c7' : customer.type === 'Corporate' ? '#dbeafe' : '#d1fae5'}; 
                                        color: ${customer.type === 'VIP' ? '#92400e' : customer.type === 'Corporate' ? '#1e40af' : '#065f46'}; 
                                        font-size: 12px;">
                                ${customer.type}
                            </span>
                            <span style="padding: 2px 8px; border-radius: 12px; background: #f3e8ff; color: #5b21b6; font-size: 12px; margin-left: 5px;">
                                Points: ${customer.loyaltyPoints || 0}
                            </span>
                        </div>
                    </div>
                    <button class="btn btn-secondary" onclick="editCustomer('${customer.id}')" style="padding: 8px 12px; font-size: 14px;">
                        ✏️ Edit
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html || '<div style="text-align: center; padding: 20px; color: #64748b;">No customers found</div>';
}

function editCustomer(customerId) {
    const customer = customersCache.find(c => c.id === customerId);
    if (!customer) return;
    
    // Fill form
    document.getElementById('customerFullName').value = customer.name;
    document.getElementById('customerPhoneNumber').value = customer.phoneNumber;
    document.getElementById('customerEmail').value = customer.email || '';
    document.getElementById('customerAddress').value = customer.address || '';
    document.getElementById('customerType').value = customer.type;
    document.getElementById('customerNotes').value = customer.notes || '';
    
    // Change form to update mode
    const form = document.getElementById('addCustomerForm');
    form.onsubmit = function(e) {
        e.preventDefault();
        
        const updates = {
            name: document.getElementById('customerFullName').value,
            phoneNumber: document.getElementById('customerPhoneNumber').value,
            email: document.getElementById('customerEmail').value || '',
            address: document.getElementById('customerAddress').value || '',
            type: document.getElementById('customerType').value,
            notes: document.getElementById('customerNotes').value || ''
        };
        
        Database.updateCustomer(customerId, updates);
        loadCustomers();
        loadCustomersList();
        
        // Reset form
        form.reset();
        form.onsubmit = null; // Reset to default submit handler
        
        alert('✅ Customer updated successfully!');
        switchCustomerTab('view');
    };
    
    switchCustomerTab('add');
}

function loadLoyaltyPoints() {
    const customers = Database.getCustomers();
    const container = document.getElementById('loyaltyContent');
    if (!container) return;
    
    // Sort by loyalty points
    const sortedCustomers = [...customers].sort((a, b) => (b.loyaltyPoints || 0) - (a.loyaltyPoints || 0));
    
    let html = `
        <div style="margin-bottom: 20px;">
            <h4>Top Customers by Loyalty Points</h4>
            <div style="font-size: 14px; color: #64748b;">1 point = Rs 1000 spent</div>
        </div>
    `;
    
    sortedCustomers.forEach((customer, index) => {
        if (customer.loyaltyPoints > 0) {
            html += `
                <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <div style="width: 30px; height: 30px; background: ${index < 3 ? '#fbbf24' : '#e5e7eb'}; 
                                    border-radius: 50%; display: flex; align-items: center; justify-content: center; 
                                    font-weight: 600; color: ${index < 3 ? '#92400e' : '#6b7280'};">
                            ${index + 1}
                        </div>
                        <div>
                            <div style="font-weight: 600;">${customer.name}</div>
                            <div style="font-size: 14px; color: #64748b;">${customer.phoneNumber}</div>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 24px; font-weight: 800; color: #8b5cf6;">${customer.loyaltyPoints || 0}</div>
                        <div style="font-size: 12px; color: #64748b;">points</div>
                    </div>
                </div>
            `;
        }
    });
    
    if (sortedCustomers.filter(c => c.loyaltyPoints > 0).length === 0) {
        html += '<div style="text-align: center; padding: 40px; color: #64748b;">No loyalty points yet</div>';
    }
    
    container.innerHTML = html;
}

// ============================================
// REPORTS
// ============================================
function openDailyReports() {
    if (!currentUser) {
        alert('Please login first!');
        showLogin();
        return;
    }
    
    switchReportTab('daily');
    document.getElementById('reportsModal').style.display = 'flex';
    loadDailyReport();
}

function closeReportsModal() {
    document.getElementById('reportsModal').style.display = 'none';
}

function switchReportTab(tabName) {
    // Update tabs
    document.querySelectorAll('#reportTabs .tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Show selected content
    document.querySelectorAll('#reportsModal .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName + 'ReportTab').classList.add('active');
}

function loadDailyReport() {
    const date = document.getElementById('reportDate').value;
    if (!date) return;
    
    const selectedDate = new Date(date);
    const nextDay = new Date(selectedDate);
    nextDay.setDate(nextDay.getDate() + 1);
    
    const sales = Database.getSalesByDate(selectedDate, nextDay);
    
    // Calculate totals
    let totalSales = 0;
    let transactionCount = sales.length;
    let cashSales = 0;
    let cardSales = 0;
    let bankSales = 0;
    
    sales.forEach(sale => {
        totalSales += sale.total;
        cashSales += sale.payment.cash;
        cardSales += sale.payment.card;
        bankSales += sale.payment.bank;
    });
    
    // Update stats
    const dailyTotal = document.getElementById('dailyTotal');
    const dailyTransactions = document.getElementById('dailyTransactions');
    const dailyCash = document.getElementById('dailyCash');
    const dailyCard = document.getElementById('dailyCard');
    
    if (dailyTotal) dailyTotal.textContent = `${CONFIG.CURRENCY} ${totalSales.toFixed(2)}`;
    if (dailyTransactions) dailyTransactions.textContent = transactionCount;
    if (dailyCash) dailyCash.textContent = `${CONFIG.CURRENCY} ${cashSales.toFixed(2)}`;
    if (dailyCard) dailyCard.textContent = `${CONFIG.CURRENCY} ${cardSales.toFixed(2)}`;
    
    // Show details
    const container = document.getElementById('dailyReportDetails');
    if (!container) return;
    
    if (sales.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 40px; color: #64748b;">No sales for this date</div>';
        return;
    }
    
    let html = `
        <h4 style="margin: 20px 0 10px 0;">Sales Details</h4>
        <div style="overflow-x: auto;">
            <table class="transactions-table">
                <thead>
                    <tr>
                        <th>Invoice #</th>
                        <th>Customer</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Payment</th>
                        <th>Cashier</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    sales.forEach(sale => {
        const saleDate = new Date(sale.date);
        html += `
            <tr>
                <td>${sale.invoiceNumber}</td>
                <td>${sale.customer.name}</td>
                <td>${sale.items.length}</td>
                <td style="font-weight: 600;">${CONFIG.CURRENCY} ${sale.total.toFixed(2)}</td>
                <td>
                    <span style="padding: 2px 8px; border-radius: 4px; background: ${sale.payment.method === 'Cash' ? '#d1fae5' : 
                                sale.payment.method === 'Card' ? '#dbeafe' : 
                                sale.payment.method === 'Mauritius Bank' ? '#fef3c7' : '#f3e8ff'}; 
                            color: ${sale.payment.method === 'Cash' ? '#065f46' : 
                                    sale.payment.method === 'Card' ? '#1e40af' : 
                                    sale.payment.method === 'Mauritius Bank' ? '#92400e' : '#5b21b6'};">
                        ${sale.payment.method}
                    </span>
                </td>
                <td>${sale.cashier}</td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
        </div>
    `;
    
    container.innerHTML = html;
}

function printDailyReport() {
    const date = document.getElementById('reportDate').value;
    const sales = Database.getSalesByDate(new Date(date), new Date(date + 'T23:59:59'));
    
    let totalSales = 0;
    let cashSales = 0;
    let cardSales = 0;
    let bankSales = 0;
    
    sales.forEach(sale => {
        totalSales += sale.total;
        cashSales += sale.payment.cash;
        cardSales += sale.payment.card;
        bankSales += sale.payment.bank;
    });
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Daily Sales Report - ${date}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    h1 { color: #2c3e50; text-align: center; margin-bottom: 5px; }
                    .subtitle { text-align: center; color: #64748b; margin-bottom: 20px; }
                    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 20px 0; }
                    .stat-box { background: #f8fafc; padding: 15px; border-radius: 8px; text-align: center; }
                    .stat-value { font-size: 24px; font-weight: bold; color: #2c3e50; }
                    .stat-label { font-size: 14px; color: #64748b; margin-top: 5px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
                    th { background: #f8fafc; font-weight: 600; }
                    .footer { margin-top: 30px; text-align: center; color: #64748b; font-size: 14px; }
                </style>
            </head>
            <body>
                <h1>Daily Sales Report</h1>
                <div class="subtitle">${date} | ${CONFIG.COMPANY_INFO.name}</div>
                
                <div class="stats">
                    <div class="stat-box">
                        <div class="stat-value">${CONFIG.CURRENCY} ${totalSales.toFixed(2)}</div>
                        <div class="stat-label">Total Sales</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value">${sales.length}</div>
                        <div class="stat-label">Transactions</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value">${CONFIG.CURRENCY} ${cashSales.toFixed(2)}</div>
                        <div class="stat-label">Cash Sales</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-value">${CONFIG.CURRENCY} ${cardSales.toFixed(2)}</div>
                        <div class="stat-label">Card Sales</div>
                    </div>
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th>Invoice #</th>
                            <th>Customer</th>
                            <th>Total</th>
                            <th>Payment</th>
                            <th>Cashier</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sales.map(sale => `
                            <tr>
                                <td>${sale.invoiceNumber}</td>
                                <td>${sale.customer.name}</td>
                                <td>${CONFIG.CURRENCY} ${sale.total.toFixed(2)}</td>
                                <td>${sale.payment.method}</td>
                                <td>${sale.cashier}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                
                <div class="footer">
                    Generated on ${new Date().toLocaleString('en-MU')}
                </div>
                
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
// TRANSACTIONS
// ============================================
function openTransactions() {
    if (!currentUser) {
        alert('Please login first!');
        showLogin();
        return;
    }
    
    document.getElementById('transactionsModal').style.display = 'flex';
    loadTransactions();
}

function closeTransactionsModal() {
    document.getElementById('transactionsModal').style.display = 'none';
}

function loadTransactions() {
    const fromDate = document.getElementById('transactionsFrom').value;
    const toDate = document.getElementById('transactionsTo').value;
    
    if (!fromDate || !toDate) return;
    
    const from = new Date(fromDate);
    const to = new Date(toDate);
    to.setHours(23, 59, 59, 999);
    
    const sales = Database.getSalesByDate(from, to);
    const container = document.getElementById('transactionsContent');
    if (!container) return;
    
    if (sales.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 40px; color: #64748b;">No transactions found</div>';
        return;
    }
    
    let html = `
        <div style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
            <div style="font-weight: 600;">Found ${sales.length} transactions</div>
            <div style="font-size: 14px; color: #64748b;">
                ${fromDate} to ${toDate}
            </div>
        </div>
    `;
    
    sales.forEach(sale => {
        const saleDate = new Date(sale.date);
        const itemsCount = sale.items.length;
        const itemsList = sale.items.slice(0, 2).map(item => item.name).join(', ');
        const moreItems = itemsCount > 2 ? ` +${itemsCount - 2} more` : '';
        
        html += `
            <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 10px; background: white;">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
                    <div>
                        <div style="font-weight: 600; color: #2c3e50;">${sale.invoiceNumber}</div>
                        <div style="font-size: 14px; color: #64748b; margin-top: 5px;">
                            ${saleDate.toLocaleDateString('en-MU')} ${saleDate.toLocaleTimeString('en-MU', {hour: '2-digit', minute:'2-digit'})}
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 20px; font-weight: 800; color: #10b981;">
                            ${CONFIG.CURRENCY} ${sale.total.toFixed(2)}
                        </div>
                        <div style="font-size: 12px; color: #64748b; margin-top: 2px;">
                            <span style="padding: 2px 6px; border-radius: 4px; background: ${sale.payment.method === 'Cash' ? '#d1fae5' : 
                                        sale.payment.method === 'Card' ? '#dbeafe' : 
                                        '#fef3c7'}; color: ${sale.payment.method === 'Cash' ? '#065f46' : 
                                                sale.payment.method === 'Card' ? '#1e40af' : 
                                                '#92400e'};">
                                ${sale.payment.method}
                            </span>
                        </div>
                    </div>
                </div>
                
                <div style="border-top: 1px solid #e2e8f0; padding-top: 10px; margin-top: 10px;">
                    <div style="font-size: 14px; color: #64748b;">
                        <strong>Customer:</strong> ${sale.customer.name} (${sale.customer.phone})
                    </div>
                    <div style="font-size: 14px; color: #64748b; margin-top: 5px;">
                        <strong>Items:</strong> ${itemsList}${moreItems}
                    </div>
                    ${sale.cashier ? `<div style="font-size: 14px; color: #64748b; margin-top: 5px;"><strong>Cashier:</strong> ${sale.cashier}</div>` : ''}
                </div>
                
                <div style="margin-top: 10px; display: flex; gap: 10px;">
                    <button class="btn btn-secondary" onclick="viewTransactionDetails('${sale.id}')" style="padding: 6px 12px; font-size: 13px;">
                        View Details
                    </button>
                    <button class="btn btn-primary" onclick="reprintReceipt('${sale.id}')" style="padding: 6px 12px; font-size: 13px;">
                        Reprint Receipt
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function viewTransactionDetails(saleId) {
    const sales = Database.getSales();
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;
    
    let html = `
        <div style="background: #f8fafc; padding: 20px; border-radius: 10px;">
            <h3 style="margin-bottom: 15px;">Transaction Details - ${sale.invoiceNumber}</h3>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                <div>
                    <div style="font-size: 14px; color: #64748b;">Date & Time</div>
                    <div style="font-weight: 600;">${new Date(sale.date).toLocaleString('en-MU')}</div>
                </div>
                <div>
                    <div style="font-size: 14px; color: #64748b;">Cashier</div>
                    <div style="font-weight: 600;">${sale.cashier}</div>
                </div>
                <div>
                    <div style="font-size: 14px; color: #64748b;">Customer</div>
                    <div style="font-weight: 600;">${sale.customer.name}</div>
                    <div style="font-size: 13px; color: #64748b;">${sale.customer.phone}</div>
                </div>
                <div>
                    <div style="font-size: 14px; color: #64748b;">Payment Method</div>
                    <div style="font-weight: 600;">${sale.payment.method}</div>
                </div>
            </div>
            
            <h4 style="margin-bottom: 10px;">Items Sold</h4>
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #e2e8f0;">
                        <th style="padding: 10px; text-align: left;">Product</th>
                        <th style="padding: 10px; text-align: right;">Price</th>
                        <th style="padding: 10px; text-align: right;">Qty</th>
                        <th style="padding: 10px; text-align: right;">Total</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    sale.items.forEach(item => {
        html += `
            <tr>
                <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${item.name}</td>
                <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: right;">${CONFIG.CURRENCY} ${item.price.toFixed(2)}</td>
                <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: right;">${item.quantity}</td>
                <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: right;">${CONFIG.CURRENCY} ${item.total.toFixed(2)}</td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="3" style="padding: 10px; text-align: right; font-weight: 600;">Subtotal:</td>
                        <td style="padding: 10px; text-align: right;">${CONFIG.CURRENCY} ${sale.subtotal.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colspan="3" style="padding: 10px; text-align: right; font-weight: 600;">VAT (15%):</td>
                        <td style="padding: 10px; text-align: right;">${CONFIG.CURRENCY} ${sale.tax.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colspan="3" style="padding: 10px; text-align: right; font-weight: 600;">Total:</td>
                        <td style="padding: 10px; text-align: right; font-weight: 600;">${CONFIG.CURRENCY} ${sale.total.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colspan="3" style="padding: 10px; text-align: right; font-weight: 600;">Amount Paid:</td>
                        <td style="padding: 10px; text-align: right;">${CONFIG.CURRENCY} ${sale.payment.amountPaid.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colspan="3" style="padding: 10px; text-align: right; font-weight: 600;">Change:</td>
                        <td style="padding: 10px; text-align: right;">${CONFIG.CURRENCY} ${sale.payment.change.toFixed(2)}</td>
                    </tr>
                </tfoot>
            </table>
        </div>
    `;
    
    // Show modal with transaction details
    const modalId = 'transactionDetailsModal';
    const modalHTML = `
        <div class="modal-overlay" id="${modalId}" style="display: flex;">
            <div class="modal-content" style="width: 700px;">
                <div class="modal-header">
                    <div class="modal-title">Transaction Details</div>
                    <div class="modal-subtitle">Invoice #: ${sale.invoiceNumber}</div>
                </div>
                ${html}
                <div class="modal-actions">
                    <button class="btn btn-secondary" onclick="document.getElementById('${modalId}').style.display='none'">Close</button>
                </div>
            </div>
        </div>
    `;
    
    const modalDiv = document.createElement('div');
    modalDiv.innerHTML = modalHTML;
    document.body.appendChild(modalDiv);
}

function reprintReceipt(saleId) {
    const sales = Database.getSales();
    const sale = sales.find(s => s.id === saleId);
    if (sale) {
        generateReceipt(sale);
        document.getElementById('receiptModal').style.display = 'flex';
    }
}

function exportTransactions() {
    const fromDate = document.getElementById('transactionsFrom').value;
    const toDate = document.getElementById('transactionsTo').value;
    
    const from = new Date(fromDate);
    const to = new Date(toDate);
    to.setHours(23, 59, 59, 999);
    
    const sales = Database.getSalesByDate(from, to);
    
    // Create CSV content
    let csv = 'Invoice #,Date,Time,Customer,Phone,Items,Subtotal,VAT,Total,Payment Method,Cashier\n';
    
    sales.forEach(sale => {
        const date = new Date(sale.date);
        const itemsCount = sale.items.length;
        
        csv += `"${sale.invoiceNumber}",`;
        csv += `"${date.toLocaleDateString('en-MU')}",`;
        csv += `"${date.toLocaleTimeString('en-MU', {hour: '2-digit', minute:'2-digit'})}",`;
        csv += `"${sale.customer.name}",`;
        csv += `"${sale.customer.phone}",`;
        csv += `"${itemsCount} items",`;
        csv += `"${sale.subtotal.toFixed(2)}",`;
        csv += `"${sale.tax.toFixed(2)}",`;
        csv += `"${sale.total.toFixed(2)}",`;
        csv += `"${sale.payment.method}",`;
        csv += `"${sale.cashier}"\n`;
    });
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${fromDate}_to_${toDate}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// ============================================
// QUICK ACTIONS
// ============================================
function viewLowStock() {
    const lowStockProducts = Database.getLowStockProducts();
    const outOfStockProducts = Database.getOutOfStockProducts();
    
    if (lowStockProducts.length === 0 && outOfStockProducts.length === 0) {
        alert('✅ All products have sufficient stock.');
        return;
    }
    
    let html = `
        <div style="max-height: 500px; overflow-y: auto; padding: 10px;">
    `;
    
    if (outOfStockProducts.length > 0) {
        html += `
            <h3 style="color: #dc2626; margin-bottom: 15px;">🚫 Out of Stock (${outOfStockProducts.length})</h3>
            <div style="margin-bottom: 20px;">
                ${outOfStockProducts.map(product => `
                    <div style="border-left: 4px solid #dc2626; padding: 10px 15px; margin-bottom: 10px; background: #fef2f2;">
                        <div style="font-weight: 600;">${product.name}</div>
                        <div style="font-size: 14px; color: #64748b;">SKU: ${product.sku} | Category: ${product.category}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    if (lowStockProducts.length > 0) {
        html += `
            <h3 style="color: #f59e0b; margin-bottom: 15px;">⚠️ Low Stock (${lowStockProducts.length})</h3>
            <div style="margin-bottom: 20px;">
                ${lowStockProducts.map(product => `
                    <div style="border-left: 4px solid #f59e0b; padding: 10px 15px; margin-bottom: 10px; background: #fffbeb;">
                        <div style="font-weight: 600;">${product.name}</div>
                        <div style="font-size: 14px; color: #64748b;">
                            SKU: ${product.sku} | Category: ${product.category} | Current: ${product.stock} | Alert at: ${product.lowStock}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    html += `
            <div style="background: #f8fafc; padding: 15px; border-radius: 10px;">
                <strong>Total Products:</strong> ${Database.getProducts().length}<br>
                <strong>In Stock:</strong> ${Database.getProducts().filter(p => p.stock > 0).length}<br>
                <strong>Low Stock:</strong> ${lowStockProducts.length}<br>
                <strong>Out of Stock:</strong> ${outOfStockProducts.length}
            </div>
        </div>
    `;
    
    const modalId = 'lowStockModal';
    const modalHTML = `
        <div class="modal-overlay" id="${modalId}" style="display: flex;">
            <div class="modal-content">
                <div class="modal-header">
                    <div class="modal-title">📉 Stock Status</div>
                    <div class="modal-subtitle">Inventory Management</div>
                </div>
                ${html}
                <div class="modal-actions">
                    <button class="btn btn-secondary" onclick="document.getElementById('${modalId}').style.display='none'">Close</button>
                    <button class="btn btn-primary" onclick="document.getElementById('${modalId}').style.display='none'; openProductManagement(); switchProductTab('stock')">
                        📦 Manage Stock
                    </button>
                </div>
            </div>
        </div>
    `;
    
    const modalDiv = document.createElement('div');
    modalDiv.innerHTML = modalHTML;
    document.body.appendChild(modalDiv);
}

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
                    <div><strong>Prepared By:</strong> ${currentSession ? currentSession.cashierName : 'Sales Staff'}</div>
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

// ============================================
// RECEIPT FUNCTIONS
// ============================================
function generateReceipt(sale) {
    const receiptDiv = document.getElementById('receiptContent');
    if (!receiptDiv) return;
    
    const now = new Date(sale.date);
    
    let itemsHtml = '';
    sale.items.forEach(item => {
        itemsHtml += `
            <div class="receipt-item">
                <span>${item.name.substring(0, 20)}${item.name.length > 20 ? '...' : ''}</span>
                <span>${CONFIG.CURRENCY} ${item.price.toFixed(2)}</span>
            </div>
            <div class="receipt-item">
                <span>&nbsp;&nbsp;${item.quantity} × ${CONFIG.CURRENCY}${item.price.toFixed(2)}</span>
                <span>${CONFIG.CURRENCY} ${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `;
    });
    
    const receiptHtml = `
        <div class="receipt-header">
            <div class="receipt-title">${CONFIG.COMPANY_INFO.name}</div>
            <div>${CONFIG.COMPANY_INFO.address}</div>
            <div>Tel: ${CONFIG.COMPANY_INFO.phone} | Email: ${CONFIG.COMPANY_INFO.email}</div>
            <div>Business ID: ${CONFIG.COMPANY_INFO.businessId} | VAT: ${CONFIG.COMPANY_INFO.vatNumber}</div>
            <div>================================</div>
        </div>
        
        <div style="text-align: center; margin: 10px 0;">
            <strong>SALES INVOICE</strong><br>
            Invoice #: ${sale.invoiceNumber}<br>
            Date: ${now.toLocaleDateString('en-MU')}<br>
            Time: ${now.toLocaleTimeString('en-MU', {hour: '2-digit', minute:'2-digit'})}<br>
            Cashier: ${sale.cashier}
        </div>
        
        <div>================================</div>
        
        <div style="margin: 10px 0;">
            <div><strong>Customer:</strong> ${sale.customer.name}</div>
            <div><strong>Phone:</strong> ${sale.customer.phone}</div>
            ${sale.customer.address ? `<div><strong>Address:</strong> ${sale.customer.address}</div>` : ''}
        </div>
        
        <div>================================</div>
        
        <div class="receipt-items">
            ${itemsHtml}
        </div>
        
        <div class="receipt-divider"></div>
        
        <div class="receipt-item">
            <span>Subtotal:</span>
            <span>${CONFIG.CURRENCY} ${sale.subtotal.toFixed(2)}</span>
        </div>
        <div class="receipt-item">
            <span>VAT (15%):</span>
            <span>${CONFIG.CURRENCY} ${sale.tax.toFixed(2)}</span>
        </div>
        <div class="receipt-item receipt-total">
            <span>TOTAL:</span>
            <span>${CONFIG.CURRENCY} ${sale.total.toFixed(2)}</span>
        </div>
        
        <div class="receipt-divider"></div>
        
        <div style="margin-top: 15px;">
            <div><strong>Payment Details:</strong></div>
            <div>Method: ${sale.payment.method}</div>
            <div>Amount Paid: ${CONFIG.CURRENCY} ${sale.payment.amountPaid.toFixed(2)}</div>
            ${sale.payment.change > 0 ? `<div>Change: ${CONFIG.CURRENCY} ${sale.payment.change.toFixed(2)}</div>` : ''}
            ${sale.payment.cash > 0 ? `<div>Cash: ${CONFIG.CURRENCY} ${sale.payment.cash.toFixed(2)}</div>` : ''}
            ${sale.payment.card > 0 ? `<div>Card: ${CONFIG.CURRENCY} ${sale.payment.card.toFixed(2)}</div>` : ''}
            ${sale.payment.bank > 0 ? `<div>Bank: ${CONFIG.CURRENCY} ${sale.payment.bank.toFixed(2)}</div>` : ''}
        </div>
        
        <div style="margin-top: 15px; text-align: center;">
            <div>Thank you for your purchase!</div>
            <div>Goods sold are not returnable unless defective</div>
            <div>Delivery: 3-5 working days</div>
            <div>Warranty: 1 year on manufacturing defects</div>
            <div>** This is a computer generated receipt **</div>
        </div>
    `;
    
    receiptDiv.innerHTML = receiptHtml;
    
    // Show receipt modal
    document.getElementById('receiptModal').style.display = 'flex';
}

function printReceipt() {
    const receiptContent = document.getElementById('receiptContent')?.innerHTML;
    if (!receiptContent) return;
    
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
    const phone = document.getElementById('customerPhone')?.value;
    if (!phone) {
        alert('Please enter customer phone number to send SMS');
        return;
    }
    
    alert(`SMS receipt would be sent to ${phone} in production.\n\nThis feature requires integration with an SMS gateway.`);
}

// ============================================
// BARCODE SCANNING
// ============================================
function toggleScanner() {
    if (!currentUser) {
        alert('Please login first!');
        showLogin();
        return;
    }
    
    const scannerContainer = document.getElementById('scannerContainer');
    if (!scannerContainer) return;
    
    if (scannerContainer.style.display === 'block' || scannerContainer.style.display === '') {
        // Scanner is visible or about to be shown, so stop it
        stopScanner();
        scannerContainer.style.display = 'none';
    } else {
        // Scanner is hidden, so start it
        scannerContainer.style.display = 'block';
        startScanner();
    }
}

function startScanner() {
    if (typeof Quagga === 'undefined') {
        alert('Barcode scanner library not loaded. Please check your internet connection.');
        return;
    }
    
    try {
        // Clear previous scanner instance if any
        stopScanner();
        
        Quagga.init({
            inputStream: {
                name: "Live",
                type: "LiveStream",
                target: document.querySelector('#barcode-preview'),
                constraints: {
                    facingMode: "environment"
                }
            },
            decoder: {
                readers: ["code_128_reader", "ean_reader", "ean_8_reader", "upc_reader", "upc_e_reader"]
            },
            locator: {
                patchSize: "medium",
                halfSample: true
            },
            locate: true,
            numOfWorkers: 4
        }, function(err) {
            if (err) {
                console.error('Scanner initialization failed:', err);
                alert('Failed to start scanner: ' + err);
                
                // Hide scanner on error
                const scannerContainer = document.getElementById('scannerContainer');
                if (scannerContainer) {
                    scannerContainer.style.display = 'none';
                }
                return;
            }
            
            console.log('Scanner initialized successfully');
            Quagga.start();
        });
        
        Quagga.onDetected(async function(result) {
            const barcode = result.codeResult.code;
            console.log('Barcode detected:', barcode);
            
            // Stop scanner after detection
            stopScanner();
            
            // Find product by SKU/barcode
            const product = productsCache.find(p => p.sku === barcode);
            if (product) {
                addToCart(product.id);
            } else {
                const searchAgain = confirm(`Product with barcode ${barcode} not found. Search for it?`);
                if (searchAgain) {
                    document.getElementById('searchInput').value = barcode;
                    searchProducts();
                }
            }
        });
        
        // Also detect if scanner stops unexpectedly
        Quagga.onProcessed(function(result) {
            // This helps keep track of scanner status
            if (!result) {
                console.log('Scanner processing stopped');
            }
        });
        
    } catch (error) {
        console.error('Error starting scanner:', error);
        alert('Error starting scanner: ' + error.message);
        
        // Hide scanner on error
        const scannerContainer = document.getElementById('scannerContainer');
        if (scannerContainer) {
            scannerContainer.style.display = 'none';
        }
    }
}

function stopScanner() {
    try {
        // Stop Quagga scanning
        if (Quagga && typeof Quagga.stop === 'function') {
            Quagga.stop();
            Quagga.offDetected();
        }

        // Stop video stream if any
        const video = document.querySelector('#barcode-preview video') ||
                      document.querySelector('#barcode-preview canvas') ||
                      document.querySelector('video');
        if (video && video.srcObject) {
            video.srcObject.getTracks().forEach(track => track.stop());
            video.srcObject = null;
        }

        // Clear the scanner preview container
        const preview = document.getElementById('barcode-preview');
        if (preview) {
            // Clear all child elements (video, canvas, overlays)
            preview.innerHTML = '';
        }

        // Hide scanner UI container (from your code)
        const scannerContainer = document.getElementById("scannerContainer");
        if (scannerContainer) {
            scannerContainer.style.display = "none";
        }

        console.log("Scanner stopped and UI closed.");

    } catch (e) {
        console.error("Error while closing scanner:", e);
        // Still hide the scanner container even if there's an error
        const scannerContainer = document.getElementById("scannerContainer");
        if (scannerContainer) {
            scannerContainer.style.display = "none";
        }
    }
}

function manualBarcodeEntry() {
    const barcode = prompt('Enter barcode number manually:');
    if (barcode) {
        const product = productsCache.find(p => p.sku === barcode);
        if (product) {
            addToCart(product.id);
        } else {
            alert(`No product found with barcode: ${barcode}`);
        }
    }
}

// ============================================
// INITIALIZATION COMPLETION
// ============================================
console.log('Furniture POS with Zoho Creator Integration loaded successfully!');