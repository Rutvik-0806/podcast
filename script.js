function togglePlayPause(audioId) {
    const audio = document.getElementById(audioId);
    if (audio.paused) {
        audio.play();
    } else {
        audio.pause();
    }
}

function skip(audioId, seconds) {
    const audio = document.getElementById(audioId);
    audio.currentTime += seconds;
}

function setVolume(audioId, volume) {
    const audio = document.getElementById(audioId);
    audio.volume = volume;
}

let currentAudio = null;

function togglePlayPause(audioId) {
    const audio = document.getElementById(audioId);

    if (currentAudio && currentAudio !== audio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
    }

    if (audio.paused) {
        audio.play();
        currentAudio = audio;
    } else {
        audio.pause();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const newsletterForm = document.querySelector('.newsletter-form');
    const emailInput = document.querySelector('.newsletter-input');
    const subscribeBtn = document.querySelector('.subscribe-btn');
    const feedbackMessage = document.querySelector('.feedback-message');

    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function showFeedback(message, isSuccess) {
        feedbackMessage.textContent = message;
        feedbackMessage.className = 'feedback-message ' + (isSuccess ? 'success' : 'error');
        feedbackMessage.style.opacity = '1';
        
        setTimeout(() => {
            feedbackMessage.style.opacity = '0';
        }, 3000);
    }

    newsletterForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const email = emailInput.value.trim();
        
        if (!validateEmail(email)) {
            showFeedback('Please enter a valid email address', false);
            emailInput.focus();
            return;
        }

        // Disable button and show loading state
        subscribeBtn.disabled = true;
        subscribeBtn.innerHTML = '<span class="loading-spinner"></span>';

        try {
            // Simulate API call (replace with your actual API endpoint)
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Success scenario
            showFeedback('Thank you for subscribing!', true);
            emailInput.value = '';
            
        } catch (error) {
            showFeedback('Something went wrong. Please try again.', false);
        } finally {
            // Reset button state
            subscribeBtn.disabled = false;
            subscribeBtn.textContent = 'Subscribe';
        }
    });

    // Real-time validation
    emailInput.addEventListener('input', function() {
        const email = this.value.trim();
        if (email && !validateEmail(email)) {
            this.classList.add('invalid');
        } else {
            this.classList.remove('invalid');
        }
    });
});


class AudioPlayer {
    constructor() {
        this.currentAudio = null;
        this.currentCard = null;
        this.isPlaying = false;
        this.progressIntervals = {};
    }

    // Initialize all episode players
    initializeEpisodes() {
        const episodes = document.querySelectorAll('.episode-card');
        
        episodes.forEach(episode => {
            const audio = episode.querySelector('audio');
            const audioId = audio.id;
            
            // Remove old controls
            const oldControls = episode.querySelector('.audio-controls');
            if (oldControls) oldControls.remove();
            
            // Create new audio player interface
            const playerHTML = `
                <div class="audio-player">
                    <div class="player-controls">
                        <button class="control-btn rewind-btn" onclick="audioPlayer.skip('${audioId}', -10)">
                            <ion-icon name="play-back"></ion-icon>
                        </button>
                        <button class="control-btn play-pause-btn" onclick="audioPlayer.togglePlayPause('${audioId}')">
                            <ion-icon name="play"></ion-icon>
                        </button>
                        <button class="control-btn forward-btn" onclick="audioPlayer.skip('${audioId}', 10)">
                            <ion-icon name="play-forward"></ion-icon>
                        </button>
                    </div>
                    
                    <div class="progress-container" 
                        onclick="audioPlayer.seekTo('${audioId}', event, this)">
                        <div class="progress-bar">
                            <div class="buffer-bar"></div>
                            <div class="progress-fill"></div>
                            <div class="progress-handle"></div>
                        </div>
                        <div class="time-display">0:00 / 0:00</div>
                    </div>
                    
                    <div class="volume-container">
                        <button class="volume-btn" onclick="audioPlayer.toggleMute('${audioId}')">
                            <ion-icon class="volume-icon" name="volume-high"></ion-icon>
                        </button>
                        <div class="volume-slider-container">
                            <input type="range" class="volume-slider" min="0" max="100" value="100"
                                oninput="audioPlayer.setVolume('${audioId}', this.value / 100)">
                            <div class="volume-level"></div>
                        </div>
                    </div>
                </div>
            `;
            
            episode.querySelector('.episode-info').insertAdjacentHTML('beforeend', playerHTML);

            // Add ended event listener
            audio.addEventListener('ended', () => {
                this.handleAudioEnd(audioId);
            });
        });
    }

    // Handle play/pause toggle
    togglePlayPause(audioId) {
        const audio = document.getElementById(audioId);
        const card = audio.closest('.episode-card');
        const playButton = card.querySelector('.play-pause-btn');
        
        // Stop current audio if different from clicked audio
        if (this.currentAudio && this.currentAudio !== audio) {
            this.stopCurrentAudio();
        }

        if (audio.paused) {
            // Play new audio
            audio.play();
            this.currentAudio = audio;
            this.currentCard = card;
            playButton.innerHTML = '<ion-icon name="pause"></ion-icon>';
            this.startProgressUpdate(audioId);
            card.classList.add('playing');
        } else {
            // Pause current audio
            audio.pause();
            playButton.innerHTML = '<ion-icon name="play"></ion-icon>';
            this.clearProgressUpdate(audioId);
            card.classList.remove('playing');
        }
    }

    // Stop current audio playback
    stopCurrentAudio() {
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
            
            const oldCard = this.currentCard;
            const oldPlayButton = oldCard.querySelector('.play-pause-btn');
            oldPlayButton.innerHTML = '<ion-icon name="play"></ion-icon>';
            oldCard.classList.remove('playing');
            
            this.clearProgressUpdate(this.currentAudio.id);
        }
    }

    // Handle audio end
    handleAudioEnd(audioId) {
        const card = document.getElementById(audioId).closest('.episode-card');
        const playButton = card.querySelector('.play-pause-btn');
        
        playButton.innerHTML = '<ion-icon name="play"></ion-icon>';
        card.classList.remove('playing');
        this.clearProgressUpdate(audioId);
        
        this.currentAudio = null;
        this.currentCard = null;
    }

    // Start progress update interval
    startProgressUpdate(audioId) {
        this.clearProgressUpdate(audioId);
        
        const audio = document.getElementById(audioId);
        const card = audio.closest('.episode-card');
        const progressBar = card.querySelector('.progress-fill');
        const bufferBar = card.querySelector('.buffer-bar');
        const timeDisplay = card.querySelector('.time-display');
        
        this.progressIntervals[audioId] = setInterval(() => {
            this.updateProgress(audio, progressBar, bufferBar, timeDisplay);
        }, 100);
    }

    // Clear progress update interval
    clearProgressUpdate(audioId) {
        if (this.progressIntervals[audioId]) {
            clearInterval(this.progressIntervals[audioId]);
            delete this.progressIntervals[audioId];
        }
    }

    // Update progress bars and time display
    updateProgress(audio, progressBar, bufferBar, timeDisplay) {
        // Update progress bar
        const percent = (audio.currentTime / audio.duration) * 100;
        progressBar.style.width = `${percent}%`;
        
        // Update buffer bar
        if (audio.buffered.length > 0) {
            const bufferedEnd = audio.buffered.end(audio.buffered.length - 1);
            const bufferPercent = (bufferedEnd / audio.duration) * 100;
            bufferBar.style.width = `${bufferPercent}%`;
        }
        
        // Update time display
        const currentTime = this.formatTime(audio.currentTime);
        const duration = this.formatTime(audio.duration);
        timeDisplay.textContent = `${currentTime} / ${duration}`;
    }

    // Format time to MM:SS
    formatTime(seconds) {
        if (isNaN(seconds)) return "0:00";
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    // Seek to position
    seekTo(audioId, event, progressContainer) {
        const audio = document.getElementById(audioId);
        const bounds = progressContainer.getBoundingClientRect();
        const percent = (event.clientX - bounds.left) / bounds.width;
        audio.currentTime = percent * audio.duration;
        
        if (!audio.paused) {
            this.startProgressUpdate(audioId);
        }
    }

    // Skip forward/backward
    skip(audioId, seconds) {
        const audio = document.getElementById(audioId);
        audio.currentTime = Math.max(0, Math.min(audio.currentTime + seconds, audio.duration));
    }

    // Set volume
    setVolume(audioId, value) {
        const audio = document.getElementById(audioId);
        const card = audio.closest('.episode-card');
        const volumeIcon = card.querySelector('.volume-icon');
        
        audio.volume = value;
        
        // Update volume icon
        if (value === 0) {
            volumeIcon.setAttribute('name', 'volume-mute');
        } else if (value < 0.4) {
            volumeIcon.setAttribute('name', 'volume-low');
        } else if (value < 0.7) {
            volumeIcon.setAttribute('name', 'volume-medium');
        } else {
            volumeIcon.setAttribute('name', 'volume-high');
        }
    }

    // Toggle mute
    toggleMute(audioId) {
        const audio = document.getElementById(audioId);
        const card = audio.closest('.episode-card');
        const volumeSlider = card.querySelector('.volume-slider');
        
        if (audio.volume > 0) {
            this.lastVolume = audio.volume;
            this.setVolume(audioId, 0);
            volumeSlider.value = 0;
        } else {
            const newVolume = this.lastVolume || 1;
            this.setVolume(audioId, newVolume);
            volumeSlider.value = newVolume * 100;
        }
    }
}

// Initialize audio player when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.audioPlayer = new AudioPlayer();
    audioPlayer.initializeEpisodes();
});

function scrollToFooter(event) {
    event.preventDefault(); // Prevent default anchor behavior
    document.getElementById("footer").scrollIntoView({ behavior: "smooth" });
}

document.getElementById("email").addEventListener("click", () => {
    window.location.href = "mailto:hellomicropodcast@gmail.com";
  });
  
  document.getElementById("contact").addEventListener("click", () => {
    window.location.href = "+91 7567292016";
  });

  document.getElementById("contact1").addEventListener("click", () => {
    window.location.href = "+91 9913885390";
  });
  














  // Add this to your existing script.js file
  document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navbar = document.querySelector('.navbar');
    const navLinks = document.querySelectorAll('.nav-link');

    // Toggle menu
    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('active');
        navbar.classList.toggle('active');
        
        // Toggle body scroll
        document.body.style.overflow = navbar.classList.contains('active') ? 'hidden' : 'auto';
    });

    // Close menu when clicking a nav link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('active');
            navbar.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target) && !menuToggle.contains(e.target) && navbar.classList.contains('active')) {
            menuToggle.classList.remove('active');
            navbar.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });

    // Handle window resize
    window.addEventListener('resize', () => {
        if (window.innerWidth > 992 && navbar.classList.contains('active')) {
            menuToggle.classList.remove('active');
            navbar.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
});