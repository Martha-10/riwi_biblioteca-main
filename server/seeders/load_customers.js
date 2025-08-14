import fs from 'fs'; // es la que me permite leer archivos
import path from 'path'; // esta muestra la ruta actual
import csv from 'csv-parser';
import { pool } from "../conection_db.js"


    export async function loadCustomersToTheBaseData() {

    const routerFile = path.resolve('server/data/01_customers.csv');
    const customers = [];

    return new Promise((resolve, reject) => {
        fs.createReadStream(routerFile)
            .pipe(csv())
            .on("data", (raw) => {
                customers.push([
                    raw.customer_id,
                    raw.customer_name.trim(),
                    raw.customer_address,
                    raw.customer_phone_number,
                    raw.customer_email
                ]);
            })
            .on('end', async () => {
                try {
                    const sql = 'INSERT INTO customers (customer_id,customer_name,customer_address,customer_phone_number,customer_email) VALUES ?';
                    const [result] = await pool.query(sql, [customers]);

                    console.log(`✅ you entered ${result.affectedRows} customers.`);
                    resolve(); // Termina exitosamente
                } catch (error) {
                    console.error('❌ Error trying to insert customers:', error.message);
                    reject(error);
                }
            })
            .on('error', (err) => {
                console.error('❌ Error trying to read the file CSV de customers:', err.message);
                reject(err);
            });
    });
}