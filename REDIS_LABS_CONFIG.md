# Configuração Redis Labs - Guia de Customização

## ✅ Alterações Realizadas

Seu projeto foi customizado com sucesso para usar a instância Redis Labs remota!

### 1. **Arquivo `.env` Atualizado**
   - Credenciais do Redis Labs adicionadas
   - Configuração com TLS habilitado (necessário para conexão remota segura)

### 2. **Arquivo `src/cache.js` Atualizado**
   - Integração com variáveis de ambiente
   - Conexão agora aponta para Redis Labs
   - TLS ativado para conexão segura

## 📋 Credenciais da Conexão

```
HOST: redis-14371.crce196.sa-east-1-2.ec2.cloud.redislabs.com
PORT: 14371
USER: default
PASSWORD: KjytmFquox9DWezerUMa4zuqE60UXEkP
TLS: true (ativado)
```

## 🚀 Como Usar

### 1. **Instalar Dependências**
```bash
npm install
```

### 2. **Iniciar o Servidor**
```bash
npm start
# ou com nodemon (desenvolvimento)
npm run dev
```

### 3. **Testar Performance**
```bash
npm run test-performance
```

## 🔍 Verificando a Conexão

Quando o servidor inicia, você verá mensagens como:
```
✓ Banco de dados inicializado
✓ Conectado ao Redis Labs (ao invés de uma instância local)
✓ Conexão com Redis Labs estabelecida com sucesso
```

## 📊 Recursos Disponíveis

Seu projeto agora utiliza:
- **Express.js** - Framework web
- **Redis** (versão 4.6.5) - Cache distribuído
- **SQLite3** - Banco de dados local
- **Multer** - Upload de arquivos

## 🔒 Segurança

As credenciais estão armazenadas no arquivo `.env`, que:
- ✅ Não deve ser commitado no Git
- ✅ Deve estar no `.gitignore`
- ✅ Usa variáveis de ambiente (padrão de segurança)

## 📝 Endpoints Disponíveis

Verifique o arquivo `src/server.js` para os endpoints de:
- Upload de imagens
- Busca com cache
- Estatísticas de performance

## ⚠️ Notas Importantes

1. A conexão usa **TLS/SSL** (padrão Redis Labs)
2. O reconectamento automático está configurado
3. Se a conexão falhar, o app continua funcionando sem cache
4. Todas as operações de cache são não-bloqueantes (async/await)

## 🆘 Troubleshooting

Se tiver problemas:
1. Verifique se a internet está funcionando
2. Confirm que as credenciais no `.env` estão corretas
3. Verifique os logs do console para mensagens de erro
4. Se persistir, tente limpar o cache do npm: `npm cache clean --force`
