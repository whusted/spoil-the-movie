class SpoilerApp {
    constructor() {
        this.form = document.getElementById('movieForm');
        this.movieInput = document.getElementById('movieInput');
        this.spoilButton = document.getElementById('spoilButton');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.spoilerResult = document.getElementById('spoilerResult');
        this.spoilerContent = document.getElementById('spoilerContent');
        this.newSpoilerButton = document.getElementById('newSpoilerButton');

        this.initEventListeners();
        this.checkUrlParams();
    }

    initEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        if (this.newSpoilerButton) {
            this.newSpoilerButton.addEventListener('click', () => this.resetApp());
        }
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        
        const movieTitle = this.movieInput.value.trim();
        if (!movieTitle) return;

        this.showLoading();
        
        try {
            const spoiler = await this.fetchSpoiler(movieTitle);
            this.displaySpoiler(movieTitle, spoiler);
        } catch (error) {
            console.error('Error fetching spoiler:', error);
            this.displayError('Sorry, something went wrong. Please try again.');
        }
    }

    async fetchSpoiler(movieTitle) {
        const response = await fetch('/api/spoiler', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ movieTitle })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data.spoiler;
    }

    showLoading() {
        this.form.classList.add('hidden');
        this.spoilerResult.classList.add('hidden');
        this.loadingSpinner.classList.remove('hidden');
    }

    displaySpoiler(movieTitle, spoiler) {
        this.loadingSpinner.classList.add('hidden');
        
        // Change URL to /spoil route without page reload
        const spoilUrl = `/spoil?title=${encodeURIComponent(movieTitle)}`;
        window.history.pushState({ movieTitle, spoiler }, '', spoilUrl);
        
        const shareUrl = `${window.location.origin}/spoil?title=${encodeURIComponent(movieTitle)}`;
        this.spoilerContent.innerHTML = `
            <h3>${movieTitle}</h3>
            <div class="spoiler-text">${spoiler}</div>
            <div style="text-align: center; margin: 1.5rem 0;">
                <button id="shareButton" class="share-button">
                    📋 Share Spoiler Link
                </button>
            </div>
            <div class="input-group" style="margin-top: 2rem;">
                <input 
                    type="text" 
                    id="nextMovieInput" 
                    placeholder="Enter another movie title..." 
                    class="next-movie-input"
                >
                <button 
                    id="nextSpoilButton" 
                    class="spoil-button"
                >
                    Spoil It!
                </button>
            </div>
        `;
        this.spoilerResult.classList.remove('hidden');
        
        // Add event listeners for the new input
        const nextInput = document.getElementById('nextMovieInput');
        const nextButton = document.getElementById('nextSpoilButton');
        const shareButton = document.getElementById('shareButton');
        
        nextButton.addEventListener('click', () => {
            const nextTitle = nextInput.value.trim();
            if (nextTitle) {
                // Hide spoiler result and show loading
                this.spoilerResult.classList.add('hidden');
                this.loadingSpinner.classList.remove('hidden');
                this.handleNewSpoiler(nextTitle);
            }
        });
        
        nextInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const nextTitle = nextInput.value.trim();
                if (nextTitle) {
                    // Hide spoiler result and show loading
                    this.spoilerResult.classList.add('hidden');
                    this.loadingSpinner.classList.remove('hidden');
                    this.handleNewSpoiler(nextTitle);
                }
            }
        });
        
        shareButton.addEventListener('click', () => {
            navigator.clipboard.writeText(shareUrl).then(() => {
                shareButton.textContent = '✅ Copied!';
                shareButton.style.background = 'linear-gradient(45deg, #00ff00 0%, #44ff44 50%, #00ff00 100%)';
                setTimeout(() => {
                    shareButton.textContent = '📋 Share Spoiler Link';
                    shareButton.style.background = '';
                }, 2000);
            }).catch(() => {
                // Fallback for browsers that don't support clipboard API
                const textArea = document.createElement('textarea');
                textArea.value = shareUrl;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                shareButton.textContent = '✅ Copied!';
                setTimeout(() => {
                    shareButton.textContent = '📋 Share Spoiler Link';
                }, 2000);
            });
        });
        
        // Focus the new input
        setTimeout(() => nextInput.focus(), 100);
    }

    displayError(message) {
        this.loadingSpinner.classList.add('hidden');
        this.spoilerContent.innerHTML = `
            <div class="error-message">${message}</div>
        `;
        this.spoilerResult.classList.remove('hidden');
    }

    async handleNewSpoiler(movieTitle) {
        this.showLoading();
        
        try {
            const spoiler = await this.fetchSpoiler(movieTitle);
            this.displaySpoiler(movieTitle, spoiler);
        } catch (error) {
            console.error('Error fetching spoiler:', error);
            this.displayError('Sorry, something went wrong. Please try again.');
        }
    }

    async checkUrlParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const title = urlParams.get('title');
        
        if (title) {
            this.movieInput.value = title;
            // Only auto-spoil if we're on the /spoil route
            if (window.location.pathname === '/spoil') {
                // Update header text for spoil route
                const headerP = document.querySelector('header p');
                if (headerP) {
                    headerP.textContent = 'Spoiler alert';
                }
                
                this.showLoading();
                try {
                    const spoiler = await this.fetchSpoiler(title);
                    this.displaySpoiler(title, spoiler);
                } catch (error) {
                    console.error('Error fetching spoiler:', error);
                    this.displayError('Sorry, something went wrong. Please try again.');
                }
            }
        }
    }

    resetApp() {
        this.movieInput.value = '';
        this.spoilerResult.classList.add('hidden');
        this.loadingSpinner.classList.add('hidden');
        this.form.classList.remove('hidden');
        this.movieInput.focus();
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SpoilerApp();
});