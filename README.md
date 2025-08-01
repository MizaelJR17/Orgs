
# 🍎 Orgs 

App de simulação de um e-commerce de produtos naturais


##   📲 Demonstração

https://user-images.githubusercontent.com/80845082/206317276-1db99579-5e74-41ce-82f9-1865d30af93e.mp4


## 🔨 Funcionalidades 
Nesta Versão o App possui as seguintes funcionalides:
- Listagem de Produtos
- Cadastro de Produtos

## 📚 Stack utilizada

- Kotlin
- Grandle

# Componente Jitsi com Wizard de Teste de Mídia

Este componente Angular fornece uma interface completa para integração com Jitsi Meet, incluindo um wizard de teste de câmera e microfone antes de iniciar a reunião.

## Funcionalidades

### 🎥 Wizard de Teste de Mídia
- **Teste de Câmera**: Verifica se a câmera está acessível e funcionando
- **Teste de Microfone**: Verifica se o microfone está acessível e funcionando
- **Barra de Progresso**: Mostra o progresso dos testes em tempo real
- **Estados Visuais**: Diferentes estados para loading, sucesso e erro
- **Botões de Retry**: Permite tentar novamente testes que falharam
- **Preview de Vídeo**: Mostra a visualização da câmera quando o teste é bem-sucedido

### 🎯 Integração Jitsi
- Configuração automática do Jitsi Meet
- Controle de áudio e vídeo
- Captura de screenshots automática
- Notificações de erro para problemas de hardware
- Interface em português

## Como Usar

### 1. Importar o Componente

```typescript
import { JitsiComponent } from './jitsi/jitsi.component';

@Component({
  selector: 'app-root',
  template: `
    <app-jitsi 
      [dataJitsi]="jitsiData"
      (apiReady)="onApiReady($event)">
    </app-jitsi>
  `
})
export class AppComponent {
  jitsiData = {
    room: 'sala-reuniao-123',
    userName: 'Nome do Usuário'
  };

  onApiReady(api: any) {
    console.log('Jitsi API pronta:', api);
  }
}
```

### 2. Configurar o Environment

```typescript
// environment.ts
export const environment = {
  production: false,
  SERVER_JITSI: 'meet.jit.si'
};
```

### 3. Estrutura de Arquivos

```
src/
├── app/
│   ├── jitsi/
│   │   ├── jitsi.component.html
│   │   ├── jitsi.component.ts
│   │   └── jitsi.component.css
│   └── app.component.html
├── core/
│   ├── services/
│   │   ├── attendance/
│   │   ├── document/
│   │   └── security/
│   └── common/
└── environments/
```

## Estados do Wizard

### 🔄 Loading
- Ícone de loading animado
- Mensagem "Inicializando..."
- Cor azul para indicar processamento

### ✅ Sucesso
- Ícone de check verde
- Mensagem de confirmação
- Cor verde para indicar sucesso

### ❌ Erro
- Ícone de X vermelho
- Mensagem de erro
- Botão "Tentar Novamente"
- Cor vermelha para indicar erro

### 🎉 Concluído
- Tela de sucesso com animação
- Botão "Continuar para Reunião"
- Transição suave para o Jitsi

## Métodos Disponíveis

### Progresso
- `getProgressPercentage()`: Retorna porcentagem de progresso
- `getCompletedSteps()`: Retorna número de etapas concluídas
- `getTotalSteps()`: Retorna número total de etapas

### Retry
- `retryVideoTest()`: Tenta novamente o teste de câmera
- `retryAudioTest()`: Tenta novamente o teste de microfone
- `retryAllTests()`: Reinicia todos os testes

### Navegação
- `onContinue()`: Continua para a reunião (sucesso)
- `onContinueAnyway()`: Continua mesmo com erros

## Estilos CSS

O componente inclui estilos responsivos e modernos:

- **Design System**: Cores consistentes e tipografia moderna
- **Responsivo**: Adapta-se a diferentes tamanhos de tela
- **Animações**: Transições suaves e feedback visual
- **Acessibilidade**: Contraste adequado e navegação por teclado

## Configurações Jitsi

O componente configura automaticamente:

```typescript
const options = {
  roomName: this.room,
  userInfo: { displayName: this.userName },
  configOverwrite: {
    startWithAudioMuted: true,
    disableInviteFunctions: true,
    disablePolls: true,
    hideLogo: true,
    toolbarButtons: [
      'microphone', 'camera', 'chat', 'tileview',
      'videoquality', 'fullscreen', 'settings'
    ],
    prejoinConfig: { enabled: true },
    welcomePage: { disable: true }
  },
  interfaceConfig: {
    DEFAULT_LANGUAGE: 'pt',
    SHOW_JITSI_WATERMARK: false
  }
};
```

## Tratamento de Erros

### Problemas de Hardware
- Detecção automática de falhas
- Contador de tentativas (3 tentativas antes de notificar)
- Notificações nativas do Jitsi
- Opção de continuar mesmo com problemas

### Permissões
- Solicitação automática de permissões
- Feedback visual para permissões negadas
- Instruções claras para o usuário

## Dependências

```json
{
  "dependencies": {
    "@angular/core": "^15.0.0",
    "@angular/common": "^15.0.0"
  }
}
```

## Serviços Necessários

O componente utiliza os seguintes serviços (que devem ser implementados):

- `AttendanceService`: Gerenciamento de presença
- `DocumentService`: Upload de documentos
- `TokenService`: Gerenciamento de tokens
- `FileUtils`: Utilitários para arquivos

## Exemplo Completo

```typescript
// app.component.ts
export class AppComponent {
  jitsiData = {
    room: 'reuniao-medica-456',
    userName: 'Dr. João Silva'
  };

  onApiReady(api: any) {
    // Configurações adicionais após API estar pronta
    api.executeCommand('setVideoQuality', 'high');
  }
}
```

```html
<!-- app.component.html -->
<div class="app-container">
  <app-jitsi 
    [dataJitsi]="jitsiData"
    (apiReady)="onApiReady($event)">
  </app-jitsi>
</div>
```

## Contribuição

Para contribuir com melhorias:

1. Fork o projeto
2. Crie uma branch para sua feature
3. Implemente as mudanças
4. Teste em diferentes navegadores
5. Submeta um pull request

## Licença

Este projeto está sob a licença MIT.
