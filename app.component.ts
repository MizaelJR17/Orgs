import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  jitsiData = {
    room: 'test-room-123',
    userName: 'Usuário Teste'
  };

  onApiReady(api: any) {
    console.log('Jitsi API está pronta:', api);
    // Aqui você pode adicionar lógica adicional quando a API estiver pronta
  }
}