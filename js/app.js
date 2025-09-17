// TeKaMoLo Application - AI Only Version
// Completely removed all predefined sentences - AI generation only

class TeKaMoLoApp {
    constructor() {
        console.log('🚀 Khởi tạo TeKaMoLo App - Chỉ sử dụng AI');
        
        this.currentLevel = 'A1';
        this.currentExercise = null;
        this.userAnswer = '';
        this.isGenerating = false;
        
        // Initialize AI client only
        this.geminiClient = null;
        
        // Track generated sentences to avoid duplicates
        this.generatedSentences = new Set();
        
        // Statistics tracking
        this.stats = {
            exercisesCompleted: 0,
            correctAnswers: 0,
            incorrectAnswers: 0,
            currentStreak: 0,
            bestStreak: 0,
            totalScore: 0,
            sessionStartTime: Date.now(),
            exerciseHistory: []
        };
        
        // Load saved stats
        this.loadStats();
        
        // Initialize the app
        this.init();
    }

    async init() {
        console.log('🔧 Khởi tạo ứng dụng...');
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Initialize AI client
        await this.initializeAI();
        
        // Update initial UI state
        this.updateUIState();
        
        // Update statistics display
        this.updateStatsDisplay();
        
        // Initialize character count display
        this.updateCharacterCount();
        
        console.log('✅ Ứng dụng đã sẵn sàng');
    }

    async initializeAI() {
        console.log('🤖 Khởi tạo AI client...');
        
        try {
            // Wait for GeminiClient to be available
            if (typeof GeminiClient !== 'undefined') {
                this.geminiClient = new GeminiClient();
                console.log('✓ GeminiClient đã được tạo');
                
                // Auto-configure embedded keys
                await this.autoConfigureEmbeddedKeys();
                
            } else {
                console.error('❌ GeminiClient class không có sẵn');
            }
        } catch (error) {
            console.error('❌ Lỗi khởi tạo AI:', error);
        }
    }

    async autoConfigureEmbeddedKeys() {
        console.log('🔑 Tự động cấu hình API keys...');
        
        try {
            // Wait for KeyManager to be available
            if (typeof KeyManager !== 'undefined' && this.geminiClient) {
                
                // Create KeyManager instance if not exists
                if (!this.geminiClient.keyManager) {
                    this.geminiClient.keyManager = new KeyManager();
                    console.log('✓ KeyManager đã được tạo');
                }
                
                // Check and configure API key
                if (this.geminiClient.keyManager.hasValidKeys()) {
                    const apiKey = this.geminiClient.keyManager.getRandomKey();
                    if (apiKey) {
                        this.geminiClient.setApiKey(apiKey);
                        console.log('✅ API key đã được cấu hình từ embedded keys');
                        return true;
                    }
                }
                
                console.warn('⚠ Không tìm thấy embedded API keys');
                return false;
                
            } else {
                console.error('❌ KeyManager hoặc GeminiClient không có sẵn');
                return false;
            }
            
        } catch (error) {
            console.error('❌ Lỗi cấu hình API keys:', error);
            return false;
        }
    }

    setupEventListeners() {
        console.log('🎛 Thiết lập event listeners...');
        
        // Level selection
        const levelSelect = document.getElementById('level-select');
        if (levelSelect) {
            levelSelect.addEventListener('change', (e) => {
                this.currentLevel = e.target.value;
                console.log(`📊 Chuyển sang cấp độ: ${this.currentLevel}`);
                this.updateUIState();
                this.updateStatsDisplay(); // Update stats display to show current level
            });
        }

        // Generate button
        const generateBtn = document.getElementById('generate-btn');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                this.generateExercise();
            });
        }

        // Check button
        const checkBtn = document.getElementById('check-btn');
        if (checkBtn) {
            checkBtn.addEventListener('click', () => {
                this.checkAnswer();
            });
        }

        // Clear history button
        const clearHistoryBtn = document.getElementById('clear-history-btn');
        if (clearHistoryBtn) {
            clearHistoryBtn.addEventListener('click', () => {
                this.clearStats();
            });
        }

        // Summary button  
        const summaryBtn = document.getElementById('summary-btn');
        if (summaryBtn) {
            summaryBtn.addEventListener('click', () => {
                this.showSummary();
            });
        }

        // Close summary button
        const closeSummaryBtn = document.getElementById('close-summary-btn');
        if (closeSummaryBtn) {
            closeSummaryBtn.addEventListener('click', () => {
                this.closeSummary();
            });
        }

        // Check AI button
        const checkAIBtn = document.getElementById('check-ai-btn');
        if (checkAIBtn) {
            checkAIBtn.addEventListener('click', async () => {
                await this.performAIStatusCheck();
            });
        }

        // German input
        const germanInput = document.getElementById('german-input');
        if (germanInput) {
            germanInput.addEventListener('input', (e) => {
                this.userAnswer = e.target.value;
                this.updateCheckButtonState();
                this.updateCharacterCount(); // Update character count only
            });
            
            germanInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    // Only check if there's content and button is enabled
                    if (this.userAnswer.trim() && !document.getElementById('check-btn').disabled) {
                        this.checkAnswer();
                    }
                }
            });
        }

        console.log('✅ Event listeners đã được thiết lập');
    }

    async generateExercise() {
        if (this.isGenerating) {
            console.log('⏳ Đang tạo bài tập, vui lòng đợi...');
            return;
        }

        console.log(`🎯 Bắt đầu tạo bài tập cho cấp độ ${this.currentLevel}`);
        
        this.isGenerating = true;
        this.updateGeneratingState(true);
        
        try {
            // Show loading state immediately
            this.showLoadingState();
            
            // Only try AI generation - NO FALLBACK
            const exercise = await this.generateAIExercise();
            
            if (exercise) {
                console.log('✅ AI đã tạo bài tập thành công:', exercise);
                this.currentExercise = exercise;
                this.displayExercise(exercise);
                this.updateUIState();
            } else {
                console.error('❌ AI không thể tạo bài tập');
                this.showError('❌ Không thể tạo bài tập. Vui lòng kiểm tra kết nối AI.');
            }
            
        } catch (error) {
            console.error('❌ Lỗi tạo bài tập:', error);
            this.showError('❌ Lỗi hệ thống. Vui lòng thử lại.');
        } finally {
            this.isGenerating = false;
            this.updateGeneratingState(false);
        }
    }

    showLoadingState() {
        console.log('⏳ Hiển thị trạng thái loading...');
        
        const sentenceDisplay = document.getElementById('sentence-display');
        if (sentenceDisplay) {
            sentenceDisplay.innerHTML = `
                <div class="loading-state">
                    <div class="loading-spinner"></div>
                    <p>🤖 AI đang tạo câu cho cấp độ ${this.currentLevel}...</p>
                    <p><small>Vui lòng đợi trong giây lát...</small></p>
                </div>
            `;
        }
        
        // Disable input while generating
        const germanInput = document.getElementById('german-input');
        if (germanInput) {
            germanInput.disabled = true;
            germanInput.placeholder = 'Đang tạo bài tập...';
        }
        
        const checkBtn = document.getElementById('check-btn');
        if (checkBtn) {
            checkBtn.disabled = true;
        }
    }

    showError(message) {
        console.log('❌ Hiển thị lỗi:', message);
        
        const sentenceDisplay = document.getElementById('sentence-display');
        if (sentenceDisplay) {
            sentenceDisplay.innerHTML = `
                <div class="error-state">
                    <p>${message}</p>
                    <p><small>Ứng dụng này chỉ hoạt động với AI. Không có câu tạo sẵn.</small></p>
                </div>
            `;
        }
    }

    async generateAIExercise() {
        console.log('🤖 Bắt đầu tạo bài tập bằng AI...');
        
        if (!this.geminiClient) {
            console.error('❌ GeminiClient không có sẵn');
            return null;
        }

        // Check configuration
        if (!this.geminiClient.isConfigured()) {
            console.log('🔧 AI chưa được cấu hình, thử cấu hình lại...');
            
            // Try to reconfigure
            const configured = await this.autoConfigureEmbeddedKeys();
            if (!configured) {
                console.error('❌ Không thể cấu hình AI');
                return null;
            }
        }

        // Verify configuration again
        if (!this.geminiClient.isConfigured()) {
            console.error('❌ AI vẫn chưa được cấu hình sau khi thử cấu hình lại');
            return null;
        }

        // Try to generate unique exercise (max 3 attempts)
        let attempts = 0;
        const maxAttempts = 3;
        
        while (attempts < maxAttempts) {
            attempts++;
            console.log(`📝 Attempt ${attempts}/${maxAttempts} to generate unique exercise...`);
            
            // Build prompt for current level
            const prompt = this.buildAIPrompt(this.currentLevel);
            console.log('📝 Prompt cho AI:', prompt);
            
            try {
                console.log('📤 Gửi request tới AI...');
                const response = await this.geminiClient.makeRequest(prompt);
                console.log('📥 Nhận response từ AI:', response);
                
                const exercise = this.parseAIResponse(response, this.currentLevel);
                console.log('🎯 Bài tập đã được phân tích:', exercise);
                
                if (exercise) {
                    // Check if this sentence was already generated
                    const sentenceKey = `${exercise.vietnamese.toLowerCase().trim()}-${this.currentLevel}`;
                    
                    if (!this.generatedSentences.has(sentenceKey)) {
                        // New unique sentence
                        this.generatedSentences.add(sentenceKey);
                        console.log('✅ Generated unique exercise:', exercise.vietnamese);
                        
                        // Clear old sentences if too many (keep last 50)
                        if (this.generatedSentences.size > 50) {
                            const firstKey = this.generatedSentences.values().next().value;
                            this.generatedSentences.delete(firstKey);
                        }
                        
                        return exercise;
                    } else {
                        console.log(`⚠️ Duplicate sentence detected: "${exercise.vietnamese}". Retrying...`);
                        continue; // Try again
                    }
                }
                
            } catch (error) {
                console.error(`❌ Lỗi khi gọi AI (attempt ${attempts}):`, error);
                if (attempts === maxAttempts) {
                    return null;
                }
                // Wait a bit before retrying
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        
        console.error('❌ Không thể tạo bài tập unique sau 3 lần thử');
        return null;
    }

    buildAIPrompt(level) {
        const levelInfo = {
            'A1': {
                description: 'Cơ bản - từ vựng đơn giản, câu ngắn',
                vocabulary: 'nhà, trường, siêu thị, công viên, bệnh viện, hôm nay, ngày mai, hôm qua',
                grammar: 'câu đơn giản, trạng từ thời gian cơ bản',
                examples: 'Tôi hôm nay đi đến trường học.'
            },
            'A2': {
                description: 'Sơ cấp - từ vựng rộng hơn, câu phức tạp hơn',
                vocabulary: 'thư viện, rạp chiếu phim, nhà hàng, ga tàu, tuần trước, tháng sau, vì, để',
                grammar: 'câu ghép đơn giản, liên từ cơ bản',
                examples: 'Chúng tôi tuần trước đi thư viện để học bài.'
            },
            'B1': {
                description: 'Trung cấp - từ vựng chuyên nghiệp, cấu trúc phức tạp',
                vocabulary: 'hội nghị, cuộc họp, dự án, báo cáo, chăm chỉ, nghiêm túc, kỹ lưỡng',
                grammar: 'câu ghép phức tạp, nhiều trạng từ',
                examples: 'Nhân viên hôm qua trong văn phòng vì dự án làm việc chăm chỉ.'
            },
            'B2': {
                description: 'Trung cao - từ vựng học thuật, cấu trúc nâng cao',
                vocabulary: 'nghiên cứu, phân tích, thống kê, phương pháp, chi tiết',
                grammar: 'cấu trúc phức tạp, trật tự từ nâng cao',
                examples: 'Các nhà nghiên cứu tháng trước trong phòng thí nghiệm bằng phương pháp mới thí nghiệm thực hiện.'
            }
        };

        const info = levelInfo[level] || levelInfo['A1'];

        // Add randomization to ensure different sentences
        const randomId = Math.floor(Math.random() * 10000);
        const timestamp = Date.now();
        const randomThemes = [
            'hoạt động hàng ngày', 'công việc', 'học tập', 'giải trí', 'gia đình', 
            'mua sắm', 'du lịch', 'thể thao', 'ăn uống', 'giao thông'
        ];
        const randomTheme = randomThemes[Math.floor(Math.random() * randomThemes.length)];

        return `Tạo một bài tập TeKaMoLo (trật tự từ tiếng Đức) cho cấp độ ${level}.

THÔNG TIN CẤP ĐỘ:
- ${info.description}
- Từ vựng sau: ${info.vocabulary}
- Ngữ pháp: ${info.grammar}
- Ví dụ: ${info.examples}

YÊU CẦU BÀI TẬP:
1. Tạo một câu tiếng Việt HOÀN TOÀN MỚI về chủ đề "${randomTheme}" phù hợp với trình độ ${level}
2. Câu phải KHÁC HOÀN TOÀN với các câu đã tạo trước đó
3. Câu phải chứa ít nhất 2-3 trạng từ trong các loại:
   - Temporal (thời gian): hôm nay, hôm qua, tuần trước, tháng sau...
   - Kausal (nguyên nhân): vì, do, bởi vì...
   - Modal (cách thức): chăm chỉ, cẩn thận, nhanh chóng...
   - Lokal (địa điểm): ở nhà, tại trường, trong công ty...

4. Câu phải tự nhiên, có nghĩa và phù hợp với người học tiếng Đức
5. Cung cấp 2-3 cách dịch tiếng Đức đúng theo trật tự TeKaMoLo
6. Unique ID: ${randomId}-${timestamp} (để đảm bảo không trùng lặp)

Trả về JSON format chính xác:
{
    "vietnamese": "câu tiếng Việt hoàn toàn mới",
    "german": ["câu đúng 1", "câu đúng 2", "câu đúng 3"],
    "level": "${level}",
    "explanation": "giải thích ngắn về trật tự từ",
    "theme": "${randomTheme}",
    "uniqueId": "${randomId}-${timestamp}"
}

CHỈ trả về JSON, không thêm text khác.`;
    }

    parseAIResponse(response, level) {
        console.log('🔍 Phân tích response từ AI...');
        
        try {
            // Handle Gemini API response format
            let responseText = '';
            
            if (typeof response === 'string') {
                responseText = response;
            } else if (response && response.candidates && response.candidates.length > 0) {
                // Gemini API format
                const candidate = response.candidates[0];
                if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
                    responseText = candidate.content.parts[0].text;
                } else {
                    throw new Error('Invalid Gemini response structure');
                }
            } else {
                throw new Error('Unknown response format');
            }
            
            console.log('📄 Extracted text:', responseText);
            
            // Clean the response - remove markdown code blocks if present
            let cleanResponse = responseText.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
            
            // Parse JSON
            const parsed = JSON.parse(cleanResponse);
            
            // Validate required fields
            if (!parsed.vietnamese || !parsed.german || !Array.isArray(parsed.german)) {
                throw new Error('Response thiếu trường bắt buộc');
            }
            
            // Ensure we have the level
            parsed.level = level;
            
            console.log('✅ Response hợp lệ:', parsed);
            return parsed;
            
        } catch (error) {
            console.error('❌ Lỗi phân tích response:', error);
            console.log('Response gốc:', response);
            
            // Try to extract manually if JSON parsing fails
            return this.fallbackParseResponse(response, level);
        }
    }

    fallbackParseResponse(response, level) {
        console.log('🔧 Thử phân tích response theo cách khác...');
        
        try {
            // Extract text from Gemini response if it's an object
            let responseText = '';
            
            if (typeof response === 'string') {
                responseText = response;
            } else if (response && response.candidates && response.candidates.length > 0) {
                const candidate = response.candidates[0];
                if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
                    responseText = candidate.content.parts[0].text;
                }
            }
            
            if (!responseText) {
                throw new Error('Could not extract text from response');
            }
            
            // Try to find JSON-like content
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                parsed.level = level;
                return parsed;
            }
            
            // If all else fails, create a simple exercise
            return {
                vietnamese: 'Lỗi phân tích response từ AI',
                german: ['Fehler beim Parsen der AI-Antwort'],
                level: level,
                explanation: 'Có lỗi khi xử lý response từ AI'
            };
            
        } catch (error) {
            console.error('❌ Fallback parsing cũng thất bại:', error);
            return null;
        }
    }

    displayExercise(exercise) {
        console.log('📺 Hiển thị bài tập:', exercise);
        
        const sentenceDisplay = document.getElementById('sentence-display');
        if (sentenceDisplay) {
            sentenceDisplay.innerHTML = `
                <div class="exercise-content">
                    <p class="vietnamese-sentence">${exercise.vietnamese}</p>
                    <small class="level-indicator">Cấp độ: ${exercise.level}</small>
                </div>
            `;
        }
        
        // Clear and enable input
        const germanInput = document.getElementById('german-input');
        if (germanInput) {
            germanInput.value = '';
            germanInput.disabled = false;
            germanInput.placeholder = 'Nhập câu tiếng Đức của bạn...';
            germanInput.focus();
        }
        
        // Clear feedback
        const feedbackArea = document.getElementById('feedback-area');
        if (feedbackArea) {
            feedbackArea.style.display = 'none';
        }
        
        this.userAnswer = '';
        this.updateCheckButtonState();
    }

    async checkAnswer() {
        if (!this.currentExercise || !this.userAnswer.trim()) {
            console.log('⚠ Không có bài tập hoặc câu trả lời để kiểm tra');
            return;
        }

        console.log('🔍 Kiểm tra câu trả lời:', this.userAnswer);
        
        // Show checking state
        this.showCheckingState();
        
        try {
            // First check if answer matches any correct answers exactly
            const isExactMatch = this.validateAnswerExact(this.userAnswer, this.currentExercise.german);
            
            if (isExactMatch) {
                console.log('✅ Câu trả lời chính xác (exact match)');
                this.showFeedback(true, this.currentExercise, null, true);
                this.updateStatsAfterCheck(true, 100, true);
            } else {
                console.log('📤 Gửi lên AI để phân tích chi tiết...');
                // Send to AI for detailed analysis
                const analysis = await this.analyzeAnswerWithAI(
                    this.userAnswer, 
                    this.currentExercise.german, 
                    this.currentExercise.vietnamese
                );
                
                if (analysis) {
                    console.log('📥 Nhận phân tích từ AI:', analysis);
                    this.showFeedback(analysis.isCorrect, this.currentExercise, analysis, false);
                    this.updateStatsAfterCheck(analysis.isCorrect, analysis.score || 0, false);
                } else {
                    console.warn('❌ Lỗi phân tích AI, dùng basic validation');
                    // Fallback to basic validation
                    const isCorrect = this.validateAnswerBasic(this.userAnswer, this.currentExercise.german);
                    this.showFeedback(isCorrect, this.currentExercise, null, false);
                    this.updateStatsAfterCheck(isCorrect, isCorrect ? 80 : 20, false);
                }
            }
        } catch (error) {
            console.error('❌ Lỗi kiểm tra câu trả lời:', error);
            // Fallback to basic validation
            const isCorrect = this.validateAnswerBasic(this.userAnswer, this.currentExercise.german);
            this.showFeedback(isCorrect, this.currentExercise, null, false);
            this.updateStatsAfterCheck(isCorrect, isCorrect ? 60 : 10, false);
        }
    }

    showCheckingState() {
        const checkBtn = document.getElementById('check-btn');
        if (checkBtn) {
            checkBtn.disabled = true;
            checkBtn.textContent = '⏳ Đang kiểm tra...';
        }
        
        const feedbackArea = document.getElementById('feedback-area');
        if (feedbackArea) {
            feedbackArea.style.display = 'block';
            feedbackArea.innerHTML = `
                <div class="checking-state">
                    <div class="loading-spinner"></div>
                    <p>🤖 AI đang phân tích câu trả lời...</p>
                </div>
            `;
        }
    }

    async analyzeAnswerWithAI(userAnswer, correctAnswers, vietnameseSentence) {
        if (!this.geminiClient || !this.geminiClient.isConfigured()) {
            console.log('❌ AI không có sẵn để phân tích');
            return null;
        }

        const prompt = this.buildAnalysisPrompt(userAnswer, correctAnswers, vietnameseSentence);
        
        try {
            console.log('📤 Gửi request phân tích tới AI...');
            const response = await this.geminiClient.makeRequest(prompt);
            const analysis = this.parseAnalysisResponse(response);
            return analysis;
        } catch (error) {
            console.error('❌ Lỗi phân tích AI:', error);
            return null;
        }
    }

    buildAnalysisPrompt(userAnswer, correctAnswers, vietnameseSentence) {
        return `Phân tích câu trả lời của học viên trong bài tập TeKaMoLo (trật tự từ tiếng Đức).

THÔNG TIN BÀI TẬP:
- Câu tiếng Việt: "${vietnameseSentence}"
- Câu mẫu đúng: ${correctAnswers.map(answer => `"${answer}"`).join(', ')}
- Câu của học viên: "${userAnswer}"

YÊU CẦU PHÂN TÍCH:
1. So sánh câu của học viên với các câu mẫu đúng
2. Đánh giá về:
   - Trật tự từ TeKaMoLo (Temporal → Kausal → Modal → Lokal)
   - Ngữ pháp tiếng Đức
   - Từ vựng và cách dùng từ
   - Cấu trúc câu

3. Nếu có lỗi, chỉ ra cụ thể:
   - Lỗi ở đâu trong câu
   - Tại sao sai
   - Cách sửa đúng

4. Cho điểm từ 0-100 và nhận xét

Trả về JSON format:
{
    "isCorrect": true/false,
    "score": 0-100,
    "analysis": {
        "wordOrder": "nhận xét về trật tự từ",
        "grammar": "nhận xét về ngữ pháp", 
        "vocabulary": "nhận xét về từ vựng",
        "structure": "nhận xét về cấu trúc"
    },
    "errors": [
        {
            "type": "word_order/grammar/vocabulary",
            "position": "vị trí lỗi",
            "error": "mô tả lỗi",
            "correction": "cách sửa đúng"
        }
    ],
    "feedback": "nhận xét tổng quát và khuyến khích",
    "suggestion": "gợi ý cải thiện"
}

CHỈ trả về JSON, không thêm text khác.`;
    }

    parseAnalysisResponse(response) {
        try {
            // Extract text from Gemini response
            let responseText = '';
            
            if (typeof response === 'string') {
                responseText = response;
            } else if (response && response.candidates && response.candidates.length > 0) {
                const candidate = response.candidates[0];
                if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
                    responseText = candidate.content.parts[0].text;
                }
            }
            
            if (!responseText) {
                throw new Error('Could not extract analysis text');
            }
            
            // Clean and parse JSON
            let cleanResponse = responseText.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
            const analysis = JSON.parse(cleanResponse);
            
            console.log('✅ Analysis parsed successfully:', analysis);
            return analysis;
            
        } catch (error) {
            console.error('❌ Lỗi parse analysis response:', error);
            return null;
        }
    }

    validateAnswerExact(userAnswer, correctAnswers) {
        console.log('🔍 Kiểm tra exact match...');
        
        const normalizedUser = this.normalizeText(userAnswer);
        
        for (const correct of correctAnswers) {
            const normalizedCorrect = this.normalizeText(correct);
            if (normalizedUser === normalizedCorrect) {
                console.log('✅ Exact match found:', correct);
                return true;
            }
        }
        
        return false;
    }

    validateAnswerBasic(userAnswer, correctAnswers) {
        console.log('🔍 Basic validation...');
        
        const normalizedUser = this.normalizeText(userAnswer);
        
        for (const correct of correctAnswers) {
            const normalizedCorrect = this.normalizeText(correct);
            
            // Check for exact match
            if (normalizedUser === normalizedCorrect) {
                return true;
            }
            
            // Check for similarity (80% match)
            const similarity = this.calculateSimilarity(normalizedUser, normalizedCorrect);
            if (similarity >= 0.8) {
                return true;
            }
        }
        
        return false;
    }

    calculateSimilarity(str1, str2) {
        const words1 = str1.split(' ');
        const words2 = str2.split(' ');
        const maxLength = Math.max(words1.length, words2.length);
        
        if (maxLength === 0) return 1;
        
        let matches = 0;
        for (let word of words1) {
            if (words2.includes(word)) {
                matches++;
            }
        }
        
        return matches / maxLength;
    }

    normalizeText(text) {
        return text
            .toLowerCase()
            .replace(/[.,!?;:]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    showFeedback(isCorrect, exercise, analysis = null, isExactMatch = false) {
        console.log(`📊 Hiển thị feedback: ${isCorrect ? 'Đúng' : 'Sai'}, Analysis: ${!!analysis}, ExactMatch: ${isExactMatch}`);
        
        try {
            let feedbackArea = document.getElementById('feedback-area');
            let feedbackContent = document.getElementById('feedback-content');
            let modelVariants = document.getElementById('model-variants');
            
            // Debug: check what elements we found
            console.log('DOM elements found:', {
                feedbackArea: !!feedbackArea,
                feedbackContent: !!feedbackContent,
                modelVariants: !!modelVariants
            });
            
            // Create feedbackArea if it doesn't exist
            if (!feedbackArea) {
                console.log('🔧 Creating feedback-area...');
                feedbackArea = document.createElement('div');
                feedbackArea.id = 'feedback-area';
                feedbackArea.style.display = 'none';
                
                const exerciseArea = document.getElementById('exercise-area');
                if (exerciseArea) {
                    exerciseArea.appendChild(feedbackArea);
                } else {
                    document.body.appendChild(feedbackArea);
                }
            }
            
            // Clear any existing content (including analyzing state)
            feedbackArea.innerHTML = '';
            
            // Reset element references after clearing
            feedbackContent = null;
            modelVariants = null;
            
            // Create feedbackContent if it doesn't exist
            if (!feedbackContent) {
                console.log('🔧 Creating feedback-content...');
                feedbackContent = document.createElement('div');
                feedbackContent.id = 'feedback-content';
                feedbackArea.appendChild(feedbackContent);
            }
            
            // Create modelVariants if it doesn't exist
            if (!modelVariants) {
                console.log('🔧 Creating model-variants...');
                let modelAnswer = document.getElementById('model-answer');
                
                if (!modelAnswer) {
                    modelAnswer = document.createElement('div');
                    modelAnswer.id = 'model-answer';
                    modelAnswer.innerHTML = '<h4>📚 Câu mẫu:</h4>';
                    feedbackArea.appendChild(modelAnswer);
                }
                
                modelVariants = document.createElement('div');
                modelVariants.id = 'model-variants';
                modelAnswer.appendChild(modelVariants);
            }
            
            let feedbackHTML = '';
            
            if (isCorrect) {
                if (isExactMatch) {
                    feedbackHTML = '<p class="correct">🎉 Chính xác! Bạn đã sắp xếp đúng trật tự từ.</p>';
                } else if (analysis && analysis.score !== undefined) {
                    feedbackHTML = `
                        <p class="correct">✅ Đúng! (Điểm: ${analysis.score}/100)</p>
                        <div class="ai-feedback">
                            <p><strong>📝 Phân tích AI:</strong> ${analysis.feedback || 'Bạn đã làm đúng!'}</p>
                            ${analysis.suggestion ? `<p><strong>💡 Gợi ý:</strong> ${analysis.suggestion}</p>` : ''}
                        </div>
                    `;
                } else {
                    feedbackHTML = '<p class="correct">✅ Chính xác!</p>';
                }
            } else {
                if (analysis && analysis.score !== undefined) {
                    feedbackHTML = `
                        <p class="incorrect">❌ Chưa đúng (Điểm: ${analysis.score}/100)</p>
                        <div class="ai-analysis">
                            <h4>🔍 Phân tích chi tiết:</h4>`;
                    
                    // Add analysis details if available
                    if (analysis.analysis) {
                        feedbackHTML += '<ul>';
                        if (analysis.analysis.wordOrder) {
                            feedbackHTML += `<li><strong>Trật tự từ:</strong> ${analysis.analysis.wordOrder}</li>`;
                        }
                        if (analysis.analysis.grammar) {
                            feedbackHTML += `<li><strong>Ngữ pháp:</strong> ${analysis.analysis.grammar}</li>`;
                        }
                        if (analysis.analysis.vocabulary) {
                            feedbackHTML += `<li><strong>Từ vựng:</strong> ${analysis.analysis.vocabulary}</li>`;
                        }
                        if (analysis.analysis.structure) {
                            feedbackHTML += `<li><strong>Cấu trúc:</strong> ${analysis.analysis.structure}</li>`;
                        }
                        feedbackHTML += '</ul>';
                    }
                    
                    // Add errors if available
                    if (analysis.errors && Array.isArray(analysis.errors) && analysis.errors.length > 0) {
                        feedbackHTML += `
                            <h5>❌ Lỗi cần sửa:</h5>
                            <ul class="error-list">`;
                        
                        analysis.errors.forEach(error => {
                            if (error && typeof error === 'object') {
                                const errorType = error.type === 'word_order' ? 'Trật tự từ' : 
                                                error.type === 'grammar' ? 'Ngữ pháp' : 'Từ vựng';
                                feedbackHTML += `
                                    <li>
                                        <strong>${errorType}:</strong> ${error.error || 'Lỗi không xác định'}
                                        ${error.correction ? `<br><em>→ Sửa: ${error.correction}</em>` : ''}
                                    </li>`;
                            }
                        });
                        
                        feedbackHTML += '</ul>';
                    }
                    
                    // Add feedback and suggestion
                    if (analysis.feedback) {
                        feedbackHTML += `<p class="ai-feedback"><strong>💬 Nhận xét:</strong> ${analysis.feedback}</p>`;
                    }
                    if (analysis.suggestion) {
                        feedbackHTML += `<p class="suggestion"><strong>💡 Gợi ý:</strong> ${analysis.suggestion}</p>`;
                    }
                    
                    feedbackHTML += '</div>';
                } else {
                    feedbackHTML = '<p class="incorrect">❌ Chưa đúng. Hãy xem câu mẫu bên dưới.</p>';
                }
            }
            
            // Set feedback content
            feedbackContent.innerHTML = feedbackHTML;
            
            // Show model answers
            if (exercise && exercise.german && Array.isArray(exercise.german) && modelVariants) {
                const modelAnswersHTML = exercise.german
                    .map(variant => `<div class="model-answer">${variant}</div>`)
                    .join('');
                modelVariants.innerHTML = modelAnswersHTML;
            }
            
            // Add explanation if available
            if (exercise && exercise.explanation) {
                feedbackContent.innerHTML += `<div class="explanation"><strong>📖 Giải thích:</strong> ${exercise.explanation}</div>`;
            }
            
            // Show feedback area
            feedbackArea.style.display = 'block';
            
            console.log('✅ Feedback hiển thị thành công');
            
        } catch (error) {
            console.error('❌ Lỗi hiển thị feedback:', error);
            console.error('Error stack:', error.stack);
            
            // Ultimate fallback - create everything from scratch
            console.log('🆘 Sử dụng fallback hoàn toàn...');
            
            let fallbackArea = document.getElementById('feedback-area');
            if (!fallbackArea) {
                fallbackArea = document.createElement('div');
                fallbackArea.id = 'feedback-area';
                const exerciseArea = document.getElementById('exercise-area') || document.body;
                exerciseArea.appendChild(fallbackArea);
            }
            
            fallbackArea.innerHTML = `
                <div style="padding: 15px; border: 1px solid #ddd; border-radius: 8px; margin-top: 15px;">
                    <h3>📊 Kết quả:</h3>
                    <p style="font-weight: bold; color: ${isCorrect ? '#4CAF50' : '#f44336'};">
                        ${isCorrect ? '✅ Đúng!' : '❌ Chưa đúng'}
                        ${analysis && analysis.score ? ` (Điểm: ${analysis.score}/100)` : ''}
                    </p>
                    
                    ${analysis && analysis.feedback ? `
                        <div style="background: #f8f9fa; padding: 10px; border-radius: 4px; margin: 10px 0;">
                            <strong>💬 Nhận xét:</strong> ${analysis.feedback}
                        </div>
                    ` : ''}
                    
                    ${analysis && analysis.suggestion ? `
                        <div style="background: #e8f5e8; padding: 10px; border-radius: 4px; margin: 10px 0;">
                            <strong>� Gợi ý:</strong> ${analysis.suggestion}
                        </div>
                    ` : ''}
                    
                    ${exercise && exercise.german ? `
                        <div style="background: #fff3cd; padding: 10px; border-radius: 4px; margin: 10px 0;">
                            <h4>📚 Câu mẫu:</h4>
                            ${exercise.german.map(variant => `<div style="font-family: monospace; margin: 5px 0; padding: 5px; background: white; border-radius: 2px;">${variant}</div>`).join('')}
                        </div>
                    ` : ''}
                    
                    ${exercise && exercise.explanation ? `
                        <div style="background: #f0f8ff; padding: 10px; border-radius: 4px; margin: 10px 0;">
                            <strong>📖 Giải thích:</strong> ${exercise.explanation}
                        </div>
                    ` : ''}
                </div>
            `;
            
            fallbackArea.style.display = 'block';
            console.log('✅ Fallback feedback hiển thị thành công');
            
        } finally {
            // Always reset check button
            const checkBtn = document.getElementById('check-btn');
            if (checkBtn) {
                checkBtn.disabled = false;
                checkBtn.textContent = 'Kiểm tra';
            }
        }
    }

    updateCheckButtonState() {
        const checkBtn = document.getElementById('check-btn');
        if (checkBtn) {
            checkBtn.disabled = !this.userAnswer.trim() || this.isGenerating;
        }
    }

    updateGeneratingState(isGenerating) {
        const generateBtn = document.getElementById('generate-btn');
        if (generateBtn) {
            generateBtn.disabled = isGenerating;
            generateBtn.textContent = isGenerating ? '⏳ Đang tạo...' : 'Tạo câu';
        }
    }

    updateUIState() {
        this.updateCheckButtonState();
        
        const levelSelect = document.getElementById('level-select');
        if (levelSelect) {
            levelSelect.value = this.currentLevel;
        }
        
        console.log(`🎯 UI state updated for level: ${this.currentLevel}`);
    }

    // Debug method to check AI status
    async checkAIStatus() {
        console.log('🔍 Kiểm tra trạng thái AI...');
        
        if (!this.geminiClient) {
            console.log('❌ GeminiClient không có sẵn');
            return false;
        }
        
        const isConfigured = this.geminiClient.isConfigured();
        console.log('AI configured:', isConfigured);
        
        if (this.geminiClient.keyManager) {
            console.log('KeyManager có keys:', this.geminiClient.keyManager.hasValidKeys());
        }
        
        return isConfigured;
    }

    // Perform AI status check and show user feedback
    async performAIStatusCheck() {
        console.log('🔧 Thực hiện kiểm tra AI cho người dùng...');
        
        const checkAIBtn = document.getElementById('check-ai-btn');
        if (checkAIBtn) {
            checkAIBtn.disabled = true;
            checkAIBtn.textContent = '⏳ Đang kiểm tra...';
        }

        try {
            const isConfigured = await this.checkAIStatus();
            
            let statusMessage = '';
            let statusClass = '';
            
            if (isConfigured) {
                // Test a simple API call
                try {
                    const testPrompt = "Test connection. Respond with only: OK";
                    const response = await this.geminiClient.makeRequest(testPrompt);
                    
                    if (response) {
                        statusMessage = '✅ AI hoạt động bình thường - Kết nối thành công';
                        statusClass = 'success';
                        console.log('✅ AI test thành công');
                    } else {
                        statusMessage = '⚠️ AI được cấu hình nhưng không phản hồi';
                        statusClass = 'warning';
                        console.log('⚠️ AI không phản hồi');
                    }
                } catch (error) {
                    statusMessage = `❌ Lỗi kết nối AI: ${error.message}`;
                    statusClass = 'error';
                    console.error('❌ Lỗi test AI:', error);
                }
            } else {
                statusMessage = '❌ AI chưa được cấu hình hoặc thiếu API keys';
                statusClass = 'error';
                console.log('❌ AI chưa được cấu hình');
            }
            
            // Show status to user
            this.showAIStatusFeedback(statusMessage, statusClass);
            
        } catch (error) {
            console.error('❌ Lỗi kiểm tra AI:', error);
            this.showAIStatusFeedback(`❌ Lỗi kiểm tra: ${error.message}`, 'error');
        } finally {
            // Reset button
            if (checkAIBtn) {
                checkAIBtn.disabled = false;
                checkAIBtn.textContent = 'Kiểm tra AI';
            }
        }
    }

    // Show AI status feedback to user
    showAIStatusFeedback(message, statusClass) {
        // Find or create feedback area
        let aiStatusFeedback = document.getElementById('ai-status-feedback');
        
        if (!aiStatusFeedback) {
            aiStatusFeedback = document.createElement('div');
            aiStatusFeedback.id = 'ai-status-feedback';
            aiStatusFeedback.style.cssText = `
                margin-top: 10px;
                padding: 15px;
                border-radius: 8px;
                font-weight: 500;
                text-align: center;
                transition: all 0.3s ease;
            `;
            
            const checkAIBtn = document.getElementById('check-ai-btn');
            if (checkAIBtn && checkAIBtn.parentNode) {
                checkAIBtn.parentNode.insertBefore(aiStatusFeedback, checkAIBtn.nextSibling);
            }
        }
        
        // Set message and styling based on status
        aiStatusFeedback.textContent = message;
        
        switch (statusClass) {
            case 'success':
                aiStatusFeedback.style.backgroundColor = '#d4edda';
                aiStatusFeedback.style.color = '#155724';
                aiStatusFeedback.style.border = '1px solid #c3e6cb';
                break;
            case 'warning':
                aiStatusFeedback.style.backgroundColor = '#fff3cd';
                aiStatusFeedback.style.color = '#856404';
                aiStatusFeedback.style.border = '1px solid #ffeaa7';
                break;
            case 'error':
                aiStatusFeedback.style.backgroundColor = '#f8d7da';
                aiStatusFeedback.style.color = '#721c24';
                aiStatusFeedback.style.border = '1px solid #f5c6cb';
                break;
        }
        
        aiStatusFeedback.style.display = 'block';
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (aiStatusFeedback) {
                aiStatusFeedback.style.display = 'none';
            }
        }, 5000);
    }

    // Statistics management
    updateStatsAfterCheck(isCorrect, score, isExactMatch) {
        console.log(`📊 Cập nhật thống kê: ${isCorrect ? 'Đúng' : 'Sai'}, Score: ${score}, ExactMatch: ${isExactMatch}`);
        
        // Update basic stats
        this.stats.exercisesCompleted++;
        this.stats.totalScore += score;
        
        if (isCorrect) {
            this.stats.correctAnswers++;
            this.stats.currentStreak++;
            if (this.stats.currentStreak > this.stats.bestStreak) {
                this.stats.bestStreak = this.stats.currentStreak;
            }
        } else {
            this.stats.incorrectAnswers++;
            this.stats.currentStreak = 0;
        }
        
        // Add to exercise history
        const exerciseRecord = {
            timestamp: Date.now(),
            level: this.currentLevel,
            vietnamese: this.currentExercise ? this.currentExercise.vietnamese : '',
            userAnswer: this.userAnswer,
            isCorrect: isCorrect,
            score: score,
            isExactMatch: isExactMatch
        };
        
        this.stats.exerciseHistory.push(exerciseRecord);
        
        // Keep only last 50 exercises
        if (this.stats.exerciseHistory.length > 50) {
            this.stats.exerciseHistory = this.stats.exerciseHistory.slice(-50);
        }
        
        // Save and update display
        this.saveStats();
        this.updateStatsDisplay();
    }

    updateStatsDisplay() {
        console.log('🔄 Cập nhật hiển thị thống kê...');
        
        // Current level
        const currentLevelDisplay = document.getElementById('current-level-display');
        if (currentLevelDisplay) {
            currentLevelDisplay.textContent = this.currentLevel;
        }
        
        // Exercises completed
        const exercisesCompleted = document.getElementById('exercises-completed');
        if (exercisesCompleted) {
            exercisesCompleted.textContent = this.stats.exercisesCompleted;
        }
        
        // Accuracy
        const currentAccuracy = document.getElementById('current-accuracy');
        if (currentAccuracy) {
            const accuracy = this.stats.exercisesCompleted > 0 
                ? Math.round((this.stats.correctAnswers / this.stats.exercisesCompleted) * 100)
                : 0;
            currentAccuracy.textContent = `${accuracy}%`;
        }
        
        // Streak
        const streakCounter = document.getElementById('streak-counter');
        if (streakCounter) {
            streakCounter.textContent = this.stats.currentStreak;
        }
        
        // AI Status
        this.updateAIStatus();
    }

    async updateAIStatus() {
        const apiStatus = document.getElementById('api-status');
        if (apiStatus) {
            const isConfigured = await this.checkAIStatus();
            
            if (isConfigured) {
                apiStatus.textContent = 'AI hoạt động';
                apiStatus.className = 'stat-value connected';
            } else {
                apiStatus.textContent = 'AI offline';
                apiStatus.className = 'stat-value disconnected';
            }
        }
    }

    saveStats() {
        try {
            localStorage.setItem('tekamolo_stats', JSON.stringify(this.stats));
            console.log('💾 Đã lưu thống kê');
        } catch (error) {
            console.error('❌ Lỗi lưu thống kê:', error);
        }
    }

    loadStats() {
        try {
            const savedStats = localStorage.getItem('tekamolo_stats');
            if (savedStats) {
                const parsed = JSON.parse(savedStats);
                // Merge with default stats to ensure all properties exist
                this.stats = { ...this.stats, ...parsed };
                console.log('📂 Đã tải thống kê:', this.stats);
            }
        } catch (error) {
            console.error('❌ Lỗi tải thống kê:', error);
        }
    }

    clearStats() {
        console.log('🗑 Xóa thống kê...');
        
        if (confirm('Bạn có chắc muốn xóa tất cả thống kê luyện tập?')) {
            this.stats = {
                exercisesCompleted: 0,
                correctAnswers: 0,
                incorrectAnswers: 0,
                currentStreak: 0,
                bestStreak: 0,
                totalScore: 0,
                sessionStartTime: Date.now(),
                exerciseHistory: []
            };
            
            this.saveStats();
            this.updateStatsDisplay();
            
            console.log('✅ Đã xóa thống kê');
        }
    }

    showSummary() {
        console.log('📈 Hiển thị tổng kết...');
        
        const summaryModal = document.getElementById('summary-modal');
        const summaryStats = document.getElementById('summary-stats');
        
        if (summaryModal && summaryStats) {
            const sessionTime = Math.round((Date.now() - this.stats.sessionStartTime) / 1000 / 60); // minutes
            const averageScore = this.stats.exercisesCompleted > 0 
                ? Math.round(this.stats.totalScore / this.stats.exercisesCompleted)
                : 0;
            
            const accuracy = this.stats.exercisesCompleted > 0 
                ? Math.round((this.stats.correctAnswers / this.stats.exercisesCompleted) * 100)
                : 0;

            summaryStats.innerHTML = `
                <div class="summary-grid">
                    <div class="summary-item">
                        <h4>📊 Tổng quan</h4>
                        <p>Bài tập đã làm: <strong>${this.stats.exercisesCompleted}</strong></p>
                        <p>Câu trả lời đúng: <strong>${this.stats.correctAnswers}</strong></p>
                        <p>Câu trả lời sai: <strong>${this.stats.incorrectAnswers}</strong></p>
                        <p>Độ chính xác: <strong>${accuracy}%</strong></p>
                    </div>
                    
                    <div class="summary-item">
                        <h4>🎯 Điểm số</h4>
                        <p>Điểm trung bình: <strong>${averageScore}/100</strong></p>
                        <p>Tổng điểm: <strong>${this.stats.totalScore}</strong></p>
                        <p>Chuỗi đúng hiện tại: <strong>${this.stats.currentStreak}</strong></p>
                        <p>Chuỗi đúng tốt nhất: <strong>${this.stats.bestStreak}</strong></p>
                    </div>
                    
                    <div class="summary-item">
                        <h4>⏱ Thời gian</h4>
                        <p>Thời gian luyện tập: <strong>${sessionTime} phút</strong></p>
                        <p>Cấp độ hiện tại: <strong>${this.currentLevel}</strong></p>
                    </div>
                    
                    ${this.stats.exerciseHistory.length > 0 ? `
                        <div class="summary-item">
                            <h4>📝 Lịch sử gần đây</h4>
                            <div class="history-list">
                                ${this.stats.exerciseHistory.slice(-5).reverse().map(record => `
                                    <div class="history-item ${record.isCorrect ? 'correct' : 'incorrect'}">
                                        <span>${record.level}</span>
                                        <span>${record.isCorrect ? '✅' : '❌'}</span>
                                        <span>${record.score}/100</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                </div>
            `;
            
            summaryModal.style.display = 'block';
        }
    }

    // Update character count only (simplified)
    updateCharacterCount() {
        const germanInput = document.getElementById('german-input');
        const charCountEl = document.getElementById('char-count');
        
        if (!germanInput || !charCountEl) return;
        
        const charCount = germanInput.value.length;
        const maxChars = 300;
        
        charCountEl.textContent = `${charCount}/${maxChars}`;
        charCountEl.className = 'char-count';
        
        if (charCount > maxChars * 0.8) {
            charCountEl.classList.add('warning');
        }
        if (charCount > maxChars * 0.95) {
            charCountEl.classList.remove('warning');
            charCountEl.classList.add('danger');
        }
    }

    closeSummary() {
        const summaryModal = document.getElementById('summary-modal');
        if (summaryModal) {
            summaryModal.style.display = 'none';
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌐 DOM loaded, khởi tạo ứng dụng...');
    window.tekamoloApp = new TeKaMoLoApp();
});

// Add CSS for loading state
const style = document.createElement('style');
style.textContent = `
    .loading-state {
        text-align: center;
        padding: 20px;
        background: #f0f8ff;
        border-radius: 8px;
        border: 1px solid #4CAF50;
    }
    
    .checking-state {
        text-align: center;
        padding: 15px;
        background: #fff8e1;
        border-radius: 8px;
        border: 1px solid #ff9800;
    }
    
    .loading-spinner {
        width: 40px;
        height: 40px;
        border: 4px solid #f3f3f3;
        border-top: 4px solid #4CAF50;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin: 0 auto 15px;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
    
    .error-state {
        text-align: center;
        padding: 20px;
        background: #ffe6e6;
        border-radius: 8px;
        border: 1px solid #ff4444;
        color: #cc0000;
    }
    
    .exercise-content {
        padding: 15px;
        background: #e8f5e8;
        border-radius: 8px;
        border: 1px solid #4CAF50;
    }
    
    .vietnamese-sentence {
        font-size: 1.2em;
        font-weight: bold;
        margin: 0 0 10px 0;
        color: #2e7d32;
    }
    
    .level-indicator {
        color: #666;
        font-style: italic;
    }
    
    .correct {
        color: #4CAF50;
        font-weight: bold;
    }
    
    .incorrect {
        color: #f44336;
        font-weight: bold;
    }
    
    .model-answer {
        display: block;
        margin: 5px 0;
        padding: 8px;
        background: #f5f5f5;
        border-radius: 4px;
        font-family: monospace;
    }
    
    .explanation {
        margin-top: 15px;
        padding: 10px;
        background: #fff3cd;
        border-radius: 4px;
        border-left: 4px solid #ffc107;
    }
    
    .ai-analysis {
        margin-top: 15px;
        padding: 15px;
        background: #f8f9fa;
        border-radius: 8px;
        border: 1px solid #dee2e6;
    }
    
    .ai-analysis h4, .ai-analysis h5 {
        margin-top: 0;
        color: #495057;
    }
    
    .ai-analysis ul {
        margin: 10px 0;
        padding-left: 20px;
    }
    
    .ai-analysis li {
        margin: 8px 0;
        line-height: 1.4;
    }
    
    .error-list {
        background: #fff5f5;
        border: 1px solid #fed7d7;
        border-radius: 4px;
        padding: 10px;
        margin: 10px 0;
    }
    
    .error-list li {
        color: #c53030;
        margin: 8px 0;
    }
    
    .error-list em {
        color: #38a169;
        font-weight: bold;
    }
    
    .ai-feedback {
        background: #e6f3ff;
        border: 1px solid #3182ce;
        border-radius: 4px;
        padding: 10px;
        margin: 10px 0;
        color: #2c5282;
    }
    
    .suggestion {
        background: #f0fff4;
        border: 1px solid #68d391;
        border-radius: 4px;
        padding: 10px;
        margin: 10px 0;
        color: #276749;
    }
    
    .stat-value.connected {
        color: #4CAF50;
        font-weight: bold;
    }
    
    .stat-value.disconnected {
        color: #f44336;
        font-weight: bold;
    }
    
    #summary-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .modal-content {
        background: white;
        border-radius: 8px;
        padding: 20px;
        max-width: 800px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
    }
    
    .summary-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 20px;
        margin: 20px 0;
    }
    
    .summary-item {
        background: #f8f9fa;
        border-radius: 8px;
        padding: 15px;
        border: 1px solid #dee2e6;
    }
    
    .summary-item h4 {
        margin-top: 0;
        color: #495057;
        border-bottom: 1px solid #dee2e6;
        padding-bottom: 8px;
    }
    
    .summary-item p {
        margin: 8px 0;
        line-height: 1.4;
    }
    
    .history-list {
        max-height: 150px;
        overflow-y: auto;
    }
    
    .history-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 5px 8px;
        margin: 3px 0;
        border-radius: 4px;
        font-size: 0.9em;
    }
    
    .history-item.correct {
        background: #e8f5e8;
        border: 1px solid #4CAF50;
    }
    
    .history-item.incorrect {
        background: #ffe6e6;
        border: 1px solid #f44336;
    }
    
    #close-summary-btn {
        background: #6c757d;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 4px;
        cursor: pointer;
        margin-top: 15px;
    }
    
    #close-summary-btn:hover {
        background: #5a6268;
    }
`;
document.head.appendChild(style);