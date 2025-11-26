// server/middleware/cache.js
import NodeCache from 'node-cache';

// Cria instância do cache com TTL de 5 minutos
const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

export const cacheMiddleware = (duration = 300) => {
  return (req, res, next) => {
    // Apenas cache para GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Cria chave única baseada na URL e query params
    const key = req.originalUrl || req.url;
    const cachedResponse = cache.get(key);

    if (cachedResponse) {
      console.log(`Cache HIT: ${key}`);
      return res.json(cachedResponse);
    }

    // Sobrescreve res.json para cachear a resposta
    const originalJson = res.json.bind(res);
    res.json = function (body) {
      cache.set(key, body, duration);
      console.log(`Cache MISS: ${key} - cached for ${duration}s`);
      return originalJson(body);
    };

    next();
  };
};

// Limpa cache específico
export const clearCache = (pattern) => {
  const keys = cache.keys();
  if (pattern) {
    const regex = new RegExp(pattern);
    keys.forEach(key => {
      if (regex.test(key)) {
        cache.del(key);
      }
    });
  } else {
    cache.flushAll();
  }
};

export default cache;

