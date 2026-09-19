// Application Logic for La Torgnole
class GameApp {
    constructor() {
        this.currentScreen = 'welcome';
        this.mode = 'classique';
        this.difficulty = 'moyen';
        this.players = [];
        this.culturePlayers = [];
        this.cultureQuestionPool = [];
        this.cultureCurrentPlayerIndex = 0;
        this.cultureCurrentQuestionIndex = 0;
        this.cultureAnswerVisible = false;
        this.imposteurPlayers = [];
        this.imposteurPair = null;
        this.imposteurLastPairIndex = -1;
        this.imposteurDistributionIndex = 0;
        this.imposteurVoteVoterIndex = 0;
        this.imposteurVotes = {};
        this.imposteurVoteCandidates = null;
        this.imposteurSelectedVote = null;
        this.imposteurEliminatedPlayer = null;
        this.imposteurWinnerMessage = '';
        this.currentPlayerIndex = 0;
        this.currentQuestionIndex = 0;
        this.questionsPerRound = 50;
        this.playedQuestions = [];
        this.currentQuestion = null;
        this.isSpeaking = false;
        this.activeLanguage = localStorage.getItem('torgnole-language') || 'fr';
        this.languages = [
            { code: 'en', flag: '🇬🇧', name: 'English' },
            { code: 'es', flag: '🇪🇸', name: 'Español' },
            { code: 'fr', flag: '🇫🇷', name: 'Français' },
            { code: 'de', flag: '🇩🇪', name: 'Deutsch' },
            { code: 'pt', flag: '🇵🇹🇧🇷', name: 'Português' },
            { code: 'it', flag: '🇮🇹', name: 'Italiano' },
            { code: 'ru', flag: '🇷🇺', name: 'Русский' },
            { code: 'nl', flag: '🇳🇱', name: 'Nederlands' },
            { code: 'pl', flag: '🇵🇱', name: 'Polski' },
            { code: 'sv', flag: '🇸🇪', name: 'Svenska' }
        ];
        
        this.initElements();
        this.attachEventListeners();
        this.initTTS();
    }

    initTTS() {
        this.synth = window.speechSynthesis;
        this.selectedVoice = null;
        this.voiceReady = false;
        this.refreshTTSVoice();
        this.synth.addEventListener('voiceschanged', () => this.refreshTTSVoice());
    }

    refreshTTSVoice() {
        const frenchVoices = this.synth.getVoices().filter(voice => /^fr(?:-|_)/i.test(voice.lang));
        const preferredVoice = frenchVoices.find(voice => /online|natural|neural|premium|google|microsoft/i.test(`${voice.name} ${voice.voiceURI}`))
            || frenchVoices.find(voice => !voice.localService)
            || frenchVoices.find(voice => /fr-fr/i.test(voice.lang))
            || frenchVoices[0];

        this.selectedVoice = preferredVoice || null;
        this.voiceReady = Boolean(this.selectedVoice);
    }

    speakText(text) {
        // Éviter les chevauchements
        if (this.isSpeaking) {
            this.synth.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'fr-FR';
        utterance.rate = 0.92;
        utterance.pitch = 1.02;
        utterance.volume = 1;
        if (this.selectedVoice) {
            utterance.voice = this.selectedVoice;
            utterance.lang = this.selectedVoice.lang;
        }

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
            cultureWelcome: document.getElementById('screen-culture-welcome'),
            imposteurWelcome: document.getElementById('screen-imposteur-welcome'),
            imposteurConfig: document.getElementById('screen-imposteur-config'),
            imposteurDistribution: document.getElementById('screen-imposteur-distribution'),
            imposteurVote: document.getElementById('screen-imposteur-vote'),
            imposteurResult: document.getElementById('screen-imposteur-result'),
            imposteurEnd: document.getElementById('screen-imposteur-end'),
            players: document.getElementById('screen-players'),
            culturePlayers: document.getElementById('screen-culture-players'),
            game: document.getElementById('screen-game'),
            cultureGame: document.getElementById('screen-culture-game'),
            end: document.getElementById('screen-end')
        };

        // Welcome Screen
        this.btnNextWelcome = document.getElementById('btn-next-welcome');
        this.btnOpenCulture = document.getElementById('btn-open-culture');
        this.btnOpenClassic = document.getElementById('btn-open-classic');
        this.btnOpenImposteur = document.getElementById('btn-open-imposteur');
        this.btnOpenCultureFromImposteur = document.getElementById('btn-open-culture-from-imposteur');
        this.btnNextCulture = document.getElementById('btn-next-culture');
        this.btnNextImposteur = document.getElementById('btn-next-imposteur');

        // Players Screen
        this.playersList = document.getElementById('players-list');
        this.playerInput = document.getElementById('player-input');
        this.btnStartGame = document.getElementById('btn-start-game');
        this.btnBackPlayers = document.getElementById('btn-back-players');
        this.culturePlayersList = document.getElementById('culture-players-list');
        this.culturePlayerInput = document.getElementById('culture-player-input');
        this.btnStartCultureGame = document.getElementById('btn-start-culture-game');
        this.btnBackCulturePlayers = document.getElementById('btn-back-culture-players');
        this.btnCultureBackPlayers = document.getElementById('btn-culture-back-players');
        this.btnBackImposteurWelcome = document.getElementById('btn-back-imposteur-welcome');
        this.btnBackImposteurConfig = document.getElementById('btn-back-imposteur-config');
        this.btnLaunchImposteur = document.getElementById('btn-launch-imposteur');
        this.imposteurPlayerCount = document.getElementById('imposteur-player-count');
        this.imposteurCount = document.getElementById('imposteur-count');
        this.imposteurNamesList = document.getElementById('imposteur-names-list');
        this.imposteurSecretPlayer = document.getElementById('imposteur-secret-player');
        this.imposteurSecretWord = document.getElementById('imposteur-secret-word');
        this.imposteurSecretInstruction = document.getElementById('imposteur-secret-instruction');
        this.btnImposteurNextSecret = document.getElementById('btn-imposteur-next-secret');
        this.imposteurVoteTitle = document.getElementById('imposteur-vote-title');
        this.imposteurVoter = document.getElementById('imposteur-voter');
        this.imposteurVoteList = document.getElementById('imposteur-vote-list');
        this.btnImposteurSubmitVote = document.getElementById('btn-imposteur-submit-vote');
        this.imposteurResultPlayer = document.getElementById('imposteur-result-player');
        this.imposteurResultRole = document.getElementById('imposteur-result-role');
        this.btnImposteurContinue = document.getElementById('btn-imposteur-continue');
        this.imposteurWinner = document.getElementById('imposteur-winner');
        this.btnImposteurRestart = document.getElementById('btn-imposteur-restart');
        this.btnCultureAction = document.getElementById('btn-culture-action');
        this.cultureCardPlayer = document.getElementById('culture-card-player');
        this.cultureCardQuestion = document.getElementById('culture-card-question');
        this.cultureCardAnswer = document.getElementById('culture-card-answer');
        this.cultureCardPenalty = document.getElementById('culture-card-penalty');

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
        this.languageTrigger = document.getElementById('language-trigger');
        this.languageFlag = document.getElementById('active-language-flag');
        this.languageModal = document.getElementById('language-modal');
        this.languageOptions = document.getElementById('language-options');
        this.renderLanguageOptions();
        this.applyLanguage(this.activeLanguage);
    }

    attachEventListeners() {
        // Welcome Screen
        this.btnNextWelcome.addEventListener('click', () => this.goToScreen('players'));
        this.btnOpenCulture.addEventListener('click', () => {
            this.mode = 'culture';
            this.goToScreen('cultureWelcome');
        });
        this.btnOpenClassic.addEventListener('click', () => {
            this.mode = 'classique';
            this.goToScreen('welcome');
        });
        this.btnOpenImposteur.addEventListener('click', () => {
            this.mode = 'imposteur';
            this.goToScreen('imposteurWelcome');
        });
        this.btnOpenCultureFromImposteur.addEventListener('click', () => {
            this.mode = 'culture';
            this.goToScreen('cultureWelcome');
        });
        this.btnNextCulture.addEventListener('click', () => this.goToScreen('culturePlayers'));
        this.btnNextImposteur.addEventListener('click', () => {
            this.renderImposteurNames();
            this.goToScreen('imposteurConfig');
        });

        // Players Screen
        this.playerInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.addPlayer();
            }
        });
        this.btnStartGame.addEventListener('click', () => this.startGame());
        this.btnBackPlayers.addEventListener('click', () => this.goToScreen('welcome'));
        this.culturePlayerInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.addCulturePlayer();
            }
        });
        this.btnStartCultureGame.addEventListener('click', () => this.startCultureGame());
        this.btnBackCulturePlayers.addEventListener('click', () => this.goToScreen('cultureWelcome'));
        this.btnCultureBackPlayers.addEventListener('click', () => this.goToScreen('culturePlayers'));
        this.btnCultureAction.addEventListener('click', () => this.handleCultureAction());
        this.btnBackImposteurWelcome.addEventListener('click', () => this.goToScreen('imposteurWelcome'));
        this.btnBackImposteurConfig.addEventListener('click', () => this.goToScreen('imposteurWelcome'));
        this.btnLaunchImposteur.addEventListener('click', () => this.launchImposteurPlaceholder());
        this.imposteurPlayerCount.addEventListener('input', () => this.renderImposteurNames());
        this.imposteurCount.addEventListener('input', () => this.clampImposteurCount());
        this.btnImposteurNextSecret.addEventListener('click', () => this.handleImposteurSecretAction());
        this.btnImposteurSubmitVote.addEventListener('click', () => this.submitImposteurVote());
        this.btnImposteurContinue.addEventListener('click', () => this.continueAfterImposteurResult());
        this.btnImposteurRestart.addEventListener('click', () => this.restartGame());

        // Game Screen
        this.btnNextChallenge.addEventListener('click', () => this.nextChallenge());

        // End Screen
        this.btnRestart.addEventListener('click', () => this.restartGame());

        this.languageTrigger.addEventListener('click', () => this.openLanguageMenu());
        this.languageModal.querySelectorAll('[data-language-close]').forEach(element => {
            element.addEventListener('click', () => this.closeLanguageMenu());
        });

        // Sound buttons
        this.soundBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.currentScreen === 'game' && this.currentQuestion) {
                    this.readCurrentQuestion();
                } else if (this.currentScreen === 'cultureGame' && this.cultureCardQuestion.textContent) {
                    this.readCultureQuestion();
                } else if (this.currentScreen === 'welcome') {
                    this.readWelcomeChallenge();
                }
            });
        });

    }

    renderLanguageOptions() {
        this.languageOptions.innerHTML = '';
        this.languages.forEach(language => {
            const option = document.createElement('button');
            option.type = 'button';
            option.className = 'language-option';
            option.dataset.language = language.code;
            option.innerHTML = `<span class="language-option-flag" aria-hidden="true">${language.flag}</span><span>${language.name}</span>`;
            option.addEventListener('click', () => this.selectLanguage(language.code));
            this.languageOptions.appendChild(option);
        });
    }

    applyLanguage(languageCode) {
        const language = this.languages.find(item => item.code === languageCode) || this.languages[2];
        this.activeLanguage = language.code;
        document.documentElement.lang = language.code;
        this.languageFlag.textContent = language.flag;
        this.languageTrigger.setAttribute('aria-label', `Changer de langue, ${language.name}`);
        this.languageOptions.querySelectorAll('.language-option').forEach(option => {
            option.classList.toggle('active', option.dataset.language === language.code);
        });
    }

    selectLanguage(languageCode) {
        this.applyLanguage(languageCode);
        localStorage.setItem('torgnole-language', this.activeLanguage);
        this.closeLanguageMenu();
    }

    openLanguageMenu() {
        this.languageModal.hidden = false;
        this.languageTrigger.setAttribute('aria-expanded', 'true');
    }

    closeLanguageMenu() {
        this.languageModal.hidden = true;
        this.languageTrigger.setAttribute('aria-expanded', 'false');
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

    readCultureQuestion() {
        const player = this.cultureCardPlayer.textContent;
        const question = this.cultureCardQuestion.textContent;
        this.speakText(`${player}, ${question}`);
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

    addCulturePlayer() {
        const name = this.culturePlayerInput.value.trim();
        if (name && this.culturePlayers.length < 10) {
            this.culturePlayers.push({ name, gender: Math.random() > 0.5 ? '👨' : '👩' });
            this.culturePlayerInput.value = '';
            this.renderCulturePlayersList();
            this.culturePlayerInput.focus();
        }
    }

    renderCulturePlayersList() {
        this.culturePlayersList.innerHTML = '';
        this.culturePlayers.forEach((player, index) => {
            const playerItem = document.createElement('div');
            playerItem.className = 'player-item culture-player-item';
            playerItem.innerHTML = `
                <span class="player-number">${index + 1}.</span>
                <span class="player-gender">${player.gender}</span>
                <span class="player-name">${player.name}</span>
                <button class="player-remove culture-player-remove" data-index="${index}">×</button>
            `;
            playerItem.querySelector('.player-remove').addEventListener('click', () => {
                this.culturePlayers.splice(index, 1);
                this.renderCulturePlayersList();
            });
            this.culturePlayersList.appendChild(playerItem);
        });
    }

    async startCultureGame() {
        if (this.culturePlayers.length === 0) {
            alert('Veuillez ajouter au moins un joueur');
            return;
        }

        this.btnStartCultureGame.disabled = true;
        try {
            await this.loadCultureQuestions();
        } catch (error) {
            console.error('Erreur de chargement des questions Culture:', error);
            const reason = window.location.protocol === 'file:'
                ? 'Ouvre l’application avec un serveur local (par exemple Live Server), pas directement en file://.'
                : 'Vérifie que le fichier JavaScript des questions Culture est bien chargé.';
            alert(`Impossible de charger les questions Culture. ${reason}`);
            this.btnStartCultureGame.disabled = false;
            return;
        }

        this.cultureCurrentPlayerIndex = 0;
        this.cultureCurrentQuestionIndex = 0;
        this.cultureAnswerVisible = false;
        this.goToScreen('cultureGame');
        this.showCultureQuestion();
        this.btnStartCultureGame.disabled = false;
    }

    async loadCultureQuestions() {
        if (!Array.isArray(window.CULTURE_QUESTIONS) || window.CULTURE_QUESTIONS.length === 0) {
            throw new Error('No Culture questions found');
        }

        this.cultureQuestionPool = window.CULTURE_QUESTIONS.map((question, index) => ({
            id: index + 1,
            question: question.question,
            reponse: question.reponse,
            difficulte: question.difficulte
        }));

        for (let index = this.cultureQuestionPool.length - 1; index > 0; index--) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [this.cultureQuestionPool[index], this.cultureQuestionPool[randomIndex]] =
                [this.cultureQuestionPool[randomIndex], this.cultureQuestionPool[index]];
        }
    }

    showCultureQuestion() {
        const question = this.cultureQuestionPool[this.cultureCurrentQuestionIndex % this.cultureQuestionPool.length];
        const player = this.culturePlayers[this.cultureCurrentPlayerIndex];
        this.cultureAnswerVisible = false;
        this.cultureCardPlayer.textContent = player.name;
        this.cultureCardQuestion.textContent = question.question;
        this.cultureCardAnswer.textContent = question.reponse;
        this.cultureCardPenalty.textContent = question.difficulte;
        this.cultureCardAnswer.hidden = true;
        this.cultureCardPenalty.hidden = true;
        this.btnCultureAction.textContent = 'Voir la réponse';
    }

    handleCultureAction() {
        if (!this.cultureAnswerVisible) {
            this.cultureAnswerVisible = true;
            this.cultureCardAnswer.hidden = false;
            this.cultureCardPenalty.hidden = false;
            this.btnCultureAction.textContent = 'Question suivante';
            return;
        }

        this.cultureCurrentPlayerIndex = (this.cultureCurrentPlayerIndex + 1) % this.culturePlayers.length;
        this.cultureCurrentQuestionIndex++;
        this.showCultureQuestion();
    }

    clampImposteurCount() {
        const participantCount = this.getImposteurPlayerCount();
        const maximum = Math.min(7, Math.max(1, participantCount - 1));
        this.imposteurCount.value = Math.min(maximum, Math.max(1, Number(this.imposteurCount.value) || 1));
    }

    getImposteurPlayerCount() {
        const value = Number(this.imposteurPlayerCount.value) || 1;
        const count = Math.min(25, Math.max(1, value));
        this.imposteurPlayerCount.value = count;
        return count;
    }

    renderImposteurNames() {
        const participantCount = this.getImposteurPlayerCount();
        this.clampImposteurCount();
        const existingNames = [...this.imposteurNamesList.querySelectorAll('input')].map(input => input.value);
        this.imposteurNamesList.innerHTML = '';

        for (let index = 0; index < participantCount; index++) {
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'imposteur-name-input';
            input.placeholder = `Participant ${index + 1}`;
            input.maxLength = 20;
            input.value = existingNames[index] || '';
            this.imposteurNamesList.appendChild(input);
        }
    }

    launchImposteurPlaceholder() {
        const names = [...this.imposteurNamesList.querySelectorAll('input')]
            .map(input => input.value.trim())
            .filter(Boolean);

        if (names.length !== this.getImposteurPlayerCount() || names.length < 2) {
            alert('Renseigne le prénom de chaque participant.');
            return;
        }

        const imposteurCount = Math.min(Number(this.imposteurCount.value), names.length - 1);
        const pairs = window.IMPOSTEUR_WORD_PAIRS || [];
        const availablePairIndexes = pairs
            .map((pair, index) => index)
            .filter(index => pairs.length === 1 || index !== this.imposteurLastPairIndex);
        const selectedPairIndex = availablePairIndexes[Math.floor(Math.random() * availablePairIndexes.length)];
        const pair = pairs[selectedPairIndex];
        if (!pair || imposteurCount < 1) {
            alert('Impossible de préparer cette partie Imposteur.');
            return;
        }

        const imposteurIndexes = [...Array(names.length).keys()]
            .sort(() => Math.random() - 0.5)
            .slice(0, imposteurCount);
        const imposteurIndexSet = new Set(imposteurIndexes);
        this.imposteurPair = pair;
        this.imposteurLastPairIndex = selectedPairIndex;
        this.imposteurPlayers = names.map((name, index) => ({
            name,
            role: imposteurIndexSet.has(index) ? 'Imposteur' : 'Civil',
            word: imposteurIndexSet.has(index) ? pair.imposteur : pair.civil,
            alive: true
        }));
        this.imposteurDistributionIndex = 0;
        this.imposteurVoteCandidates = null;
        this.showImposteurDistribution();
    }

    showImposteurDistribution() {
        const player = this.imposteurPlayers[this.imposteurDistributionIndex];
        this.imposteurSecretPlayer.textContent = player.name;
        this.imposteurSecretWord.textContent = player.word;
        this.imposteurSecretWord.hidden = true;
        this.imposteurSecretInstruction.hidden = true;
        this.btnImposteurNextSecret.textContent = 'VOIR LE MOT';
        this.goToScreen('imposteurDistribution');
    }

    handleImposteurSecretAction() {
        if (this.imposteurSecretWord.hidden) {
            this.imposteurSecretWord.hidden = false;
            this.imposteurSecretInstruction.hidden = false;
            this.btnImposteurNextSecret.textContent = this.imposteurDistributionIndex === this.imposteurPlayers.length - 1
                ? 'COMMENCER LE DÉBAT'
                : 'PASSER AU JOUEUR SUIVANT';
            return;
        }

        this.advanceImposteurDistribution();
    }

    advanceImposteurDistribution() {
        if (this.imposteurDistributionIndex < this.imposteurPlayers.length - 1) {
            this.imposteurDistributionIndex++;
            this.showImposteurDistribution();
            return;
        }
        this.startImposteurVote();
    }

    getImposteurAlivePlayers() {
        return this.imposteurPlayers.filter(player => player.alive);
    }

    startImposteurVote(candidates = null) {
        this.imposteurVoteCandidates = candidates;
        this.imposteurVoteVoterIndex = 0;
        this.imposteurVotes = {};
        this.imposteurSelectedVote = null;
        this.imposteurVoteTitle.textContent = candidates ? 'REVOTE ENTRE EX-ÆQUO' : 'PHASE DE VOTE';
        this.renderImposteurVote();
        this.goToScreen('imposteurVote');
    }

    renderImposteurVote() {
        const alivePlayers = this.getImposteurAlivePlayers();
        const voter = alivePlayers[this.imposteurVoteVoterIndex];
        const candidates = this.imposteurVoteCandidates || alivePlayers;
        this.imposteurSelectedVote = null;
        this.imposteurVoter.textContent = `${voter.name}, choisis un joueur à éliminer`;
        this.imposteurVoteList.innerHTML = '';
        candidates.forEach(candidate => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'imposteur-vote-player';
            button.textContent = candidate.name;
            button.addEventListener('click', () => {
                this.imposteurSelectedVote = candidate;
                this.imposteurVoteList.querySelectorAll('.imposteur-vote-player').forEach(item => item.classList.remove('selected'));
                button.classList.add('selected');
                this.btnImposteurSubmitVote.disabled = false;
            });
            this.imposteurVoteList.appendChild(button);
        });
        this.btnImposteurSubmitVote.disabled = true;
    }

    submitImposteurVote() {
        if (!this.imposteurSelectedVote) return;
        const targetName = this.imposteurSelectedVote.name;
        this.imposteurVotes[targetName] = (this.imposteurVotes[targetName] || 0) + 1;
        this.imposteurVoteVoterIndex++;
        if (this.imposteurVoteVoterIndex < this.getImposteurAlivePlayers().length) {
            this.renderImposteurVote();
            return;
        }
        this.resolveImposteurVote();
    }

    resolveImposteurVote() {
        const candidates = this.imposteurVoteCandidates || this.getImposteurAlivePlayers();
        const highestScore = Math.max(...candidates.map(player => this.imposteurVotes[player.name] || 0));
        const leaders = candidates.filter(player => (this.imposteurVotes[player.name] || 0) === highestScore);
        if (leaders.length > 1) {
            this.startImposteurVote(leaders);
            return;
        }

        this.imposteurEliminatedPlayer = leaders[0];
        this.imposteurEliminatedPlayer.alive = false;
        this.imposteurResultPlayer.textContent = this.imposteurEliminatedPlayer.name;
        this.imposteurResultRole.textContent = `était ${this.imposteurEliminatedPlayer.role}`;
        this.goToScreen('imposteurResult');
    }

    continueAfterImposteurResult() {
        const alive = this.getImposteurAlivePlayers();
        const imposteurs = alive.filter(player => player.role === 'Imposteur').length;
        const civils = alive.filter(player => player.role === 'Civil').length;
        if (imposteurs === 0) {
            this.finishImposteurGame('Victoire des Civils');
        } else if (civils === 0 || (imposteurs === 1 && civils === 1)) {
            this.finishImposteurGame('Victoire des Imposteurs');
        } else {
            this.startImposteurVote();
        }
    }

    finishImposteurGame(message) {
        this.imposteurWinnerMessage = message;
        this.imposteurWinner.textContent = message;
        this.goToScreen('imposteurEnd');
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
        this.gameChallengeOptions.hidden = true;
        if (question.bonus && question.bonus.length > 0) {
            this.gameChallengeOptions.hidden = false;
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
        this.mode = 'classique';
        this.difficulty = 'moyen';
        this.players = [];
        this.culturePlayers = [];
        this.cultureQuestionPool = [];
        this.cultureCurrentPlayerIndex = 0;
        this.cultureCurrentQuestionIndex = 0;
        this.cultureAnswerVisible = false;
        this.imposteurPlayers = [];
        this.imposteurPair = null;
        this.imposteurDistributionIndex = 0;
        this.imposteurVoteVoterIndex = 0;
        this.imposteurVotes = {};
        this.imposteurVoteCandidates = null;
        this.imposteurSelectedVote = null;
        this.imposteurEliminatedPlayer = null;
        this.imposteurWinnerMessage = '';
        this.currentPlayerIndex = 0;
        this.currentQuestionIndex = 0;
        this.playedQuestions = [];
        
        // Reset UI
        this.playersList.innerHTML = '';
        this.playerInput.value = '';
        this.culturePlayersList.innerHTML = '';
        this.culturePlayerInput.value = '';
        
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
        } else if (screenName === 'culturePlayers') {
            setTimeout(() => this.culturePlayerInput.focus(), 100);
        }
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new GameApp();
});
