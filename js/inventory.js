/*=========================================================
                INVENTORY  (array )DATA
=========================================================*/

let inventory = JSON.parse(localStorage.getItem("inventory")) || [

    {
        id: 1,
        name: "Tomato",
        category: "Vegetables",
        quantity: 45,
        unit: "Kg",
        supplier: "Fresh Farms",
        updated: "Today",
        status: "In Stock"
    },

    {
        id: 2,
        name: "Cheese",
        category: "Dairy",
        quantity: 5,
        unit: "Kg",
        supplier: "Amul",
        updated: "Yesterday",
        status: "Low Stock"
    },

    {
        id: 3,
        name: "Coffee Beans",
        category: "Beverages",
        quantity: 0,
        unit: "Kg",
        supplier: "Blue Tokai",
        updated: "2 Days Ago",
        status: "Out of Stock"
    }

];

/*=========================================================
            RENDER INVENTORY TABLE
=========================================================*/

function renderInventoryTable(data = inventory) {

    const tableBody = document.getElementById("inventoryTableBody");

    tableBody.innerHTML = "";

    data.forEach((item) => {

        let badgeClass = "";

        if (item.status === "In Stock") {

            badgeClass = "in-stock";

        }

        else if (item.status === "Low Stock") {

            badgeClass = "low-stock";

        }

        else {

            badgeClass = "out-stock";

        }

        tableBody.innerHTML += `

            <tr>

                <td>#${item.id}</td>

                <td>

                    <div class="ingredient-info">

                        <div class="ingredient-img">

                            <i class="bi bi-image"></i>

                        </div>

                        <span>${item.name}</span>

                    </div>

                </td>

                <td>${item.category}</td>

                <td>${item.quantity}</td>

                <td>${item.unit}</td>

                <td>${item.supplier}</td>

                <td>${item.updated}</td>

                <td>

                    <span class="status ${badgeClass}">

                        ${item.status}

                    </span>

                </td>

                <td>

                   <button class="table-btn edit"
        onclick="editIngredient(${item.id})">

    <i class="bi bi-pencil"></i>

</button>

                    <button class="table-btn delete"
        onclick="deleteIngredient(${item.id})">

    <i class="bi bi-trash"></i>

</button>

                </td>

            </tr>

        `;

    });

}
/*=========================================================
                ADD INGREDIENT
=========================================================*/

const saveIngredientBtn = document.getElementById("saveIngredient");

saveIngredientBtn.addEventListener("click", function () {

    const ingredient = {

        id: inventory.length + 1,

        name: document.getElementById("ingredientName").value,

        category: document.getElementById("ingredientCategory").value,

        quantity: document.getElementById("ingredientQty").value,

        unit: document.getElementById("ingredientUnit").value,

        supplier: document.getElementById("ingredientSupplier").value,

        updated: "Today",

        status: "In Stock"

    };

    if (editingId !== null) {

    const index = inventory.findIndex(item => item.id === editingId);

    inventory[index] = {

        ...inventory[index],

        name: ingredient.name,
        category: ingredient.category,
        quantity: ingredient.quantity,
        unit: ingredient.unit,
        supplier: ingredient.supplier,
        updated: "Today"

    };

    editingId = null;

    document.querySelector("#ingredientModal .modal-title").textContent =
        "Add New Ingredient";

} else {

    inventory.push(ingredient);

}

localStorage.setItem(
    "inventory",
    JSON.stringify(inventory)
);

renderInventoryTable();

    document.getElementById("ingredientName").value = "";

    document.getElementById("ingredientQty").value = "";

    document.getElementById("ingredientSupplier").value = "";

    bootstrap.Modal.getInstance(document.getElementById("ingredientModal")).hide();

});

/*=========================================================
                DELETE INGREDIENT
=========================================================*/

function deleteIngredient(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this ingredient?"
    );

    if (!confirmDelete) return;

    inventory = inventory.filter(item => item.id !== id);

    localStorage.setItem(
        "inventory",
        JSON.stringify(inventory)
    );

    renderInventoryTable();

}



/*=========================================================
                EDIT INGREDIENT
=========================================================*/

let editingId = null;

function editIngredient(id) {

    const item = inventory.find(item => item.id === id);

    if (!item) return;

    editingId = id;

    document.getElementById("ingredientName").value = item.name;
    document.getElementById("ingredientCategory").value = item.category;
    document.getElementById("ingredientQty").value = item.quantity;
    document.getElementById("ingredientUnit").value = item.unit;
    document.getElementById("ingredientSupplier").value = item.supplier;

    document.querySelector("#ingredientModal .modal-title").textContent =
        "Edit Ingredient";

    const modal = new bootstrap.Modal(
        document.getElementById("ingredientModal")
    );

    modal.show();

}


/*=========================================================
                APPLY FILTERS
=========================================================*/

function applyFilters() {

    const keyword = document
        .getElementById("searchIngredient")
        .value
        .toLowerCase();

    const category = document
        .getElementById("categoryFilter")
        .value;

    const status = document
        .getElementById("statusFilter")
        .value;

    const sort = document
        .getElementById("sortFilter")
        .value;

    let filtered = inventory.filter(item => {

        const matchKeyword =

            item.name.toLowerCase().includes(keyword) ||

            item.category.toLowerCase().includes(keyword) ||

            item.supplier.toLowerCase().includes(keyword);

        const matchCategory =

            category === "All Categories" ||

            item.category === category;

        const matchStatus =

            status === "All Status" ||

            item.status === status;

        return matchKeyword && matchCategory && matchStatus;

    });

   /*=========================================================
                    SORTING
=========================================================*/

if (sort === "Name (A-Z)") {

    filtered.sort((a, b) =>
        a.name.localeCompare(b.name)
    );

}

else if (sort === "Name (Z-A)") {

    filtered.sort((a, b) =>
        b.name.localeCompare(a.name)
    );

}

else if (sort === "Quantity") {

    filtered.sort((a, b) =>
        b.quantity - a.quantity
    );

}

renderInventoryTable(filtered);

}


/*=========================================================
                LIVE SEARCH
=========================================================*/

document
.getElementById("searchIngredient")
.addEventListener("keyup", applyFilters);


/*=========================================================
                CATEGORY FILTER
=========================================================*/

document
.getElementById("categoryFilter")
.addEventListener("change", applyFilters);

/*=========================================================
                STATUS FILTER
=========================================================*/

document
.getElementById("statusFilter")
.addEventListener("change", applyFilters);

/*=========================================================
                SORT FILTER
=========================================================*/

document
.getElementById("sortFilter")
.addEventListener("change", applyFilters);


/*=========================================================
                EXPORT CSV
=========================================================*/

document
.getElementById("exportCSV")
.addEventListener("click", function () {

    let csv =
`ID,Ingredient,Category,Quantity,Unit,Supplier,Updated,Status\n`;

    inventory.forEach(item => {

        csv +=
`${item.id},
${item.name},
${item.category},
${item.quantity},
${item.unit},
${item.supplier},
${item.updated},
${item.status}\n`;

    });

    const blob = new Blob(
        [csv],
        {type:"text/csv"}
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = "inventory.csv";

    a.click();

    URL.revokeObjectURL(url);

});




/*=========================================================
                EXPORT PDF
=========================================================*/

document
.getElementById("exportPDF")
.addEventListener("click", function () {

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Restaurant Inventory Report", 14, 20);

    doc.setFontSize(11);

    let y = 35;

    inventory.forEach(item => {

        doc.text(

            `${item.id} | ${item.name} | ${item.category} | ${item.quantity} ${item.unit} | ${item.status}`,

            14,

            y

        );

        y += 8;

        if (y > 280) {

            doc.addPage();

            y = 20;

        }

    });

    doc.save("Inventory_Report.pdf");

});


/*=========================================================
                PRINT INVENTORY
=========================================================*/

document
.getElementById("printInventory")
.addEventListener("click", function () {

    window.print();

});

/*=========================================================
                INITIAL LOAD
=========================================================*/

localStorage.setItem(
    "inventory",
    JSON.stringify(inventory)
);
renderInventoryTable();

