document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const elements = {
        // Practice area elements
        promptSelect: document.getElementById('promptSelect'),
        customPromptContainer: document.getElementById('customPromptContainer'),
        customPrompt: document.getElementById('customPrompt'),
        userResponse: document.getElementById('userResponse'),
        analyzeBtn: document.getElementById('analyzeText'),
        clearBtn: document.getElementById('clearText'),
        recordBtn: document.getElementById('startRecording'),
        correctCount: document.getElementById('correctCount'),
        errorCount: document.getElementById('errorCount'),
        accuracy: document.getElementById('accuracy'),
        correctionsDiv: document.getElementById('corrections'),
        feedbackDiv: document.getElementById('feedback'),
        
        // Voice assistant elements
        voiceAssistantBtn: document.getElementById('voiceAssistantBtn'),
        voiceAssistantModal: document.getElementById('voiceAssistantModal'),
        sendMessageBtn: document.getElementById('sendMessageBtn'),
        userInput: document.getElementById('userInput'),
        voiceInputBtn: document.getElementById('voiceInputBtn'),
        conversationContainer: document.getElementById('conversationContainer'),
        correctionContainer: document.getElementById('correctionContainer'),
        originalSentence: document.getElementById('originalSentence'),
        correctedSentence: document.getElementById('correctedSentence'),
        autoCorrectToggle: document.getElementById('autoCorrectToggle'),
        assistantAvatar: document.getElementById('assistantAvatar')
    };

    // App State
    const state = {
        conversationHistory: [{
            speaker: 'assistant',
            message: 'Hello! I\'m your English practice assistant. Let\'s have a conversation. How are you today?',
            timestamp: new Date()
        }],
        recognition: null,
        isListening: false,
        isAssistantSpeaking: false,
        currentTopic: null
    };

    // Sample prompts and topics
    const prompts = {
        'introduce': 'Please introduce yourself. Talk about your name, age, where you\'re from, and your occupation.',
        'hobbies': 'What are your hobbies? How often do you do them? Why do you enjoy them?',
        'vacation': 'Describe your last vacation. Where did you go? What did you do? Who did you go with?',
        'future': 'What are your plans for the future? What do you hope to achieve in the next 5 years?'
    };

    const topics = {
        'introduce': 'self-introduction',
        'hobbies': 'hobbies and interests',
        'vacation': 'travel experiences',
        'future': 'future plans'
    };

    // Common grammar corrections
    const grammarCorrections = {
        "i am good": "I am good.",
        "she don't like": "she doesn't like",
        "i has a dog": "I have a dog",
        "yesterday i go to park": "Yesterday I went to the park",
        "what is you name": "What is your name?",
        "i very like this": "I really like this",
        "he can swim good": "He can swim well",
        "where you live": "Where do you live?",
        "i no understand": "I don't understand",
        "she more tall than me": "She is taller than me"
    };

    // Initialize the application
    function init() {
        setupEventListeners();
        resetAnalysis();
        setupVoiceAssistant();
    }

    // Set up all event listeners
    function setupEventListeners() {
        // Main practice area listeners
        if (elements.promptSelect) {
            elements.promptSelect.addEventListener('change', handlePromptChange);
        }
        
        if (elements.clearBtn) {
            elements.clearBtn.addEventListener('click', resetPracticeArea);
        }
        
        if (elements.analyzeBtn) {
            elements.analyzeBtn.addEventListener('click', analyzeUserResponse);
        }
        
        if (elements.recordBtn) {
            elements.recordBtn.addEventListener('click', toggleRecording);
        }

        // Voice assistant listeners
        if (elements.voiceAssistantBtn) {
            elements.voiceAssistantBtn.addEventListener('click', openVoiceAssistant);
        }
        
        if (elements.sendMessageBtn) {
            elements.sendMessageBtn.addEventListener('click', sendMessage);
        }
        
        if (elements.userInput) {
            elements.userInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') sendMessage();
            });
        }
        
        if (elements.voiceInputBtn) {
            elements.voiceInputBtn.addEventListener('click', toggleVoiceInput);
        }

        // Modal events
        if (elements.voiceAssistantModal) {
            elements.voiceAssistantModal.addEventListener('hidden.bs.modal', resetVoiceAssistant);
        }
    }

    // Voice assistant setup
    function setupVoiceAssistant() {
        // Animate assistant avatar when speaking
        if (elements.assistantAvatar) {
            elements.assistantAvatar.style.transition = 'transform 0.3s ease';
        }
    }

    // Main practice area functions
    function handlePromptChange() {
        const value = this.value;
        state.currentTopic = topics[value] || null;
        
        if (value === 'custom') {
            elements.customPromptContainer.style.display = 'block';
            elements.userResponse.placeholder = 'Type or speak your response here...';
        } else if (value === '') {
            elements.customPromptContainer.style.display = 'none';
            elements.userResponse.placeholder = 'Type or speak your response here...';
        } else {
            elements.customPromptContainer.style.display = 'none';
            elements.userResponse.placeholder = prompts[value] + '\n\nType or speak your response here...';
        }
    }

    function resetPracticeArea() {
        elements.userResponse.value = '';
        resetAnalysis();
    }

    function analyzeUserResponse() {
        const text = elements.userResponse.value.trim();
        if (!text) {
            alert('Please enter some text to analyze.');
            return;
        }
        analyzeText(text);
    }

    function toggleRecording() {
        if (!('webkitSpeechRecognition' in window)) {
            alert('Speech recognition is not supported in your browser. Try Chrome or Edge.');
            return;
        }
        
        if (elements.recordBtn.textContent.includes('Start')) {
            startRecording();
            elements.recordBtn.innerHTML = '<i class="fas fa-microphone-slash me-2"></i>Stop Recording';
            elements.recordBtn.classList.remove('btn-success');
            elements.recordBtn.classList.add('btn-danger');
        } else {
            stopRecording();
            elements.recordBtn.innerHTML = '<i class="fas fa-microphone me-2"></i>Start Recording';
            elements.recordBtn.classList.remove('btn-danger');
            elements.recordBtn.classList.add('btn-success');
        }
    }

    function startRecording() {
        state.recognition = new webkitSpeechRecognition();
        state.recognition.continuous = true;
        state.recognition.interimResults = true;
        state.recognition.lang = 'en-US';
        
        state.recognition.onresult = function(event) {
            let interimTranscript = '';
            let finalTranscript = '';
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }
            
            elements.userResponse.value = finalTranscript + interimTranscript;
        };
        
        state.recognition.onerror = function(event) {
            console.error('Speech recognition error', event.error);
        };
        
        state.recognition.start();
    }

    function stopRecording() {
        if (state.recognition) {
            state.recognition.stop();
            state.recognition = null;
        }
    }

    // Text analysis functions
    function analyzeText(text) {
        const sentences = splitIntoSentences(text);
        const totalSentences = sentences.length;
        const correctSentences = Math.floor(totalSentences * 0.7);
        const errors = totalSentences - correctSentences;
        const accuracyPercentage = Math.round((correctSentences / totalSentences) * 100);
        
        updateAnalysisResults(correctSentences, errors, accuracyPercentage);
        generateSampleCorrections(sentences);
        generateFeedback(accuracyPercentage);
    }

    function splitIntoSentences(text) {
        return text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    }

    function updateAnalysisResults(correct, errors, accuracy) {
        elements.correctCount.textContent = correct;
        elements.errorCount.textContent = errors;
        elements.accuracy.textContent = accuracy + '%';
    }

    function generateSampleCorrections(sentences) {
        let correctionsHTML = '';
        
        if (sentences.length > 0) {
            correctionsHTML += createCorrectionHtml(
                sentences[0].trim(), 
                sentences[0].trim() + '.', 
                'Added missing period'
            );
        }
        
        if (sentences.length > 1) {
            correctionsHTML += createCorrectionHtml(
                sentences[1].trim(), 
                sentences[1].trim().replace('are', 'is') + '.', 
                'Corrected subject-verb agreement'
            );
        }
        
        if (sentences.length > 2) {
            correctionsHTML += `<p>+ ${sentences.length - 2} more sentences analyzed</p>`;
        }
        
        elements.correctionsDiv.innerHTML = correctionsHTML || '<p>No corrections needed. Great job!</p>';
    }

    function createCorrectionHtml(original, corrected, explanation) {
        return `
            <div class="mb-3">
                <p class="mb-1"><strong>Original:</strong> ${original}</p>
                <p class="mb-0 text-success"><strong>Suggested:</strong> ${corrected}</p>
                <small class="text-muted">${explanation}</small>
            </div>
        `;
    }

    function generateFeedback(accuracy) {
        let feedback = '';
        
        if (accuracy >= 90) {
            feedback = createFeedbackHtml(
                'success',
                'Excellent Work!',
                `Your English is very strong with ${accuracy}% accuracy. Keep practicing to maintain your high level!`,
                ['Try using more advanced vocabulary', 'Practice speaking at a natural pace', 'Work on idiomatic expressions']
            );
        } else if (accuracy >= 70) {
            feedback = createFeedbackHtml(
                'info',
                'Good Job!',
                `You're doing well with ${accuracy}% accuracy, but there's room for improvement.`,
                ['Review verb tenses', 'Practice article usage (a, an, the)', 'Work on sentence structure']
            );
        } else if (accuracy >= 50) {
            feedback = createFeedbackHtml(
                'warning',
                'Keep Practicing',
                `You're making progress with ${accuracy}% accuracy, but need more practice.`,
                ['Focus on basic sentence patterns', 'Practice subject-verb agreement', 'Work on common prepositions']
            );
        } else {
            feedback = createFeedbackHtml(
                'danger',
                'Needs Improvement',
                `With ${accuracy}% accuracy, you should focus on fundamentals.`,
                ['Start with simple sentences', 'Practice basic vocabulary', 'Work on pronunciation']
            );
        }
        
        elements.feedbackDiv.innerHTML = feedback;
    }

    function createFeedbackHtml(type, title, message, suggestions) {
        return `
            <div class="alert alert-${type}">
                <h5><i class="fas fa-${getIcon(type)} me-2"></i>${title}</h5>
                <p class="mb-0">${message}</p>
            </div>
            <p>Suggestions:</p>
            <ul>
                ${suggestions.map(s => `<li>${s}</li>`).join('')}
            </ul>
        `;
    }

    function getIcon(type) {
        const icons = {
            'success': 'check-circle',
            'info': 'thumbs-up',
            'warning': 'exclamation-triangle',
            'danger': 'exclamation-circle'
        };
        return icons[type] || 'info-circle';
    }

    function resetAnalysis() {
        elements.correctCount.textContent = '0';
        elements.errorCount.textContent = '0';
        elements.accuracy.textContent = '0%';
        elements.correctionsDiv.innerHTML = '<p class="text-muted mb-0">Your corrections will appear here after analysis.</p>';
        elements.feedbackDiv.innerHTML = '<p class="text-muted mb-0">Your detailed feedback will appear here after analysis.</p>';
    }

    // Voice assistant functions
    function openVoiceAssistant() {
        const modal = new bootstrap.Modal(elements.voiceAssistantModal);
        modal.show();
        updateConversationUI();
        speakInitialGreeting();
    }

    function speakInitialGreeting() {
        if (state.conversationHistory.length === 1) {
            speakResponse(state.conversationHistory[0].message);
        }
    }

    function updateConversationUI() {
        if (!elements.conversationContainer) return;
        
        elements.conversationContainer.innerHTML = '';
        
        state.conversationHistory.forEach(item => {
            const messageDiv = document.createElement('div');
            messageDiv.className = `${item.speaker}-message mb-2`;
            
            messageDiv.innerHTML = `
                <div class="d-flex">
                    <div class="flex-shrink-0">
                        <div class="avatar bg-${item.speaker === 'assistant' ? 'primary' : 'success'} text-white rounded-circle d-flex align-items-center justify-content-center" style="width: 32px; height: 32px;">
                            <i class="fas fa-${item.speaker === 'assistant' ? 'robot' : 'user'}"></i>
                        </div>
                    </div>
                    <div class="flex-grow-1 ms-3">
                        <div class="message-content bg-white p-3 rounded">
                            <p class="mb-0">${item.message}</p>
                        </div>
                        <small class="text-muted">${item.speaker === 'assistant' ? 'AI Assistant' : 'You'} - ${formatTime(item.timestamp)}</small>
                    </div>
                </div>
            `;
            
            elements.conversationContainer.appendChild(messageDiv);
        });
        
        elements.conversationContainer.scrollTop = elements.conversationContainer.scrollHeight;
    }

    function formatTime(date) {
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)} minutes ago`;
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function sendMessage() {
        const message = elements.userInput.value.trim();
        
        if (!message) return;
        
        // Add user message to history
        state.conversationHistory.push({
            speaker: 'user',
            message: message,
            timestamp: new Date()
        });
        
        updateConversationUI();
        elements.userInput.value = '';
        
        // Check grammar if auto-correct is on
        if (elements.autoCorrectToggle && elements.autoCorrectToggle.checked) {
            checkGrammarAndRespond(message);
        } else {
            // Just respond without correction
            setTimeout(() => generateAIResponse(message), 1000);
        }
    }

    function checkGrammarAndRespond(message) {
        const correction = findGrammarCorrection(message);
        
        if (correction) {
            showCorrection(correction.original, correction.corrected);
            
            // Add correction message to conversation
            state.conversationHistory.push({
                speaker: 'assistant',
                message: `I noticed a small mistake. Instead of "${correction.original}", you could say "${correction.corrected}"`,
                timestamp: new Date()
            });
            
            updateConversationUI();
            speakResponse(`I noticed a small mistake. Instead of "${correction.original}", you could say "${correction.corrected}"`);
            
            // Then continue with normal response
            setTimeout(() => generateAIResponse(message), 2000);
        } else {
            // No corrections needed, just respond
            setTimeout(() => generateAIResponse(message), 1000);
        }
    }

    function findGrammarCorrection(sentence) {
        const lowerSentence = sentence.toLowerCase();
        
        for (const [wrong, correct] of Object.entries(grammarCorrections)) {
            if (lowerSentence.includes(wrong.toLowerCase())) {
                return {
                    original: sentence,
                    corrected: sentence.toLowerCase().replace(wrong.toLowerCase(), correct)
                };
            }
        }
        return null;
    }

    function showCorrection(original, corrected) {
        if (elements.originalSentence && elements.correctedSentence && elements.correctionContainer) {
            elements.originalSentence.textContent = original;
            elements.correctedSentence.textContent = corrected;
            elements.correctionContainer.style.display = 'block';
        }
    }

    function hideCorrection() {
        if (elements.correctionContainer) {
            elements.correctionContainer.style.display = 'none';
        }
    }

    function generateAIResponse(userMessage = '') {
        let response = '';
        const lowerMessage = userMessage.toLowerCase();
        
        // Topic-based responses
        if (state.currentTopic) {
            switch (state.currentTopic) {
                case 'self-introduction':
                    if (lowerMessage.includes('name') || lowerMessage.includes('call')) {
                        response = "Nice to meet you! Where are you from?";
                    } else if (lowerMessage.includes('from') || lowerMessage.includes('live')) {
                        response = "That's a great place! What do you do for work?";
                    } else if (lowerMessage.includes('work') || lowerMessage.includes('job')) {
                        response = "Interesting! How long have you been doing that?";
                    } else {
                        response = "Tell me more about yourself. What are your hobbies?";
                    }
                    break;
                    
                case 'hobbies and interests':
                    if (lowerMessage.includes('read') || lowerMessage.includes('book')) {
                        response = "Reading is wonderful! What kind of books do you enjoy?";
                    } else if (lowerMessage.includes('sport') || lowerMessage.includes('game')) {
                        response = "Sports are great for health! How often do you play?";
                    } else if (lowerMessage.includes('music') || lowerMessage.includes('song')) {
                        response = "Music is amazing! Who is your favorite artist?";
                    } else {
                        response = "That sounds interesting! How did you get started with that hobby?";
                    }
                    break;
                    
                case 'travel experiences':
                    if (lowerMessage.includes('beach') || lowerMessage.includes('mountain')) {
                        response = "I love nature too! What was your favorite part of the trip?";
                    } else if (lowerMessage.includes('city') || lowerMessage.includes('country')) {
                        response = "Urban adventures are exciting! What did you see there?";
                    } else if (lowerMessage.includes('food') || lowerMessage.includes('eat')) {
                        response = "The local cuisine is often the best part! What was your favorite dish?";
                    } else {
                        response = "Traveling is so enriching! Would you like to go back there?";
                    }
                    break;
                    
                case 'future plans':
                    if (lowerMessage.includes('study') || lowerMessage.includes('learn')) {
                        response = "Education is important! What do you want to study?";
                    } else if (lowerMessage.includes('job') || lowerMessage.includes('career')) {
                        response = "Career goals are exciting! What steps are you taking to achieve them?";
                    } else if (lowerMessage.includes('travel') || lowerMessage.includes('visit')) {
                        response = "Travel plans are wonderful! Where would you most like to go?";
                    } else {
                        response = "Those are great aspirations! How can I help you achieve them?";
                    }
                    break;
                    
                default:
                    response = getGeneralResponse(lowerMessage);
            }
        } else {
            response = getGeneralResponse(lowerMessage);
        }
        
        // Add AI response to history
        state.conversationHistory.push({
            speaker: 'assistant',
            message: response,
            timestamp: new Date()
        });
        
        updateConversationUI();
        speakResponse(response);
    }

    function getGeneralResponse(message) {
        if (message.includes('how are you')) {
            return "I'm doing well, thank you for asking! What would you like to talk about today?";
        } else if (message.includes('hobby') || message.includes('hobbies')) {
            state.currentTopic = 'hobbies and interests';
            return "That's interesting! Could you tell me more about your hobbies? How often do you do them?";
        } else if (message.includes('family')) {
            return "Families are important! How many people are in your family? Do you have any siblings?";
        } else if (message.includes('work') || message.includes('job')) {
            state.currentTopic = 'self-introduction';
            return "Tell me about your work. What do you do? Do you enjoy your job?";
        } else if (message.includes('weather')) {
            return "Yes, the weather affects us all! What's the weather like where you are today?";
        } else {
            const responses = [
                "That's interesting. Can you tell me more about that?",
                "I see. What else would you like to discuss?",
                "Thanks for sharing that. Do you have any questions for me?",
                "I understand. Let's talk about something else. What are your plans for tomorrow?",
                "Interesting point! How does that make you feel?"
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
    }

    function speakResponse(text) {
        if ('speechSynthesis' in window && !state.isAssistantSpeaking) {
            state.isAssistantSpeaking = true;
            
            // Animate assistant avatar
            if (elements.assistantAvatar) {
                elements.assistantAvatar.style.transform = 'scale(1.1)';
            }
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            utterance.rate = 0.9;
            
            utterance.onend = function() {
                state.isAssistantSpeaking = false;
                if (elements.assistantAvatar) {
                    elements.assistantAvatar.style.transform = 'scale(1)';
                }
            };
            
            speechSynthesis.speak(utterance);
        }
    }

    function toggleVoiceInput() {
        if (!('webkitSpeechRecognition' in window)) {
            alert('Speech recognition is not supported in your browser. Try Chrome or Edge.');
            return;
        }
        
        if (!state.isListening) {
            startVoiceInput();
            elements.voiceInputBtn.classList.add('listening');
            elements.voiceInputBtn.innerHTML = '<i class="fas fa-microphone-slash"></i>';
            state.isListening = true;
        } else {
            stopVoiceInput();
            elements.voiceInputBtn.classList.remove('listening');
            elements.voiceInputBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            state.isListening = false;
        }
    }

    function startVoiceInput() {
        state.recognition = new webkitSpeechRecognition();
        state.recognition.continuous = false;
        state.recognition.interimResults = false;
        state.recognition.lang = 'en-US';
        
        state.recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            elements.userInput.value = transcript;
            
            // Auto-send if there's text
            if (transcript.trim()) {
                sendMessage();
            }
        };
        
        state.recognition.onerror = function(event) {
            console.error('Speech recognition error', event.error);
            stopVoiceInput();
            elements.voiceInputBtn.classList.remove('listening');
            elements.voiceInputBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            state.isListening = false;
        };
        
        state.recognition.start();
    }

    function stopVoiceInput() {
        if (state.recognition) {
            state.recognition.stop();
            state.recognition = null;
        }
    }

    function resetVoiceAssistant() {
        state.conversationHistory = [{
            speaker: 'assistant',
            message: 'Hello! I\'m your English practice assistant. Let\'s have a conversation. How are you today?',
            timestamp: new Date()
        }];
        state.currentTopic = null;
        hideCorrection();
    }

    // Initialize the application
    init();
});