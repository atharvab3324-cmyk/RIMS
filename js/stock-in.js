/*=========================================================
                STOCK IN DATA
=========================================================*/

let stockEntries = JSON.parse(localStorage.getItem("stockEntries")) || [];

/*=========================================================
            RENDER TABLE
=========================================================*/

function renderStockTable(data = stockEntries) {
  const tableBody = document.getElementById("stockTableBody");
  if (!tableBody) return;
  tableBody.innerHTML = "";

  if (data.length === 0) {

    tableBody.innerHTML = `

        <tr>

            <td colspan="8" class="text-center py-5">

                <i class="bi bi-inbox fs-1 text-secondary"></i>

                <h5 class="mt-3">

                    No Stock Entries Found

                </h5>

                <p class="text-secondary mb-0">

                    Try changing your filters or add a new stock entry.

                </p>

            </td>

        </tr>

    `;

    return;

}

  data.forEach((stock) => {
    tableBody.innerHTML += `
      <tr>
        <td>#${stock.id}</td>
        <td>${stock.ingredient}</td>
        <td>${stock.supplier}</td>
        <td>${stock.quantity}</td>
        <td>${stock.unit}</td>
        <td>${stock.date}</td>
        <td>${stock.receivedBy}</td>
        <td>
          <button class="table-btn delete" onclick="deleteStock(${stock.id})">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `;
  });
}

/*=========================================================
            UPDATE STATISTICS
=========================================================*/

function updateStockStats() {
  const totalEntriesEl = document.getElementById("totalStockEntries");
  const totalQtyEl = document.getElementById("totalStockQty");
  const totalSuppliersEl = document.getElementById("totalStockSuppliers");
  const todayEntriesEl = document.getElementById("todayStockEntries");

  if (totalEntriesEl) totalEntriesEl.textContent = stockEntries.length;

  let totalQty = 0;
  stockEntries.forEach((s) => (totalQty += Number(s.quantity || 0)));
  if (totalQtyEl) totalQtyEl.textContent = totalQty;

  const suppliers = [...new Set(stockEntries.map((s) => s.supplier))];
  if (totalSuppliersEl) totalSuppliersEl.textContent = suppliers.length;

  const today = new Date().toISOString().split("T")[0];
  const todayEntries = stockEntries.filter((s) => s.date === today);
  if (todayEntriesEl) todayEntriesEl.textContent = todayEntries.length;
}


/*=========================================================
            STOCK ACTIVITY
=========================================================*/

function updateStockActivity(){

    const activityBox =

        document.getElementById("stockActivityList");

    if(!activityBox) return;

    activityBox.innerHTML = "";

    const latestEntries =

        [...stockEntries].reverse().slice(0,5);

    if(latestEntries.length===0){

        activityBox.innerHTML=`

            <p class="text-center text-secondary py-3">

                No recent stock activity.

            </p>

        `;

        return;

    }

    latestEntries.forEach(stock=>{

        activityBox.innerHTML += `

            <div class="activity-item">

                <div class="activity-left">

                    <div class="activity-icon">

                        <i class="bi bi-box-arrow-in-down"></i>

                    </div>

                    <div class="activity-info">

                        <h6>

                            ${stock.ingredient}

                            (+${stock.quantity} ${stock.unit})

                        </h6>

                        <p>

                            Supplier : ${stock.supplier}

                        </p>

                    </div>

                </div>

                <div class="activity-time">

                    ${stock.date}

                </div>

            </div>

        `;

    });

}

/*=========================================================
            LOAD DROPDOWNS
=========================================================*/

function loadDropdowns() {
  const inventory = JSON.parse(localStorage.getItem("inventory")) || [];
  const suppliers = JSON.parse(localStorage.getItem("suppliers")) || [];

  const ingredientSelect = document.getElementById("stockIngredient");
  const supplierSelect = document.getElementById("stockSupplier");

  if (ingredientSelect) {
    ingredientSelect.innerHTML = `<option value="">Select Ingredient</option>`;
    inventory.forEach((item) => {
      ingredientSelect.innerHTML += `<option value="${item.name}">${item.name}</option>`;
    });
  }

  if (supplierSelect) {
    supplierSelect.innerHTML = `<option value="">Select Supplier</option>`;
    suppliers.forEach((s) => {
      supplierSelect.innerHTML += `<option value="${s.name}">${s.name}</option>`;
    });
  }
}

/*=========================================================
            ADD STOCK
=========================================================*/

const saveStockBtn = document.getElementById("saveStock");
if (saveStockBtn) {
  saveStockBtn.addEventListener("click", function () {
    const stock = {
      id: stockEntries.length + 1,
      ingredient: document.getElementById("stockIngredient").value,
      supplier: document.getElementById("stockSupplier").value,
      quantity: Number(document.getElementById("stockQty").value) || 0,
      unit: document.getElementById("stockUnit").value || "Kg",
      date: document.getElementById("stockDate").value,
      receivedBy: document.getElementById("receivedBy").value || ""
    };

    // push and persist
    stockEntries.push(stock);
    localStorage.setItem("stockEntries", JSON.stringify(stockEntries));

    // update inventory quantities
    let inventory = JSON.parse(localStorage.getItem("inventory")) || [];
    const item = inventory.find((p) => p.name === stock.ingredient);
    if (item) {
      item.quantity = Number(item.quantity || 0) + Number(stock.quantity || 0);
      item.supplier = stock.supplier;
      item.updated = stock.date || item.updated;
    }
    localStorage.setItem("inventory", JSON.stringify(inventory));

    // refresh UI
    renderStockTable();
    updateStockStats();
    updateStockActivity();

    // clear form
    const el = (id) => document.getElementById(id);
    if (el("stockIngredient")) el("stockIngredient").value = "";
    if (el("stockSupplier")) el("stockSupplier").value = "";
    if (el("stockQty")) el("stockQty").value = "";
    if (el("stockUnit")) el("stockUnit").value = "Kg";
    if (el("stockDate")) el("stockDate").value = "";
    if (el("receivedBy")) el("receivedBy").value = "";

    // close modal safely
    const modalEl = document.getElementById("stockInModal");
    if (modalEl) {
      const bsModal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
      bsModal.hide();
    }
  });
}

/*=========================================================
            DELETE STOCK
=========================================================*/

function deleteStock(id) {
  const confirmDelete = confirm("Are you sure you want to delete this stock entry?");
  if (!confirmDelete) return;

  stockEntries = stockEntries.filter((s) => s.id !== id);
  localStorage.setItem("stockEntries", JSON.stringify(stockEntries));

  renderStockTable();
  updateStockStats();
  updateStockActivity();
}

/*=========================================================
            LIVE SEARCH + FILTERS
=========================================================*/

function applyStockFilters() {
  const keyword = (document.getElementById("searchStock")?.value || "").toLowerCase();
  const supplier = document.getElementById("supplierFilter")?.value || "All Suppliers";
  const stockDate = document.getElementById("stockDateFilter")?.value || "";

  const filtered = stockEntries.filter((stock) => {
    const matchKeyword =
      stock.ingredient?.toLowerCase().includes(keyword) ||
      stock.supplier?.toLowerCase().includes(keyword) ||
      stock.receivedBy?.toLowerCase().includes(keyword);

    const matchSupplier = supplier === "All Suppliers" || stock.supplier === supplier;
    const matchDate = !stockDate || stock.date === stockDate;

    return matchKeyword && matchSupplier && matchDate;
  });

  renderStockTable(filtered);
}

/*=========================================================
            EXPORT CSV
=========================================================*/

function exportStockCSV() {
  let csv = "ID,Ingredient,Supplier,Quantity,Unit,Date,Received By\n";
  const rows = document.querySelectorAll("#stockTableBody tr");
  rows.forEach((row) => {
    const cols = row.querySelectorAll("td");
    const rowData = Array.from(cols).slice(0, 7).map((c) => c.innerText.replace(/,/g, ""));
    csv += rowData.join(",") + "\n";
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "stock-in-report.csv";
  a.click();
  URL.revokeObjectURL(url);
}

/*=========================================================
            EXPORT PDF
=========================================================*/

function exportStockPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text("Stock In Report", 14, 20);

  const rows = [];
  document.querySelectorAll("#stockTableBody tr").forEach((row) => {
    const cols = row.querySelectorAll("td");
    rows.push(Array.from(cols).slice(0, 7).map((c) => c.innerText));
  });

  doc.autoTable({ startY: 30, head: [["ID", "Ingredient", "Supplier", "Qty", "Unit", "Date", "Received By"]], body: rows });
  doc.save("stock-in-report.pdf");
}

/*=========================================================
            EVENT LISTENERS
=========================================================*/

// Search
const searchEl = document.getElementById("searchStock");
if (searchEl) searchEl.addEventListener("keyup", applyStockFilters);

// Supplier filter
const supplierEl = document.getElementById("supplierFilter");
if (supplierEl) supplierEl.addEventListener("change", applyStockFilters);

// Date filter
const dateEl = document.getElementById("stockDateFilter");
if (dateEl) dateEl.addEventListener("change", applyStockFilters);

// Export buttons
const exportCsvBtn = document.getElementById("exportStockCSV");
if (exportCsvBtn) exportCsvBtn.addEventListener("click", exportStockCSV);

const exportPdfBtn = document.getElementById("exportStockPDF");
if (exportPdfBtn) exportPdfBtn.addEventListener("click", exportStockPDF);

/*=========================================================
            INITIAL LOAD
=========================================================*/

renderStockTable();
updateStockStats();
updateStockActivity();
loadDropdowns();
