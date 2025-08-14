import cors from "cors";
import express from "express";
import { pool } from "./conection_db.js";

const app = express();

// CORS - permite cualquier origen (en desarrollo)
app.use(cors({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

app.use(express.json()); // para interpretar JSON en body

// Endpoint de prueba
app.get('/', (req, res) => {
    res.json({ message: "Server is running! 🚀" });
});

// Listar todas las transacciones con info de cliente
app.get('/transactions', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                t.transaction_id,
                t.customer_id,
                t.bill_id,
                t.transaction_type,
                t.transaction_quantity,
                t.transaction_state,
                t.transaction_date_time,
                c.customer_name
            FROM transactions t
            LEFT JOIN customers c ON t.customer_id = c.customer_id
        `);

        res.json(rows);
    } catch (error) {
        res.status(500).json({
            status: 'error',
            endpoint: req.originalUrl,
            method: req.method,
            message: error.message
        });
    }
});

// Obtener transacción por ID
app.get('/transactions/:transaction_id', async (req, res) => {
    try {
        const { transaction_id } = req.params;

        const [rows] = await pool.query(`
            SELECT * FROM transactions WHERE transaction_id = ?
        `, [transaction_id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "Transaction not found" });
        }

        return res.json(rows[0]);
    } catch (error) {
        res.status(500).json({
            status: 'error',
            endpoint: req.originalUrl,
            method: req.method,
            message: error.message
        });
    }
});

// Crear cliente nuevo
app.post('/customers', async (req, res) => {
    try {
        const { customer_name, customer_address, customer_phone_number, customer_email } = req.body;

        if (!customer_name || !customer_address || !customer_phone_number || !customer_email) {
            return res.status(400).json({
                status: 'error',
                message: 'Todos los campos son obligatorios.'
            });
        }

        const query = `
            INSERT INTO customers (customer_name, customer_address, customer_phone_number, customer_email)
            VALUES (?, ?, ?, ?);
        `;
        const values = [customer_name, customer_address, customer_phone_number, customer_email];

        const [result] = await pool.query(query, values);

        res.status(201).json({
            message: "Cliente creado exitosamente",
            id: result.insertId
        });
    } catch (error) {
        console.error('❌ POST Error:', error);
        res.status(500).json({
            status: 'error',
            endpoint: req.originalUrl,
            method: req.method,
            message: error.message
        });
    }
});

// Actualizar cliente
app.put('/customers/:customer_id', async (req, res) => {
    try {
        const { customer_id } = req.params;
        const { customer_name, customer_address, customer_phone_number, customer_email } = req.body;

        const query = `
            UPDATE customers SET 
                customer_name = ?,
                customer_address = ?,
                customer_phone_number = ?,
                customer_email = ?
            WHERE customer_id = ?
        `;

        const values = [customer_name, customer_address, customer_phone_number, customer_email, customer_id];

        const [result] = await pool.query(query, values);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Customer not found" });
        }

        return res.json({ message: "Customer updated successfully" });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            endpoint: req.originalUrl,
            method: req.method,
            message: error.message
        });
    }
});

// Eliminar transacción por ID
app.delete('/transactions/:transaction_id', async (req, res) => {
    try {
        const { transaction_id } = req.params;

        const query = `DELETE FROM transactions WHERE transaction_id = ?`;
        const [result] = await pool.query(query, [transaction_id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Transaction not found" });
        }

        return res.json({ message: "Transaction deleted successfully" });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            endpoint: req.originalUrl,
            method: req.method,
            message: error.message
        });
    }
});

// Total pagado por cada cliente
app.get('/reports/total-paid-by-customer', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                c.customer_id,
                c.customer_name,
                SUM(t.transaction_quantity) AS quantity_bill_payment
            FROM transactions t
            JOIN customers c ON t.customer_id = c.customer_id
            WHERE t.transaction_type = 'pago'
            GROUP BY c.customer_id, c.customer_name
        `);

        res.json(rows);
    } catch (error) {
        res.status(500).json({
            status: 'error',
            method: req.method,
            endpoint: req.originalUrl,
            message: error.message
        });
    }
});

// Facturas pendientes con info de cliente y transacción
app.get('/reports/pending-bills', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                b.bill_id,
                b.quantity_bill,
                b.quantity_bill_payment,
                c.customer_name,
                t.transaction_id,
                t.transaction_type,
                t.transaction_quantity,
                t.transaction_state
            FROM bills b
            JOIN transactions t ON b.bill_id = t.bill_id
            JOIN customers c ON t.customer_id = c.customer_id
            WHERE b.quantity_bill_payment IS NULL 
                OR b.quantity_bill_payment < b.quantity_bill
        `);

        res.json(rows);
    } catch (error) {
        res.status(500).json({
            status: 'error',
            method: req.method,
            endpoint: req.originalUrl,
            message: error.message
        });
    }
});

// Iniciar servidor
app.listen(3000, () => {
    console.log("🚀 Server ready at http://localhost:3000");
    console.log("📊 Test the API at http://localhost:3000/transactions");
});
