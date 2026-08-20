// Application Logic for La Torgnole
class GameApp {
    constructor() {
        this.currentScreen = 'welcome';
        this.difficulty = 'moyen';
        this.players = [];
        this.currentPlayerIndex = 0;
        this.currentQuestionIndex = 0;
        this.questionsPerRound = 50;
        this.playedQuestions = [];
        this.currentQuestion = null;
        this.isSpeaking = false;
        
        this.initElements();
        this.attachEventListeners();
        this.initTTS();
    }

    initTTS() {
        // Initialiser la synthèse vocale
        this.synth = window.speechSynthesis;
        this.voiceReady = true;
    }

    speakText(text) {
        // Éviter les chevauchements
        if (this.isSpeaking) {
            this.synth.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'fr-FR';
        utterance.rate = 0.95;
        utterance.pitch = 1;
        utterance.volume = 1;

        utterance.onstart = () => {
            this.isSpeaking = true;
        };

        utterance.onend = () => {
            this.isSpeaking = false;
        };

        utterance.onerror = () => {
            this.isSpeaking = false;
        };

        this.synth.speak(utterance);
    }

    initElements() {
        // Screens
        this.screens = {
            welcome: document.getElementById('screen-welcome'),
            players: document.getElementById('screen-players'),
            game: document.getElementById('screen-game'),
            end: document.getElementById('screen-end')
        };

        // Welcome Screen
        this.btnNextWelcome = document.getElementById('btn-next-welcome');

        // Players Screen
        this.playersList = document.getElementById('players-list');
        this.playerInput = document.getElementById('player-input');
        this.keyboardKeys = document.querySelectorAll('.key');
        this.btnStartGame = document.getElementById('btn-start-game');
        this.btnBackPlayers = document.getElementById('btn-back-players');

        // Game Screen
        this.btnNextChallenge = document.getElementById('btn-next-challenge');
        this.currentPlayerNameDisplay = document.getElementById('current-player-name');
        this.difficultyDisplay = document.getElementById('difficulty-display');
        this.currentQuestionNumDisplay = document.getElementById('current-question-num');
        this.totalQuestionsDisplay = document.getElementById('total-questions');
        this.gameChallengeTitle = document.getElementById('game-challenge-title');
        this.gameChallengText = document.getElementById('game-challenge-text');
        this.gameChallengeOptions = document.getElementById('game-challenge-options');
        this.gameTorgnoleCount = document.getElementById('game-torgnole-count');

        // End Screen
        this.btnRestart = document.getElementById('btn-restart');
        this.endSummary = document.getElementById('end-summary');

        // Back buttons
        this.btnBackWelcome = document.getElementById('btn-back-welcome');

        // Sound buttons
        this.soundBtns = document.querySelectorAll('.btn-sound');
    }

    attachEventListeners() {
        // Welcome Screen
        this.btnNextWelcome.addEventListener('click', () => this.goToScreen('players'));

        // Players Screen
        this.keyboardKeys.forEach(key => {
            key.addEventListener('click', () => this.handleKeyPress(key.dataset.key));
        });
        this.playerInput.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace') {
                this.playerInput.value = this.playerInput.value.slice(0, -1);
            } else if (e.key === 'Enter') {
                this.addPlayer();
            } else if (e.key.length === 1) {
                this.playerInput.value += e.key.toUpperCase();
            }
            this.playerInput.focus();
        });
        this.btnStartGame.addEventListener('click', () => this.startGame());
        this.btnBackPlayers.addEventListener('click', () => this.goToScreen('welcome'));

        // Game Screen
        this.btnNextChallenge.addEventListener('click', () => this.nextChallenge());

        // End Screen
        this.btnRestart.addEventListener('click', () => this.restartGame());

        // Sound buttons
        this.soundBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.currentScreen === 'game' && this.currentQuestion) {
                    this.readCurrentQuestion();
                } else if (this.currentScreen === 'welcome') {
                    this.readWelcomeChallenge();
                }
            });
        });

        // Player input focus
        this.playerInput.addEventListener('focus', () => {
            // Ensure keyboard works
        });
    }

    readWelcomeChallenge() {
        const text = "Torgnole si tu portes quelques choses de rose. Défis bonus : Chante une chanson ou Fais un mime";
        this.speakText(text);
    }

    readCurrentQuestion() {
        if (!this.currentQuestion) return;

        const textToRead = this.currentQuestion.spokenText || this.currentQuestion.formattedText;
        this.speakText(textToRead);
    }

    handleKeyPress(key) {
        if (key === 'DEL') {
            this.playerInput.value = this.playerInput.value.slice(0, -1);
        } else if (key === 'ENTER') {
            this.addPlayer();
        } else {
            this.playerInput.value += key;
        }
        this.playerInput.focus();
    }

    addPlayer() {
        const name = this.playerInput.value.trim();
        if (name && this.players.length < 10) {
            const gender = Math.random() > 0.5 ? '👨' : '👩';
            this.players.push({ name, gender });
            this.playerInput.value = '';
            this.renderPlayersList();
            this.playerInput.focus();
        }
    }

    renderPlayersList() {
        this.playersList.innerHTML = '';
        this.players.forEach((player, index) => {
            const playerItem = document.createElement('div');
            playerItem.className = 'player-item';
            playerItem.innerHTML = `
                <span class="player-number">${index + 1}.</span>
                <span class="player-gender">${player.gender}</span>
                <span class="player-name">${player.name}</span>
                <button class="player-remove" data-index="${index}">×</button>
            `;
            playerItem.querySelector('.player-remove').addEventListener('click', () => {
                this.players.splice(index, 1);
                this.renderPlayersList();
            });
            this.playersList.appendChild(playerItem);
        });
    }

    startGame() {
        if (this.players.length === 0) {
            alert('Veuillez ajouter au moins un joueur');
            return;
        }
        
        this.currentPlayerIndex = 0;
        this.currentQuestionIndex = 0;
        this.playedQuestions = [];
        
        // Le mode Moyen utilise tout le pool pour garantir 50 questions uniques.
        this.questionPool = this.getQuestionsByDifficulty('moyen');
        
        this.totalQuestionsDisplay.textContent = this.questionsPerRound;
        this.goToScreen('game');
        this.showNextChallenge();
    }

    getQuestionsByDifficulty(difficulty) {
        return QUESTIONS.slice();
    }

    getTorgnoleCount(question) {
        const suffixMatch = question.text.match(/\(\s*(\d+)\s+torgnoles?\s*\)\s*$/i);
        const baseCount = suffixMatch ? Number(suffixMatch[1]) : Number(question.baseTorgnoles || 1);
        return this.normalizeTorgnoleValue(baseCount);
    }

    formatTorgnoleCount(count) {
        return count === 'ultime'
            ? 'TORGNOLE ULTIME'
            : `${count} ${count === 1 ? 'TORGNOLE' : 'TORGNOLES'}`;
    }

    replaceDrinkTerms(text) {
        return text
            .replace(/\bboivent\b/gi, 'prennent une Torgnole')
            .replace(/\bboire\b/gi, 'prendre une Torgnole')
            .replace(/\bbois\b/gi, 'prends une Torgnole')
            .replace(/\bboit\b/gi, 'prend une Torgnole');
    }

    normalizeTorgnoleValue(baseCount) {
        if (baseCount >= 7) return 'ultime';
        if (baseCount === 2) return 3;
        if ([1, 3, 4, 5, 6].includes(baseCount)) return baseCount;
        return 1;
    }

    getRandomTargetPlayer(activePlayer) {
        const otherPlayers = this.players.filter(player => player !== activePlayer);
        const availablePlayers = otherPlayers.length > 0 ? otherPlayers : this.players;
        return availablePlayers[Math.floor(Math.random() * availablePlayers.length)];
    }

    resolvePlayerPlaceholders(questionText, activePlayer) {
        const principalActorPattern = /^\[Personne aléatoire\](?=\s+(?:doit|fait|laisse|montre|tente|donne|choisit|raconte|révèle|chante|cite|échange|mange|reste|appelle|répond|ne\b|trinque|se\b))/i;
        const pairedActorPattern = /^\[Personne aléatoire\]\s+et\s+\[Personne aléatoire\]\s+(?=doivent|trinquent|font|échangent)/i;
        let resolvedText = questionText;

        if (principalActorPattern.test(resolvedText) || pairedActorPattern.test(resolvedText)) {
            resolvedText = resolvedText.replace('[Personne aléatoire]', activePlayer.name);
        }

        while (resolvedText.includes('[Personne aléatoire]')) {
            resolvedText = resolvedText.replace(
                '[Personne aléatoire]',
                this.getRandomTargetPlayer(activePlayer).name
            );
        }

        return resolvedText;
    }

    showNextChallenge() {
        if (this.currentQuestionIndex >= this.questionsPerRound) {
            this.endGame();
            return;
        }

        const player = this.players[this.currentPlayerIndex];
        this.currentPlayerNameDisplay.textContent = player.name;
        this.difficultyDisplay.textContent = this.difficulty.toUpperCase();
        this.currentQuestionNumDisplay.textContent = this.currentQuestionIndex + 1;

        // Get a random question
        let question;
        do {
            question = this.questionPool[Math.floor(Math.random() * this.questionPool.length)];
        } while (this.playedQuestions.includes(question.id) && this.questionPool.length > this.playedQuestions.length);

        this.playedQuestions.push(question.id);
        this.currentQuestion = question;
        
        this.gameChallengeTitle.textContent = question.type === 'bois'
            ? 'TORGNOLE SI'
            : question.type.toUpperCase();
        
        // Extract the base count from the final parenthesis and apply the difficulty.
        const torgnoleCount = this.getTorgnoleCount(question);
        const torgnoleText = torgnoleCount === 'ultime'
            ? 'la Torgnole Ultime'
            : `${torgnoleCount} ${torgnoleCount === 1 ? 'torgnole' : 'torgnoles'}`;

        // Remove the source count from the question body.
        let questionText = question.text.replace(/\(\s*\d+\s+torgnoles?\s*\)\s*$/i, '').trim();
        
        // Le premier acteur explicite est toujours le joueur dont c'est le tour.
        questionText = this.resolvePlayerPlaceholders(questionText, player);
        
        // Support older questions that use the {TORGNOLES} placeholder.
        questionText = questionText.replace(/{TORGNOLES}/g, torgnoleText);
        questionText = this.replaceDrinkTerms(questionText);
        
        // Store the formatted text for TTS
        this.currentQuestion.formattedText = questionText;
        this.currentQuestion.spokenText = `${player.name}, ${questionText}. ${this.formatTorgnoleCount(torgnoleCount)}.`;
        
        this.gameChallengText.textContent = questionText;
        this.gameTorgnoleCount.textContent = this.formatTorgnoleCount(torgnoleCount);
        this.gameTorgnoleCount.classList.toggle('ultimate', torgnoleCount === 'ultime');
        
        this.gameChallengeOptions.innerHTML = '';
        if (question.bonus && question.bonus.length > 0) {
            question.bonus.forEach(option => {
                const optDiv = document.createElement('div');
                optDiv.className = 'option';
                optDiv.textContent = option;
                this.gameChallengeOptions.appendChild(optDiv);
            });
        }
    }

    nextChallenge() {
        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
        this.currentQuestionIndex++;
        this.showNextChallenge();
    }

    endGame() {
        this.goToScreen('end');
        this.renderEndSummary();
    }

    renderEndSummary() {
        const playerCount = this.players.length;
        const roundCount = this.questionsPerRound;
        
        let summary = `<h3 style="color: var(--primary-pink); margin-bottom: 15px;">Résumé du jeu</h3>`;
        summary += `<p><strong>Nombre de joueurs :</strong> ${playerCount}</p>`;
        summary += `<p><strong>Nombre de tours :</strong> ${roundCount}</p>`;
        summary += `<p><strong>Difficulté :</strong> ${this.difficulty.toUpperCase()}</p>`;
        summary += `<p style="margin-top: 15px; font-size: 14px; color: var(--text-gray);">Bien joué à tous les participants ! 🎉</p>`;
        
        this.endSummary.innerHTML = summary;
    }

    restartGame() {
        this.currentScreen = 'welcome';
        this.difficulty = 'moyen';
        this.players = [];
        this.currentPlayerIndex = 0;
        this.currentQuestionIndex = 0;
        this.playedQuestions = [];
        
        // Reset UI
        this.playersList.innerHTML = '';
        this.playerInput.value = '';
        
        this.goToScreen('welcome');
    }

    goToScreen(screenName) {
        // Hide all screens
        Object.keys(this.screens).forEach(key => {
            this.screens[key].classList.remove('active');
        });

        // Show target screen
        if (this.screens[screenName]) {
            this.screens[screenName].classList.add('active');
            this.currentScreen = screenName;
        }

        // Focus player input when on players screen
        if (screenName === 'players') {
            setTimeout(() => this.playerInput.focus(), 100);
        }
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new GameApp();
});
