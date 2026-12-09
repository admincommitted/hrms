// db/runSchema.js — Run schema.sql to initialize the database
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sql from 'mssql';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const config = {
    server:   process.env.DB_SERVER || 'localhost',
    port:     parseInt(process.env.DB_PORT) || 1433,
    user:     process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD,
    options: {
        encrypt:                false,
        trustServerCertificate: true,
        enableArithAbort:       true,
    },
};

async function runSchema() {
    let pool;
    try {
        console.log('\n📦 Connecting to SQL Server...');
        pool = await sql.connect(config);
        console.log('✅ Connected!');

        const schemaFile = path.join(__dirname, 'schema.sql');
        const rawSql = fs.readFileSync(schemaFile, 'utf8');

        // Split on GO statements (T-SQL batch delimiter)
        const batches = rawSql
            .split(/^GO\s*$/gim)
            .map(b => b.trim())
            .filter(b => b.length > 0);

        console.log(`\n🔧 Running ${batches.length} SQL batches...\n`);
        let i = 0;
        for (const batch of batches) {
            try {
                await pool.request().query(batch);
                process.stdout.write(`  ✓ Batch ${++i}/${batches.length}\r`);
            } catch (err) {
                console.error(`\n❌ Batch ${i+1} failed:\n${batch.substring(0,200)}\nError: ${err.message}`);
                // Continue with other batches
            }
        }

        console.log(`\n\n✅ Schema setup complete! Database: ${process.env.DB_DATABASE}`);
        console.log('📌 Default admin user: username=hradmin, password=Admin@123\n');
    } catch (err) {
        console.error('❌ Fatal error:', err.message);
        process.exit(1);
    } finally {
        if (pool) await pool.close();
    }
}

runSchema();
