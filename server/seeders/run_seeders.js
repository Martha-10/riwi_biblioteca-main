import { loadBillsToTheBaseData } from "./load_bills.js";
import { loadTransactionsToTheBaseData } from "./load_transactions.js";
import { loadCustomersToTheBaseData } from "./load_customers.js";

(async () => {
    try {
        console.log('🚀 Starting seeders...');

        await loadCustomersToTheBaseData()
        await loadBillsToTheBaseData()
        await loadTransactionsToTheBaseData()

        console.log('✅ All seeders run correctly.');
    } catch (error) {
        console.error('❌ Error run some seeders:', error.message);
    } finally {
        process.exit();
    }
})()