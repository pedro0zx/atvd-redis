const redis = require('redis');
require('dotenv').config();

let redisClient = null;
let isConnected = false;
let connectionType = 'none';
let hasShownConnectionError = false;

const connectRedis = async () => {
  if (isConnected) return redisClient;
  
  try {
    let redisConfig;
    
    // Verificar se há REDIS_URL (Redis Cloud)
    if (process.env.REDIS_URL) {
      console.log('⏳ Conectando ao Redis Cloud...');
      redisConfig = {
        url: process.env.REDIS_URL,
        socket: {
          connectTimeout: 5000
        }
      };
    } else {
      // Caso contrário, usar localhost
      console.log('⏳ Conectando ao Redis local (localhost:6379)...');
      redisConfig = {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT) || 6379,
        socket: {
          reconnectStrategy: false,  // Desabilitar reconexão automática para evitar loop
          connectTimeout: 5000
        }
      };

      // Se houver usuário/senha, adiciona autenticação
      if (process.env.REDIS_USER && process.env.REDIS_PASSWORD) {
        redisConfig.username = process.env.REDIS_USER;
        redisConfig.password = process.env.REDIS_PASSWORD;
      }
    }

    redisClient = redis.createClient(redisConfig);

    // Listener de erro com proteção contra loop
    redisClient.on('error', (err) => {
      if (!hasShownConnectionError) {
        hasShownConnectionError = true;
        console.error('❌ Erro Redis:', err.message);
      }
    });
    
    await redisClient.connect();
    isConnected = true;
    connectionType = process.env.REDIS_URL ? 'cloud' : 'local';
    hasShownConnectionError = false;
    console.log('✓ Conectado ao Redis com sucesso!');
    return redisClient;
  } catch (err) {
    if (!hasShownConnectionError) {
      hasShownConnectionError = true;
      console.log('⚠ Redis não disponível: ' + err.message);
      console.log('');
      console.log('📝 Para usar Redis, escolha uma opção:');
      console.log('');
      console.log('🌐 OPÇÃO 1: Redis Cloud (Recomendado - sem instalar)');
      console.log('   1. Acesse: https://redis.io/try-free/');
      console.log('   2. Crie uma conta gratuita');
      console.log('   3. Copie a URL de conexão');
      console.log('   4. Cole no .env em REDIS_URL');
      console.log('');
      console.log('💻 OPÇÃO 2: Redis Local');
      console.log('   - Windows: https://github.com/microsoftarchive/redis/releases');
      console.log('   - Ou use WSL: wsl redis-server');
      console.log('');
      console.log('🐳 OPÇÃO 3: Docker');
      console.log('   docker run -d -p 6379:6379 redis:latest');
      console.log('');
      console.log('⚡ A aplicação vai funcionar normalmente sem cache por enquanto!');
      console.log('');
    }
    isConnected = false;
    connectionType = 'none';
    return null;
  }
};

// Verificar se Redis está disponível
const isRedisAvailable = () => {
  return isConnected && redisClient !== null;
};

// Obter valor do cache
const getFromCache = async (key) => {
  if (!isRedisAvailable()) return null;
  
  try {
    const value = await redisClient.get(key);
    if (value) {
      console.log(`[CACHE HIT] Chave: ${key}`);
      return JSON.parse(value);
    }
    console.log(`[CACHE MISS] Chave: ${key}`);
    return null;
  } catch (err) {
    console.log('Erro ao buscar cache:', err.message);
    return null;
  }
};

// Salvar valor no cache com TTL
const setInCache = async (key, value, ttl = 3600) => {
  if (!isRedisAvailable()) return false;
  
  try {
    await redisClient.setEx(key, ttl, JSON.stringify(value));
    console.log(`[CACHE SET] Chave: ${key}, TTL: ${ttl}s`);
    return true;
  } catch (err) {
    console.log('Erro ao salvar cache:', err.message);
    return false;
  }
};

// Deletar chave do cache
const deleteFromCache = async (key) => {
  if (!isRedisAvailable()) return false;
  
  try {
    await redisClient.del(key);
    console.log(`[CACHE DELETE] Chave: ${key}`);
    return true;
  } catch (err) {
    console.log('Erro ao deletar cache:', err.message);
    return false;
  }
};

// Limpar todo o cache
const flushCache = async () => {
  if (!isRedisAvailable()) return false;
  
  try {
    await redisClient.flushDb();
    console.log('[CACHE FLUSH] Cache limpo');
    return true;
  } catch (err) {
    console.log('Erro ao limpar cache:', err.message);
    return false;
  }
};

// Obter informações do Redis
const getCacheStats = async () => {
  if (!isRedisAvailable()) return null;
  
  try {
    const info = await redisClient.info();
    return info;
  } catch (err) {
    console.log('Erro ao obter stats do cache:', err.message);
    return null;
  }
};

// Desconectar do Redis
const disconnectRedis = async () => {
  if (redisClient) {
    await redisClient.disconnect();
    isConnected = false;
    console.log('Desconectado do Redis');
  }
};

module.exports = {
  connectRedis,
  isRedisAvailable,
  getFromCache,
  setInCache,
  deleteFromCache,
  flushCache,
  getCacheStats,
  disconnectRedis
};
