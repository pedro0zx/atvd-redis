# 🚀 Atividade Prática: Otimização com Cache Redis

**Aplicação para demonstrar os benefícios de usar Cache Redis em aplicações Node.js**

## 📋 Descrição

Esta é uma aplicação completa que demonstra como usar **Redis** como camada de cache para otimizar uma aplicação que trabalha com imagens (BLOB). A aplicação fornece endpoints para testar a performance **com** e **sem cache**, mostrando claramente os ganhos de tempo de resposta.

## 🎯 Objetivos da Atividade

- ✅ Compreender o conceito de cache e sua importância
- ✅ Implementar Redis como camada de cache
- ✅ Reduzir o tempo de resposta da aplicação
- ✅ Medir e comparar o desempenho antes e depois

## 📦 Estrutura do Projeto

```
atvd redis/
├── src/
│   ├── server.js              # Servidor Express com API
│   ├── database.js            # Gerenciamento do SQLite (BLOB)
│   ├── cache.js               # Integração com Redis
│   └── performance-test.js    # Script de teste de performance
├── public/
│   └── index.html             # Interface web para testes
├── package.json               # Dependências
├── .env                       # Variáveis de ambiente
└── README.md                  # Este arquivo
```

## 🛠️ Tecnologias Utilizadas

- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **Redis** - Cache em memória
- **SQLite3** - Banco de dados relacional
- **Multer** - Upload de arquivos
- **Moment.js** - Manipulação de datas

## 📥 Instalação

### 1️⃣ **Instalar Dependências**

```bash
npm install
```

### 2️⃣ **Instalar e Iniciar Redis (Windows)**

#### ✅ Opção A: Download e Execução (RECOMENDADO)

Redis já foi instalado em `C:\redis\`. Para iniciar em um terminal:

```powershell
C:\redis\redis-server.exe
```

**Saída esperada:**
```
                _._
           _.-``__ ''-._
      _.-``    `.  `_.  ''-._           Redis 3.2.100
  .-`` .-```.  ```\/    _.,_ ''-._
 (    '      ,       .-`  | `,    )     Windows (00000000-0000-0000-0000-000000000000)
 |`-._`-...-` __...-.``-._|'` _.-'|     32 bit
 |    `.-._   _.-'     _.-'|   _.-'     All rights reserved...
  `-._    `.-'_.-'  _.-'    _.-'
 |`-._`-._    _.-'_.-'|   _.-'         Ready to accept connections
 |    `-._`-._    _.-'_.-'|
  `-._    `-._`-._    _.-'_.-'
 |`-._`-._    `._    _.-'_.-'|
 |    `-._`-._    `._.-'_.-'         
  `-._    `-._`-._        _.-'
      `-._    `-._`-.-._.-'_.-'
           `-._    `-.__.-'

Ready to accept connections
```

**Para registrar como Serviço Windows (opcional):**

```powershell
C:\redis\redis-server.exe --service-install
C:\redis\redis-server.exe --service-start
```

#### Opção B: Chocolatey
```powershell
choco install redis-64
redis-server
```

#### Opção C: Docker (se tiver instalado)
```powershell
docker run -d -p 6379:6379 --name redis redis:latest
```

### 3️⃣ **Verificar Conexão com Redis**

Em outro terminal:

```powershell
C:\redis\redis-cli.exe ping
# Deve retornar: PONG
```

**Ou via Node.js:**

```bash
npm run test-redis
```

## 🚀 Como Executar

### ⚡ Forma Correta (2 Terminais)

#### Terminal 1 - Iniciar Redis:

```powershell
C:\redis\redis-server.exe
```

Aguarde aparecer: `Ready to accept connections` ✅

#### Terminal 2 - Iniciar Servidor Node:

```bash
npm start
```

Você verá:
```
✓ Banco de dados inicializado
✓ Conectado ao Redis local com sucesso!
✓ Redis conectado e pronto para cache
✓ Dados de teste carregados

🚀 Servidor rodando em http://localhost:3000
```

### 📱 Acessar a Aplicação

Abra no navegador: **http://localhost:3000**

---

### 🧪 Executar Teste de Performance

Em um **terceiro terminal**:

```bash
npm run test-performance
```

**⚠️ Importante:** Redis e Node devem estar rodando ao mesmo tempo!

## 📊 Endpoints da API

### Testes de Performance

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/api/image/:id/no-cache` | Busca imagem **SEM cache** (consulta BD sempre) |
| `GET` | `/api/image/:id/with-cache` | Busca imagem **COM cache Redis** (TTL: 1h) |
| `GET` | `/api/images/list` | Lista todas as imagens |
| `POST` | `/api/image/upload` | Upload de nova imagem |

### Gerenciamento

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/api/stats` | Estatísticas gerais |
| `GET` | `/api/cache/status` | Status do Redis |
| `POST` | `/api/cache/clear` | Limpar todo o cache |

### Web

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/` | Interface web para testes |

## 💡 Como Usar a Aplicação

### 1️⃣ **Acessar a Interface Web**

Abra em seu navegador: http://localhost:3000

### 2️⃣ **Testar SEM Cache**

1. Na aba "Sem Cache", clique em "Testar Sem Cache"
2. Observe o tempo de resposta (deve ser > 500ms por causa da latência simulada do BD)
3. Repita várias vezes

### 3️⃣ **Testar COM Cache**

1. Na aba "Com Cache", clique em "Testar Com Cache"
2. **Primeira requisição**: Will be slow (MISS) - consulta BD
3. **Requisições seguintes**: Very fast (HIT) - vem do cache
4. Compare os tempos!

### 4️⃣ **Ver Comparação**

Clique em "Executar Comparação" para uma análise automática de 5 requisições de cada tipo.

### 5️⃣ **Monitorar Estatísticas**

Clique em "Atualizar Estatísticas" para ver:
- Total de requisições
- Cache hits vs misses
- Taxa de acerto
- Tempo médio com e sem cache
- Melhoria de performance %

## 📈 Resultados Esperados

### Sem Cache
```
GET /image/1/no-cache
Tempo: 520ms (sempre igual, consulta BD sempre)
```

### Com Cache

**Primeira requisição:**
```
GET /image/1/with-cache
Tempo: 530ms (MISS - consulta BD e salva em cache)
```

**Requisições subsequentes:**
```
GET /image/1/with-cache
Tempo: 5-10ms (HIT - vem do cache)
```

**Melhoria:** 98-99% mais rápido! 🚀

## 🧪 Teste de Performance Automatizado

Execute o script de teste:

```bash
npm run test-performance
```

Este script vai:
1. Fazer 10 requisições SEM cache
2. Fazer 10 requisições COM cache
3. Calcular estatísticas
4. Mostrar a melhoria de performance

**Exemplo de saída:**
```
═══════════════════════════════════════════════════════════
COMPARAÇÃO DE PERFORMANCE
═══════════════════════════════════════════════════════════

Tempo Médio Comparação:
   Sem Cache: 520ms
   Com Cache: 12ms
   Redução: 508ms

✓ Melhoria de Performance: 97.69%
```

## 🔍 Como o Cache Funciona

### Processo COM Cache:

```
Requisição GET /image/1/with-cache
    ↓
[1] Verificar se existe em Redis
    ├─ SIM (HIT): Retornar do cache (~5ms)
    └─ NÃO (MISS):
        ↓
[2] Consultar Banco de Dados (~500ms)
    ↓
[3] Salvar no Redis com TTL de 1 hora
    ↓
[4] Retornar resultado ao cliente
```

### Configurações do Cache

```javascript
// TTL (Time To Live) em segundos
const TTL_IMAGE = 3600;  // 1 hora
const TTL_LIST = 1800;   // 30 minutos
```

## 🔧 Configurações Importantes

### Latência Simulada do Banco de Dados

Para demonstrar melhor os benefícios, a aplicação simula uma latência de **500ms** ao buscar imagens do banco:

```javascript
// src/database.js
const getImageFromDB = (id) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {  // Simula latência de 500ms
      db.get('SELECT * FROM images WHERE id = ?', ...);
    }, 500);
  });
};
```

**Para ajustar:** Edite o valor em `setTimeout(() => {...}, 500)` em `src/database.js`

## 📱 Dados de Teste

A aplicação cria automaticamente 3 imagens de teste:
- imagem-produto-1.jpg
- imagem-produto-2.jpg
- imagem-produto-3.jpg

Para adicionar mais imagens, use a interface web ou faça um POST em `/api/image/upload`.

## 📊 Monitorar Redis

### Console do Redis CLI

```powershell
C:\redis\redis-cli.exe
```

Comandos úteis:

```redis
PING                    # Verificar conexão
KEYS *                  # Listar todas as chaves
KEYS image:*            # Listar chaves de imagens
GET image:1             # Ver conteúdo de uma chave
TTL image:1             # Ver tempo até expiração
DEL image:1             # Deletar uma chave
FLUSHDB                 # Limpar tudo
INFO                    # Informações do servidor
MONITOR                 # Ver operações em tempo real
```

### Arquivos de Configuração

- **Configuração padrão:** `C:\redis\redis.windows.conf`
- **Configuração serviço:** `C:\redis\redis.windows-service.conf`

## 📋 Configurações do Projeto

### Arquivo `.env`

```dotenv
# Porta do servidor Express
PORT=3000

# Configuração do Redis Local
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_USER=              # Deixar vazio se sem autenticação
REDIS_PASSWORD=          # Deixar vazio se sem autenticação

# Ambiente
NODE_ENV=development
```

### TTL (Time To Live) - Configurável

Edite em `src/cache.js`:

```javascript
const TTL_IMAGE = 3600;  // 1 hora (em segundos)
const TTL_LIST = 1800;   // 30 minutos
```

## 🚀 Performance Esperada

### Sem Cache (sempre consulta BD)
- ⏱️ **Tempo:** 500-520ms (consistente)
- 📊 **Variação:** Mínima

### Com Cache - Cache Miss (primeira requisição)
- ⏱️ **Tempo:** 500-530ms (igual ao BD)
- 💾 **O que acontece:** Consulta BD + Salva em cache

### Com Cache - Cache Hit (requisições subsequentes)
- ⏱️ **Tempo:** 0-5ms ⚡
- 📊 **Melhoria:** **98-99% mais rápido**

## 🐛 Resolvendo Problemas

### ❌ Redis não conecta

**Problema:** "Error: connect ECONNREFUSED" ou "⚠ Erro ao conectar no Redis"

**Solução:**

1. ✅ Verifique se Redis está rodando:
   ```powershell
   C:\redis\redis-cli.exe ping
   ```
   
   Deve retornar: `PONG`

2. ✅ Se retornar erro, inicie Redis em um terminal separado:
   ```powershell
   C:\redis\redis-server.exe
   ```

3. ✅ Aguarde aparecer: `Ready to accept connections`

4. ✅ **Após iniciar Redis, inicie o servidor Node em outro terminal:**
   ```bash
   npm start
   ```

**Nota:** A aplicação funciona mesmo sem Redis (modo sem cache), mas para ver os benefícios você precisa de Redis rodando.

### ❌ Porta 3000 em uso

**Problema:** "Error: listen EADDRINUSE: address already in use :::3000"

**Solução:**

```bash
# Mude a porta em .env
PORT=3001
```

Depois reinicie o servidor.

### ❌ Módulos não encontrados

**Problema:** "Cannot find module 'redis'" ou similar

**Solução:**

```bash
npm install
npm start
```

### ❌ Redis está lento ou recusa conexões

**Solução:**

1. Limpe o cache:
   ```powershell
   C:\redis\redis-cli.exe FLUSHDB
   ```

2. Reinicie Redis:
   - Feche a janela do Redis
   - Execute novamente: `C:\redis\redis-server.exe`

### ✅ Verificar Status

Para ver o status completo:

```powershell
# Redis CLI interativo
C:\redis\redis-cli.exe
127.0.0.1:6379> PING
PONG
127.0.0.1:6379> INFO
(mostra informações detalhadas)
127.0.0.1:6379> KEYS *
(lista todas as chaves)
127.0.0.1:6379> FLUSHDB
(limpa o banco)
```

## 📝 Relatório de Demonstração

Para criar um relatório completo da atividade:

### 1. Capte Screenshots:
- [ ] Interface da aplicação
- [ ] Resultado "Sem Cache"
- [ ] Resultado "Com Cache" (HIT)
- [ ] Comparação de Performance
- [ ] Estatísticas da Aplicação

### 2. Copie a saída do teste:
```bash
npm run test-performance > relatorio.txt
```

### 3. Análise de Desempenho:
- Tempo médio SEM cache: ___ ms
- Tempo médio COM cache: ___ ms
- Redução: ___ ms
- Melhoria percentual: ___ %

## 🎓 Conceitos Aprendidos

✅ **Cache**: Armazenagem temporária de dados frequentemente acessados

✅ **Redis**: Banco de dados em memória para cache e sessões

✅ **TTL (Time To Live)**: Tempo até expiração automática de dados

✅ **Cache Hit**: Dado encontrado no cache (rápido)

✅ **Cache Miss**: Dado não está em cache, precisa consultar BD (lento)

✅ **Performance**: Redução de latência e uso de banda

✅ **BLOB**: Binary Large Object - dados binários (imagens, vídeos)

## 📚 Referências

- [Redis Documentation](https://redis.io/documentation)
- [Documentação Node.js Redis](https://github.com/redis/node-redis)
- [Express.js Guide](https://expressjs.com/)

## 👨‍💻 Autor

Atividade prática desenvolvida como parte do curso de **Otimização de Aplicações**.

---

## ✅ Checklist de Inicialização

- [ ] Redis instalado em `C:\redis\`
- [ ] `npm install` executado
- [ ] Terminal 1: `C:\redis\redis-server.exe` rodando
- [ ] Terminal 2: `npm start` rodando
- [ ] Browser: http://localhost:3000 abrindo
- [ ] Status mostrando: ✓ Redis Conectado
- [ ] Testes de cache funcionando (COM e SEM cache)

## 🎯 Próximos Passos

1. ✅ Testar a interface web
2. ✅ Comparar tempos de resposta
3. ✅ Executar teste de performance automatizado
4. ✅ Analisar logs de cache (HIT/MISS)
5. ✅ Ajustar TTL conforme necessário
6. ✅ Documentar resultados para relatório

---

**👨‍💻 Desenvolvido como atividade prática de Otimização com Redis**

**Última atualização:** 7 de abril de 2026
