# 📡 API Reference - Redis Cache Demo

## Base URL

```
http://localhost:3000
```

## 🏃 Endpoints de Teste

### 1. GET - Imagem SEM Cache

**Requisição:**
```bash
curl http://localhost:3000/api/image/1/no-cache
```

**Resposta (sempre do banco):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "filename": "imagem-produto-1.jpg",
    "description": "Foto do Produto 1",
    "size": 19000,
    "createdAt": "2026-04-07 10:30:45"
  },
  "cache": "DISABLED",
  "responseTime": "523ms"
}
```

**Tempo esperado:** ~500-530ms (sempre consistente)

---

### 2. GET - Imagem COM Cache

**Requisição:**
```bash
curl http://localhost:3000/api/image/1/with-cache
```

**Resposta (Primeira requisição - MISS):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "filename": "imagem-produto-1.jpg",
    "description": "Foto do Produto 1",
    "size": 19000,
    "createdAt": "2026-04-07 10:30:45"
  },
  "cache": "MISS",
  "responseTime": "525ms"
}
```

**Tempo esperado:** ~500-530ms (primeira vez, percorre BD)

**Resposta (Requisições subsequentes - HIT):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "filename": "imagem-produto-1.jpg",
    "description": "Foto do Produto 1",
    "size": 19000,
    "createdAt": "2026-04-07 10:30:45"
  },
  "cache": "HIT",
  "responseTime": "8ms"
}
```

**Tempo esperado:** ~5-15ms (cache hit, muito rápido)

---

### 3. GET - Listar Imagens

**Requisição:**
```bash
curl http://localhost:3000/api/images/list
```

**Resposta:**
```json
{
  "success": true,
  "total": 3,
  "data": [
    {
      "id": 1,
      "filename": "imagem-produto-1.jpg",
      "description": "Foto do Produto 1",
      "createdAt": "2026-04-07 10:30:45"
    },
    {
      "id": 2,
      "filename": "imagem-produto-2.jpg",
      "description": "Foto do Produto 2",
      "createdAt": "2026-04-07 10:30:46"
    },
    {
      "id": 3,
      "filename": "imagem-produto-3.jpg",
      "description": "Foto do Produto 3",
      "createdAt": "2026-04-07 10:30:47"
    }
  ],
  "source": "CACHE",
  "responseTime": "3ms"
}
```

**Notas:**
- Primeira requisição: `"source": "DATABASE"` (~300ms)
- Requisições seguintes: `"source": "CACHE"` (~3ms)

---

### 4. POST - Upload de Imagem

**Requisição (form-data):**
```bash
curl -X POST http://localhost:3000/api/image/upload \
  -F "file=@/path/to/image.jpg" \
  -F "description=Minha nova imagem"
```

**Resposta:**
```json
{
  "success": true,
  "message": "Imagem salva com sucesso",
  "id": 4,
  "filename": "image.jpg",
  "size": 45230
}
```

---

## 📊 Endpoints de Monitoramento

### 5. GET - Estatísticas Gerais

**Requisição:**
```bash
curl http://localhost:3000/api/stats
```

**Resposta:**
```json
{
  "totalRequests": 25,
  "cacheHits": 15,
  "cacheMisses": 10,
  "hitRate": "60%",
  "averageResponseTimeWithCache": "52ms",
  "averageResponseTimeWithoutCache": "520ms",
  "performanceImprovement": "90.00%",
  "redisConnected": true
}
```

**Interpretação:**
- **totalRequests**: Total de requisições feitas
- **cacheHits**: Quantas vezes encontrou no cache
- **cacheMisses**: Quantas vezes NÃO encontrou no cache
- **hitRate**: Percentual de acertos
- **performanceImprovement**: Melhoria obtida com cache

---

### 6. GET - Status do Cache

**Requisição:**
```bash
curl http://localhost:3000/api/cache/status
```

**Resposta (Redis Conectado):**
```json
{
  "redisConnected": true,
  "status": "Conectado",
  "message": "Cache Redis operacional"
}
```

**Resposta (Redis Desconectado):**
```json
{
  "redisConnected": false,
  "status": "Desconectado",
  "message": "Redis não está disponível - app funciona sem cache"
}
```

---

### 7. POST - Limpar Cache

**Requisição:**
```bash
curl -X POST http://localhost:3000/api/cache/clear
```

**Resposta:**
```json
{
  "success": true,
  "message": "Cache limpo com sucesso"
}
```

**Efeito:** Todas as chaves do Redis são deletadas, forçando a busca no BD na próxima requisição.

---

## 🌐 Endpoints Web

### 8. GET - Interface Principal

**Requisição:**
```bash
curl http://localhost:3000/
```

**Resposta:** HTML da interface web com:
- Status do Redis
- Testes de cache
- Comparação de performance
- Estatísticas
- Gerenciamento de cache

**Acesso:** Abra no navegador: `http://localhost:3000`

---

## 📊 Exemplo de Fluxo Completo

### Cenário: Simular Teste de Desempenho

```bash
# 1. Verificar status
curl http://localhost:3000/api/cache/status

# 2. Limpar cache antes de começar
curl -X POST http://localhost:3000/api/cache/clear

# 3. Teste SEM cache (5 requisições)
for i in {1..5}; do
  curl http://localhost:3000/api/image/1/no-cache
  sleep 0.1
done

# 4. Listar imagens (primeira vez - MISS)
curl http://localhost:3000/api/images/list

# 5. Listar imagens (segunda vez - HIT)
curl http://localhost:3000/api/images/list

# 6. Teste COM cache (5 requisições)
for i in {1..5}; do
  curl http://localhost:3000/api/image/1/with-cache
  sleep 0.1
done

# 7. Ver estatísticas finais
curl http://localhost:3000/api/stats
```

---

## 🔍 Monitorar Redis via CLI

```bash
# Conectar ao Redis
redis-cli

# Ver todas as chaves
> KEYS *
1) "image:1"
2) "image:2"
3) "images:list"

# Ver TTL de uma chave
> TTL image:1
(integer) 3595  # 59 minutos e 55 segundos restantes

# Ver valor de uma chave
> GET image:1
"{...json...}"

# Deletar uma chave específica
> DEL image:1
(integer) 1

# Limpar todo o banco
> FLUSHDB
OK

# Ver tamanho do cache
> DBSIZE
(integer) 3

# Monitorar operações em tempo real
> MONITOR
```

---

## 📈 Codes de Status HTTP

| Código | Descrição |
|--------|-----------|
| `200` | Sucesso - dados retornados |
| `400` | Erro na requisição (ex: arquivo não enviado) |
| `404` | Recurso não encontrado (ex: imagem ID inválido) |
| `500` | Erro interno do servidor |

---

## ⚡ Dicas de Performance

### Para observar melhor o cache:

1. **Teste 1: Sem cache**
   ```bash
   curl http://localhost:3000/api/image/1/no-cache
   curl http://localhost:3000/api/image/1/no-cache
   curl http://localhost:3000/api/image/1/no-cache
   ```
   → Todos os tempos serão ~520ms

2. **Teste 2: Com cache**
   ```bash
   # Primeira (MISS)
   curl http://localhost:3000/api/image/1/with-cache  # ~530ms
   
   # Seguintes (HIT)
   curl http://localhost:3000/api/image/1/with-cache  # ~5ms
   curl http://localhost:3000/api/image/1/with-cache  # ~5ms
   ```

3. **Compare resultados:**
   ```bash
   curl http://localhost:3000/api/stats | json.dumps (visually)
   ```

---

## 🛠️ Headers Úteis

**Exemplo com headers customizados:**

```bash
curl -i http://localhost:3000/api/image/1/with-cache
```

Resposta inclui:
```
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 256
...
```

---

**Última atualização:** 07/04/2026

