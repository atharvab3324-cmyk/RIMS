/*=========================================================
                SUPPLIERS PAGE
=========================================================*//*=========================================================
                SUPPLIERS DATA
=========================================================*/

let suppliers = JSON.parse(
    localStorage.getItem("suppliers")
) || [

    {

        id:1,

        name:"Fresh Farms",

        category:"Vegetables",

        contact:"Ramesh Patil",

        phone:"9876543210",

        email:"freshfarms@gmail.com",

        status:"Active"

    },

    {

        id:2,

        name:"Amul",

        category:"Dairy",

        contact:"Amit Shah",

        phone:"9123456780",

        email:"amul@gmail.com",

        status:"Active"

    },

    {

        id:3,

        name:"Blue Tokai",

        category:"Beverages",

        contact:"Rahul Verma",

        phone:"9988776655",

        email:"support@bluetokai.com",

        status:"Inactive"

    }

];



/*=========================================================
                EDITING ID
=========================================================*/

let editingSupplierId = null;
/*=========================================================
            RENDER SUPPLIER TABLE
=========================================================*/

function renderSupplierTable(data = suppliers){

    const tableBody =
        document.getElementById("supplierTableBody");

    tableBody.innerHTML = "";

    data.forEach((supplier)=>{

        let badgeClass = "";

        if(supplier.status === "Active"){

            badgeClass = "in-stock";

        }

        else{

            badgeClass = "out-stock";

        }

        tableBody.innerHTML += `

        <tr>

            <td>#${supplier.id}</td>

            <td>${supplier.name}</td>

            <td>${supplier.category}</td>

            <td>${supplier.contact}</td>

            <td>${supplier.phone}</td>

            <td>${supplier.email}</td>

            <td>

                <span class="status ${badgeClass}">

                    ${supplier.status}

                </span>

            </td>

            <td>

             <button
    class="table-btn edit"
    onclick="editSupplier(${supplier.id})">

    <i class="bi bi-pencil"></i>

</button>

              <button
    class="table-btn delete"
    onclick="deleteSupplier(${supplier.id})">

    <i class="bi bi-trash"></i>

</button>

            </td>

        </tr>

        `;

    });

}


/*=========================================================
                ADD SUPPLIER
=========================================================*/

const saveSupplierBtn =
document.getElementById("saveSupplier");

saveSupplierBtn.addEventListener("click", function(){

    const supplier = {

        id: suppliers.length + 1,

        name:
        document.getElementById("supplierName").value,

        category:
        document.getElementById("supplierCategory").value,

        contact:
        document.getElementById("supplierContact").value,

        phone:
        document.getElementById("supplierPhone").value,

        email:
        document.getElementById("supplierEmail").value,

        status:
        document.getElementById("supplierStatus").value

    };

    if (editingSupplierId !== null) {

    const index = suppliers.findIndex(
        item => item.id === editingSupplierId
    );

    suppliers[index] = {

        ...suppliers[index],

        name: supplier.name,
        category: supplier.category,
        contact: supplier.contact,
        phone: supplier.phone,
        email: supplier.email,
        status: supplier.status

    };

    editingSupplierId = null;

    document.querySelector(
        "#supplierModal .modal-title"
    ).textContent = "Add New Supplier";

}
else {

    suppliers.push(supplier);

}

    localStorage.setItem(

        "suppliers",

        JSON.stringify(suppliers)

    );

    renderSupplierTable();

    document.getElementById("supplierName").value = "";

    document.getElementById("supplierContact").value = "";

    document.getElementById("supplierPhone").value = "";

    document.getElementById("supplierEmail").value = "";

    bootstrap.Modal
    .getInstance(document.getElementById("supplierModal"))
    .hide();

});

/*=========================================================
                EDIT SUPPLIER
=========================================================*/

function editSupplier(id){

    const supplier = suppliers.find(

        item => item.id === id

    );

    if(!supplier) return;

    editingSupplierId = id;

    document.getElementById("supplierName").value =
    supplier.name;

    document.getElementById("supplierCategory").value =
    supplier.category;

    document.getElementById("supplierContact").value =
    supplier.contact;

    document.getElementById("supplierPhone").value =
    supplier.phone;

    document.getElementById("supplierEmail").value =
    supplier.email;

    document.getElementById("supplierStatus").value =
    supplier.status;

    document.querySelector(

        "#supplierModal .modal-title"

    ).textContent = "Edit Supplier";

    const modal = new bootstrap.Modal(

        document.getElementById("supplierModal")

    );

    modal.show();

}


/*=========================================================
                DELETE SUPPLIER
=========================================================*/

function deleteSupplier(id){

    const confirmDelete = confirm(

        "Are you sure you want to delete this supplier?"

    );

    if(!confirmDelete) return;

    suppliers = suppliers.filter(

        supplier => supplier.id !== id

    );

    localStorage.setItem(

        "suppliers",

        JSON.stringify(suppliers)

    );

    renderSupplierTable();

}

/*=========================================================
                APPLY FILTERS
=========================================================*/

function applySupplierFilters(){

    const keyword = document
        .getElementById("searchSupplier")
        .value
        .toLowerCase();

     const category = document
    .getElementById("supplierTypeFilter")
    .value;  
    
    const status = document
    .getElementById("supplierStatusFilter")
    .value;

    const sort = document
    .getElementById("supplierSortFilter")
    .value;

    let filtered = suppliers.filter(supplier => {

    const matchKeyword =

        supplier.name.toLowerCase().includes(keyword) ||

        supplier.category.toLowerCase().includes(keyword) ||

        supplier.contact.toLowerCase().includes(keyword);

   const matchCategory =

    category === "All Types" ||

    supplier.category === category;

const matchStatus =

    status === "All Status" ||

    supplier.status === status;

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

    renderSupplierTable(filtered);

}

/*=========================================================
                LIVE SEARCH
=========================================================*/

document
.getElementById("searchSupplier")
.addEventListener("keyup", applySupplierFilters);


/*=========================================================
                CATEGORY FILTER
=========================================================*/

document
.getElementById("supplierTypeFilter")
.addEventListener("change", applySupplierFilters);

/*=========================================================
                STATUS FILTER
=========================================================*/

document
.getElementById("supplierStatusFilter")
.addEventListener("change", applySupplierFilters);

/*=========================================================
                SORT FILTER
=========================================================*/

document
.getElementById("supplierSortFilter")
.addEventListener("change", applySupplierFilters);
/*=========================================================
                EXPORT CSV
=========================================================*/

document
.getElementById("exportSupplierCSV")
.addEventListener("click", function(){

    let csv =
`ID,Supplier,Category,Contact,Phone,Email,Status\n`;

    suppliers.forEach(supplier => {

        csv +=
`${supplier.id},
${supplier.name},
${supplier.category},
${supplier.contact},
${supplier.phone},
${supplier.email},
${supplier.status}\n`;

    });

    const blob = new Blob(
        [csv],
        { type:"text/csv" }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = "suppliers.csv";

    a.click();

    URL.revokeObjectURL(url);

});


/*=========================================================
                EXPORT PDF
=========================================================*/

document
.getElementById("exportSupplierPDF")
.addEventListener("click", function () {

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Suppliers Report", 14, 18);

    const rows = suppliers.map(supplier => [

        supplier.id,
        supplier.name,
        supplier.category,
        supplier.contact,
        supplier.phone,
        supplier.email,
        supplier.status

    ]);

    doc.autoTable({

        head: [[
            "ID",
            "Supplier",
            "Category",
            "Contact",
            "Phone",
            "Email",
            "Status"
        ]],

        body: rows,

        startY: 28

    });

    doc.save("suppliers.pdf");

});


/*=========================================================
                INITIAL LOAD
=========================================================*/

renderSupplierTable();