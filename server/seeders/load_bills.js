/*se encarga de cargar los bills a la base de datos*/
import fs from 'fs'; // es la que me permite leer archivos
import path from 'path'; // esta muestra la ruta actual
import csv from 'csv-parser';
import { pool } from "../conection_db.js"


export async function loadBillsToTheBaseData() {

    const routerFile = path.resolve('server/data/02_bills.csv');
    const bills = [];

    return new Promise((resolve, reject) => {
        fs.createReadStream(routerFile)
            .pipe(csv())
            .on("data", (raw) => {
                bills.push([
                    raw.bill_id,
                    raw.platform_bill_used.trim(),
                    raw.term_bill_date,
                    raw.quantity_bill,
                    raw.quantity_bill_payment
                ]);
            })
            .on('end', async () => {
                try {
                    const sql = 'INSERT INTO bills (bill_id,platform_bill_used,term_bill_date,quantity_bill,quantity_bill_payment) VALUES ?';
                    const [result] = await pool.query(sql, [bills]);

                    console.log(`✅ you entered ${result.affectedRows} bills.`);
                    resolve(); // Termina exitosamente
                } catch (error) {
                    console.error('❌ Error entering bills:', error.message);
                    reject(error);
                }
            })
            .on('error', (err) => {
                console.error('❌ Error trying to insert the file CSV de bills:', err.message);
                reject(err);
            });
    });
}