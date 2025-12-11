// ------------- CONFIGURATION ------------------
// Replace with your Zoho Creator app info
const ZOHO_API_BASE = "https://creator.zoho.com/api/v2/YOUR_APP_LINK_NAME/json";
const ZOHO_PRODUCTS_FORM = "Products";
const ZOHO_CUSTOMERS_FORM = "Customers";
const ZOHO_ORDERS_FORM = "Orders";
const AUTH_TOKEN = "YOUR_ZOHO_AUTH_TOKEN"; // Use OAuth token or Authtoken

// ------------- GLOBALS -----------------------
let products = [];
let customers = [];
let cart = [];

// ------------- INIT --------------------------
window.onload = async () => {
  await fetchProducts();
  await fetchCustomers();
  loadProducts();
  setupBarcodeInput();
  setupCheckout();
};
// ------------- KEYBOARD SHORTCUTS -----------------
function setupKeyboardShortcuts() {
  document.addEventListener("keydown", (e) => {
    // Only digits 1-9
    if (e.key >= "1" && e.key <= "9") {
      const index = parseInt(e.key) - 1; // Convert key to index (0-based)
      if (products[index]) {
        addToCart(products[index]);
      }
    }

    // Optional: Press 'c' to focus barcode input
    if (e.key.toLowerCase() === "c") {
      document.getElementById("barcode-input").focus();
    }

    // Optional: Press 'p' to print invoice
    if (e.key.toLowerCase() === "p") {
      generateInvoice();
    }

    // Optional: Press 'Enter' to checkout if barcode input is empty
    if (e.key === "Enter") {
      const barcodeField = document.getElementById("barcode-input");
      if (!barcodeField.value.trim()) {
        document.getElementById("checkout-btn").click();
      }
    }
  });
}

// Call it inside window.onload
setupKeyboardShortcuts();


// ------------- FETCH PRODUCTS ----------------
async function fetchProducts() {
  try {
    const res = await fetch(`${ZOHO_API_BASE}/${ZOHO_PRODUCTS_FORM}`, {
      headers: { Authorization: `Zoho-oauthtoken ${AUTH_TOKEN}` },
    });
    const data = await res.json();
    products = data.data || [];
  } catch (err) {
    console.error("Error fetching products:", err);
    products = [
      { id: 1, name: "Sofa", price: 12000, barcode: "1001" },
      { id: 2, name: "Dining Table", price: 8000, barcode: "1002" },
      { id: 3, name: "Chair", price: 1500, barcode: "1003" },
    ];
  }
}

// ------------- FETCH CUSTOMERS ----------------
async function fetchCustomers() {
  try {
    const res = await fetch(`${ZOHO_API_BASE}/${ZOHO_CUSTOMERS_FORM}`, {
      headers: { Authorization: `Zoho-oauthtoken ${AUTH_TOKEN}` },
    });
    const data = await res.json();
    customers = data.data || [];
  } catch (err) {
    console.error("Error fetching customers:", err);
    customers = [{ id: 1, name: "Walk-in Customer" }];
  }

  const select = document.getElementById("customer-select");
  customers.forEach(c => {
    const option = document.createElement("option");
    option.value = c.id;
    option.textContent = c.name;
    select.appendChild(option);
  });
}

// ------------- LOAD PRODUCTS -----------------
function loadProducts() {
  const container = document.getElementById("product-list");
  container.innerHTML = "";

  products.forEach(p => {
    const div = document.createElement("div");
    div.className = "product";
    div.textContent = `${p.name}\nRs. ${p.price}`;
    div.onclick = () => addToCart(p);
    container.appendChild(div);
  });
}

// ------------- ADD TO CART -------------------
function addToCart(product) {
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCart();
}

// ------------- UPDATE CART -------------------
function updateCart() {
  const list = document.getElementById("cart-list");
  list.innerHTML = "";

  let total = 0;

  cart.forEach(item => {
    total += item.price * item.qty;

    const li = document.createElement("li");
    li.innerHTML = `
      <span>${item.name} (Rs. ${item.price})</span>
      <div class="qty-buttons">
        <button onclick="changeQty(${item.id}, -1)">-</button>
        ${item.qty}
        <button onclick="changeQty(${item.id}, 1)">+</button>
        <button onclick="removeItem(${item.id})">x</button>
      </div>
    `;
    list.appendChild(li);
  });

  document.getElementById("total").textContent = total;
}

// ------------- CART FUNCTIONS ----------------
function changeQty(id, amount) {
  const item = cart.find(p => p.id === id);
  if (!item) return;

  item.qty += amount;
  if (item.qty <= 0) cart = cart.filter(p => p.id !== id);

  updateCart();
}

function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  updateCart();
}

// ------------- BARCODE INPUT -----------------
function setupBarcodeInput() {
  const input = document.getElementById("barcode-input");
  input.addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
      const code = input.value.trim();
      const product = products.find(p => p.barcode === code);
      if (product) addToCart(product);
      input.value = "";
    }
  });
}

// ------------- CHECKOUT ----------------------
function setupCheckout() {
  document.getElementById("checkout-btn").onclick = async () => {
    const customerId = document.getElementById("customer-select").value;
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    // Prepare order payload
    const payload = {
      Customer: customerId,
      Total: total,
      Items: cart.map(i => ({ Product: i.id, Quantity: i.qty, Price: i.price }))
    };

    try {
      const res = await fetch(`${ZOHO_API_BASE}/${ZOHO_ORDERS_FORM}`, {
        method: "POST",
        headers: {
          Authorization: `Zoho-oauthtoken ${AUTH_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert("Order saved!");
        generateInvoice();
        cart = [];
        updateCart();
      } else {
        alert("Error saving order");
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to Zoho Creator");
    }
  };

  document.getElementById("print-btn").onclick = generateInvoice;
}

// ------------- INVOICE PRINT -----------------
function generateInvoice() {
  let printWindow = window.open("", "Invoice", "height=600,width=800");
  printWindow.document.write("<h2>Furniture Shop Invoice</h2>");
  printWindow.document.write("<hr>");
  printWindow.document.write("<table border='1' cellspacing='0' cellpadding='5'>");
  printWindow.document.write("<tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr>");

  cart.forEach(item => {
    printWindow.document.write(`<tr>
      <td>${item.name}</td>
      <td>${item.qty}</td>
      <td>${item.price}</td>
      <td>${item.qty * item.price}</td>
    </tr>`);
  });

  const total = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  printWindow.document.write(`<tr><td colspan="3"><strong>Total</strong></td><td>${total}</td></tr>`);
  printWindow.document.write("</table>");
  printWindow.document.write("<hr>");
  printWindow.document.write("<p>Thank you for shopping!</p>");
  printWindow.document.close();
  printWindow.print();
}
