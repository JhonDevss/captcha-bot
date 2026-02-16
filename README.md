# 🔐 Sistema de Verificação - Bot Discord

## ⚙️ Configuração Inicial

Assim que o bot entrar no seu servidor, siga estes passos:

### 1. Configurar o Sistema de Verificação
Use o comando `/verify setup` para abrir o painel de configuração e defina:

- **Tipo de Verificação**: Captcha com imagem ou Botão simples
- **Cargo Verificado**: Qual cargo será dado após a verificação
- **Canal do Painel**: Onde o painel de verificação será exibido
- **Canal de Logs**: Para registrar todas as verificações (opcional)
- **Mensagem**: Personalize o texto do painel
- **Cor**: Customize a cor de destaque
- **Imagem**: Adicione uma imagem ao painel (opcional)

### 2. Enviar o Painel de Verificação
Use o botão **"Enviar painel"** no painel de configuração para publicar o painel no canal escolhido.

---

## 📝 Comandos Disponíveis

### `/verify setup`
**Descrição**: Abre o painel de configuração do sistema de verificação.

**Acesso**: Administradores apenas

**O que você pode fazer**:
- Escolher entre verificação por **Captcha** ou **Botão**
- Definir qual cargo será dado aos membros verificados
- Configurar o canal onde o painel será exibido
- Definir um canal para logs de verificações
- Personalizar a mensagem exibida no painel
- Customizar a cor e adicionar imagem ao painel
- **Visualizar** o painel antes de enviar
- **Enviar** o painel diretamente do configurador

---

## 🎨 Tipos de Verificação

### Modo: **Captcha** 🔤

Sistema avançado de verificação com desafio visual.

```
┌─────────────────────────────┐
│   🔐 Verificação            │
│   Resolva o captcha         │
├─────────────────────────────┤
│  [🔤 Resolver Captcha]      │
└─────────────────────────────┘
```

**Como funciona**:
1. Membro clica em "Resolver Captcha"
2. Bot envia uma imagem com 6 caracteres via **DM**
3. Membro digita os caracteres no privado do bot
4. Sistema valida a resposta (case-sensitive)
5. Membro recebe o cargo se acertar

**Características**:
- ✅ 6 caracteres alfanuméricos (A-Z, a-z, 0-9)
- ✅ Maiúsculas e minúsculas importam
- ✅ 3 tentativas para acertar
- ✅ Distorções avançadas (rotação, escala, cores variadas)
- ✅ Ruído visual (linhas e pontos)
- ✅ Auto-delete de tentativas erradas
- ✅ Expira após 1 hora se não completado

### Modo: **Botão** 🔘

Verificação simples e instantânea.

```
┌─────────────────────────────┐
│   🔐 Verificação            │
│   Clique para verificar-se  │
├─────────────────────────────┤
│  [✅ Verificar-se]          │
└─────────────────────────────┘
```

**Como funciona**:
1. Membro clica em "Verificar-se"
2. Recebe o cargo imediatamente
3. Confirmação enviada via mensagem efêmera

**Ideal para**:
- ✅ Servidores que precisam de verificação rápida
- ✅ Evitar bots simples sem complexidade
- ✅ UX mais amigável para novos membros

---

## 📊 Sistema de Logs

Quando configurado, o bot registra **todas** as verificações em um canal específico:

### Logs de Verificação por Captcha

```
✅ Verificação por Captcha - Sucesso
Usuário: @João (123456789)
Tentativas: 2/3
Data: 16/02/2026 14:30:45
```

```
❌ Verificação por Captcha - Falha
Usuário: @Maria (987654321)
Tentativas: 3/3
Razão: Excedeu número de tentativas
Data: 16/02/2026 14:35:12
```

### Logs de Verificação por Botão

```
✅ Verificação por Botão - Sucesso
Usuário: @Pedro (555666777)
Data: 16/02/2026 14:40:22
```

---

## 🎯 Personalizando o Painel

Ao usar `/verify setup`, você pode customizar:

### 1. **Mensagem do Painel**
- Texto que aparece no painel de verificação
- Suporta Markdown (negrito, itálico, etc.)
- Exemplo: `**Bem-vindo!** Clique abaixo para se verificar.`

### 2. **Cor do Painel**
- Use formato HEX (#RRGGBB)
- Exemplos: `#5865F2` (azul), `#43B581` (verde), `#F04747` (vermelho)

### 3. **Imagem do Painel**
- URL de uma imagem para exibir no painel
- Aceita qualquer URL de imagem válida (PNG, JPG, GIF)
- Exemplo: `https://i.imgur.com/exemplo.png`

---

## 🔐 Sistema de Captcha Avançado

### Geração de Captcha

O sistema gera captchas **altamente seguros**:

- **Caracteres**: A-Z (maiúsculas), a-z (minúsculas), 0-9
- **Quantidade**: caracteres aleatórios
- **Distorções**:
  - Rotação: até ±34° por caractere
  - Escala: variação de até 40% horizontal e 30% vertical
  - Posição vertical: variação de ±15px
  - Cores: tons de cinza variados por caractere
- **Ruído Visual**:
  - 8 linhas aleatórias em tons de cinza
  - 60 pontos aleatórios com opacidade variável
- **Formato**: PNG 200x100px

### Validação

- **Case-Sensitive**: Maiúsculas e minúsculas devem corresponder exatamente
- **3 Tentativas**: Após 3 erros, o captcha é cancelado
- **Auto-Delete**: Mensagens erradas são deletadas automaticamente
- **Via DM**: Toda comunicação é privada entre bot e membro

### Segurança

- ✅ Impossível para bots simples
- ✅ Dificulta ataques automatizados
- ✅ OCR resistente devido às distorções
- ✅ Expira automaticamente após inatividade

---

## ⚡ Dicas Importantes

### ✅ Boas Práticas

1. **Teste antes de usar**: Sempre teste a verificação em um canal privado
2. **Configure logs**: Monitore tentativas de verificação suspeitas
3. **Escolha o tipo certo**: 
   - Use **Captcha** para servidores que sofrem raids
   - Use **Botão** para servidores comunitários normais
4. **Personalização**: Use cores e mensagens que combinem com sua marca
5. **DMs abertos**: Avise membros para abrirem DMs se usar captcha

### ⚠️ Coisas a Evitar

1. ❌ Não coloque o cargo verificado acima do cargo do bot
2. ❌ Não use URLs inválidas para imagens
3. ❌ Não configure o mesmo canal para logs e painel
4. ❌ Não remova permissões do bot após configurar
5. ❌ Não mude o tipo de verificação sem avisar os membros

---

## 🆘 Troubleshooting

### Problema: Painel não aparece
**Solução**: Verifique se o bot tem permissão de `Enviar Mensagens` e `Incorporar Links` no canal

### Problema: Captcha não é enviado
**Solução**: O membro precisa ter DMs abertas. Configure as permissões do servidor para permitir DMs de membros

### Problema: Captcha não é aceito
**Solução**: Lembre que maiúsculas e minúsculas importam! Digite exatamente como está na imagem

### Problema: Cargo não é adicionado
**Solução**: 
1. Verifique se o cargo do bot está acima do cargo de verificado
2. Confirme que o bot tem permissão `Gerenciar Cargos`
3. Verifique se o cargo ainda existe no servidor

### Problema: Logs não aparecem
**Solução**: 
1. Configure o canal de logs em `/verify setup`
2. Dê permissão de `Enviar Mensagens` no canal de logs
3. Verifique se o canal ainda existe

### Problema: Botão não responde
**Solução**: O painel pode estar desatualizado. Envie um novo painel usando `/verify setup`

---

## 📊 Dados Armazenados

O bot usa **JSON** para armazenar:
- Configurações de verificação por servidor
- Logs de tentativas de verificação
- Captchas ativos em memória (temporários)

**Localização**: `data/verification/`

---

## 🤝 Suporte

Se encontrar problemas ou tiver sugestões:
1. Verifique o README novamente
2. Consulte o FAQ abaixo
3. Entre em contato comigo pelo chat

---

## ❓ FAQ

**P: Posso ter múltiplos painéis de verificação?**
R: Não, há apenas um painel por servidor. Mas você pode reenviá-lo em diferentes canais.

**P: O captcha diferencia maiúsculas de minúsculas?**
R: Sim! Digite exatamente como aparece na imagem, respeitando maiúsculas e minúsculas.

**P: Quantas tentativas tenho no captcha?**
R: 3 tentativas. Após errar 3 vezes, você precisa solicitar um novo captcha.

**P: Posso mudar de captcha para botão depois?**
R: Sim! Use `/verify setup` novamente e escolha o novo tipo. Depois reenvie o painel.

**P: O captcha expira?**
R: Sim, após 1 hora de inatividade. Solicite um novo se necessário.

**P: Preciso abrir meu DM?**
R: Apenas se usar verificação por captcha. Para verificação por botão, não é necessário.

**P: Os logs ficam salvos permanentemente?**
R: Sim, no arquivo JSON. Você pode acessá-los no canal de logs configurado.

**P: Posso customizar as cores dos botões?**
R: A cor do painel sim, mas a cor do botão de verificação é definida pelo tipo (verde para botão, azul para captcha).

**P: O bot funciona em DMs?**
R: Apenas para responder captchas. O comando `/verify` funciona apenas em servidores.

---

## 🛠️ Stack Tecnológico

Este bot foi desenvolvido com:

- **Framework Base**: [@constatic/base](https://constatic-docs.vercel.app/en) by [@rinckodev](https://github.com/rinckodev)
- **Bot Framework**: Discord.js 14.25.1
- **UI Components**: @magicyan/discord 1.7.0
- **Linguagem**: TypeScript 5.9.3
- **Geração de Imagens**: canvas (última versão)
- **Banco de Dados**: JSON file-based storage
- **Ferramentas**: tsx para desenvolvimento

### Sobre o Sistema de Verificação

⚠️ **100% Autoral** — Todo o código do sistema foi desenvolvido do zero, incluindo:
- Sistema de configuração interativo
- Geração avançada de captchas
- Logs detalhados de verificações
- Suporte a dois modos de verificação
- Interface de usuário customizável

A base [@constatic/base](https://constatic-docs.vercel.app/en) foi utilizada apenas para agilizar o desenvolvimento inicial, fornecendo estrutura de projeto e utilitários comuns. Todo o código utilizado no sistema de verificação é criação original.

---

## 📝 Versão

**Sistema de Verificação v1.0.0**

---

## 🎯 Permissões Necessárias

Para funcionamento completo, o bot precisa de:

### Permissões no Servidor
- ✅ `MANAGE_ROLES` - Adicionar cargo aos membros verificados
- ✅ `SEND_MESSAGES` - Enviar mensagens nos canais
- ✅ `EMBED_LINKS` - Exibir containers e embeds
- ✅ `ATTACH_FILES` - Enviar imagens de captcha (via DM)
- ✅ `READ_MESSAGE_HISTORY` - Ler mensagens para contexto

### Permissões Administrativas (Comandos)
- ✅ `ADMINISTRATOR` - Para usar `/verify setup`

### Hierarquia de Cargos
- ⚠️ O cargo do bot deve estar **acima** do cargo de verificado na hierarquia
