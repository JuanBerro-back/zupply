import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

async function runSeed() {
  console.log('🌱 [SEED] Iniciando proceso de siembra de base de datos Zupply IA...');

  const host = process.env.DB_HOST || 'localhost';
  const port = Number(process.env.DB_PORT) || 3306;
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'zupply_db';

  try {
    const connection = await mysql.createConnection({
      host,
      port,
      user,
      password,
      multipleStatements: true
    });

    console.log(`📡 [SEED] Conectado a MySQL en ${host}:${port}`);

    // Create DB if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await connection.query(`USE \`${database}\`;`);

    // Read schema SQL
    const schemaPath = path.join(__dirname, '../../database/zupply_schema.sql');
    if (fs.existsSync(schemaPath)) {
      console.log(`📄 [SEED] Leyendo esquema SQL desde ${schemaPath}...`);
      let sql = fs.readFileSync(schemaPath, 'utf8');

      // Replace default bcrypt hashes with valid hash for demo123
      const validHash = bcrypt.hashSync('demo123', 10);
      sql = sql.replace(/\$2b\$10\$DefaulthashForDemo123456789012345678901234567890/g, validHash);

      await connection.query(sql);
      console.log('✅ [SEED] Esquema SQL y datos iniciales insertados con éxito.');
    } else {
      console.warn('⚠️ [SEED] Archivo schema.sql no encontrado en database/zupply_schema.sql');
    }

    await connection.end();
    console.log('🎉 [SEED] Proceso de sembrado completado.');
  } catch (error: any) {
    console.error('❌ [SEED] Error al sembrar la base de datos MySQL:', error.message);
    console.log('ℹ️  [SEED] Nota: La aplicación cuenta con almacenamiento reactivo incorporado para funcionar sin MySQL.');
  }
}

if (require.main === module) {
  runSeed();
}

export default runSeed;
