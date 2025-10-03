// Simple sound manager for the boxing game
class SoundManager {
  constructor() {
    this.sounds = {};
    this.enabled = true;
  }

  // Create audio elements for different sounds
  initSounds() {
    // Create simple beep sounds using Web Audio API
    this.sounds = {
      punch: this.createBeepSound(200, 0.1), // Low frequency for punch
      hit: this.createBeepSound(150, 0.15),  // Lower frequency for hit
      miss: this.createBeepSound(400, 0.05), // Higher frequency for miss
      bell: this.createBeepSound(800, 0.3),  // Bell sound
      combo: this.createBeepSound(600, 0.2), // Combo sound
      gameStart: this.createBeepSound(500, 0.5), // Game start
      gameOver: this.createBeepSound(300, 1.0),  // Game over
    };
  }

  createBeepSound(frequency, duration) {
    return () => {
      if (!this.enabled) return;
      
      try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
      } catch (error) {
        console.log('Audio not supported:', error);
      }
    };
  }

  playSound(soundName) {
    if (this.sounds[soundName]) {
      this.sounds[soundName]();
    }
  }

  playPunch() {
    this.playSound('punch');
  }

  playHit() {
    this.playSound('hit');
  }

  playMiss() {
    this.playSound('miss');
  }

  playBell() {
    this.playSound('bell');
  }

  playCombo() {
    this.playSound('combo');
  }

  playGameStart() {
    this.playSound('gameStart');
  }

  playGameOver() {
    this.playSound('gameOver');
  }

  toggleSound() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }
}

// Create singleton instance
const soundManager = new SoundManager();
soundManager.initSounds();

export default soundManager;
