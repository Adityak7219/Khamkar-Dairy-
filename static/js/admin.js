/* =========================================
   ADMIN PANEL JAVASCRIPT
   All CRUD operations use fetch() to persist
   changes to the Django backend.
========================================= */


/* ================= CSRF TOKEN ================= */

function getCSRFToken() {
    const csrfInput = document.querySelector('[name=csrfmiddlewaretoken]');
    if (csrfInput) return csrfInput.value;

    // Fallback: read from cookie
    const cookies = document.cookie.split(';');
    for (let c of cookies) {
        c = c.trim();
        if (c.startsWith('csrftoken=')) {
            return c.substring('csrftoken='.length);
        }
    }
    return '';
}

function updateToggleBadge(checkbox, badgeId) {
    const badge = document.getElementById(badgeId);
    if (!badge) return;
    if (checkbox.checked) {
        badge.innerText = 'ON';
        badge.className = 'toggle-status-badge on';
    } else {
        badge.innerText = 'OFF';
        badge.className = 'toggle-status-badge off';
    }
}


/* ================= DATE ================= */

function updateDate() {

    const dateElement = document.getElementById("currentDate");

    if (!dateElement) return;

    const today = new Date();

    const options = {
        day: "2-digit",
        month: "short",
        year: "numeric"
    };

    dateElement.textContent =
        today.toLocaleDateString("en-IN", options);
}

updateDate();


/* ================= PAGE NAVIGATION ================= */

function showPage(pageId, button) {

    const pages = document.querySelectorAll(".page");

    pages.forEach(function (page) {
        page.classList.remove("active-page");
    });


    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active-page");
    }


    const menuItems = document.querySelectorAll(".menu-item");

    menuItems.forEach(function (item) {
        item.classList.remove("active");
    });


    if (button) {
        button.classList.add("active");
    }


    // Mobile sidebar close
    const sidebar = document.querySelector(".sidebar");

    if (sidebar) {
        sidebar.classList.remove("open");
    }

    if (history.replaceState) {
        history.replaceState(null, null, '#' + pageId + window.location.search);
    } else {
        window.location.hash = pageId;
    }

    if ((pageId === "products" || pageId === "dashboard") && typeof syncProductsFromServer === "function") {
        syncProductsFromServer();
    }
    if ((pageId === "orders" || pageId === "customers" || pageId === "dashboard") && typeof syncAdminLiveOverview === "function") {
        syncAdminLiveOverview();
    }
}

document.addEventListener("DOMContentLoaded", function () {
    const hash = window.location.hash.replace("#", "");
    const urlParams = new URLSearchParams(window.location.search);

    if (hash === "reports" || urlParams.has("date_preset") || urlParams.has("start_date")) {
        const reportsBtn = document.querySelector(".menu-item[onclick*='reports']");
        showPage("reports", reportsBtn);
    } else if (hash) {
        const targetBtn = document.querySelector(".menu-item[onclick*='" + hash + "']");
        if (targetBtn) {
            showPage(hash, targetBtn);
        }
    }
});


/* ================= SIDEBAR ================= */

function toggleSidebar() {

    const sidebar = document.querySelector(".sidebar");

    sidebar.classList.toggle("open");
}


/* ================= NOTIFICATION ================= */

function showNotification() {

    alert(
        "You have 3 new notifications.\n\n" +
        "• New order received\n" +
        "• Product stock is low\n" +
        "• New customer registered"
    );
}


/* ================= TOAST NOTIFICATION ================= */

function showToast(message, type) {
    type = type || 'success';

    // Remove existing toast
    const existing = document.querySelector('.admin-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'admin-toast admin-toast-' + type;
    toast.textContent = message;
    toast.style.cssText =
        'position:fixed;top:20px;right:20px;padding:14px 24px;border-radius:10px;' +
        'color:#fff;font-weight:600;z-index:10000;animation:slideIn 0.3s ease;' +
        'box-shadow:0 4px 20px rgba(0,0,0,0.15);font-size:0.95rem;';

    if (type === 'success') {
        toast.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    } else if (type === 'error') {
        toast.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
    } else {
        toast.style.background = 'linear-gradient(135deg, #3b82f6, #2563eb)';
    }

    document.body.appendChild(toast);

    setTimeout(function () {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(function () { toast.remove(); }, 300);
    }, 3000);
}


/* ================= ADD PRODUCT MODAL ================= */

var isEditMode = false;

/* ================= AUTO-UPDATE AVAILABILITY FROM STOCK ================= */

/**
 * When admin types stock quantity in the Add/Edit Product form,
 * automatically set Availability dropdown:
 *   stock = 0  → Unavailable (and lock the dropdown)
 *   stock > 0  → Available   (and unlock the dropdown)
 */
function autoUpdateAvailability(stockValue) {
    const statusSelect = document.getElementById("productStatus");
    if (!statusSelect) return;

    const qty = parseInt(stockValue, 10);

    if (isNaN(qty) || qty <= 0) {
        // Stock 0 or empty → force Unavailable
        statusSelect.value = "Unavailable";
        statusSelect.disabled = true;
        statusSelect.style.background = "#fee2e2";
        statusSelect.style.color = "#dc2626";
        statusSelect.title = "Stock is 0 — product will be marked Unavailable automatically";
    } else {
        // Stock > 0 → set Available and allow manual override
        statusSelect.value = "Available";
        statusSelect.disabled = false;
        statusSelect.style.background = "";
        statusSelect.style.color = "";
        statusSelect.title = "";
    }
}


function openAddProduct() {

    const modal = document.getElementById("productModal");
    modal.classList.add("show");
    document.body.style.overflow = "hidden";

    // Reset to add mode
    isEditMode = false;
    document.getElementById("editProductId").value = "";
    document.getElementById("productModalTitle").textContent = "Add New Product";
    document.getElementById("productModalSubtitle").textContent = "Add a new product to your store";
    document.querySelector("#addProductForm .save-btn").textContent = "+ Add Product";
    document.getElementById("addProductForm").reset();
    const qtyInput = document.getElementById("productQuantityLabel");
    if (qtyInput) qtyInput.value = "";
    // Reset availability dropdown state
    const statusSelect = document.getElementById("productStatus");
    if (statusSelect) {
        statusSelect.value = "Available";
        statusSelect.disabled = false;
        statusSelect.style.background = "";
        statusSelect.style.color = "";
        statusSelect.title = "";
    }
}


function closeAddProduct() {

    const modal = document.getElementById("productModal");
    modal.classList.remove("show");
    document.body.style.overflow = "auto";
    isEditMode = false;
    document.getElementById("editProductId").value = "";
}


/* ================= ADD PRODUCT FORM (BACKEND) ================= */

document
    .getElementById("addProductForm")
    .addEventListener("submit", function (event) {

        event.preventDefault();

        const productId = document.getElementById("editProductId").value;
        const name = document.getElementById("productName").value.trim();
        const quantityLabel = (document.getElementById("productQuantityLabel") ? document.getElementById("productQuantityLabel").value.trim() : "");
        const category = document.getElementById("productCategory").value;
        const price = document.getElementById("productPrice").value;
        const stock = document.getElementById("productStock").value;
        const status = document.getElementById("productStatus").value;
        const description = (document.getElementById("productDescription") ? document.getElementById("productDescription").value.trim() : "");
        const imageInput = document.getElementById("productImage");

        if (!name || !category || !price || !stock) {
            showToast("Please fill all required fields.", "error");
            return;
        }

        const formData = new FormData();
        formData.append("name", name);
        formData.append("quantity_label", quantityLabel);
        formData.append("category", category);
        formData.append("price", price);
        formData.append("stock", stock);
        formData.append("status", status);
        formData.append("description", description);

        if (imageInput.files.length > 0) {
            formData.append("image", imageInput.files[0]);
        }

        let url = "/admin/api/products/add/";
        if (isEditMode && productId) {
            url = "/admin/api/products/" + productId + "/edit/";
        }

        fetch(url, {
            method: "POST",
            headers: {
                "X-CSRFToken": getCSRFToken()
            },
            body: formData
        })
            .then(function (response) { return response.json(); })
            .then(function (data) {

                if (data.error) {
                    showToast(data.error, "error");
                    return;
                }

                if (isEditMode && productId) {
                    // Update existing row
                    const row = document.querySelector('tr[data-product-id="' + productId + '"]');
                    if (row) {
                        const p = data.product;
                        row.setAttribute("data-quantity-label", p.quantity_label || "");
                        row.setAttribute("data-description", p.description || "");
                        const qtySubtext = p.quantity_label ? '<div style="font-size: 12px; color: #078046; font-weight: 500;">' + p.quantity_label + '</div>' : '';
                        row.cells[1].innerHTML = "<strong>" + p.name + "</strong>" + qtySubtext;
                        row.cells[2].textContent = p.category;
                        row.cells[3].textContent = "₹" + p.price;
                        row.cells[4].textContent = p.stock;

                        const statusClass = p.is_active ? "btn-available" : "btn-unavailable";
                        const statusText = p.is_active ? "● Available" : "● Unavailable";
                        row.cells[5].innerHTML = '<button type="button" class="status-toggle-btn ' + statusClass + '" onclick="toggleProductAvailability(this)" title="Click to change Availability">' + statusText + '</button>';

                        if (p.image) {
                            row.cells[0].innerHTML = '<div class="product-image"><img src="' + p.image + '" alt="' + p.name + '" style="width:40px;height:40px;object-fit:cover;border-radius:8px;"></div>';
                        }
                    }
                    showToast("Product updated successfully!");
                } else {
                    // Add new row to table
                    const table = document.getElementById("productTable");
                    const p = data.product;

                    const row = document.createElement("tr");
                    row.setAttribute("data-product-id", p.id);
                    row.setAttribute("data-quantity-label", p.quantity_label || "");
                    row.setAttribute("data-description", p.description || "");

                    const statusClass = p.is_active ? "btn-available" : "btn-unavailable";
                    const statusText = p.is_active ? "● Available" : "● Unavailable";
                    const imgHTML = p.image
                        ? '<img src="' + p.image + '" alt="' + p.name + '" style="width:40px;height:40px;object-fit:cover;border-radius:8px;">'
                        : '📦';

                    const qtySubtext = p.quantity_label ? '<div style="font-size: 12px; color: #078046; font-weight: 500;">' + p.quantity_label + '</div>' : '';

                    row.innerHTML =
                        '<td><div class="product-image">' + imgHTML + '</div></td>' +
                        '<td><strong>' + p.name + '</strong>' + qtySubtext + '</td>' +
                        '<td>' + p.category + '</td>' +
                        '<td>₹' + p.price + '</td>' +
                        '<td>' + p.stock + '</td>' +
                        '<td><button type="button" class="status-toggle-btn ' + statusClass + '" onclick="toggleProductAvailability(this)" title="Click to change Availability">' + statusText + '</button></td>' +
                        '<td>' +
                        '<button class="edit-btn" onclick="editProduct(this)">✎ Edit</button>' +
                        '<button class="delete-btn" onclick="deleteProduct(this)">🗑 Delete</button>' +
                        '</td>';

                    // Remove "No products" row if it exists
                    const emptyRow = table.querySelector('td[colspan="7"]');
                    if (emptyRow) emptyRow.closest('tr').remove();

                    table.prepend(row);

                    // Update product count
                    const productCount = document.getElementById("totalProducts");
                    if (productCount) {
                        productCount.textContent = parseInt(productCount.textContent) + 1;
                    }

                    showToast("Product added successfully!");
                }

                document.getElementById("addProductForm").reset();
                closeAddProduct();
                syncProductsFromServer(true);
                notifyProductsChanged();
            })
            .catch(function (err) {
                console.error("Error:", err);
                showToast("Something went wrong. Please try again.", "error");
            });

    });


/* ================= TOGGLE PRODUCT AVAILABILITY ================= */

function toggleProductAvailability(button) {
    const row = button.closest("tr");
    const productId = row.getAttribute("data-product-id");
    if (!productId) return;

    button.disabled = true;
    button.style.opacity = "0.6";

    fetch("/admin/api/products/" + productId + "/toggle-availability/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken(),
            "Content-Type": "application/json"
        }
    })
        .then(function (response) { return response.json(); })
        .then(function (data) {
            button.disabled = false;
            button.style.opacity = "1";

            if (data.error) {
                showToast(data.error, "error");
                return;
            }

            if (data.is_active) {
                button.className = "status-toggle-btn btn-available";
                button.innerHTML = "● Available";
            } else {
                button.className = "status-toggle-btn btn-unavailable";
                button.innerHTML = "● Unavailable";
            }

            showToast(data.message || "Product availability updated!");
            syncProductsFromServer(true);
            notifyProductsChanged();
        })
        .catch(function (err) {
            button.disabled = false;
            button.style.opacity = "1";
            console.error("Error toggling availability:", err);
            showToast("Failed to update availability.", "error");
        });
}


/* ================= DELETE PRODUCT (BACKEND) ================= */

function deleteProduct(button) {

    const row = button.closest("tr");
    const productId = row.getAttribute("data-product-id");
    const productName = row.cells[1].innerText;

    const confirmDelete = confirm(
        "Are you sure you want to delete " + productName + "?"
    );

    if (!confirmDelete) return;

    fetch("/admin/api/products/" + productId + "/delete/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken(),
            "Content-Type": "application/json"
        }
    })
        .then(function (response) { return response.json(); })
        .then(function (data) {

            if (data.error) {
                showToast(data.error, "error");
                return;
            }

            row.remove();

            const productCount = document.getElementById("totalProducts");
            if (productCount) {
                let currentCount = parseInt(productCount.textContent);
                if (currentCount > 0) {
                    productCount.textContent = currentCount - 1;
                }
            }

            showToast("Product deleted successfully!");
            syncProductsFromServer(true);
            notifyProductsChanged();
        })
        .catch(function (err) {
            console.error("Error:", err);
            showToast("Failed to delete product.", "error");
        });
}


/* ================= EDIT PRODUCT (BACKEND) ================= */

function editProduct(button) {

    const row = button.closest("tr");
    const productId = row.getAttribute("data-product-id");
    const quantityLabel = row.getAttribute("data-quantity-label") || "";
    const description = row.getAttribute("data-description") || "";

    const nameElem = row.cells[1].querySelector("strong");
    const name = nameElem ? nameElem.innerText : row.cells[1].innerText;
    const category = row.cells[2].innerText;
    const price = row.cells[3].innerText.replace("₹", "");
    const stock = row.cells[4].innerText;
    const statusText = row.cells[5].innerText.trim();

    // Open modal in edit mode
    isEditMode = true;
    document.getElementById("editProductId").value = productId;
    document.getElementById("productModalTitle").textContent = "Edit Product";
    document.getElementById("productModalSubtitle").textContent = "Update product details";
    document.querySelector("#addProductForm .save-btn").textContent = "✓ Save Changes";

    // Fill form
    document.getElementById("productName").value = name;
    if (document.getElementById("productQuantityLabel")) {
        document.getElementById("productQuantityLabel").value = quantityLabel;
    }
    if (document.getElementById("productDescription")) {
        document.getElementById("productDescription").value = description;
    }
    document.getElementById("productPrice").value = price;
    document.getElementById("productStock").value = stock;
    document.getElementById("productStatus").value = (statusText.includes("Available") || statusText.includes("Active")) ? "Available" : "Unavailable";
    // Sync availability dropdown with the loaded stock value
    autoUpdateAvailability(stock);

    // Set category dropdown
    const categorySelect = document.getElementById("productCategory");
    for (let i = 0; i < categorySelect.options.length; i++) {
        if (categorySelect.options[i].value === category) {
            categorySelect.selectedIndex = i;
            break;
        }
    }

    const modal = document.getElementById("productModal");
    modal.classList.add("show");
    document.body.style.overflow = "hidden";
}


/* ================= ORDER STATUS UPDATE (BACKEND) ================= */

function updateOrderStatus(orderId, newStatus) {

    fetch("/admin/api/orders/" + orderId + "/status/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken(),
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: newStatus })
    })
        .then(function (response) { return response.json(); })
        .then(function (data) {

            if (data.error) {
                showToast(data.error, "error");
                return;
            }

            // Update the status badge in the same row
            const row = document.querySelector('tr[data-order-id="' + orderId + '"]');
            if (row) {
                const statusCell = row.cells[5];
                const displayText = newStatus.charAt(0).toUpperCase() + newStatus.slice(1);
                statusCell.innerHTML = '<span class="status ' + newStatus + '">' + displayText + '</span>';
            }

            showToast("Order status updated to " + newStatus + "!");
        })
        .catch(function (err) {
            console.error("Error:", err);
            showToast("Failed to update order status.", "error");
        });
}


/* ================= DELETE ORDER (BACKEND) ================= */

function deleteOrder(orderId, button) {
    const row = button ? button.closest("tr") : document.querySelector('tr[data-order-id="' + orderId + '"]');
    const orderNumText = row ? row.cells[0].innerText.trim() : ("#" + orderId);

    const confirmDelete = confirm("Are you sure you want to delete order " + orderNumText + "?");
    if (!confirmDelete) return;

    if (button) {
        button.disabled = true;
        button.style.opacity = "0.5";
    }

    fetch("/admin/api/orders/" + orderId + "/delete/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken(),
            "Content-Type": "application/json"
        }
    })
        .then(function (response) { return response.json(); })
        .then(function (data) {
            if (button) {
                button.disabled = false;
                button.style.opacity = "1";
            }

            if (data.error) {
                showToast(data.error, "error");
                return;
            }

            if (row) {
                row.remove();
            }

            // Check if table is now empty
            const orderTable = document.getElementById("orderTable");
            if (orderTable && orderTable.querySelectorAll("tr").length === 0) {
                orderTable.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:2rem;color:#888;">No orders yet.</td></tr>';
            }

            showToast(data.message || "Order deleted successfully!");
        })
        .catch(function (err) {
            if (button) {
                button.disabled = false;
                button.style.opacity = "1";
            }
            console.error("Error deleting order:", err);
            showToast("Failed to delete order.", "error");
        });
}


/* ================= CATEGORY MODAL ================= */

var isCategoryEditMode = false;

function openAddCategory() {
    const modal = document.getElementById("categoryModal");
    modal.classList.add("show");
    document.body.style.overflow = "hidden";

    isCategoryEditMode = false;
    document.getElementById("editCategoryId").value = "";
    document.getElementById("categoryModalTitle").textContent = "Add New Category";
    document.getElementById("categoryModalSubtitle").textContent = "Create a new product category";
    document.getElementById("categorySaveBtn").textContent = "+ Add Category";
    document.getElementById("addCategoryForm").reset();
}

function closeAddCategory() {
    const modal = document.getElementById("categoryModal");
    modal.classList.remove("show");
    document.body.style.overflow = "auto";
    isCategoryEditMode = false;
    document.getElementById("editCategoryId").value = "";
}

function editCategory(button) {
    const row = button.closest("tr");
    const categoryId = row.getAttribute("data-category-id");
    const name = row.cells[1].innerText.trim();
    const description = row.cells[2].innerText.trim() === "—" ? "" : row.cells[2].innerText.trim();

    isCategoryEditMode = true;
    document.getElementById("editCategoryId").value = categoryId;
    document.getElementById("categoryModalTitle").textContent = "Edit Category";
    document.getElementById("categoryModalSubtitle").textContent = "Update category details";
    document.getElementById("categorySaveBtn").textContent = "✓ Save Changes";

    document.getElementById("categoryName").value = name;
    document.getElementById("categoryDescription").value = description;

    const modal = document.getElementById("categoryModal");
    modal.classList.add("show");
    document.body.style.overflow = "hidden";
}


/* ================= ADD / EDIT CATEGORY (BACKEND) ================= */

document
    .getElementById("addCategoryForm")
    .addEventListener("submit", function (event) {

        event.preventDefault();

        const categoryId = document.getElementById("editCategoryId").value;
        const name = document.getElementById("categoryName").value.trim();
        const description = document.getElementById("categoryDescription").value.trim();
        const imageInput = document.getElementById("categoryImage");

        if (!name) {
            showToast("Category name is required.", "error");
            return;
        }

        const formData = new FormData();
        formData.append("name", name);
        formData.append("description", description);
        if (imageInput.files.length > 0) {
            formData.append("image", imageInput.files[0]);
        }

        let url = "/admin/api/categories/add/";
        if (isCategoryEditMode && categoryId) {
            url = "/admin/api/categories/" + categoryId + "/edit/";
        }

        fetch(url, {
            method: "POST",
            headers: {
                "X-CSRFToken": getCSRFToken()
            },
            body: formData
        })
            .then(function (response) { return response.json(); })
            .then(function (data) {

                if (data.error) {
                    showToast(data.error, "error");
                    return;
                }

                const cat = data.category;
                const imgHTML = cat.image
                    ? '<img src="' + cat.image + '" alt="' + cat.name + '" style="width:40px;height:40px;object-fit:cover;border-radius:8px;">'
                    : '📁';

                if (isCategoryEditMode && categoryId) {
                    // Update existing row
                    const row = document.querySelector('tr[data-category-id="' + categoryId + '"]');
                    if (row) {
                        row.cells[0].innerHTML = '<div class="product-image">' + imgHTML + '</div>';
                        row.cells[1].innerHTML = "<strong>" + cat.name + "</strong>";
                        row.cells[2].textContent = cat.description || "—";
                        row.cells[3].textContent = cat.product_count;
                    }
                    showToast("Category updated successfully!");
                } else {
                    // Add new row to table
                    const table = document.getElementById("categoryTable");

                    const row = document.createElement("tr");
                    row.setAttribute("data-category-id", cat.id);
                    row.innerHTML =
                        '<td><div class="product-image">' + imgHTML + '</div></td>' +
                        '<td><strong>' + cat.name + '</strong></td>' +
                        '<td>' + (cat.description || '—') + '</td>' +
                        '<td>' + cat.product_count + '</td>' +
                        '<td>' +
                        '<button class="edit-btn" onclick="editCategory(this)">✏️ Edit</button>' +
                        '<button class="delete-btn" onclick="deleteCategory(' + cat.id + ', \'' + cat.name + '\')">🗑 Delete</button>' +
                        '</td>';

                    // Remove empty row
                    const emptyRow = table.querySelector('td[colspan="6"]');
                    if (emptyRow) emptyRow.closest('tr').remove();

                    table.appendChild(row);

                    // Also add to the product category dropdown
                    const catSelect = document.getElementById("productCategory");
                    if (catSelect) {
                        const option = document.createElement("option");
                        option.value = cat.name;
                        option.textContent = cat.name;
                        catSelect.appendChild(option);
                    }

                    showToast("Category added successfully!");
                }

                document.getElementById("addCategoryForm").reset();
                closeAddCategory();
            })
            .catch(function (err) {
                console.error("Error:", err);
                showToast("Failed to save category.", "error");
            });
    });


/* ================= DELETE CATEGORY (BACKEND) ================= */

function deleteCategory(categoryId, categoryName) {

    const confirmDelete = confirm(
        "Are you sure you want to delete the category '" + categoryName + "'?"
    );

    if (!confirmDelete) return;

    fetch("/admin/api/categories/" + categoryId + "/delete/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken(),
            "Content-Type": "application/json"
        }
    })
        .then(function (response) { return response.json(); })
        .then(function (data) {

            if (data.error) {
                showToast(data.error, "error");
                return;
            }

            const row = document.querySelector('tr[data-category-id="' + categoryId + '"]');
            if (row) row.remove();

            showToast("Category deleted!");
        })
        .catch(function (err) {
            console.error("Error:", err);
            showToast("Failed to delete category.", "error");
        });
}


/* ================= SEARCH — Products ================= */

const productSearch = document.getElementById("productSearch");

if (productSearch) {
    productSearch.addEventListener("input", function () {
        const search = this.value.toLowerCase();
        const rows = document.querySelectorAll("#productTable tr");

        rows.forEach(function (row) {
            const text = row.innerText.toLowerCase();
            row.style.display = text.includes(search) ? "" : "none";
        });
    });
}


/* ================= SEARCH & DATE FILTER — Orders ================= */

let activeOrderDateRange = "all";

function formatLocalYMD(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
}

function setOrderDatePreset(range, btn) {
    activeOrderDateRange = range;
    const picker = document.getElementById("orderDateFilter");
    if (picker) picker.value = "";

    document.querySelectorAll(".order-date-btn").forEach(function (b) {
        b.classList.remove("active");
        b.style.background = "#fff";
        b.style.color = "#374151";
        b.style.borderColor = "#d1d5db";
        b.style.fontWeight = "600";
    });
    if (btn) {
        btn.classList.add("active");
        btn.style.background = "#078046";
        btn.style.color = "#fff";
        btn.style.borderColor = "#078046";
        btn.style.fontWeight = "700";
    }
    filterAdminOrders();
}

function onOrderDatePickerChange(dateStr) {
    activeOrderDateRange = dateStr ? ("exact:" + dateStr) : "all";
    document.querySelectorAll(".order-date-btn").forEach(function (b) {
        b.classList.remove("active");
        b.style.background = "#fff";
        b.style.color = "#374151";
        b.style.borderColor = "#d1d5db";
        b.style.fontWeight = "600";
    });
    if (!dateStr) {
        const allBtn = document.querySelector('.order-date-btn[data-range="all"]');
        if (allBtn) setOrderDatePreset("all", allBtn);
        return;
    }
    filterAdminOrders();
}

function filterAdminOrders() {
    const orderSearchEl = document.getElementById("orderSearch");
    const search = orderSearchEl ? orderSearchEl.value.toLowerCase().trim() : "";
    const orderRows = document.querySelectorAll("#orderTable tr.order-data-row");
    const groupRows = document.querySelectorAll("#orderTable tr.order-date-group");

    const now = new Date();
    const todayStr = formatLocalYMD(now);
    const yest = new Date(now);
    yest.setDate(yest.getDate() - 1);
    const yestStr = formatLocalYMD(yest);
    const sevenAgo = new Date(now);
    sevenAgo.setDate(sevenAgo.getDate() - 6);
    const sevenAgoStr = formatLocalYMD(sevenAgo);

    const visibleDates = new Set();
    let visibleCount = 0;

    orderRows.forEach(function (row) {
        const rowDate = row.getAttribute("data-order-date") || "";
        const text = row.innerText.toLowerCase();

        let dateMatch = true;
        if (activeOrderDateRange === "today") {
            dateMatch = (rowDate === todayStr);
        } else if (activeOrderDateRange === "yesterday") {
            dateMatch = (rowDate === yestStr);
        } else if (activeOrderDateRange === "7days") {
            dateMatch = (rowDate >= sevenAgoStr && rowDate <= todayStr);
        } else if (activeOrderDateRange.startsWith("exact:")) {
            const targetDate = activeOrderDateRange.slice(6);
            dateMatch = (rowDate === targetDate);
        }

        const searchMatch = !search || text.includes(search);
        const show = dateMatch && searchMatch;
        row.style.display = show ? "" : "none";
        if (show) {
            visibleCount++;
            visibleDates.add(rowDate);
        }
    });

    groupRows.forEach(function (gRow) {
        const gDate = gRow.getAttribute("data-order-date") || "";
        gRow.style.display = visibleDates.has(gDate) ? "" : "none";
    });

    const badge = document.getElementById("orderCountBadge");
    if (badge) {
        badge.textContent = visibleCount + (visibleCount === 1 ? " order" : " orders");
    }

    const tbody = document.getElementById("orderTable");
    if (tbody) {
        let emptyRow = document.getElementById("orderFilterEmptyRow");
        if (visibleCount === 0 && orderRows.length > 0) {
            if (!emptyRow) {
                emptyRow = document.createElement("tr");
                emptyRow.id = "orderFilterEmptyRow";
                emptyRow.innerHTML = '<td colspan="8" style="text-align:center;padding:2rem;color:#888;">No orders found for the selected date / search.</td>';
                tbody.appendChild(emptyRow);
            }
            emptyRow.style.display = "";
        } else if (emptyRow) {
            emptyRow.style.display = "none";
        }
    }
}

const orderSearch = document.getElementById("orderSearch");

if (orderSearch) {
    orderSearch.addEventListener("input", filterAdminOrders);
}


/* ================= SEARCH — Customers ================= */

const customerSearch = document.getElementById("customerSearch");

if (customerSearch) {
    customerSearch.addEventListener("input", function () {
        const search = this.value.toLowerCase();
        const rows = document.querySelectorAll("#customerTable tr");

        rows.forEach(function (row) {
            const text = row.innerText.toLowerCase();
            row.style.display = text.includes(search) ? "" : "none";
        });
    });
}


/* ================= GLOBAL SEARCH ================= */

const globalSearch = document.getElementById("globalSearch");

if (globalSearch) {
    globalSearch.addEventListener("keypress", function (event) {
        if (event.key === "Enter") {
            const value = this.value.trim().toLowerCase();
            if (!value) return;

            // Search across all visible tables
            const allRows = document.querySelectorAll(
                "#productTable tr, #orderTable tr, #customerTable tr"
            );

            let found = false;
            allRows.forEach(function (row) {
                if (row.innerText.toLowerCase().includes(value)) {
                    found = true;
                }
            });

            if (found) {
                showToast("Found results for: " + value, "info");
            } else {
                showToast("No results found for: " + value, "error");
            }
        }
    });
}


/* ================= EDIT CUSTOMER (BACKEND) ================= */

/* ================= EDIT CUSTOMER (BACKEND) ================= */

function editCustomer(button) {
    const row = button.closest("tr");
    const customerId = row.getAttribute("data-customer-id");

    const name = row.cells[0].innerText.trim();
    const phone = row.cells[1].innerText.trim() === "—" ? "" : row.cells[1].innerText.trim();

    const roleSelectInTable = row.cells[5] ? row.cells[5].querySelector("select") : null;
    const roleText = roleSelectInTable ? roleSelectInTable.value : "Customer";

    document.getElementById("editCustomerId").value = customerId;
    document.getElementById("customerEditName").value = name;
    document.getElementById("customerEditPhone").value = phone;

    const roleSelect = document.getElementById("customerEditRole");
    if (roleSelect) {
        roleSelect.value = roleText;
    }

    const modal = document.getElementById("customerModal");
    if (modal) {
        modal.classList.add("show");
        document.body.style.overflow = "hidden";
    }
}

function closeCustomerModal() {
    const modal = document.getElementById("customerModal");
    if (modal) {
        modal.classList.remove("show");
        document.body.style.overflow = "auto";
    }
}

const editCustomerForm = document.getElementById("editCustomerForm");
if (editCustomerForm) {
    editCustomerForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const customerId = document.getElementById("editCustomerId").value;
        const name = document.getElementById("customerEditName").value.trim();
        const phone = document.getElementById("customerEditPhone").value.trim();
        const role = document.getElementById("customerEditRole") ? document.getElementById("customerEditRole").value : "Customer";

        fetch("/admin/api/customers/" + customerId + "/edit/", {
            method: "POST",
            headers: {
                "X-CSRFToken": getCSRFToken(),
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name: name, phone: phone, role: role })
        })
            .then(function (response) { return response.json(); })
            .then(function (data) {
                if (data.error) {
                    showToast(data.error, "error");
                    return;
                }
                const rows = document.querySelectorAll('tr[data-customer-id="' + customerId + '"]');
                rows.forEach(function(row) {
                    const c = data.customer;
                    if (row.cells[0]) row.cells[0].innerHTML = "<strong>" + c.name + "</strong>";
                    if (row.cells[1]) row.cells[1].textContent = c.phone || "—";

                    const roleSelect = row.cells[5] ? row.cells[5].querySelector("select") : null;
                    if (roleSelect) {
                        roleSelect.value = c.role;
                        if (c.is_staff || c.role === "Admin") {
                            roleSelect.style.background = "#e0f2fe";
                            roleSelect.style.color = "#0369a1";
                            roleSelect.style.borderColor = "#7dd3fc";
                        } else if (c.role === "Delivery Boy") {
                            roleSelect.style.background = "#fef3c7";
                            roleSelect.style.color = "#92400e";
                            roleSelect.style.borderColor = "#fcd34d";
                        } else {
                            roleSelect.style.background = "#f3f4f6";
                            roleSelect.style.color = "#374151";
                            roleSelect.style.borderColor = "#d1d5db";
                        }
                    }
                });
                closeCustomerModal();
                showToast("Account details updated successfully!");
            })
            .catch(function (err) {
                console.error("Error:", err);
                showToast("Failed to update account.", "error");
            });
    });
}


/* ================= CHANGE CUSTOMER ROLE (DIRECT SELECT DROPDOWN) ================= */

function changeCustomerRole(selectElement) {
    const row = selectElement.closest("tr");
    const customerId = row.getAttribute("data-customer-id");
    const newRole = selectElement.value;

    fetch("/admin/api/customers/" + customerId + "/edit/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken(),
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ role: newRole })
    })
        .then(function (response) { return response.json(); })
        .then(function (data) {
            if (data.error) {
                showToast(data.error, "error");
                return;
            }
            const isStaff = data.customer.is_staff;
            const role = data.customer.role;
            if (isStaff || role === "Admin") {
                selectElement.style.background = "#e0f2fe";
                selectElement.style.color = "#0369a1";
                selectElement.style.borderColor = "#7dd3fc";
            } else if (role === "Delivery Boy") {
                selectElement.style.background = "#fef3c7";
                selectElement.style.color = "#92400e";
                selectElement.style.borderColor = "#fcd34d";
            } else {
                selectElement.style.background = "#f3f4f6";
                selectElement.style.color = "#374151";
                selectElement.style.borderColor = "#d1d5db";
            }
            showToast("User role updated to " + role + "!");

            // Reload page so Delivery Boys list updates
            setTimeout(function () {
                window.location.href = window.location.pathname + "#customers";
                window.location.reload();
            }, 600);
        })
        .catch(function (err) {
            console.error("Error:", err);
            showToast("Failed to change user role.", "error");
        });
}


/* ================= TOGGLE CUSTOMER STATUS (BACKEND) ================= */

function toggleCustomerStatus(button) {
    const row = button.closest("tr");
    const customerId = row.getAttribute("data-customer-id");

    fetch("/admin/api/customers/" + customerId + "/toggle-status/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken(),
            "Content-Type": "application/json"
        }
    })
        .then(function (response) { return response.json(); })
        .then(function (data) {
            if (data.error) {
                showToast(data.error, "error");
                return;
            }
            const statusCell = row.cells[6];
            const statusClass = data.is_active ? "active-status" : "inactive-status";
            const statusText = data.is_active ? "Active" : "Inactive";
            statusCell.innerHTML = '<span class="' + statusClass + '">' + statusText + '</span>';

            button.innerHTML = data.is_active ? "⛔ Deactivate" : "✅ Activate";
            showToast(data.message);
        })
        .catch(function (err) {
            console.error("Error:", err);
            showToast("Failed to change customer status.", "error");
        });
}


/* ================= DELETE CUSTOMER (BACKEND) ================= */

function deleteCustomer(button) {
    const row = button.closest("tr");
    const customerId = row.getAttribute("data-customer-id");
    const customerName = row.cells[0].innerText.trim();

    if (row.getAttribute("data-protected") === "true") {
        showToast("Primary admin Aditya Khamkar cannot be deleted.", "error");
        return;
    }

    const confirmDelete = confirm("Are you sure you want to delete customer '" + customerName + "'?");
    if (!confirmDelete) return;

    fetch("/admin/api/customers/" + customerId + "/delete/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken(),
            "Content-Type": "application/json"
        }
    })
        .then(function (response) { return response.json(); })
        .then(function (data) {
            if (data.error) {
                showToast(data.error, "error");
                return;
            }
            row.remove();
            showToast(data.message || "Customer deleted!");
        })
        .catch(function (err) {
            console.error("Error:", err);
            showToast("Failed to delete customer.", "error");
        });
}


/* ================= CLOSE MODALS ================= */

const customerModal = document.getElementById("customerModal");
if (customerModal) {
    customerModal.addEventListener("click", function (event) {
        if (event.target === this) {
            closeCustomerModal();
        }
    });
}

document.getElementById("productModal").addEventListener("click", function (event) {
    if (event.target === this) {
        closeAddProduct();
    }
});

document.getElementById("categoryModal").addEventListener("click", function (event) {
    if (event.target === this) {
        closeAddCategory();
    }
});


/* ================= ESC KEY ================= */

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeAddProduct();
        closeAddCategory();
        closeCustomerModal();
    }
});


/* ================= ADMIN PROFILE & DROPDOWN ================= */

function toggleAdminProfileMenu(event) {
    if (event) event.stopPropagation();
    const dropdown = document.getElementById("adminProfileDropdown");
    const profileBtn = document.getElementById("adminProfileBtn");
    if (dropdown) {
        dropdown.classList.toggle("show");
    }
    if (profileBtn) {
        profileBtn.classList.toggle("active");
    }
}

// Close dropdown on outside click
document.addEventListener("click", function (e) {
    const dropdown = document.getElementById("adminProfileDropdown");
    const profileBtn = document.getElementById("adminProfileBtn");
    if (dropdown && !dropdown.contains(e.target) && (!profileBtn || !profileBtn.contains(e.target))) {
        dropdown.classList.remove("show");
        if (profileBtn) profileBtn.classList.remove("active");
    }
});

function uploadAdminAvatar(input) {
    if (!input.files || !input.files[0]) return;

    const file = input.files[0];
    const formData = new FormData();
    formData.append("avatar", file);

    const csrfToken = getCSRFToken();

    showToast("Uploading avatar photo...", "info");

    fetch("/profile/avatar/", {
        method: "POST",
        headers: {
            "X-CSRFToken": csrfToken
        },
        body: formData
    })
        .then(res => res.json())
        .then(data => {
            if (data.success && data.avatar_url) {
                const avatarCardImg = document.getElementById("adminProfileAvatarImg");
                if (avatarCardImg) avatarCardImg.src = data.avatar_url;

                const headerAvatar = document.getElementById("headerAdminAvatarImg");
                if (headerAvatar) {
                    headerAvatar.src = data.avatar_url;
                } else {
                    const avatarContainer = document.querySelector(".admin-profile .admin-avatar");
                    if (avatarContainer) {
                        avatarContainer.innerHTML = '<img src="' + data.avatar_url + '" alt="Admin Avatar" id="headerAdminAvatarImg" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">';
                    }
                }
                showToast("Profile avatar updated successfully!");
            } else {
                showToast(data.error || "Failed to update avatar.", "error");
            }
        })
        .catch(err => {
            console.error("Avatar upload error:", err);
            showToast("Error uploading avatar.", "error");
        });
}

function saveAdminProfile(event) {
    if (event) event.preventDefault();

    const firstName = document.getElementById("adminFirstName").value.trim();
    const lastName = document.getElementById("adminLastName").value.trim();
    const email = document.getElementById("adminEmail").value.trim();
    const phone = document.getElementById("adminPhone").value.trim();
    const address = document.getElementById("adminAddress").value.trim();
    const btn = document.getElementById("saveAdminProfileBtn");

    const formData = new FormData();
    formData.append("first_name", firstName);
    formData.append("last_name", lastName);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("address", address);

    if (btn) {
        btn.disabled = true;
        btn.textContent = "Saving...";
    }

    fetch("/profile/update/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken()
        },
        body: formData
    })
        .then(res => res.json())
        .then(data => {
            if (btn) {
                btn.disabled = false;
                btn.textContent = "✓ Save Profile Changes";
            }

            if (data.success) {
                const fullName = (firstName + " " + lastName).trim() || "Administrator";

                const cardName = document.getElementById("adminCardFullName");
                if (cardName) cardName.textContent = fullName;

                const headerName = document.getElementById("headerAdminName");
                if (headerName) headerName.textContent = fullName;

                const dropdownName = document.getElementById("dropdownAdminName");
                if (dropdownName) dropdownName.textContent = fullName;

                showToast("Admin profile updated successfully!");
            } else {
                showToast(data.error || "Failed to update profile.", "error");
            }
        })
        .catch(err => {
            if (btn) {
                btn.disabled = false;
                btn.textContent = "✓ Save Profile Changes";
            }
            console.error("Profile update error:", err);
            showToast("Something went wrong.", "error");
        });
}

function changeAdminPassword(event) {
    if (event) event.preventDefault();

    const currentPassword = document.getElementById("adminCurrentPassword").value;
    const newPassword = document.getElementById("adminNewPassword").value;
    const confirmPassword = document.getElementById("adminConfirmPassword").value;
    const btn = document.getElementById("changeAdminPasswordBtn");

    if (newPassword !== confirmPassword) {
        showToast("New passwords do not match!", "error");
        return;
    }

    if (newPassword.length < 6) {
        showToast("Password must be at least 6 characters long.", "error");
        return;
    }

    const formData = new FormData();
    formData.append("current_password", currentPassword);
    formData.append("new_password", newPassword);
    formData.append("confirm_password", confirmPassword);

    if (btn) {
        btn.disabled = true;
        btn.textContent = "Updating...";
    }

    fetch("/profile/change-password/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken()
        },
        body: formData
    })
        .then(res => res.json())
        .then(data => {
            if (btn) {
                btn.disabled = false;
                btn.textContent = "🔑 Update Password";
            }

            if (data.success) {
                document.getElementById("adminPasswordForm").reset();
                showToast("Password changed successfully!");
            } else {
                showToast(data.error || "Failed to change password.", "error");
            }
        })
        .catch(err => {
            if (btn) {
                btn.disabled = false;
                btn.textContent = "🔑 Update Password";
            }
            console.error("Password change error:", err);
            showToast("Something went wrong.", "error");
        });
}

/* =====================================================
   COUPONS MANAGEMENT
===================================================== */

function openAddCouponModal() {
    const modal = document.getElementById("addCouponModal");
    if (modal) modal.classList.add("active");
}

function closeAddCouponModal() {
    const modal = document.getElementById("addCouponModal");
    if (modal) modal.classList.remove("active");
    const form = document.getElementById("addCouponForm");
    if (form) form.reset();
}

function submitAddCoupon(event) {
    event.preventDefault();

    const code = document.getElementById("couponCode").value.trim().toUpperCase();
    const discountType = document.getElementById("couponDiscountType").value;
    const discountValue = document.getElementById("couponDiscountValue").value;
    const minAmount = document.getElementById("couponMinAmount").value || 0;
    const validUntil = document.getElementById("couponValidUntil").value;

    const btn = document.getElementById("couponSubmitBtn");
    if (btn) {
        btn.disabled = true;
        btn.textContent = "Creating...";
    }

    const formData = new FormData();
    formData.append("code", code);
    formData.append("discount_type", discountType);
    formData.append("discount_value", discountValue);
    formData.append("min_order_amount", minAmount);
    if (validUntil) {
        formData.append("valid_until", validUntil);
    }

    fetch("/admin/api/coupons/add/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken()
        },
        body: formData
    })
        .then(res => res.json())
        .then(data => {
            if (btn) {
                btn.disabled = false;
                btn.textContent = "+ Create Coupon";
            }

            if (data.error) {
                showToast(data.error, "error");
                return;
            }

            if (data.success) {
                closeAddCouponModal();
                showToast(`🎟️ Coupon '${data.coupon.code}' created successfully!`);

                const table = document.getElementById("couponTable");
                const c = data.coupon;
                const discountLabel = c.discount_type === "Percentage (%)"
                    ? `${parseFloat(c.discount_value).toFixed(0)}% OFF`
                    : `₹${c.discount_value} OFF`;

                const row = document.createElement("tr");
                row.setAttribute("data-coupon-id", c.id);
                row.innerHTML = `
                <td>
                    <span class="badge-pill" style="background:#e8f5e9; color:#078046; font-size:14px; font-weight:700; padding:6px 12px; font-family:monospace; border:1px dashed #078046;">
                        🎟️ ${c.code}
                    </span>
                </td>
                <td><strong style="color:#0f172a;">${discountLabel}</strong></td>
                <td>₹${c.min_order_amount}</td>
                <td>${c.valid_until}</td>
                <td>${c.used_count} times</td>
                <td>
                    <button type="button" class="status-toggle-btn btn-available" onclick="toggleCouponStatus(this, ${c.id})" title="Click to toggle status">
                        ● Active
                    </button>
                </td>
                <td>
                    <button class="delete-btn" onclick="deleteCoupon(this, ${c.id})">🗑 Delete</button>
                </td>
            `;

                const emptyRow = table.querySelector('td[colspan="7"]');
                if (emptyRow) emptyRow.closest('tr').remove();

                table.prepend(row);
            }
        })
        .catch(err => {
            if (btn) {
                btn.disabled = false;
                btn.textContent = "+ Create Coupon";
            }
            showToast("Error creating coupon.", "error");
        });
}

function toggleCouponStatus(btn, couponId) {
    fetch(`/admin/api/coupons/${couponId}/toggle-status/`, {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken()
        }
    })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                if (data.is_active) {
                    btn.className = "status-toggle-btn btn-available";
                    btn.textContent = "● Active";
                } else {
                    btn.className = "status-toggle-btn btn-unavailable";
                    btn.textContent = "● Inactive";
                }
                showToast("Coupon status updated!");
            } else {
                showToast(data.error || "Failed to update coupon status.", "error");
            }
        })
        .catch(err => {
            showToast("Error toggling coupon status.", "error");
        });
}

function deleteCoupon(btn, couponId) {
    if (!confirm("Are you sure you want to delete this coupon?")) return;

    fetch(`/admin/api/coupons/${couponId}/delete/`, {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken()
        }
    })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                const row = btn.closest("tr");
                if (row) row.remove();
                showToast("Coupon deleted successfully!");
            } else {
                showToast(data.error || "Failed to delete coupon.", "error");
            }
        })
        .catch(err => {
            showToast("Error deleting coupon.", "error");
        });
}

/* =====================================================
   STORE SETTINGS MANAGEMENT
===================================================== */

function saveStoreSettings(event) {
    event.preventDefault();

    const btn = document.getElementById("btnSaveStoreSettings");
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = "<span>Saving...</span>";
    }

    const formData = new FormData();
    formData.append("store_name", document.getElementById("settingStoreName").value.trim());
    formData.append("contact_phone", document.getElementById("settingContactPhone").value.trim());
    formData.append("contact_email", document.getElementById("settingContactEmail").value.trim());
    formData.append("operating_hours", document.getElementById("settingOperatingHours").value.trim());
    formData.append("store_address", document.getElementById("settingStoreAddress").value.trim());

    formData.append("free_delivery_threshold", document.getElementById("settingFreeDeliveryThreshold").value);
    formData.append("standard_delivery_charge", document.getElementById("settingStandardDelivery").value);
    formData.append("packaging_charge", document.getElementById("settingPackagingCharge").value);

    formData.append("store_open", document.getElementById("settingStoreOpen").checked ? "true" : "false");
    formData.append("enable_cod", document.getElementById("settingEnableCOD").checked ? "true" : "false");
    formData.append("enable_online", document.getElementById("settingEnableOnline").checked ? "true" : "false");
    formData.append("show_announcement", document.getElementById("settingShowAnnouncement").checked ? "true" : "false");
    formData.append("announcement_text", document.getElementById("settingAnnouncementText").value.trim());

    fetch("/admin/api/settings/update/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken()
        },
        body: formData
    })
        .then(res => res.json())
        .then(data => {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = "<span>💾 Save Store Settings</span>";
            }

            if (data.success) {
                showToast("✅ " + (data.message || "Settings saved successfully!"));
            } else {
                showToast(data.error || "Failed to update settings.", "error");
            }
        })
        .catch(err => {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = "<span>💾 Save Store Settings</span>";
            }
            showToast("Network error saving settings.", "error");
        });
}


/* ================= DELIVERY BOYS MANAGEMENT ================= */

function openAddDeliveryBoy() {
    const modal = document.getElementById("deliveryBoyModal");
    if (!modal) return;

    document.getElementById("editDeliveryBoyId").value = "";
    document.getElementById("deliveryBoyModalTitle").textContent = "Add New Delivery Boy";
    document.getElementById("deliveryBoyModalSubtitle").textContent = "Create a new delivery partner account";
    document.getElementById("deliveryBoySaveBtn").textContent = "+ Add Delivery Boy";
    document.getElementById("deliveryBoyPasswordHint").textContent = "(Required)";
    document.getElementById("deliveryBoyPassword").required = true;
    document.getElementById("addDeliveryBoyForm").reset();

    modal.classList.add("show");
    document.body.style.overflow = "hidden";
}

function closeDeliveryBoyModal() {
    const modal = document.getElementById("deliveryBoyModal");
    if (modal) {
        modal.classList.remove("show");
        document.body.style.overflow = "auto";
    }
}

function editDeliveryBoy(button) {
    const row = button.closest("tr");
    const boyId = row.getAttribute("data-boy-id");
    const username = row.getAttribute("data-username") || "";
    const name = row.getAttribute("data-name") || "";
    const email = row.getAttribute("data-email") || "";
    const phone = row.getAttribute("data-phone") || "";
    const address = row.getAttribute("data-address") || "";
    const isActive = row.getAttribute("data-active") === "true";

    document.getElementById("editDeliveryBoyId").value = boyId;
    document.getElementById("deliveryBoyModalTitle").textContent = "Edit Delivery Boy";
    document.getElementById("deliveryBoyModalSubtitle").textContent = "Update delivery partner details";
    document.getElementById("deliveryBoySaveBtn").textContent = "✓ Save Changes";
    document.getElementById("deliveryBoyPasswordHint").textContent = "(Leave blank to keep current)";
    document.getElementById("deliveryBoyPassword").required = false;

    document.getElementById("deliveryBoyName").value = name;
    document.getElementById("deliveryBoyUsername").value = username;
    document.getElementById("deliveryBoyEmail").value = email;
    document.getElementById("deliveryBoyPhone").value = phone;
    document.getElementById("deliveryBoyAddress").value = address;
    document.getElementById("deliveryBoyPassword").value = "";
    document.getElementById("deliveryBoyStatus").value = isActive ? "true" : "false";

    const modal = document.getElementById("deliveryBoyModal");
    if (modal) {
        modal.classList.add("show");
        document.body.style.overflow = "hidden";
    }
}

const addDeliveryBoyForm = document.getElementById("addDeliveryBoyForm");
if (addDeliveryBoyForm) {
    addDeliveryBoyForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const boyId = document.getElementById("editDeliveryBoyId").value;
        const name = document.getElementById("deliveryBoyName").value.trim();
        const username = document.getElementById("deliveryBoyUsername").value.trim();
        const email = document.getElementById("deliveryBoyEmail").value.trim();
        const phone = document.getElementById("deliveryBoyPhone").value.trim();
        const address = document.getElementById("deliveryBoyAddress").value.trim();
        const password = document.getElementById("deliveryBoyPassword").value.trim();
        const isActive = document.getElementById("deliveryBoyStatus").value === "true";

        const url = boyId ? "/admin/api/delivery-boys/" + boyId + "/edit/" : "/admin/api/delivery-boys/add/";

        const payload = {
            name: name,
            username: username,
            email: email,
            phone: phone,
            address: address,
            password: password,
            is_active: isActive
        };

        fetch(url, {
            method: "POST",
            headers: {
                "X-CSRFToken": getCSRFToken(),
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        })
            .then(res => res.json())
            .then(data => {
                if (data.error) {
                    showToast(data.error, "error");
                    return;
                }

                closeDeliveryBoyModal();
                showToast(data.message || "Delivery boy saved successfully!");

                setTimeout(() => {
                    window.location.reload();
                }, 500);
            })
            .catch(err => {
                console.error("Error saving delivery boy:", err);
                showToast("Failed to save delivery boy.", "error");
            });
    });
}

function toggleDeliveryBoyStatus(button) {
    const row = button.closest("tr");
    const boyId = row.getAttribute("data-boy-id");

    fetch("/admin/api/delivery-boys/" + boyId + "/toggle-status/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken(),
            "Content-Type": "application/json"
        }
    })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                showToast(data.error, "error");
                return;
            }

            row.setAttribute("data-active", data.is_active ? "true" : "false");
            const statusCell = row.cells[6];
            if (statusCell) {
                const statusClass = data.is_active ? "active-status" : "inactive-status";
                const statusText = data.is_active ? "Active" : "Inactive";
                statusCell.innerHTML = '<span class="' + statusClass + '">' + statusText + '</span>';
            }

            button.innerHTML = data.is_active ? "⛔ Deactivate" : "✅ Activate";
            showToast(data.message);
        })
        .catch(err => {
            console.error("Status toggle error:", err);
            showToast("Failed to change status.", "error");
        });
}

function deleteDeliveryBoy(button) {
    const row = button.closest("tr");
    const boyId = row.getAttribute("data-boy-id");
    const name = row.getAttribute("data-name") || "this delivery boy";

    if (!confirm("Are you sure you want to delete delivery boy '" + name + "'?")) return;

    fetch("/admin/api/delivery-boys/" + boyId + "/delete/", {
        method: "POST",
        headers: {
            "X-CSRFToken": getCSRFToken(),
            "Content-Type": "application/json"
        }
    })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                showToast(data.error, "error");
                return;
            }
            row.remove();
            showToast(data.message || "Delivery boy deleted!");
        })
        .catch(err => {
            console.error("Delete error:", err);
            showToast("Failed to delete delivery boy.", "error");
        });
}

// Delivery Boy Search Filter Listener
const deliveryBoySearch = document.getElementById("deliveryBoySearch");
if (deliveryBoySearch) {
    deliveryBoySearch.addEventListener("input", function () {
        const query = this.value.toLowerCase().trim();
        const rows = document.querySelectorAll("#deliveryBoyTable tr[data-boy-id]");

        rows.forEach(row => {
            const text = row.innerText.toLowerCase();
            row.style.display = text.includes(query) ? "" : "none";
        });
    });
}

// Close Delivery Boy Modal on Backdrop click & ESC key
const deliveryBoyModalEl = document.getElementById("deliveryBoyModal");
if (deliveryBoyModalEl) {
    deliveryBoyModalEl.addEventListener("click", function (event) {
        if (event.target === this) {
            closeDeliveryBoyModal();
        }
    });
}
/* ================= DELIVERY BOY SALES MODAL ================= */

function viewDeliveryBoySales(button) {
    const row = button.closest("tr");
    const boyId = row.getAttribute("data-boy-id");
    const boyName = row.getAttribute("data-name") || "Delivery Partner";

    document.getElementById("salesModalTitle").textContent = "📊 " + boyName + " — Sales Report";
    document.getElementById("salesModalSubtitle").textContent = "Loading data...";
    document.getElementById("salesTotalOrders").textContent = "—";
    document.getElementById("salesGrandTotal").textContent = "—";
    document.getElementById("salesTotalProducts").textContent = "—";
    document.getElementById("salesProductTable").innerHTML =
        '<tr><td colspan="3" style="text-align:center;color:#aaa;padding:1rem;">Loading...</td></tr>';
    document.getElementById("salesOrderTable").innerHTML =
        '<tr><td colspan="6" style="text-align:center;color:#aaa;padding:1rem;">Loading...</td></tr>';

    const modal = document.getElementById("deliveryBoySalesModal");
    modal.classList.add("show");
    document.body.style.overflow = "hidden";

    fetch("/admin/api/delivery-boys/" + boyId + "/sales/", {
        headers: { "X-CSRFToken": getCSRFToken() }
    })
    .then(function (r) { return r.json(); })
    .then(function (data) {
        if (data.error) { showToast(data.error, "error"); closeDeliveryBoySalesModal(); return; }

        const s = data.summary;
        document.getElementById("salesModalSubtitle").textContent =
            "@" + data.boy.username + (data.boy.phone ? " · " + data.boy.phone : "");
        document.getElementById("salesTotalOrders").textContent = s.total_orders;
        document.getElementById("salesGrandTotal").textContent = "₹" + s.grand_total.toLocaleString("en-IN");
        document.getElementById("salesTotalProducts").textContent = s.products.length;

        if (s.products.length === 0) {
            document.getElementById("salesProductTable").innerHTML =
                '<tr><td colspan="3" style="text-align:center;color:#aaa;padding:1rem;">No products sold yet.</td></tr>';
        } else {
            document.getElementById("salesProductTable").innerHTML = s.products.map(function (p) {
                return '<tr><td><strong>' + p.name + '</strong></td><td style="text-align:center;">' + p.qty +
                    '</td><td style="text-align:right;font-weight:700;color:#078046;">₹' +
                    p.revenue.toLocaleString("en-IN") + '</td></tr>';
            }).join("");
        }

        if (data.orders.length === 0) {
            document.getElementById("salesOrderTable").innerHTML =
                '<tr><td colspan="6" style="text-align:center;color:#aaa;padding:1rem;">No orders delivered yet.</td></tr>';
        } else {
            document.getElementById("salesOrderTable").innerHTML = data.orders.map(function (o) {
                const itemsList = o.items.map(function (i) { return i.qty + "x " + i.name; }).join(", ");
                return '<tr>' +
                    '<td><code style="background:#f3f4f6;padding:2px 6px;border-radius:4px;">#' + o.order_id + '</code></td>' +
                    '<td>' + o.customer + '</td>' +
                    '<td style="font-size:0.82rem;color:#6b7280;">' + itemsList + '</td>' +
                    '<td style="text-align:right;font-weight:700;color:#078046;">₹' + o.total.toLocaleString("en-IN") + '</td>' +
                    '<td><span style="font-size:0.8rem;background:#e0f2fe;color:#0369a1;padding:2px 8px;border-radius:999px;">' + o.payment + '</span></td>' +
                    '<td style="font-size:0.8rem;color:#6b7280;">' + o.delivered_at + '</td></tr>';
            }).join("");
        }
    })
    .catch(function (err) {
        console.error("Sales fetch error:", err);
        showToast("Failed to load sales data.", "error");
        closeDeliveryBoySalesModal();
    });
}

function closeDeliveryBoySalesModal() {
    const modal = document.getElementById("deliveryBoySalesModal");
    if (modal) { modal.classList.remove("show"); document.body.style.overflow = ""; }
}

const salesModalEl = document.getElementById("deliveryBoySalesModal");
if (salesModalEl) {
    salesModalEl.addEventListener("click", function (event) {
        if (event.target === this) { closeDeliveryBoySalesModal(); }
    });
}


/* ================= REAL-TIME PRODUCT SYNC ACROSS ADMINS ================= */

let lastProductsSignature = null;
let productSyncInFlight = false;
const productSyncChannel = (typeof BroadcastChannel !== "undefined") ? new BroadcastChannel("dairy_products_sync") : null;

function notifyProductsChanged() {
    if (productSyncChannel) {
        productSyncChannel.postMessage({ type: "products_updated", ts: Date.now() });
    }
}

if (productSyncChannel) {
    productSyncChannel.onmessage = function (event) {
        if (event.data && event.data.type === "products_updated") {
            syncProductsFromServer(true);
        }
    };
}

function escapeHtml(str) {
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function buildProductRowHTML(p) {
    const statusClass = p.is_active ? "btn-available" : "btn-unavailable";
    const statusText = p.is_active ? "● Available" : "● Unavailable";
    const imgHTML = p.image
        ? '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '" style="width:40px;height:40px;object-fit:cover;border-radius:8px;">'
        : "📦";
    const qtySubtext = p.quantity_label
        ? '<div style="font-size: 12px; color: #078046; font-weight: 500;">' + escapeHtml(p.quantity_label) + '</div>'
        : "";

    return (
        '<td><div class="product-image">' + imgHTML + '</div></td>' +
        '<td><strong>' + escapeHtml(p.name) + '</strong>' + qtySubtext + '</td>' +
        '<td>' + escapeHtml(p.category) + '</td>' +
        '<td>₹' + escapeHtml(p.price) + '</td>' +
        '<td>' + escapeHtml(p.stock) + '</td>' +
        '<td><button type="button" class="status-toggle-btn ' + statusClass + '" onclick="toggleProductAvailability(this)" title="Click to change Availability">' + statusText + '</button></td>' +
        '<td>' +
        '<button class="edit-btn" onclick="editProduct(this)">✎ Edit</button>' +
        '<button class="delete-btn" onclick="deleteProduct(this)">🗑 Delete</button>' +
        '</td>'
    );
}

function renderSyncedProducts(products) {
    const table = document.getElementById("productTable");
    if (!table) return;

    if (!products || products.length === 0) {
        table.innerHTML =
            '<tr><td colspan="7" style="text-align:center;padding:2rem;color:#888;">' +
            'No products found. Add your first product!</td></tr>';
    } else {
        table.innerHTML = products.map(function (p) {
            return '<tr data-product-id="' + escapeHtml(p.id) + '" data-quantity-label="' + escapeHtml(p.quantity_label || "") + '" data-description="' + escapeHtml(p.description || "") + '">' +
                buildProductRowHTML(p) +
                '</tr>';
        }).join("");
    }

    const productCount = document.getElementById("totalProducts");
    if (productCount) {
        productCount.textContent = products ? products.length : 0;
    }

    // Re-apply active product search filter if any
    const searchInput = document.getElementById("productSearch");
    if (searchInput && searchInput.value.trim() !== "") {
        const search = searchInput.value.toLowerCase();
        table.querySelectorAll("tr").forEach(function (row) {
            const text = row.innerText.toLowerCase();
            row.style.display = text.includes(search) ? "" : "none";
        });
    }
}

function syncProductsFromServer(forceUpdate) {
    const table = document.getElementById("productTable");
    if (!table) return;
    if (productSyncInFlight) return;

    productSyncInFlight = true;
    fetch("/admin/api/products/", {
        method: "GET",
        cache: "no-store",
        headers: {
            "X-Requested-With": "XMLHttpRequest"
        }
    })
        .then(function (response) {
            if (!response.ok) throw new Error("Failed to sync products");
            return response.json();
        })
        .then(function (data) {
            if (!data || !Array.isArray(data.products)) return;
            const signature = JSON.stringify(data.products);
            if (forceUpdate || signature !== lastProductsSignature) {
                lastProductsSignature = signature;
                renderSyncedProducts(data.products);
            }
        })
        .catch(function (err) {
            console.error("Product sync error:", err);
        })
        .finally(function () {
            productSyncInFlight = false;
        });
}

document.addEventListener("DOMContentLoaded", function () {
    // Capture initial state and start polling so changes by another admin appear automatically
    syncProductsFromServer(false);
    syncAdminLiveOverview();
    setInterval(function () {
        if (document.visibilityState === "visible") {
            syncProductsFromServer(false);
            syncAdminLiveOverview();
        }
    }, 3000);
});

window.addEventListener("focus", function () {
    syncProductsFromServer(false);
    syncAdminLiveOverview();
});

document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") {
        syncProductsFromServer(false);
        syncAdminLiveOverview();
    }
});


/* ================= REAL-TIME ORDERS, CUSTOMERS & DASHBOARD SYNC ================= */

let lastOrdersSignature = null;
let lastOrderCount = null;
let lastCustomersSignature = null;
let adminOverviewSyncInFlight = false;

function renderSyncedOrders(orders) {
    const tbody = document.getElementById("orderTable");
    if (!tbody) return;

    if (!orders || orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:2rem;color:#888;">No orders yet.</td></tr>';
        filterAdminOrders();
        return;
    }

    let html = "";
    let lastDate = null;

    orders.forEach(function (o) {
        if (o.date_ymd && o.date_ymd !== lastDate) {
            lastDate = o.date_ymd;
            html +=
                '<tr class="order-date-group" data-order-date="' + escapeHtml(o.date_ymd) + '">' +
                '<td colspan="8" style="background:#f0fdf4; color:#065f46; font-weight:800; font-size:13px; padding:10px 14px; border-top:2px solid #bbf7d0; border-bottom:1px solid #bbf7d0;">' +
                '📅 ' + escapeHtml(o.date_label || o.date_short || o.date_ymd) +
                '</td></tr>';
        }

        const itemsHtml = (o.items && o.items.length > 0)
            ? o.items.map(function (it) { return escapeHtml(it.product_name) + " × " + escapeHtml(it.quantity); }).join("<br>")
            : '<span style="color: #888;">No items</span>';

        html +=
            '<tr class="order-data-row" data-order-id="' + escapeHtml(o.id) + '" data-order-date="' + escapeHtml(o.date_ymd || "") + '">' +
            '<td><strong>#' + escapeHtml(o.order_id) + '</strong></td>' +
            '<td>' + escapeHtml(o.customer) + '</td>' +
            '<td>' + itemsHtml + '</td>' +
            '<td>₹' + escapeHtml(o.total_amount) + '</td>' +
            '<td>' + escapeHtml(o.payment_method) + '</td>' +
            '<td><span class="status ' + escapeHtml(o.status) + '">' + escapeHtml(o.status_display || o.status) + '</span></td>' +
            '<td>' + escapeHtml(o.date_short || "") + '<br><small style="color:#075334; font-weight:700;">' + escapeHtml(o.slot_display || "") + '</small></td>' +
            '<td><div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">' +
            '<select class="status-select" onchange="updateOrderStatus(' + Number(o.id) + ', this.value)">' +
            '<option value="pending"' + (o.status === "pending" ? " selected" : "") + '>Order Placed</option>' +
            '<option value="confirmed"' + (o.status === "confirmed" ? " selected" : "") + '>Confirmed &amp; Packing</option>' +
            '<option value="out_for_delivery"' + (o.status === "out_for_delivery" ? " selected" : "") + '>Out for Delivery</option>' +
            '<option value="delivered"' + (o.status === "delivered" ? " selected" : "") + '>Delivered</option>' +
            '<option value="cancelled"' + (o.status === "cancelled" ? " selected" : "") + '>Cancelled</option>' +
            '</select>' +
            '<a href="/orders/' + encodeURIComponent(o.order_id) + '/invoice/" target="_blank" style="padding:5px 8px; border-radius:6px; background:#e8f5ee; color:#075334; font-weight:700; font-size:12px; text-decoration:none; display:inline-flex; align-items:center; gap:4px;" title="Print Bill / Invoice">📄 Bill</a>' +
            '<button type="button" class="delete-btn" onclick="deleteOrder(' + Number(o.id) + ', this)" title="Delete Order">🗑 Delete</button>' +
            '</div></td>' +
            '</tr>';
    });

    tbody.innerHTML = html;
    filterAdminOrders();
}

function renderSyncedCustomers(customers) {
    const tbody = document.getElementById("customerTable");
    if (!tbody) return;

    if (!customers || customers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:2rem;color:#888;">No customers registered yet.</td></tr>';
        return;
    }

    tbody.innerHTML = customers.map(function (c) {
        const isProtected = String(c.email || "").trim().toLowerCase() === "khamkaraditya65@gmail.com";
        let roleCellHtml = "";
        if (isProtected) {
            roleCellHtml = '<span style="display:inline-block;padding:5px 10px;border-radius:6px;font-weight:600;font-size:0.85rem;background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;">🛡️ Admin (Protected)</span>';
        } else {
            let styleStr = "padding:5px 10px;border-radius:6px;font-weight:600;font-size:0.85rem;cursor:pointer;outline:none;";
            if (c.is_staff) styleStr += "background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;";
            else if (c.raw_role === "delivery_boy") styleStr += "background:#fef3c7;color:#92400e;border:1px solid #fcd34d;";
            else styleStr += "background:#f3f4f6;color:#374151;border:1px solid #d1d5db;";

            roleCellHtml =
                '<select class="role-select" onchange="changeCustomerRole(this)" style="' + styleStr + '">' +
                '<option value="Customer"' + (!c.is_staff && c.raw_role !== "delivery_boy" ? " selected" : "") + '>👤 Customer</option>' +
                '<option value="Delivery Boy"' + (c.raw_role === "delivery_boy" ? " selected" : "") + '>🛵 Delivery Boy</option>' +
                '<option value="Admin"' + (c.is_staff ? " selected" : "") + '>🛡️ Admin</option>' +
                '</select>';
        }

        const statusHtml = c.is_active
            ? '<span class="active-status">Active</span>'
            : '<span class="inactive-status">Inactive</span>';

        const actionsHtml = isProtected
            ? '<button class="edit-btn" onclick="editCustomer(this)">✏️ Edit</button>' +
              '<span style="display:inline-block;padding:6px 10px;border-radius:6px;background:#dcfce7;color:#166534;font-size:0.8rem;font-weight:600;">🔒 Protected</span>'
            : '<button class="edit-btn" onclick="editCustomer(this)">✏️ Edit</button>' +
              '<button class="edit-btn" style="background:#4b5563;" onclick="toggleCustomerStatus(this)">' + (c.is_active ? "⛔ Deactivate" : "✅ Activate") + '</button>' +
              '<button class="delete-btn" onclick="deleteCustomer(this)">🗑 Delete</button>';

        return (
            '<tr data-customer-id="' + escapeHtml(c.id) + '"' + (isProtected ? ' data-protected="true"' : '') + '>' +
            '<td><strong>' + escapeHtml(c.name) + '</strong></td>' +
            '<td>' + escapeHtml(c.phone || "—") + '</td>' +
            '<td>' + escapeHtml(c.date_joined || "") + '</td>' +
            '<td>' + escapeHtml(c.order_count) + '</td>' +
            '<td>₹' + escapeHtml(c.total_spent || "0") + '</td>' +
            '<td>' + roleCellHtml + '</td>' +
            '<td>' + statusHtml + '</td>' +
            '<td>' + actionsHtml + '</td>' +
            '</tr>'
        );
    }).join("");

    const customerSearchInput = document.getElementById("customerSearch");
    if (customerSearchInput && customerSearchInput.value.trim() !== "") {
        const search = customerSearchInput.value.toLowerCase();
        tbody.querySelectorAll("tr").forEach(function (row) {
            row.style.display = row.innerText.toLowerCase().includes(search) ? "" : "none";
        });
    }
}

function syncAdminLiveOverview() {
    if (adminOverviewSyncInFlight) return;
    if (!document.getElementById("orderTable") && !document.getElementById("customerTable")) return;

    adminOverviewSyncInFlight = true;
    Promise.all([
        fetch("/admin/api/dashboard/", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }),
        fetch("/admin/api/orders/", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }),
        fetch("/admin/api/customers/", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; })
    ])
        .then(function (results) {
            const dash = results[0];
            const ordersData = results[1];
            const customersData = results[2];

            if (dash) {
                const elOrders = document.getElementById("totalOrders");
                const elSales = document.getElementById("totalSales");
                const elCust = document.getElementById("totalCustomers");
                const elHeading = document.getElementById("allCustomersHeading");
                if (elOrders) elOrders.textContent = dash.total_orders;
                if (elSales) elSales.textContent = "₹" + dash.total_sales;
                if (elCust) elCust.textContent = dash.total_customers;
                if (elHeading) elHeading.textContent = "All Customers (" + dash.total_customers + ")";
            }

            if (ordersData && Array.isArray(ordersData.orders)) {
                const sig = JSON.stringify(ordersData.orders);
                if (lastOrdersSignature !== null && sig !== lastOrdersSignature) {
                    if (lastOrderCount !== null && ordersData.orders.length > lastOrderCount) {
                        showToast("🔔 New order received!", "info");
                    }
                    renderSyncedOrders(ordersData.orders);
                }
                lastOrdersSignature = sig;
                lastOrderCount = ordersData.orders.length;
            }

            if (customersData && Array.isArray(customersData.customers)) {
                const csig = JSON.stringify(customersData.customers);
                if (lastCustomersSignature !== null && csig !== lastCustomersSignature) {
                    renderSyncedCustomers(customersData.customers);
                }
                lastCustomersSignature = csig;
            }
        })
        .catch(function (err) {
            console.error("Admin live sync error:", err);
        })
        .finally(function () {
            adminOverviewSyncInFlight = false;
        });
}
