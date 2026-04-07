# 📋 CHECKLIST DE ENTREGA - ATIVIDADE COM REDIS

## ✅ ETAPA 1: AMBIENTE
- [ ] Node.js instalado: `node --version`
- [ ] npm instalado: `npm --version`
- [ ] Redis instalado e rodando: `redis-cli ping` → PONG
- [ ] Dependências instaladas: `npm install` ✓

## ✅ ETAPA 2: APLICAÇÃO DESENVOLVIDA
- [ ] Banco de dados SQLite com tabela de imagens (BLOB)
- [ ] Servidor Express na porta 3000
- [ ] Integração com Redis para cache
- [ ] Endpoints de teste sem/com cache
- [ ] Interface web para testes

## ✅ ETAPA 3: EXECUTAR E DEMONSTRAR

### Passo 1: Iniciar Servidor
```bash
npm start
```
**Esperado:** "Servidor rodando em http://localhost:3000"

### Passo 2: Abrir Interface Web
```
http://localhost:3000
```

### Passo 3: Testar SEM Cache
1. Ir para aba "Sem Cache"
2. Clicar em "Testar Sem Cache"
3. Anotar o tempo (~520ms)
4. Repetir 5 vezes
5. **Resultado esperado:** Sempre lento (~520ms)

### Passo 4: Testar COM Cache
1. Ir para aba "Com Cache"
2. Clicar em "Testar Com Cache"
3. **1ª requisição:** Deve ser lenta (~530ms) - MISS
4. **2-5ª requisições:** Devem ser rápidas (~5-10ms) - HIT
5. **Resultado esperado:** Melhoria de 98-99%

### Passo 5: Ver Comparação
1. Clicar em "Executar Comparação"
2. Anotar o percentual de melhoria
3. **Resultado esperado:** 70-98% mais rápido

### Passo 6: Ver Estatísticas
1. Clicar em "Atualizar Estatísticas"
2. Anotar:
   - Total de requisições
   - Cache hits
   - Taxa de acerto
   - Melhoria percentual

## ✅ ETAPA 4: TESTE AUTOMATIZADO

Em outro terminal:
```bash
npm run test-performance
```

**Resultado esperado:**
- 10 requisições sem cache (~520ms cada)
- 10 requisições com cache (primeira ~530ms, resto ~5ms)
- Melhoria percentual: ~97%

## ✅ ETAPA 5: CAPTURAR EVIDÊNCIAS

### Screenshots necessários:

1. **Screenshot 1: Interface Web**
   - Mostrandoreço do servidor em http://localhost:3000
   - Status do Redis: "✓ Redis Conectado"

2. **Screenshot 2: Teste Sem Cache**
   - GET /image/1/no-cache
   - Tempo: ~520ms
   - Cache: DISABLED

3. **Screenshot 3: Teste Com Cache (1ª requisição)**
   - GET /image/1/with-cache
   - Tempo: ~530ms
   - Cache: MISS

4. **Screenshot 4: Teste Com Cache (2ª requisição)**
   - GET /image/1/with-cache
   - Tempo: ~5ms
   - Cache: HIT

5. **Screenshot 5: Comparação de Performance**
   - Mostrando a melhoria percentual
   - Tempo Sem Cache vs Com Cache

6. **Screenshot 6: Estatísticas**
   - Total de requisições
   - Cache hits/misses
   - Taxa de acerto

7. **Screenshot 7: Teste de Performance**
   - Saída do `npm run test-performance`
   - Mostrando melhoria percentual

## ✅ ETAPA 6: PREPARAR RELATÓRIO

### Relatório deve conter:

#### 1. Introdução
- Objetivo: Otimizar aplicação com cache Redis
- Tecnologias: Node.js, Express, Redis, SQLite

#### 2. Arquitetura
- Banco de dados: SQLite com imagens (BLOB)
- Cache: Redis com TTL de 1 hora
- API: Express.js com endpoints de teste

#### 3. Resultados de Teste

**Teste SEM Cache:**
```
Tempo médio: 520ms
Requisições: 10
Resultado: Sempre lento
```

**Teste COM Cache:**
```
Primeira requisição (MISS): 530ms
Requisições seguintes (HIT): 5-10ms
Média: [calcular]
```

**Comparação:**
```
Tempo SEM cache: 520ms
Tempo COM cache: [de resultado]
Redução: [calcular]
Melhoria: [calcular %]
```

#### 4. Análise
- Como o cache reduziu latência
- Impacto na experiência do usuário
- Casos de uso ideal para Redis

#### 5. Conclusão
- Cache é essencial para performance
- Redis é solução eficaz
- Redução significativa de carga no BD

#### 6. Anexos
- Screenshots da interface
- Saída do teste automatizado
- Logs de execução

## ✅ ETAPA 7: ARQUIVOS PARA SUBMETER

Proprios submeter:

```
atvd redis/
├── src/
│   ├── server.js
│   ├── database.js
│   ├── cache.js
│   └── performance-test.js
├── public/
│   └── index.html
├── package.json
├── package-lock.json
├── .env
├── README.md
├── INICIO_RAPIDO.md
└── relatorio.pdf (ou .docx)
```

## ✅ ETAPA 8: DEMONSTRAÇÃO FINAL

Se houver apresentação presencial:

1. Iniciar servidor: `npm start`
2. Abrir navegador: http://localhost:3000
3. Demonstrar:
   - [ ] Teste SEM cache (lento)
   - [ ] Teste COM cache (rápido)
   - [ ] Comparação de performance
   - [ ] Estatísticas da aplicação
4. Executar: `npm run test-performance`
5. Mostrar os resultados

## 🎯 Critérios de Avaliação

- [ ] Código funciona sem erros
- [ ] Redis está integrado e funcionando
- [ ] Cache reduz tempo de resposta em >50%
- [ ] Interface web permite testar
- [ ] Estatísticas mostram melhoria
- [ ] Relatório bem apresentado
- [ ] Código bem documentado

## ⚠️ TROUBLESHOOTING

### Redis não conecta
```bash
redis-cli ping
# Se não retornar PONG, iniciar:
redis-server
```

### Port 3000 em uso
```bash
# Mudar em .env
PORT=3001
# Acessar: http://localhost:3001
```

### Erro de módulo
```bash
# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

---

## 📞 CHECKLIST FINAL

- [ ] Aplicação rodando sem erros
- [ ] Redis conectado e respondendo
- [ ] Cache funcionando (comproved por HIT/MISS)
- [ ] Performance melhorou visualmente
- [ ] Teste automatizado executado
- [ ] Screenshots capturados
- [ ] Relatório escrito
- [ ] Código comentado e limpo
- [ ] README.md atualizado
- [ ] Pronto para submeter!

---

**Data de entrega:** ___/___/_______

**Status:** [ ] Pronto para Submeter

**Observações:**
```
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________
```

---

🚀 **BOA SORTE NA ATIVIDADE!**
