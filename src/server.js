const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
require('dotenv').config();

const { initDatabase, saveImage, getImageFromDB, getAllImages } = require('./database');
const { connectRedis, isRedisAvailable, getFromCache, setInCache, deleteFromCache, flushCache } = require('./cache');

const app = express();
const PORT = process.env.PORT || 3000;

// Configurar multer para upload de arquivos
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Variáveis para rastrear performance
let stats = {
  totalRequests: 0,
  cacheHits: 0,
  cacheMisses: 0,
  avgResponseTimeWithCache: [],
  avgResponseTimeWithoutCache: []
};

// ================== INICIALIZAÇÃO ==================
const initializeApp = async () => {
  try {
    console.log('=== Iniciando Aplicação ===');
    
    // Inicializar banco de dados
    await initDatabase();
    console.log('✓ Banco de dados inicializado');
    
    // Conectar ao Redis
    await connectRedis();
    if (isRedisAvailable()) {
      console.log('✓ Redis conectado e pronto para cache');
    } else {
      console.log('⚠ Redis não disponível - funcionando sem cache');
    }
    
    // Criar dados de teste
    await populateTestData();
    console.log('✓ Dados de teste carregados\n');
    
  } catch (err) {
    console.error('Erro ao inicializar app:', err);
  }
};

// ================== DADOS DE TESTE ==================
const populateTestData = async () => {
  try {
    // Gerar imagens de teste (imagens simples em base64)
    const testImages = [
      {
        filename: 'imagem-produto-1.jpg',
        description: 'Foto do Produto 1',
        data: Buffer.from('imagemtesteproduto1'.repeat(1000)) // Simular BLOB
      },
      {
        filename: 'imagem-produto-2.jpg',
        description: 'Foto do Produto 2',
        data: Buffer.from('imagemtesteproduto2'.repeat(1000))
      },
      {
        filename: 'imagem-produto-3.jpg',
        description: 'Foto do Produto 3',
        data: Buffer.from('imagemtesteproduto3'.repeat(1000))
      }
    ];

    for (const img of testImages) {
      await saveImage(img.filename, img.description, img.data);
    }
  } catch (err) {
    console.log('Dados de teste já existem');
  }
};

// ================== ENDPOINTS - SEM CACHE ==================

/**
 * GET /api/image/:id/no-cache
 * Busca imagem SEM usar cache (sempre consulta BD)
 */
app.get('/api/image/:id/no-cache', async (req, res) => {
  const startTime = Date.now();
  stats.totalRequests++;
  stats.cacheMisses++;
  
  try {
    const image = await getImageFromDB(req.params.id);
    
    if (!image) {
      return res.status(404).json({ 
        error: 'Imagem não encontrada',
        responseTime: Date.now() - startTime
      });
    }

    const responseTime = Date.now() - startTime;
    stats.avgResponseTimeWithoutCache.push(responseTime);

    res.json({
      success: true,
      data: {
        id: image.id,
        filename: image.filename,
        description: image.description,
        size: image.imageData.length,
        createdAt: image.createdAt
      },
      cache: 'DISABLED',
      responseTime: responseTime + 'ms'
    });

    console.log(`[API] GET /image/${req.params.id}/no-cache - ${responseTime}ms`);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== ENDPOINTS - COM CACHE ==================

/**
 * GET /api/image/:id/with-cache
 * Busca imagem COM cache Redis (TTL: 1 hora)
 */
app.get('/api/image/:id/with-cache', async (req, res) => {
  const startTime = Date.now();
  stats.totalRequests++;

  try {
    const cacheKey = `image:${req.params.id}`;
    
    // Tentar buscar do cache
    let image = await getFromCache(cacheKey);
    
    if (!image) {
      // Se não estiver em cache, buscar do BD
      stats.cacheMisses++;
      image = await getImageFromDB(req.params.id);
      
      if (!image) {
        return res.status(404).json({ 
          error: 'Imagem não encontrada',
          responseTime: Date.now() - startTime
        });
      }

      // Salvar no cache por 1 hora (3600 segundos)
      await setInCache(cacheKey, {
        id: image.id,
        filename: image.filename,
        description: image.description,
        size: image.imageData.length,
        createdAt: image.createdAt
      }, 3600);
    } else {
      stats.cacheHits++;
    }

    const responseTime = Date.now() - startTime;
    stats.avgResponseTimeWithCache.push(responseTime);

    res.json({
      success: true,
      data: image,
      cache: stats.cacheHits > 0 ? 'HIT' : 'MISS',
      responseTime: responseTime + 'ms'
    });

    console.log(`[API] GET /image/${req.params.id}/with-cache - ${responseTime}ms - ${image ? 'HIT' : 'MISS'}`);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== ENDPOINTS - LISTAR ==================

/**
 * GET /api/images/list
 * Lista todas as imagens (sem dados BLOB)
 */
app.get('/api/images/list', async (req, res) => {
  try {
    const cacheKey = 'images:list';
    const startTime = Date.now();

    // Tentar buscar do cache
    let images = await getFromCache(cacheKey);
    let source = 'CACHE';

    if (!images) {
      // Se não estiver em cache, buscar do BD
      source = 'DATABASE';
      images = await getAllImages();
      
      // Salvar no cache por 30 minutos
      if (isRedisAvailable()) {
        await setInCache(cacheKey, images, 1800);
      }
    }

    const responseTime = Date.now() - startTime;

    res.json({
      success: true,
      total: images.length,
      data: images,
      source: source,
      responseTime: responseTime + 'ms'
    });

    console.log(`[API] GET /images/list - Source: ${source} - ${responseTime}ms`);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== ENDPOINTS - UPLOAD ==================

/**
 * POST /api/image/upload
 * Upload de nova imagem
 */
app.post('/api/image/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo foi enviado' });
    }

    const filename = req.file.originalname;
    const description = req.body.description || 'Imagem enviada';

    const imageId = await saveImage(filename, description, req.file.buffer);

    // Limpar cache da lista porque adicionamos uma nova imagem
    await deleteFromCache('images:list');

    res.json({
      success: true,
      message: 'Imagem salva com sucesso',
      id: imageId,
      filename: filename,
      size: req.file.size
    });

    console.log(`[API] POST /image/upload - ID: ${imageId}`);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== ENDPOINTS - PERFORMANCE ==================

/**
 * GET /api/stats
 * Retorna estatísticas de performance
 */
app.get('/api/stats', async (req, res) => {
  const avgWC = stats.avgResponseTimeWithCache.length > 0 
    ? (stats.avgResponseTimeWithCache.reduce((a, b) => a + b) / stats.avgResponseTimeWithCache.length).toFixed(2)
    : 0;

  const avgWOC = stats.avgResponseTimeWithoutCache.length > 0
    ? (stats.avgResponseTimeWithoutCache.reduce((a, b) => a + b) / stats.avgResponseTimeWithoutCache.length).toFixed(2)
    : 0;

  const improvement = avgWOC > 0 ? (((avgWOC - avgWC) / avgWOC) * 100).toFixed(2) : 0;

  res.json({
    totalRequests: stats.totalRequests,
    cacheHits: stats.cacheHits,
    cacheMisses: stats.cacheMisses,
    hitRate: stats.totalRequests > 0 ? ((stats.cacheHits / stats.totalRequests) * 100).toFixed(2) + '%' : '0%',
    averageResponseTimeWithCache: avgWC + 'ms',
    averageResponseTimeWithoutCache: avgWOC + 'ms',
    performanceImprovement: improvement + '%',
    redisConnected: isRedisAvailable()
  });
});

/**
 * POST /api/cache/clear
 * Limpar todo o cache
 */
app.post('/api/cache/clear', async (req, res) => {
  try {
    await flushCache();
    res.json({ success: true, message: 'Cache limpo com sucesso' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/cache/status
 * Status do cache
 */
app.get('/api/cache/status', (req, res) => {
  res.json({
    redisConnected: isRedisAvailable(),
    status: isRedisAvailable() ? 'Conectado' : 'Desconectado',
    message: isRedisAvailable() 
      ? 'Cache Redis operacional'
      : 'Redis não está disponível - remova esta se Redis não for necessário'
  });
});

// ================== PÁGINAS ==================

/**
 * GET /
 * Página principal com interface de teste
 */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ================== INICIAR SERVIDOR ==================

const server = app.listen(PORT, async () => {
  await initializeApp();
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`
╔══════════════════════════════════════════════════════════╗
║     CACHE REDIS - Aplicação de Teste                      ║
╠══════════════════════════════════════════════════════════╣
║ GET  /api/image/:id/no-cache      → Sem cache              ║
║ GET  /api/image/:id/with-cache    → Com cache Redis        ║
║ GET  /api/images/list             → Lista de imagens       ║
║ POST /api/image/upload            → Upload de imagem       ║
║ GET  /api/stats                   → Estatísticas           ║
║ GET  /api/cache/status            → Status do cache        ║
║ POST /api/cache/clear             → Limpar cache           ║
║ GET  /                            → Interface web          ║
╚══════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
