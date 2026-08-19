import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import { initDb } from './db';
import { errorHandler } from './middleware/errorHandler';

// Import Routes
import authRouter from './routes/auth';
import dashboardRouter from './routes/dashboard';
import productsRouter from './routes/products';
import ordersRouter from './routes/orders';
import inventoryRouter from './routes/inventory';
import suppliersRouter from './routes/suppliers';
import invoicesRouter from './routes/invoices';
import accountingRouter from './routes/accounting';
import predictionsRouter from './routes/predictions';
import gpsRouter from './routes/gps';
import deliveriesRouter from './routes/deliveries';
import menuRouter from './routes/menu';
import aiRouter from './routes/ai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ASCII Banner
function printBanner() {
  console.log(`
\x1b[32m
 ███████╗██╗   ██╗██████╗ ██████╗ ██╗  ██╗   ██╗   ██╗███████╗
 ╚══███╔╝██║   ██║██╔══██╗██╔══██╗██║  ╚██╗ ██╔╝   ██║██╔════╝
   ███╔╝ ██║   ██║██████╔╝██████╔╝██║   ╚████╔╝    ██║███████╗
  ███╔╝  ██║   ██║██╔═══╝ ██╔═══╝ ██║    ╚██╔╝     ██║██╔════╝
 ███████╗╚██████╔╝██║     ██║     ███████╗██║      ██║███████╗
 ╚══════╝ ╚═════╝ ╚═╝     ╚═╝     ╚══════╝╚═╝      ╚═╝╚══════╝
\x1b[36m
   Ecosistema B2B ERP & Logística con Inteligencia Artificial
   Bucaramanga, Santander, Colombia • v2.0
\x1b[0m`);
}

// Mount REST API Routes
app.use('/api/auth', authRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/inventory/predictions', predictionsRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/suppliers', suppliersRouter);
app.use('/api/invoices', invoicesRouter);
app.use('/api/accounting', accountingRouter);
app.use('/api/gps', gpsRouter);
app.use('/api/deliveries', deliveriesRouter);
app.use('/api/menu', menuRouter);
app.use('/api/ai', aiRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'OK',
    app: 'Zupply IA Backend',
    version: '2.0.0',
    location: 'Bucaramanga, Santander, Colombia',
    time: new Date().toISOString()
  });
});

// Production Static Serving
const clientDistPath = path.join(__dirname, '../../client/dist');
const publicDistPath = path.join(__dirname, '../public');

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(clientDistPath));
  app.use(express.static(publicDistPath));

  app.get('*', (_req, res) => {
    if (express.static(clientDistPath)) {
      res.sendFile(path.join(clientDistPath, 'index.html'));
    } else {
      res.sendFile(path.join(publicDistPath, 'index.html'));
    }
  });
}

// Global Error Handler
app.use(errorHandler);

// Start server
async function startServer() {
  printBanner();
  await initDb();

  app.listen(PORT, () => {
    console.log(`🚀 [SERVER] Zupply IA Backend ejecutándose en http://localhost:${PORT}`);
    console.log(`📊 [API] Endpoints listos en http://localhost:${PORT}/api/health`);
  });
}

startServer();
