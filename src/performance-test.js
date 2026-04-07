const axios = require('axios');
const moment = require('moment');

const API_BASE = 'http://localhost:3000';

// Cores para console
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

const log = {
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  data: (msg) => console.log(`${colors.cyan}${msg}${colors.reset}`)
};

// Fazer múltiplas requisições e coletar tempo de resposta
const measurePerformance = async (endpoint, numRequests = 10) => {
  const responseTimes = [];
  const errors = [];

  log.info(`Testando ${numRequests}x: ${endpoint}`);

  for (let i = 1; i <= numRequests; i++) {
    try {
      const startTime = Date.now();
      const response = await axios.get(endpoint);
      const responseTime = Date.now() - startTime;
      
      responseTimes.push(responseTime);
      
      // Log do resultado
      const status = response.data.cache ? `[${response.data.cache}]` : '';
      console.log(`  ${i}/${numRequests} - ${responseTime}ms ${status}`);

      // Pequeno delay entre requisições
      if (i < numRequests) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    } catch (err) {
      errors.push(err.message);
      log.error(`  ${i}/${numRequests} - ${err.message}`);
    }
  }

  if (responseTimes.length === 0) {
    return null;
  }

  // Calcular estatísticas
  const stats = {
    total: responseTimes.length,
    min: Math.min(...responseTimes),
    max: Math.max(...responseTimes),
    avg: Math.round(responseTimes.reduce((a, b) => a + b) / responseTimes.length),
    times: responseTimes,
    errors: errors.length
  };

  return stats;
};

// Executar teste de performance
const runPerformanceTest = async () => {
  console.clear();
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║   TESTE DE PERFORMANCE - CACHE REDIS vs SEM CACHE          ║');
  console.log('║   Data: ' + moment().format('DD/MM/YYYY HH:mm:ss').padEnd(48) + ' ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  try {
    // Verificar se o servidor está rodando
    log.info('Verificando conexão com o servidor...');
    await axios.get(API_BASE);
    log.success('Servidor conectado!\n');
  } catch (err) {
    log.error('Servidor não está disponível em ' + API_BASE);
    log.error('Inicie o servidor com: npm start');
    process.exit(1);
  }

  try {
    // Limpar o cache antes de começar
    log.info('Limpando cache...');
    await axios.post(`${API_BASE}/api/cache/clear`);
    log.success('Cache limpo\n');
  } catch (err) {
    log.warn('Cache não foi limpo: ' + err.message);
  }

  // ============= TESTE 1: SEM CACHE =============
  console.log('═══════════════════════════════════════════════════════════');
  console.log('TESTE 1: REQUISIÇÕES SEM CACHE (sempre consulta BD)');
  console.log('═══════════════════════════════════════════════════════════\n');

  const noCacheStats = await measurePerformance(`${API_BASE}/api/image/1/no-cache`, 10);

  if (noCacheStats) {
    console.log('\n📊 RESULTADOS (SEM CACHE):');
    log.data(`   Requisições: ${noCacheStats.total}`);
    log.data(`   Tempo mín: ${noCacheStats.min}ms`);
    log.data(`   Tempo máx: ${noCacheStats.max}ms`);
    log.data(`   Tempo médio: ${noCacheStats.avg}ms`);
  }

  console.log('\n\nAguardando antes do próximo teste...\n');
  await new Promise(resolve => setTimeout(resolve, 2000));

  // ============= TESTE 2: COM CACHE =============
  console.log('═══════════════════════════════════════════════════════════');
  console.log('TESTE 2: REQUISIÇÕES COM CACHE REDIS (TTL: 1 hora)');
  console.log('═══════════════════════════════════════════════════════════\n');

  const withCacheStats = await measurePerformance(`${API_BASE}/api/image/1/with-cache`, 10);

  if (withCacheStats) {
    console.log('\n📊 RESULTADOS (COM CACHE):');
    log.data(`   Requisições: ${withCacheStats.total}`);
    log.data(`   Tempo mín: ${withCacheStats.min}ms`);
    log.data(`   Tempo máx: ${withCacheStats.max}ms`);
    log.data(`   Tempo médio: ${withCacheStats.avg}ms`);
  }

  // ============= COMPARAÇÃO =============
  console.log('\n\n═══════════════════════════════════════════════════════════');
  console.log('COMPARAÇÃO DE PERFORMANCE');
  console.log('═══════════════════════════════════════════════════════════\n');

  if (noCacheStats && withCacheStats) {
    const melhoria = (((noCacheStats.avg - withCacheStats.avg) / noCacheStats.avg) * 100).toFixed(2);
    const reducaoTempo = (noCacheStats.avg - withCacheStats.avg).toFixed(2);

    console.log('Tempo Médio Comparação:');
    log.data(`   Sem Cache: ${noCacheStats.avg}ms`);
    log.data(`   Com Cache: ${withCacheStats.avg}ms`);
    log.data(`   Redução: ${reducaoTempo}ms`);
    
    if (melhoria > 0) {
      log.success(`Melhoria de Performance: ${melhoria}%`);
    } else {
      log.warn(`Performance reduzida: ${Math.abs(melhoria)}%`);
    }
  }

  // ============= ESTATÍSTICAS GERAIS =============
  console.log('\n\n═══════════════════════════════════════════════════════════');
  console.log('ESTATÍSTICAS GERAIS DA APLICAÇÃO');
  console.log('═══════════════════════════════════════════════════════════\n');

  try {
    const response = await axios.get(`${API_BASE}/api/stats`);
    const stats = response.data;

    log.data(`Total de Requisições: ${stats.totalRequests}`);
    log.data(`Cache Hits: ${stats.cacheHits}`);
    log.data(`Cache Misses: ${stats.cacheMisses}`);
    log.data(`Taxa de Acerto: ${stats.hitRate}`);
    log.data(`Tempo Médio (Com Cache): ${stats.averageResponseTimeWithCache}`);
    log.data(`Tempo Médio (Sem Cache): ${stats.averageResponseTimeWithoutCache}`);
    
    if (stats.performanceImprovement !== 'Infinity%') {
      log.data(`Melhoria Total: ${stats.performanceImprovement}%`);
    }

    log.data(`Redis Conectado: ${stats.redisConnected ? 'Sim ✓' : 'Não ✗'}`);
  } catch (err) {
    log.error('Erro ao obter estatísticas');
  }

  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║                  TESTE COMPLETADO                          ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
};

// Executar
runPerformanceTest().catch(err => {
  log.error('Erro durante o teste: ' + err.message);
  process.exit(1);
});
