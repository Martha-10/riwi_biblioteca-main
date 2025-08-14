const API_URL = "http://localhost:3000/transactions";
const tablaTransactions = document.getElementById("tablaTransactions");
const transactionForm = document.getElementById("transactionForm");

// Cargar lista
async function loadTransactions() {
    const res = await fetch(API_URL);
    const data = await res.json();

    tablaTransactions.innerHTML = "";
    data.forEach((p) => {
        tablaTransactions.innerHTML += `
            <tr>
                <td>${p.transaction_id}</td>
                <td>${p.customer_id}</td>
                <td>${p.bill_id}</td>
                <td>${p.transaction_quantity}</td>
                <td>${p.transaction_date_time}</td>
                <td>${p.transaction_state}</td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="editTransaction(${p.transaction_id})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteTransaction(${p.transaction_id})">Eliminar</button>
                </td>
            </tr>
        `;
    });
}

// Guardar / Actualizar
transactionForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const transaction = {
        id_customer_id: document.getElementById("customer_id").value,
        bill_id: document.getElementById("bill_id").value,
        transaction_date_time: document.getElementById("transaction_quantity").value,
        transaction_quantity: document.getElementById("transaction_date_time").value,
        transaction_state: document.getElementById("transaction_state").value
    };

    const transaction_id = document.getElementById("transaction_id").value;

    if (transaction_id) {
        // UPDATE
        await fetch(`${API_URL}/${transaction_id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(transaction)
        });
    } else {
        // CREATE
        await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(transaction)
        });
    }

    transactionForm.reset();
    loadTransactions();
});

// Editar
window.editTransaction = async (id) => {
    const res = await fetch(`${API_URL}/${id}`);
    const p = await res.json();

    document.getElementById("transaction_id").value = p.transaction_id;
    document.getElementById("customer_id").value = p.customer_id;
    document.getElementById("bill_id").value = p.bill_id;
    document.getElementById("transaction_quantity").value = p.transaction_date_time.split("T")[0];
    document.getElementById("transaction_date_time").value = p.transaction_quantity.split("T")[0];
    document.getElementById("transaction_state").value = p.transaction_state;
};

// Eliminar
window.deleteTransaction = async (id) => {
    if (confirm("¿Are you sure to delete this transaction?")) {
        await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        loadTransactions();
    }
};

// Inicializar
loadTransactions();