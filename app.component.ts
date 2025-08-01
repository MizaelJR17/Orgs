import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  showJitsi = false;

  onTestsCompleted(results: {video: boolean, audio: boolean}) {
    console.log('Media tests completed:', results);
    
    if (results.video && results.audio) {
      console.log('All tests passed!');
    } else {
      console.log('Some tests failed:', {
        video: results.video,
        audio: results.audio
      });
    }
  }

  onContinue() {
    console.log('User clicked continue - all tests passed');
    this.showJitsi = true;
    // Here you would typically initialize your Jitsi meeting
  }

  onContinueAnyway() {
    console.log('User clicked continue anyway - some tests failed');
    this.showJitsi = true;
    // Here you would typically initialize your Jitsi meeting with limited functionality
  }
}