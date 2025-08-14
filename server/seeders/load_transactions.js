/*se encarga de cargar los transactions a la base de datos*/
import fs from 'fs'; // es la que me permite leer archivos
import path from 'path'; // esta muestra la ruta actual
import csv from 'csv-parser';
import { pool } from "../conection_db.js"


export async function loadTransactionsToTheBaseData() {

    const routerFile = path.resolve('server/data/03_transactions.csv');
    const transactions = [];

    return new Promise((resolve, reject) => {
        fs.createReadStream(routerFile)
            .pipe(csv())
            .on("data", (raw) => {
                transactions.push([
                    raw.transaction_id,
                    raw.customer_id,
                    raw.bill_id,
                    raw.transaction_type,
                    raw.transaction_quantity,
                    raw.transaction_state,
                    raw.transaction_date_time
                ]);
            })
            .on('end', async () => {
                try {
                    const sql = 'INSERT INTO transactions (transaction_id,customer_id,bill_id,transaction_type,transaction_quantity,transaction_state,transaction_date_time) VALUES ?';
                    const [result] = await pool.query(sql, [transactions]);

                    console.log(`✅ you entered ${result.affectedRows} transactions.`);
                    resolve(); // Termina exitosamente
                } catch (error) {
                    console.error('❌ Error trying to insert transactions:', error.message);
                    reject(error);
                }
            })
            .on('error', (err) => {
                console.error('❌ Error trying to read the file CSV de transactions:', err.message);
                reject(err);
            });
    });
}