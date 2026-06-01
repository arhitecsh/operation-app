import { DOM } from "./dom.js";
import { StorageService } from "./storage.js";
import { getAmount, getDateTime } from "./utils.js";

export class OperationApp {
    constructor() {
        this.dom = new DOM();
        this.storage = new StorageService();
        this.operations = this.storage.get();

        this.form = this.dom.query("#operationForm");
        this.titleInput = this.dom.query("#titleInput");
        this.amountInput = this.dom.query("#amountInput");
        this.typeSelect = this.dom.query("#typeSelect");
        this.categorySelect = this.dom.query("#categorySelect");
        this.dateInput = this.dom.query("#dateInput");

        this.operationsContainer = this.dom.query("#transactionsList");
        this.template = this.dom.query("#transactionTemplate");
        this.editModalTemplate = this.dom.query("#editModalTemplate");
        this.emptyState = this.dom.query("#emptyState");

        this.typeFilter = this.dom.query("#typeFilter");
        this.categoryFilter = this.dom.query("#categoryFilter");
        this.sortSelect = this.dom.query("#sortSelect");

        this.balanceValue = this.dom.query("#balanceValue");
        this.incomeValue = this.dom.query("#incomeValue");
        this.expenseValue = this.dom.query("#expenseValue");

        this.bindEvents();
        this.applyFilters();
    }

    createOperation() {
        return {
            id: Date.now(),
            name: this.titleInput.value.trim(),
            amount: Number(this.amountInput.value),
            type: this.typeSelect.value,
            category: this.categorySelect.value,
            date: this.dateInput.value
        };
    }

    addOperation() {
        const operation = this.createOperation();

        this.operations.push(operation);
        this.storage.set(this.operations);
        this.form.reset();
        this.applyFilters();
    }

    deleteOperation(id) {
        this.operations = this.operations.filter((operation) => {
            return String(operation.id) !== String(id);
        });

        this.storage.set(this.operations);
        this.applyFilters();
    }

    editOperation(id) {
        const operation = this.operations.find((item) => {
            return String(item.id) === String(id);
        });

        if (!operation) {
            return;
        }

        const modal = this.editModalTemplate.content.cloneNode(true);
        const overlay = modal.querySelector(".edit-modal-overlay");
        const form = modal.querySelector("#editOperationForm");
        const closeBtns = modal.querySelectorAll("[data-modal-close]");

        const titleInput = modal.querySelector("#editTitleInput");
        const amountInput = modal.querySelector("#editAmountInput");
        const typeSelect = modal.querySelector("#editTypeSelect");
        const categorySelect = modal.querySelector("#editCategorySelect");
        const dateInput = modal.querySelector("#editDateInput");

        titleInput.value = operation.name;
        amountInput.value = operation.amount;
        typeSelect.value = operation.type;
        categorySelect.value = operation.category;
        dateInput.value = operation.date;

        form.addEventListener("submit", (event) => {
            event.preventDefault();

            operation.name = titleInput.value.trim();
            operation.amount = Number(amountInput.value);
            operation.type = typeSelect.value;
            operation.category = categorySelect.value;
            operation.date = dateInput.value;

            this.storage.set(this.operations);
            this.applyFilters();
            overlay.remove();
        });

        closeBtns.forEach((btn) => {
            btn.addEventListener("click", () => {
                overlay.remove();
            });
        });

        overlay.addEventListener("click", (event) => {
            if (event.target === overlay) {
                overlay.remove();
            }
        });

        document.body.appendChild(modal);
    }

    applyFilters() {
        let filteredOperations = [...this.operations];

        const type = this.typeFilter.value;
        const category = this.categoryFilter.value;
        const sort = this.sortSelect.value;

        if (type !== "all") {
            filteredOperations = filteredOperations.filter((operation) => {
                return operation.type === type;
            });
        }

        if (category !== "all") {
            filteredOperations = filteredOperations.filter((operation) => {
                return operation.category === category;
            });
        }

        if (sort === "amountAsc") {
            filteredOperations.sort((a, b) => getAmount(a) - getAmount(b));
        }

        if (sort === "amountDesc") {
            filteredOperations.sort((a, b) => getAmount(b) - getAmount(a));
        }

        if (sort === "oldest") {
            filteredOperations.sort((a, b) => getDateTime(a) - getDateTime(b));
        }

        if (sort === "newest") {
            filteredOperations.sort((a, b) => getDateTime(b) - getDateTime(a));
        }

        this.render(filteredOperations);
    }

    bindEvents() {
        this.form.addEventListener("submit", (event) => {
            event.preventDefault();
            this.addOperation();
        });

        this.operationsContainer.addEventListener("click", (event) => {
            const transaction = event.target.closest(".transaction");

            if (!transaction) {
                return;
            }

            const id = transaction.dataset.id;

            if (event.target.closest(".button--edit")) {
                this.editOperation(id);
                return;
            }

            if (event.target.closest(".button--delete")) {
                this.deleteOperation(id);
            }
        });

        this.typeFilter.addEventListener("change", () => {
            this.applyFilters();
        });

        this.categoryFilter.addEventListener("change", () => {
            this.applyFilters();
        });

        this.sortSelect.addEventListener("change", () => {
            this.applyFilters();
        });
    }

    totalCount() {
        const totals = this.operations.reduce((acc, operation) => {
            const amount = getAmount(operation);

            if (operation.type === "income") {
                acc.income += amount;
            }

            if (operation.type === "expense") {
                acc.expense += amount;
            }

            return acc;
        }, {
            income: 0,
            expense: 0
        });

        const balance = totals.income - totals.expense;

        this.balanceValue.textContent = `${balance} ₽`;
        this.incomeValue.textContent = `${totals.income} ₽`;
        this.expenseValue.textContent = `${totals.expense} ₽`;
    }

    render(list = this.operations) {
        this.operationsContainer.innerHTML = "";
        this.emptyState.style.display = list.length === 0 ? "block" : "none";

        list.forEach((operation) => {
            const template = this.template.content.cloneNode(true);

            template.querySelector("[data-id]").dataset.id = operation.id;
            template.querySelector(".transaction__title").textContent = operation.name;
            template.querySelector(".transaction__category").textContent = operation.category;
            template.querySelector(".transaction__date").textContent = operation.date;
            template.querySelector(".transaction__amount").textContent = `${operation.amount} ₽`;

            this.operationsContainer.appendChild(template);
        });

        this.totalCount();
    }
}
