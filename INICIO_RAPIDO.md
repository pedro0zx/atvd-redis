# 🚀 INSTRUÇÕES RÁPIDAS

## 1️⃣ INSTALAR DEPENDÊNCIAS
```bash
npm install
```

## 2️⃣ INSTALAR REDIS (ESCOLHA UMA OPÇÃO)

### Opção A: WSL2
```bash
sudo apt-get update
sudo apt-get install redis-server
sudo service redis-server start
```

### Opção B: Windows com Scoop
```powershell
scoop install redis
redis-server
```

### Opção C: Docker
```bash
docker run -d -p 6379:6379 redis
```

## 3️⃣ INICIAR APLICAÇÃO
```bash
npm start
```

## 4️⃣ ACESSAR
Abra em seu navegador:
```
http://localhost:3000
```

## 5️⃣ TESTAR PERFORMANCE (OPCIONAL)

Em outro terminal:
```bash
npm run test-performance
```

---

## ⚠️ IMPORTANTE

Se Redis **não estiver disponível**, a aplicação vai funcionar parcialmente (sem cache, mas com mensagem de aviso).

Para testar corretamente, certifique-se que:
```bash
redis-cli ping
# Deve retornar: PONG
```

---

## 📊 FLUXO DE TESTE

1. **Interface Web** (http://localhost:3000)
   - Verificar status do Redis
   - Testar sem cache (lento ~500ms)
   - Testar com cache (rápido ~5ms nas secundárias)
   - Comparar resultados
   - Ver estatísticas

2. **Teste Automatizado**
   - `npm run test-performance`
   - Gera relatório completo
   - Mostra melhoria percentual

---

🎓 **Pronto para entregar! Boa atividade!**
