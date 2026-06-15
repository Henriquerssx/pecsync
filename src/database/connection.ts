import pg from 'pg';
import '../config/env.js';

const { Pool } = pg;

// Define URL de conexão
const connectionString = process.env.NODE_ENV === 'test'
  ? process.env.DATABASE_URL_TEST
  : process.env.DATABASE_URL;

// Pool de conexão postgres
export const pool = new Pool({
  connectionString,
});

// Event listener para erros na pool
pool.on('error', (err) => {
  console.error('Erro na pool de conexão:', err);
});

// Event listener quando nova conexão é estabelecida
pool.on('connect', () => {
  console.log('Conectado ao banco de dados SupaBase');
});
