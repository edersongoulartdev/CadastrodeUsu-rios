# Copilot Instructions

## Projeto
Frontend simples com duas páginas: blog com alternância de tema (index) e sistema de cadastro de usuários com persistência (pratique).

## Arquitetura

**Estrutura por funcionalidade:**
- `index.html/js/css` - Blog com tema light/dark
- `pratique.html/js/css` - Formulário de cadastro com integração CEP

**Padrões principais:**
- **Classes ES6**: Encapsulamento em `CadastroUsuario` (pratique.js) - única classe do projeto
- **localStorage**: Persistência de tema (index.js) e cadastro (práticas de auto-save + backup)
- **API externa**: Integração com ViaCEP para busca de endereços por CEP
- **Event Listeners**: Todos os controles iniciados em `initializeEvents()` durante construção da classe

## Fluxos Críticos

### 1. Alternância de Tema (index.js)
```javascript
// Detecta tema salvo no localStorage → aplica classe .dark ao body
// Alterna com botão "#botaoTema" → atualiza localStorage + UI
// DOMContentLoaded restaura estado do usuário
```

### 2. Busca de CEP (pratique.js)
```javascript
// Validação: CEP deve ter 8 dígitos (sem formatação)
// Fetch para https://viacep.com.br/ws/{CEP}/json/
// Preenche campos: logradouro, bairro, cidade, estado
// Auto-trigger no blur do campo CEP OU clique no botão "Buscar"
// Estados: loading, sucesso, erro (exibe em #mensagem por 5s)
```

### 3. Persistência de Cadastro
```javascript
// salvarDadosTemporarios() → disparada em cada input → localStorage.cadastroTemporario
// carregarDadosSalvos() → DOMContentLoaded → restaura formulário
// salvarCadastro() → submit → localStorage.cadastroUsuario + limpa temporário
// limparFormulario() → requer confirmação + apaga ambas as chaves
```

## Convenções e Padrões

- **Formatação automática**: CEP (xxxxx-xxx) e telefone ((xx) xxxxx-xxxx) no `addEventListener('input')`
- **IDs descritivos**: "formCadastro", "btnBuscarCep", "btnLimpar", "mensagem"
- **Feedback visual**: Classes CSS `.mensagem.sucesso` e `.mensagem.erro` + texto dinâmico
- **Validação**: Apenas campos obrigatórios em loop - sem regex complexo, apenas `.trim()` e `.length`

## Dependências Externas

- **ViaCEP API**: Busca endereço por CEP (sem CORS issues, responde com JSON)
- **localStorage**: Padrão de persistência - sempre verificar com `.getItem()` antes de `.JSON.parse()`

## Convenções de Código

- **Linguagem de comentários**: Português brasileiro (com erros ortográficos existentes)
- **Nomes de variáveis**: camelCase português (ex: "cepInput", "camposObrigatorios")
- **Template literals**: Usados para URLs e mensagens dinâmicas
- **try/catch**: Aplicado em requisições fetch; `.finally()` sempre limpa loading state

## Pontos de Atenção

1. **CSS sem framework**: Todos estilos em arquivos CSS puros - respeitar estrutura de seletores existentes
2. **Sem validação de email**: Campo tipo `email` existe mas sem validação adicional
3. **Estado global**: Não há - tudo encapsulado na classe ou localStorage
4. **Sem responsividade mobile**: `.cep-group` usa grid 1fr auto, mas sem media queries para mobile
