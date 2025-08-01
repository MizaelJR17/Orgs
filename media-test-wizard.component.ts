import { Component, OnInit, OnDestroy, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-media-test-wizard',
  templateUrl: './media-test-wizard.component.html',
  styleUrls: ['./media-test-wizard.component.scss']
})
export class MediaTestWizardComponent implements OnInit, OnDestroy {
  @ViewChild('videoElement') videoElement!: ElementRef<HTMLVideoElement>;
  @Output() testsCompleted = new EventEmitter<{video: boolean, audio: boolean}>();
  @Output() continueClicked = new EventEmitter<void>();
  @Output() continueAnywayClicked = new EventEmitter<void>();

  // Test states
  videoTestSuccess = false;
  videoTestFailed = false;
  audioTestSuccess = false;
  audioTestFailed = false;
  mediaTestCompleted = false;
  showVideoPreview = false;

  // Media streams
  private videoStream: MediaStream | null = null;
  private audioStream: MediaStream | null = null;

  ngOnInit() {
    this.startMediaTests();
  }

  ngOnDestroy() {
    this.cleanupMediaStreams();
  }

  async startMediaTests() {
    try {
      // Start video test
      await this.testVideo();
      
      // Start audio test
      await this.testAudio();
      
      this.mediaTestCompleted = true;
      this.emitTestResults();
    } catch (error) {
      console.error('Error during media tests:', error);
      this.mediaTestCompleted = true;
      this.emitTestResults();
    }
  }

  async testVideo() {
    try {
      this.videoStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });

      if (this.videoElement) {
        this.videoElement.nativeElement.srcObject = this.videoStream;
        this.showVideoPreview = true;
      }

      // Simulate test duration
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      this.videoTestSuccess = true;
      this.videoTestFailed = false;
    } catch (error) {
      console.error('Video test failed:', error);
      this.videoTestSuccess = false;
      this.videoTestFailed = true;
    }
  }

  async testAudio() {
    try {
      this.audioStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      // Simulate test duration
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      this.audioTestSuccess = true;
      this.audioTestFailed = false;
    } catch (error) {
      console.error('Audio test failed:', error);
      this.audioTestSuccess = false;
      this.audioTestFailed = true;
    }
  }

  async retryVideoTest() {
    this.videoTestSuccess = false;
    this.videoTestFailed = false;
    this.cleanupVideoStream();
    await this.testVideo();
    this.emitTestResults();
  }

  async retryAudioTest() {
    this.audioTestSuccess = false;
    this.audioTestFailed = false;
    this.cleanupAudioStream();
    await this.testAudio();
    this.emitTestResults();
  }

  async retryAllTests() {
    this.mediaTestCompleted = false;
    this.videoTestSuccess = false;
    this.videoTestFailed = false;
    this.audioTestSuccess = false;
    this.audioTestFailed = false;
    this.showVideoPreview = false;
    
    this.cleanupMediaStreams();
    await this.startMediaTests();
  }

  private cleanupVideoStream() {
    if (this.videoStream) {
      this.videoStream.getTracks().forEach(track => track.stop());
      this.videoStream = null;
    }
    this.showVideoPreview = false;
  }

  private cleanupAudioStream() {
    if (this.audioStream) {
      this.audioStream.getTracks().forEach(track => track.stop());
      this.audioStream = null;
    }
  }

  private cleanupMediaStreams() {
    this.cleanupVideoStream();
    this.cleanupAudioStream();
  }

  private emitTestResults() {
    this.testsCompleted.emit({
      video: this.videoTestSuccess,
      audio: this.audioTestSuccess
    });
  }

  onContinue() {
    this.continueClicked.emit();
  }

  onContinueAnyway() {
    this.continueAnywayClicked.emit();
  }

  // Progress calculation methods
  getCompletedSteps(): number {
    let completed = 0;
    if (this.videoTestSuccess || this.videoTestFailed) completed++;
    if (this.audioTestSuccess || this.audioTestFailed) completed++;
    return completed;
  }

  getTotalSteps(): number {
    return 2; // Video and Audio tests
  }

  getProgressPercentage(): number {
    return (this.getCompletedSteps() / this.getTotalSteps()) * 100;
  }
}