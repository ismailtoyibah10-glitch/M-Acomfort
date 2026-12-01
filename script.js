
// M&A COMFORT STOCK MANAGEMENT SYSTEM

// 1. Product information
const productInfo = {
    "Kisskids Diapers": {
        "Jumbo": { individualPrice: 11000, packPrice: 32000, packSize: 3 },
        "Eco": { individualPrice: 6000, packPrice: 23000, packSize: 4 },
        "Standard": { individualPrice: 1200, packPrice: 10600, packSize: 10 }
    },

    "My Girl Pad": {
        "My Girl Roll": { individualPrice: 300, packPrice: 7000, packSize: 24 },
        "My Girl Box": { individualPrice: 800, packPrice: 17000, packSize: 24 },
        "My Girl Zip": { individualPrice: 2200, packPrice: 38500, packSize: 24 }
    },

    "Kisskids Wipes": {
        "Small (80 pieces)": { individualPrice: 1000, packPrice: 11000, packSize: 18 },
        "Big (120 pieces)": { individualPrice: 2000, packPrice: 21000, packSize: 18 }
    }
};

 // Buying prices
const buyingPrices = {
    "Kisskids Diapers": {
        "Jumbo": 30550,
        "Eco": 22300,
        "Standard": 10450
    },

    "My Girl Pad": {
        "My Girl Roll": 6500,
        "My Girl Box": 13400,
        "My Girl Zip": 36000
    },

    "Kisskids Wipes": {
        "Small (80 pieces)": 9000,
        "Big (120 pieces)": 19000
    }
};

// Load saved prices
const savedPrices = JSON.parse(localStorage.getItem("maPrices"));

if (savedPrices) {
    Object.keys(productInfo).forEach(function(category) {
        Object.keys(productInfo[category]).forEach(function(type) {

            const savedProduct =
                savedPrices.productInfo?.[category]?.[type];

            if (savedProduct) {
                productInfo[category][type].individualPrice =
                    savedProduct.individualPrice;

                productInfo[category][type].packPrice =
                    savedProduct.packPrice;
            }

            const savedBuyingPrice =
                savedPrices.buyingPrices?.[category]?.[type];

            if (savedBuyingPrice !== undefined) {
                buyingPrices[category][type] = savedBuyingPrice;
            }
        });
    });
}

// Create stock records
let products = JSON.parse(localStorage.getItem("maProducts")) || [];

if (products.length === 0) {

    Object.keys(productInfo).forEach(function(category) {

        Object.keys(productInfo[category]).forEach(function(type) {

            if (category === "Kisskids Diapers") {

                [2, 3, 4, 5].forEach(function(size) {
                    products.push({
                        name: category,
                        type: type,
                        size: size,
                        loose: 0,
                        packs: 0
                    });
                });

            } else {

                products.push({
                    name: category,
                    type: type,
                    size: "-",
                    loose: 0,
                    packs: 0
                });

            }
        });
    });
}

// Load saved sales
let sales = JSON.parse(localStorage.getItem("maSales")) || [];

// Save data in browser storage
function saveData() {
    localStorage.setItem("maProducts", JSON.stringify(products));
    localStorage.setItem("maSales", JSON.stringify(sales));
}
function displaySales() {
    const salesTable = document.getElementById("salesTable");
    salesTable.innerHTML = "";

    sales.forEach(function(sale, index) {
        const row = document.createElement("tr");

        row.innerHTML = `
    <td>${sale.name}</td>
    <td>${sale.type}</td>
    <td>${sale.quantity} ${sale.unit}</td>
    <td>₦${sale.revenue.toLocaleString("en-NG")}</td>
    <td>₦${sale.profit.toLocaleString("en-NG")}</td>
    <td>
        <button onclick="deleteSale(${index})">Delete</button>
    </td>
`;

        salesTable.appendChild(row);
    });
}
// 3. Get HTML elements
// Delete a sale and return stock
function deleteSale(index) {

    const sale = sales[index];
    if (!sale.size) {
    sale.size = "-";
}
    console.log("Sale:", sale);
console.log("Products:", products);

    if (!confirm("Are you sure you want to delete this sale?")) {
        return;
    }
    alert("Delete function is working!");

    const product = products.find(function(item) {
        return item.name === sale.name &&
            item.type === sale.type &&
            item.size === sale.size;
    });

    if (!product) {
        alert("Product not found!");
        return;
    }

    const packSize = productInfo[sale.name][sale.type].packSize;

    const unitsToReturn = sale.unit === "loose"
        ? sale.quantity
        : sale.quantity * packSize;

    const totalUnits =
        product.loose + (product.packs * packSize) + unitsToReturn;

    product.packs = Math.floor(totalUnits / packSize);
    product.loose = totalUnits % packSize;

    sales.splice(index, 1);

    saveData();
    displaySales();
    displayProducts();
}
const productForm = document.getElementById("productForm");
const stockTable = document.getElementById("stockTable");
const productCategory = document.getElementById("productCategory");
const productVariant = document.getElementById("productVariant");
const diaperSizeBox = document.getElementById("diaperSizeBox");

// 4. Update product types when category changes
function updateVariants() {

    const category = productCategory.value;

    productVariant.innerHTML = "";

    Object.keys(productInfo[category]).forEach(function(type) {

        const option = document.createElement("option");
        option.value = type;
        option.textContent = type;

        productVariant.appendChild(option);

    });

    diaperSizeBox.style.display =
        category === "Kisskids Diapers" ? "block" : "none";
}

productCategory.addEventListener("change", updateVariants);

// 5. Display stock

    // 9. SALES MANAGEMENT

const salesForm = document.getElementById("salesForm");

const salesCategory = document.getElementById("salesCategory");
const salesVariant = document.getElementById("salesVariant");
const salesSizeBox = document.getElementById("salesSizeBox");

// Update sales product types
function updateSalesVariants() {

    const category = salesCategory.value;

    salesVariant.innerHTML = "";

    Object.keys(productInfo[category]).forEach(function(type) {

        const option = document.createElement("option");

        option.value = type;
        option.textContent = type;

        salesVariant.appendChild(option);

    });

    salesSizeBox.style.display =
        category === "Kisskids Diapers" ? "block" : "none";
}

salesCategory.addEventListener("change", updateSalesVariants);

// Record a sale
salesForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const category = salesCategory.value;
    const type = salesVariant.value;

    const size = category === "Kisskids Diapers"
        ? Number(document.getElementById("salesSize").value)
        : "-";

    const unit = document.getElementById("salesUnit").value;

    const quantity = Number(
        document.getElementById("salesQuantity").value
    );

    // Find the product
    const product = products.find(function(item) {
        return item.name === category &&
            item.type === type &&
            (item.size || "-") === size;
    });

    if (!product || quantity <= 0) {
        alert("Please select a valid product and quantity.");
        return;
    }

    // Calculate stock
    const packSize = productInfo[category][type].packSize;

    const unitsToSell = unit === "loose"
        ? quantity
        : quantity * packSize;

    const availableStock =
        product.loose + (product.packs * packSize);

    if (unitsToSell > availableStock) {
        alert("Not enough stock available!");
        return;
    }

    // Calculate sales revenue and cost
    const prices = productInfo[category][type];
    const buyingPrice = buyingPrices[category][type];

    let revenue;
    let cost;

    if (unit === "loose") {
        revenue = quantity * prices.individualPrice;
        cost = quantity * (buyingPrice / prices.packSize);
    } else {
        revenue = quantity * prices.packPrice;
        cost = quantity * buyingPrice;
    }

    // Save the sale
    sales.push({
        name: category,
        type: type,
        size: size,
        quantity: quantity,
        unit: unit,
        revenue: revenue,
        cost: cost,
        profit: revenue - cost
    });

    // Deduct stock
    const remainingUnits = availableStock - unitsToSell;

    product.packs = Math.floor(remainingUnits / packSize);
    product.loose = remainingUnits % packSize;

    saveData();
    displaySales();
    displayProducts();

    salesForm.reset();
    updateSalesVariants();

    alert("Sale recorded successfully!");

});

// Start sales form
updateSalesVariants();
// PRICE MANAGEMENT

const priceForm = document.getElementById("priceForm");
const priceCategory = document.getElementById("priceCategory");
const priceVariant = document.getElementById("priceVariant");

function updatePriceVariants() {

    const category = priceCategory.value;

    priceVariant.innerHTML = "";

    Object.keys(productInfo[category]).forEach(function(type) {

        const option = document.createElement("option");
        option.value = type;
        option.textContent = type;

        priceVariant.appendChild(option);

    });

    showCurrentPrices();
}

function showCurrentPrices() {

    const category = priceCategory.value;
    const type = priceVariant.value;

    const prices = productInfo[category][type];

    document.getElementById("individualPrice").value =
        prices.individualPrice;

    document.getElementById("packPrice").value =
        prices.packPrice;

    document.getElementById("buyingPrice").value =
        buyingPrices[category][type];
}

priceCategory.addEventListener("change", updatePriceVariants);
priceVariant.addEventListener("change", showCurrentPrices);



priceForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const category = priceCategory.value;
    const type = priceVariant.value;

    const individual = Number(
        document.getElementById("individualPrice").value
    );

    const pack = Number(
        document.getElementById("packPrice").value
    );

    const buying = Number(
        document.getElementById("buyingPrice").value
    );

    if (individual < 0 || pack < 0 || buying < 0) {
        alert("Prices cannot be negative!");
        return;
    }

    productInfo[category][type].individualPrice = individual;
    productInfo[category][type].packPrice = pack;
    buyingPrices[category][type] = buying;

    localStorage.setItem("maPrices", JSON.stringify({
        productInfo: productInfo,
        buyingPrices: buyingPrices
    }));

    displayProducts();
    showCurrentPrices();

    alert("Prices updated successfully!");

});
updatePriceVariants();


// 5. Display stock
function displayProducts() {

    stockTable.innerHTML = "";

    products.forEach(function(product) {

        const prices = productInfo[product.name][product.type];

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${product.name}</td>
            <td>${product.type}</td>
            <td>${product.size}</td>
            <td>${product.loose}</td>
            <td>${product.packs}</td>
            <td>₦${prices.individualPrice.toLocaleString("en-NG")}</td>
            <td>₦${prices.packPrice.toLocaleString("en-NG")}</td>
        `;

        stockTable.appendChild(row);

    });

    updateDashboard();
}

// 6. Update dashboard
function updateDashboard() {

    document.getElementById("totalProducts").textContent = products.length;

    const totalStock = products.reduce(function(total, product) {

        const packSize = productInfo[product.name][product.type].packSize;

        return total + product.loose + (product.packs * packSize);

    }, 0);

    document.getElementById("totalStock").textContent = totalStock;

    const lowStock = products.filter(function(product) {

        const packSize = productInfo[product.name][product.type].packSize;

        const stock = product.loose + (product.packs * packSize);

        return stock <= 5;

    }).length;

    document.getElementById("lowStock").textContent = lowStock;
        // Calculate revenue, cost and profit

    const revenue = sales.reduce(function(total, sale) {
        return total + sale.revenue;
    }, 0);

    const cost = sales.reduce(function(total, sale) {
        return total + sale.cost;
    }, 0);

    const profit = revenue - cost;

    document.getElementById("totalRevenue").textContent =
        "₦" + revenue.toLocaleString("en-NG");

    document.getElementById("totalCost").textContent =
        "₦" + cost.toLocaleString("en-NG");

    document.getElementById("totalProfit").textContent =
        "₦" + profit.toLocaleString("en-NG");
}

// 7. Add stock
productForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const category = productCategory.value;
    const type = productVariant.value;
    const size = category === "Kisskids Diapers"
        ? Number(document.getElementById("diaperSize").value)
        : "-";

    const unit = document.getElementById("stockUnit").value;
    const quantity = Number(document.getElementById("quantity").value);

    const product = products.find(function(item) {
    return item.name === category &&
        item.type === type &&
        (item.size || "-") === size;
});
    if (!product || quantity <= 0) {
        return;
    }

    if (unit === "loose") {
        product.loose += quantity;
    } else {
        product.packs += quantity;
    }
    saveData();

    displayProducts();
    productForm.reset();
    updateVariants();

});

// 8. Start the system
updateVariants();
displayProducts();
displaySales();
