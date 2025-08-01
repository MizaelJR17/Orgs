import { Component, inject, Input, Output, OnDestroy, Renderer2, EventEmitter, ViewChild, ElementRef, OnInit } from '@angular/core';
import { AttendanceService } from 'src/app/core/services/attendance/attendance.service';
import { environment } from "../../../environments/environment";
import { TypeDocumentStorageEnum } from 'src/app/core/enum/type-document-storage.enum';
import { DocumentService } from 'src/app/core/services/document/document.service';
import { TokenService } from 'src/app/core/services/security/token.service';
import { FileUtils } from 'src/app/core/common/FileUtils';

@Component({
  selector: 'app-jitsi',
  templateUrl: './jitsi.component.html',
  styleUrls: ['./jitsi.component.css'],
})
export class JitsiComponent implements OnDestroy, OnInit {
  @Output() apiReady = new EventEmitter<any>();
  @ViewChild('videoElement', { static: false }) videoElement!: ElementRef<HTMLVideoElement>;
  
  @Input() set dataJitsi(data: { room: string; userName: string }) {
    if (data.room && data.userName) {
      this.room = data.room;
      this.userName = data.userName;
      if (this.mediaTestCompleted) {
        this.loadJitsiScript().then(() => {
          this.initJitsiMeet();
        });
      }
    }
  }

  userName = '';
  room = '';
  private isAudioMuted = false;
  private isVideoMuted = false;
  private audioFailCount = 0;
  private videoFailCount = 0;
  private attendanceService: AttendanceService = inject(AttendanceService);
  private tokenService = inject(TokenService);
  private documentService = inject(DocumentService);

  selectedVideoDeviceId: string = '';
  selectedAudioDeviceId: string = '';
  videoDevices: MediaDeviceInfo[] = [];
  audioDevices: MediaDeviceInfo[] = [];
  private mediaStream: MediaStream | null = null;
  mediaTestCompleted = false;

  // Media test states
  videoTestSuccess = false;
  videoTestFailed = false;
  audioTestSuccess = false;
  audioTestFailed = false;

  constructor(private renderer: Renderer2) { }

  ngOnInit(): void {
    this.enumerateDevices().then(() => {
      this.startMediaTest();
    });
  }

  ngOnDestroy(): void {
    this.attendanceService.updateRoom(this.room, false).subscribe();
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
    }
  }

  // Progress calculation methods
  getProgressPercentage(): number {
    const totalSteps = this.getTotalSteps();
    const completedSteps = this.getCompletedSteps();
    return totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;
  }

  getCompletedSteps(): number {
    let completed = 0;
    if (this.videoTestSuccess || this.videoTestFailed) completed++;
    if (this.audioTestSuccess || this.audioTestFailed) completed++;
    return completed;
  }

  getTotalSteps(): number {
    return 2; // Video and Audio tests
  }

  // Retry methods
  retryVideoTest(): void {
    this.videoTestSuccess = false;
    this.videoTestFailed = false;
    this.testVideoAccess();
  }

  retryAudioTest(): void {
    this.audioTestSuccess = false;
    this.audioTestFailed = false;
    this.testAudioAccess();
  }

  retryAllTests(): void {
    this.videoTestSuccess = false;
    this.videoTestFailed = false;
    this.audioTestSuccess = false;
    this.audioTestFailed = false;
    this.mediaTestCompleted = false;
    this.startMediaTest();
  }

  onContinue(): void {
    this.mediaTestCompleted = true;
    if (this.room && this.userName) {
      this.loadJitsiScript().then(() => {
        this.initJitsiMeet();
      });
    }
  }

  onContinueAnyway(): void {
    this.mediaTestCompleted = true;
    if (this.room && this.userName) {
      this.loadJitsiScript().then(() => {
        this.initJitsiMeet();
      });
    }
  }

  private loadJitsiScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = this.renderer.createElement('script');
      script.src =
        'https://' +
        environment.SERVER_JITSI +
        '/vpaas-magic-cookie-8192c00661e640209f12fd36c439ba6a/external_api.js';
      script.onload = () => resolve();
      script.onerror = (error: any) => reject(error);
      this.renderer.appendChild(document.body, script);
    });
  }

  private initJitsiMeet(): void {
    const options = {
      roomName: this.room,
      userInfo: {
        displayName: this.userName,
      },
      parentNode: document.querySelector('#jitsi-container'),
      configOverwrite: {
        startWithAudioMuted: true,
        disableInviteFunctions: true,
        disablePolls: true,
        hideLogo: true,
        defaultLogoUrl: 'images/watermark.svg',
        toolbarButtons: [
          'microphone',
          'camera',
          'chat',
          'tileview',
          'videoquality',
          'fullscreen',
          'settings',
        ],
        buttonsWithNotifyClick: [
          { key: 'microphone', preventExecution: false },
          { key: 'camera', preventExecution: false },
        ],
        participantsPane: {
          hideModeratorSettingsTab: true,
        },
        disableProfile: true,
        disableModeratorIndicator: true,
        prejoinConfig: {
          enabled: true,
          hideDisplayName: false,
          alwaysShowOverlay: false
        },
        welcomePage: {
          disable: true,
        },
        conferenceInfo: {
          autoHide: ['insecure-room'],
        },
        deeplinking: { disabled: true },
        screenshotCapture: {
          enabled: true,
          mode: 'always',
        },
      },
      interfaceConfig: {
        DEFAULT_LANGUAGE: 'pt',
        SHOW_JITSI_WATERMARK: false,
        DEFAULT_LOGO_URL: '',
      },
    };
    const api = new (window as any).JitsiMeetExternalAPI(environment.SERVER_JITSI, options);

    this.apiReady.emit(api);
    api.executeCommand('toggleAudio');
    this.setupStateListeners(api);
    this.verifyResourceAccessAttempt(api);
    this.screenShot(api);
  }

  private screenShot(api): void {
    api.addEventListener('participantJoined', () => {
      setTimeout(() => {
        (api.captureLargeVideoScreenshot() as Promise<any>).then((data) => {
          if(!data?.dataURL) return;
          const base64Data = data.dataURL.split(';base64,')[1];
          const blob = new FileUtils().base64ToBlob(base64Data);
          const params = new FormData();
          const file = new File([blob], 'teleconsulta');
          params.append('file', file);
          params.append('type', TypeDocumentStorageEnum.PACIENTE_ANEXOS);
          params.append('registryId', this.tokenService.getPatient()?.patientId);
          this.documentService.upload(params).subscribe();
        });
      }, 5000);
    });
  }

  /** Atualiza flags internas quando o Jitsi muda mute/unmute */
  private setupStateListeners(api: any): void {
      api.addEventListener('audioMuteStatusChanged', ({ muted }: { muted: boolean }) => {
          this.isAudioMuted = muted;
      });
      api.addEventListener('videoMuteStatusChanged', ({ muted }: { muted: boolean }) => {
          this.isVideoMuted = muted;
      });
  }

  /**
   * Captura cliques nos botões e verifica se o toggle foi bem-sucedido.
   * Se não, conta como falha e dispara notificação nativa na 3ª falha.
   */
  public verifyResourceAccessAttempt(api: any): void {
    api.addEventListener('toolbarButtonClicked', ({ key }: { key: string }) => {
        if (key === 'microphone') {
            const expected = !this.isAudioMuted;

            setTimeout(() => {
                if (this.isAudioMuted !== expected) {
                    this.audioFailCount++;
                    if (this.audioFailCount === 3) {
                        api.executeCommand('showNotification', {
                            title: 'Erro de Microfone',
                            description:
                                'Erro ao tentar ativar o recurso. Contate o suporte técnico!. (11) 97393-3936',
                            type: 'error',
                            timeout: 'long',
                            uid: 'mic-toggle-error',
                        });
                        this.audioFailCount = 0;
                    }
                } else {
                    this.audioFailCount = 0;
                }
            }, 800);
        }

        if (key === 'camera') {
            const expected = !this.isVideoMuted;
            setTimeout(() => {
                if (this.isVideoMuted !== expected) {
                    this.videoFailCount++;
                    if (this.videoFailCount === 3) {
                        api.executeCommand('showNotification', {
                            title: 'Erro de Câmera',
                            description:
                                'Não foi possível alternar a câmera.  Contate o suporte técnico! (11) 97393-3936',
                            type: 'error',
                            timeout: 'long',
                            uid: 'camera-toggle-error',
                        });
                        this.videoFailCount = 0;
                    }
                } else {
                    this.videoFailCount = 0;
                }
            }, 800);
        }
    });
  }

  async enumerateDevices(): Promise<void> {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      this.videoDevices = devices.filter(d => d.kind === 'videoinput');
      this.audioDevices = devices.filter(d => d.kind === 'audioinput');
  
      if (!this.selectedVideoDeviceId && this.videoDevices.length) {
        this.selectedVideoDeviceId = this.videoDevices[0].deviceId;
      }
      if (!this.selectedAudioDeviceId && this.audioDevices.length) {
        this.selectedAudioDeviceId = this.audioDevices[0].deviceId;
      }
    } catch (err) {
      console.error('Erro ao listar dispositivos:', err);
    }
  }

  async startMediaTest(): Promise<void> {
    // Reset states
    this.videoTestSuccess = false;
    this.videoTestFailed = false;
    this.audioTestSuccess = false;
    this.audioTestFailed = false;
    this.mediaTestCompleted = false;

    // Test video access
    await this.testVideoAccess();
    
    // Test audio access
    await this.testAudioAccess();
    
    // Check if all tests are completed
    if ((this.videoTestSuccess || this.videoTestFailed) && 
        (this.audioTestSuccess || this.audioTestFailed)) {
      this.mediaTestCompleted = true;
    }
  }

  private async testVideoAccess(): Promise<void> {
    try {
      const constraints: MediaStreamConstraints = {
        video: this.selectedVideoDeviceId ? { deviceId: { exact: this.selectedVideoDeviceId } } : true,
        audio: false
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      // Set video element source
      if (this.videoElement && this.videoElement.nativeElement) {
        this.videoElement.nativeElement.srcObject = stream;
      }
      
      this.videoTestSuccess = true;
      this.videoTestFailed = false;
      
      // Store stream for later cleanup
      this.mediaStream = stream;
      
    } catch (err) {
      console.error('Erro ao acessar câmera:', err);
      this.videoTestSuccess = false;
      this.videoTestFailed = true;
    }
  }

  private async testAudioAccess(): Promise<void> {
    try {
      const constraints: MediaStreamConstraints = {
        video: false,
        audio: this.selectedAudioDeviceId ? { deviceId: { exact: this.selectedAudioDeviceId } } : true
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      this.audioTestSuccess = true;
      this.audioTestFailed = false;
      
      // Stop audio stream after test
      stream.getTracks().forEach(track => track.stop());
      
    } catch (err) {
      console.error('Erro ao acessar microfone:', err);
      this.audioTestSuccess = false;
      this.audioTestFailed = true;
    }
  }
}