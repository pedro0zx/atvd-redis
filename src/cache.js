const redis = require('redis');
require('dotenv').config();

let redisClient = null;
let isConnected = false;
let connectionType = 'none';

// Conectar ao Redis Local
const connectRedis = async () => {
  if (isConnected) return redisClient;
  
  try {
    console.log('⏳ Conectando ao Redis local (localhost:6379)...');
    
    const redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
      socket: {
        reconnectStrategy: (retries) => Math.min(retries * 50, 500)
      }
    };

    // Se houver usuário/senha, adiciona autenticação
    if (process.env.REDIS_USER && process.env.REDIS_PASSWORD) {
      redisConfig.username = process.env.REDIS_USER;
      redisConfig.password = process.env.REDIS_PASSWORD;
    }

    redisClient = redis.createClient(redisConfig);

    redisClient.on('error', (err) => console.log('Redis Error:', err.message));
    
    await redisClient.connect();
    isConnected = true;
    connectionType = 'local';
    console.log('✓ Conectado ao Redis local com sucesso!');
    return redisClient;
  } catch (err) {
    console.log('⚠ Erro ao conectar no Redis:', err.message);
    console.log('⚠ Cache será desabilitado - continuando sem Redis');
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
