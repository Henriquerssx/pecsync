// Inicialização do Servidor
import './config/env.js';
import { buildApp } from './app.js';

const server = buildApp();

// Configurações de porta e host
const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

// Inicia servidor HTTP
server.listen({ port: PORT, host: HOST }, (err) => {
  if (err) {
    server.log.error(err);
    process.exit(1);
  }
  server.log.info(`Servidor PecSync iniciado em http://${HOST}:${PORT}`);
});
