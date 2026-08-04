/*=========================================================
                LOW STOCK THRESHOLD
=========================================================*/

function getLowStockThreshold() {
    const settings = JSON.parse(localStorage.getItem("restaurantSettings")) || {};
    return Number(settings.lowStockThreshold) || 10;
}

function computeStatus(quantity) {
    const qty = Number(quantity) || 0;
    if (qty <= 0) return "Out of Stock";
    if (qty <= getLowStockThreshold()) return "Low Stock";
    return "In Stock";
}

/*=========================================================
                KITCHEN DATA
=========================================================*/

let kitchenEntries = JSON.parse(
    localStorage.getItem("kitchenEntries")
) || [];

/*=========================================================
                EDITING STATE
=========================================================*/

let editingUsageId = null;

/*=========================================================
            RENDER TABLE
=========================================================*/

function renderKitchenTable(data = kitchenEntries) {

    const tableBody =
        document.getElementById("kitchenTableBody");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (data.length === 0) {

        tableBody.innerHTML = `

        <tr>

            <td colspan="8" class="text-center py-5">

                <i class="bi bi-fire fs-1 text-secondary"></i>

                <h5 class="mt-3">

                    No Kitchen Usage Found

                </h5>

                <p class="text-secondary">

                    Record kitchen usage to see data here.

                </p>

            </td>

        </tr>

        `;

        return;

    }

    [...data].reverse().forEach((usage) => {

        tableBody.innerHTML += `

        <tr>

            <td>#${usage.id}</td>

            <td>${usage.ingredient}</td>

            <td>${usage.category}</td>

            <td>${usage.quantity}</td>

            <td>${usage.unit}</td>

            <td>${usage.chef}</td>

            <td>${usage.date}</td>

            <td>

                <button
                    class="table-btn delete"
                    onclick="deleteUsage(${usage.id})"
                    title="Delete">
                    <i class="bi bi-trash"></i>
                </button>

            </td>

        </tr>

        `;

    });

}

/*=========================================================
            LOAD INGREDIENT DROPDOWN
=========================================================*/
function loadIngredientDropdown() {

    const inventory = JSON.parse(
        localStorage.getItem("inventory")
    ) || [];

    const ingredientSelect =
        document.getElementById("usageIngredient");

    if (!ingredientSelect) {
        return;
    }

    ingredientSelect.innerHTML =
        `<option value="">Select Ingredient</option>`;

    inventory.forEach(item => {

        ingredientSelect.innerHTML += `
            <option value="${item.name}">
                ${item.name} (${item.quantity} ${item.unit} available)
            </option>
        `;

    });

}

/*=========================================================
            LOAD CATEGORY FILTER
=========================================================*/
function loadKitchenCategoryFilter() {

    const inventory = JSON.parse(
        localStorage.getItem("inventory")
    ) || [];

    const categorySelect =
        document.getElementById("categoryFilter");

    if (!categorySelect) return;

    const current = categorySelect.value || "all";

    const categories = [...new Set(inventory.map(i => i.category))];

    categorySelect.innerHTML = `<option value="all">All Categories</option>`;

    categories.forEach(cat => {
        categorySelect.innerHTML += `<option value="${cat}">${cat}</option>`;
    });

    categorySelect.value = current || "all";

}

/*=========================================================
            AUTO FILL CATEGORY / UNIT ON SELECT
=========================================================*/

function bindIngredientAutoFill() {

    const ingredientSelect = document.getElementById("usageIngredient");

    if (!ingredientSelect) return;

    ingredientSelect.addEventListener("change", function () {

        const inventory = JSON.parse(
            localStorage.getItem("inventory")
        ) || [];

        const item = inventory.find(i => i.name === this.value);

        const categoryField = document.getElementById("usageCategory");
        const unitField = document.getElementById("usageUnit");

        if (item) {
            categoryField.value = item.category;
            unitField.value = item.unit;
        } else {
            categoryField.value = "";
            unitField.value = "";
        }

    });

}

/*=========================================================
            UPDATE SUMMARY CARDS
=========================================================*/

function updateKitchenStats() {

    const today = new Date().toISOString().split("T")[0];

    const todaysEntries = kitchenEntries.filter(u => u.date === today);

    const todayUsageCountEl = document.getElementById("todayUsageCount");
    const ingredientsUsedEl = document.getElementById("ingredientsUsed");
    const totalQuantityUsedEl = document.getElementById("totalQuantityUsed");
    const lowStockCountEl = document.getElementById("lowStockCount");

    if (todayUsageCountEl) todayUsageCountEl.textContent = todaysEntries.length;

    const distinctIngredients = new Set(todaysEntries.map(u => u.ingredient));
    if (ingredientsUsedEl) ingredientsUsedEl.textContent = distinctIngredients.size;

    let totalQty = 0;
    todaysEntries.forEach(u => totalQty += Number(u.quantity || 0));
    if (totalQuantityUsedEl) totalQuantityUsedEl.textContent = totalQty;

    const inventory = JSON.parse(localStorage.getItem("inventory")) || [];
    const lowStock = inventory.filter(i => i.status === "Low Stock" || i.status === "Out of Stock");
    if (lowStockCountEl) lowStockCountEl.textContent = lowStock.length;

}

/*=========================================================
            TODAY'S USAGE PANEL
=========================================================*/

function renderTodayUsagePanel() {

    const panel = document.getElementById("todayUsageList");

    if (!panel) return;

    const today = new Date().toISOString().split("T")[0];

    const todaysEntries = [...kitchenEntries]
        .filter(u => u.date === today)
        .reverse();

    if (todaysEntries.length === 0) {

        panel.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-fire"></i>
                <p>No kitchen usage recorded today.</p>
            </div>
        `;

        return;

    }

    panel.innerHTML = "";

    todaysEntries.forEach(usage => {

        panel.innerHTML += `

            <div class="activity-item">

                <div class="activity-left">

                    <div class="activity-icon" style="background:#f59e0b;">
                        <i class="bi bi-egg-fried"></i>
                    </div>

                    <div class="activity-info">
                        <h6>${usage.ingredient} (-${usage.quantity} ${usage.unit})</h6>
                        <p>Chef: ${usage.chef || "—"} ${usage.notes ? "• " + usage.notes : ""}</p>
                    </div>

                </div>

                <div class="activity-time">
                    ${usage.date}
                </div>

            </div>

        `;

    });

}

/*=========================================================
            RECENT ACTIVITY PANEL
=========================================================*/

function renderKitchenActivity() {

    const panel = document.getElementById("kitchenActivityList");

    if (!panel) return;

    const latest = [...kitchenEntries].reverse().slice(0, 6);

    if (latest.length === 0) {

        panel.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-clock"></i>
                <p>No recent kitchen activity.</p>
            </div>
        `;

        return;

    }

    panel.innerHTML = "";

    latest.forEach(usage => {

        panel.innerHTML += `

            <div class="activity-item">

                <div class="activity-left">

                    <div class="activity-icon" style="background:#2563EB;">
                        <i class="bi bi-clock-history"></i>
                    </div>

                    <div class="activity-info">
                        <h6>${usage.ingredient} used in kitchen</h6>
                        <p>${usage.quantity} ${usage.unit} • ${usage.category}</p>
                    </div>

                </div>

                <div class="activity-time">
                    ${usage.date}
                </div>

            </div>

        `;

    });

}

/*=========================================================
            REFRESH EVERYTHING
=========================================================*/

function refreshKitchenPage() {
    renderKitchenTable();
    updateKitchenStats();
    renderTodayUsagePanel();
    renderKitchenActivity();
    loadIngredientDropdown();
    loadKitchenCategoryFilter();
}

/*=========================================================
            SAVE USAGE (with inventory deduction)
=========================================================*/

function resetUsageForm() {

    const el = (id) => document.getElementById(id);

    if (el("usageIngredient")) el("usageIngredient").value = "";
    if (el("usageCategory")) el("usageCategory").value = "";
    if (el("usageQuantity")) el("usageQuantity").value = "";
    if (el("usageUnit")) el("usageUnit").value = "";
    if (el("usageDate")) el("usageDate").value = new Date().toISOString().split("T")[0];
    if (el("chefName")) el("chefName").value = "";
    if (el("usageNotes")) el("usageNotes").value = "";

    editingUsageId = null;

    const title = document.querySelector("#kitchenModal .modal-title");
    if (title) title.textContent = "Record Kitchen Usage";

    const saveBtn = document.getElementById("saveUsage");
    if (saveBtn) saveBtn.textContent = "Save Usage";

}

function bindSaveUsage() {

    const saveBtn = document.getElementById("saveUsage");

    if (!saveBtn) return;

    saveBtn.addEventListener("click", function () {

        const ingredientName = document.getElementById("usageIngredient").value;
        const category = document.getElementById("usageCategory").value;
        const quantity = Number(document.getElementById("usageQuantity").value) || 0;
        const unit = document.getElementById("usageUnit").value;
        const date = document.getElementById("usageDate").value || new Date().toISOString().split("T")[0];
        const chef = document.getElementById("chefName").value;
        const notes = document.getElementById("usageNotes").value;

        if (!ingredientName) {
            alert("Please select an ingredient.");
            return;
        }

        if (quantity <= 0) {
            alert("Please enter a valid quantity used.");
            return;
        }

        let inventory = JSON.parse(localStorage.getItem("inventory")) || [];

        /*=====================================================
                    EDIT MODE : restore old qty first
        ======================================================*/
        if (editingUsageId !== null) {

            const oldEntry = kitchenEntries.find(u => u.id === editingUsageId);

            if (oldEntry) {
                const oldItem = inventory.find(i => i.name === oldEntry.ingredient);
                if (oldItem) {
                    oldItem.quantity = Number(oldItem.quantity || 0) + Number(oldEntry.quantity || 0);
                    oldItem.status = computeStatus(oldItem.quantity);
                }
            }

        }

        const availableItem = inventory.find(i => i.name === ingredientName);

        if (!availableItem) {
            alert("Ingredient not found in inventory.");
            return;
        }

        /*=====================================================
                    INSUFFICIENT STOCK CHECK
        ======================================================*/

        if (Number(availableItem.quantity) < quantity) {

            alert(
                `Insufficient Stock!\n\n${ingredientName} only has ${availableItem.quantity} ${availableItem.unit} available, but ${quantity} ${unit} was requested.`
            );

            // Undo the restoration performed above if we were editing
            if (editingUsageId !== null) {
                const oldEntry = kitchenEntries.find(u => u.id === editingUsageId);
                if (oldEntry) {
                    const oldItem = inventory.find(i => i.name === oldEntry.ingredient);
                    if (oldItem) {
                        oldItem.quantity = Number(oldItem.quantity || 0) - Number(oldEntry.quantity || 0);
                        oldItem.status = computeStatus(oldItem.quantity);
                    }
                }
            }

            return;
        }

        /*=====================================================
                    DEDUCT INVENTORY
        ======================================================*/

        availableItem.quantity = Number(availableItem.quantity) - quantity;
        availableItem.status = computeStatus(availableItem.quantity);
        availableItem.updated = "Today";

        localStorage.setItem("inventory", JSON.stringify(inventory));

        /*=====================================================
                    SAVE / UPDATE KITCHEN ENTRY
        ======================================================*/

        if (editingUsageId !== null) {

            const index = kitchenEntries.findIndex(u => u.id === editingUsageId);

            kitchenEntries[index] = {
                ...kitchenEntries[index],
                ingredient: ingredientName,
                category,
                quantity,
                unit,
                date,
                chef,
                notes
            };

        } else {

            const newId = kitchenEntries.length
                ? Math.max(...kitchenEntries.map(u => u.id)) + 1
                : 1;

            kitchenEntries.push({
                id: newId,
                ingredient: ingredientName,
                category,
                quantity,
                unit,
                date,
                chef,
                notes
            });

        }

        localStorage.setItem("kitchenEntries", JSON.stringify(kitchenEntries));

        refreshKitchenPage();
        resetUsageForm();

        const modalEl = document.getElementById("kitchenModal");
        if (modalEl) {
            const bsModal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
            bsModal.hide();
        }

    });

}

/*=========================================================
            DELETE USAGE (restores inventory)
=========================================================*/

function deleteUsage(id) {

    const confirmDelete = confirm(
        "Delete this kitchen usage record? The used quantity will be added back to inventory."
    );

    if (!confirmDelete) return;

    const entry = kitchenEntries.find(u => u.id === id);

    if (entry) {

        let inventory = JSON.parse(localStorage.getItem("inventory")) || [];
        const item = inventory.find(i => i.name === entry.ingredient);

        if (item) {
            item.quantity = Number(item.quantity || 0) + Number(entry.quantity || 0);
            item.status = computeStatus(item.quantity);
            localStorage.setItem("inventory", JSON.stringify(inventory));
        }

    }

    kitchenEntries = kitchenEntries.filter(u => u.id !== id);

    localStorage.setItem("kitchenEntries", JSON.stringify(kitchenEntries));

    refreshKitchenPage();

}

/*=========================================================
            SEARCH + FILTERS
=========================================================*/

function applyKitchenFilters() {

    const keyword = (document.getElementById("searchKitchen")?.value || "").toLowerCase();
    const category = document.getElementById("categoryFilter")?.value || "all";
    const date = document.getElementById("usageDateFilter")?.value || "";

    const filtered = kitchenEntries.filter(usage => {

        const matchKeyword =
            usage.ingredient?.toLowerCase().includes(keyword) ||
            usage.chef?.toLowerCase().includes(keyword) ||
            usage.category?.toLowerCase().includes(keyword);

        const matchCategory = category === "all" || usage.category === category;
        const matchDate = !date || usage.date === date;

        return matchKeyword && matchCategory && matchDate;

    });

    renderKitchenTable(filtered);

}

/*=========================================================
            EXPORT CSV
=========================================================*/

function exportKitchenCSV() {

    let csv = "ID,Ingredient,Category,Quantity,Unit,Chef,Date,Notes\n";

    kitchenEntries.forEach(u => {
        csv += `${u.id},${u.ingredient},${u.category},${u.quantity},${u.unit},${u.chef || ""},${u.date},${(u.notes || "").replace(/,/g, ";")}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kitchen-usage-report.csv";
    a.click();
    URL.revokeObjectURL(url);

}

/*=========================================================
            EXPORT PDF
=========================================================*/

function exportKitchenPDF() {

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Kitchen Usage Report", 14, 20);

    const rows = kitchenEntries.map(u => [
        u.id, u.ingredient, u.category, `${u.quantity} ${u.unit}`, u.chef || "-", u.date
    ]);

    if (doc.autoTable) {
        doc.autoTable({
            startY: 30,
            head: [["ID", "Ingredient", "Category", "Quantity", "Chef", "Date"]],
            body: rows
        });
    } else {
        let y = 32;
        rows.forEach(r => {
            doc.setFontSize(11);
            doc.text(r.join(" | "), 14, y);
            y += 8;
        });
    }

    doc.save("Kitchen_Usage_Report.pdf");

}

/*=========================================================
            EVENT BINDINGS
=========================================================*/

document.addEventListener("DOMContentLoaded", () => {

    refreshKitchenPage();
    bindIngredientAutoFill();
    bindSaveUsage();

    // default the date input to today
    const dateInput = document.getElementById("usageDate");
    if (dateInput && !dateInput.value) {
        dateInput.value = new Date().toISOString().split("T")[0];
    }

    const searchEl = document.getElementById("searchKitchen");
    if (searchEl) searchEl.addEventListener("keyup", applyKitchenFilters);

    const categoryEl = document.getElementById("categoryFilter");
    if (categoryEl) categoryEl.addEventListener("change", applyKitchenFilters);

    const dateFilterEl = document.getElementById("usageDateFilter");
    if (dateFilterEl) dateFilterEl.addEventListener("change", applyKitchenFilters);

    const exportCsvBtn = document.getElementById("exportKitchenCSV");
    if (exportCsvBtn) exportCsvBtn.addEventListener("click", exportKitchenCSV);

    const exportPdfBtn = document.getElementById("exportKitchenPDF");
    if (exportPdfBtn) exportPdfBtn.addEventListener("click", exportKitchenPDF);

    // reset form whenever the "Record Usage" button opens a fresh modal
    const addBtn = document.querySelector('[data-bs-target="#kitchenModal"]');
    if (addBtn) {
        addBtn.addEventListener("click", resetUsageForm);
    }

});