// Gemini API Client
// Handles communication with Gemini API for sentence generation and analysis

class GeminiClient {
    constructor() {
        this.apiKey = null;
        this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent';
        this.requestCount = 0;
        this.hourlyLimit = 60;
        this.lastResetTime = Date.now();
        this.pendingRequests = new Map();
        this.offlineMode = false;
        this.rateLimitWarning = false;
        this.keyManager = null;
        
        console.log('🔧 Initializing GeminiClient...');
        
        // Initialize key manager immediately
        this.initializeKeyManager();
        
        console.log('✓ GeminiClient constructor completed');
    }
    
    // Initialize key manager with obfuscation
    async initializeKeyManager() {
        try {
            console.log('Initializing KeyManager...');
            
            // Try to create KeyManager immediately
            if (typeof KeyManager === 'function') {
                this.keyManager = new KeyManager();
                console.log('✓ KeyManager created successfully');
                
                // Test if keys are available
                if (this.keyManager.hasValidKeys()) {
                    console.log('✓ Valid keys found in KeyManager');
                    // Auto-configure with embedded key
                    const key = this.keyManager.getRandomKey();
                    if (key) {
                        this.apiKey = key;
                        console.log('✓ API key auto-configured from embedded keys');
                        return;
                    }
                } else {
                    console.warn('⚠ KeyManager has no valid keys');
                }
            } else {
                console.warn('⚠ KeyManager class not available');
            }
            
            // Wait for key manager to be available if not ready
            const maxAttempts = 10;
            let attempts = 0;
            
            const checkKeyManager = () => {
                attempts++;
                console.log(`Attempt ${attempts} to initialize KeyManager...`);
                
                if (typeof KeyManager === 'function') {
                    this.keyManager = new KeyManager();
                    console.log('✓ KeyManager initialized on retry');
                    
                    if (this.keyManager.hasValidKeys()) {
                        const key = this.keyManager.getRandomKey();
                        if (key) {
                            this.apiKey = key;
                            console.log('✓ API key configured on retry');
                        }
                    }
                } else if (attempts < maxAttempts) {
                    setTimeout(checkKeyManager, 500);
                } else {
                    console.error('✗ Failed to initialize KeyManager after all attempts');
                }
            };
            
            // Start checking if KeyManager not available initially
            if (!this.keyManager) {
                setTimeout(checkKeyManager, 500);
            }
            
        } catch (error) {
            console.error('KeyManager initialization failed:', error);
        }
    }
    
    // Auto-configure API key from embedded keys
    autoConfigureApiKey() {
        try {
            if (this.keyManager && this.keyManager.hasValidKeys()) {
                const embeddedKey = this.keyManager.getRandomKey();
                if (embeddedKey) {
                    this.apiKey = embeddedKey;
                    console.log('API configuration initialized');
                }
            }
        } catch (error) {
            console.warn('Auto-configuration failed');
        }
    }

    // Initialize API key (will be obfuscated in production)
    setApiKey(apiKey) {
        if (apiKey === null) {
            this.apiKey = null;
            return;
        }
        
        if (!apiKey || typeof apiKey !== 'string') {
            throw new Error('Valid API key is required');
        }
        this.apiKey = apiKey;
    }

    // Check if client is properly configured
    isConfigured() {
        console.log('🔍 Checking GeminiClient configuration...');
        
        // Check manual API key first
        console.log('Manual API key check:', {
            apiKey: this.apiKey ? 'Set' : 'Not set',
            offlineMode: this.offlineMode
        });
        
        if (this.apiKey !== null && !this.offlineMode) {
            console.log('✓ Manual API key is configured');
            return true;
        }
        
        // Check embedded keys as fallback
        console.log('Embedded key check:', {
            hasKeyManager: !!this.keyManager,
            keyManagerHasKeys: this.keyManager ? this.keyManager.hasValidKeys() : 'No KeyManager'
        });
        
        if (this.keyManager && this.keyManager.hasValidKeys()) {
            console.log('✓ Embedded keys are available');
            
            // Auto-configure if no manual key is set
            if (!this.apiKey) {
                const embeddedKey = this.keyManager.getRandomKey();
                if (embeddedKey) {
                    this.apiKey = embeddedKey;
                    console.log('✓ Auto-configured with embedded key');
                    return true;
                }
            }
            
            return true;
        }
        
        console.log('❌ No valid configuration found');
        return false;
    }
    
    // Get active API key (manual or embedded)
    getActiveApiKey() {
        // Prefer manually set key
        if (this.apiKey) {
            return this.apiKey;
        }
        
        // Fallback to embedded keys
        if (this.keyManager && this.keyManager.hasValidKeys()) {
            return this.keyManager.getRotatedKey();
        }
        
        return null;
    }

    // Generate Vietnamese exercise sentence via Gemini API
    async generateSentence(level, components) {
        if (!this.isConfigured()) {
            throw new Error('Gemini client not configured or in offline mode');
        }

        const prompt = this.buildGenerationPrompt(level, components);
        
        try {
            const response = await this.makeRequest(prompt);
            return this.parseGenerationResponse(response);
        } catch (error) {
            console.error('Sentence generation failed:', error);
            return this.getFallbackSentence(level, components);
        }
    }

    // Analyze German sentence via Gemini API
    async analyzeTeKaMoLo(sourceVI, userDE, expectedCategories) {
        if (!this.isConfigured()) {
            throw new Error('Gemini client not configured or in offline mode');
        }

        const prompt = this.buildAnalysisPrompt(sourceVI, userDE, expectedCategories);
        
        try {
            const response = await this.makeRequest(prompt);
            return this.parseAnalysisResponse(response);
        } catch (error) {
            console.error('Sentence analysis failed:', error);
            return this.getFallbackAnalysis(userDE, expectedCategories);
        }
    }

    // Build generation prompt for Vietnamese sentence
    buildGenerationPrompt(level, components) {
        const componentDescriptions = components.map(comp => 
            `${comp.getDisplayName()}: ${comp.phraseVI}`
        ).join(', ');

        return `Tạo một câu tiếng Việt tự nhiên với mức độ ${level} (CEFR) sử dụng các trạng từ sau:
${componentDescriptions}

Yêu cầu:
1. Câu phải tự nhiên và phù hợp với trình độ ${level}
2. Phải bao gồm tất cả các loại trạng từ được chỉ định
3. Câu không quá phức tạp cho người học tiếng Đức
4. Tránh các cấu trúc ngữ pháp khó hiểu

Trả về kết quả dưới dạng JSON:
{
    "sentence": "câu tiếng Việt",
    "difficulty": "easy|medium|hard",
    "notes": "ghi chú về cấu trúc câu"
}`;
    }

    // Build analysis prompt for German sentence
    buildAnalysisPrompt(sourceVI, userDE, expectedCategories) {
        const categoryList = expectedCategories.join(', ');

        return `Phân tích câu tiếng Đức theo quy tắc TeKaMoLo:

Câu gốc (tiếng Việt): "${sourceVI}"
Câu của học viên (tiếng Đức): "${userDE}"
Loại trạng từ mong đợi: ${categoryList}

Hãy phân tích và đánh giá:
1. Thứ tự TeKaMoLo có đúng không?
2. Xác định từng trạng từ và phân loại (Temporal/Kausal/Modal/Lokal)
3. Ghi chỉ ra lỗi cụ thể nếu có
4. Đưa ra phản hồi bằng tiếng Việt
5. Gợi ý cải thiện

Trả về kết quả dưới dạng JSON:
{
    "isCorrect": true/false,
    "accuracy": 0-100,
    "adverbOrder": [
        {
            "word": "từ/cụm từ",
            "type": "temporal|kausal|modal|lokal",
            "position": số_thứ_tự,
            "correct": true/false
        }
    ],
    "feedback": {
        "vietnamese": "phản hồi bằng tiếng Việt",
        "explanation": "giải thích chi tiết",
        "suggestions": ["gợi ý 1", "gợi ý 2"]
    },
    "errors": [
        {
            "type": "order|missing|extra",
            "description": "mô tả lỗi",
            "correction": "cách sửa"
        }
    ]
}`;
    }

    // Make HTTP request to Gemini API
    async makeRequest(prompt, retries = 3) {
        if (!this.checkQuota()) {
            throw new Error('API quota exceeded. Please wait before making more requests.');
        }

        const requestBody = {
            contents: [
                {
                    parts: [
                        {
                            text: prompt
                        }
                    ]
                }
            ],
            generationConfig: {
                temperature: 0.1,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 1024,
                candidateCount: 1
            }
        };

        for (let attempt = 0; attempt < retries; attempt++) {
            try {
                const activeApiKey = this.getActiveApiKey();
                if (!activeApiKey) {
                    throw new Error('No API key available');
                }
                
                const response = await fetch(`${this.baseUrl}?key=${activeApiKey}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(requestBody)
                });

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    
                    if (response.status === 429) {
                        this.handleRateLimit();
                        if (attempt < retries - 1) {
                            await this.delay(Math.pow(2, attempt) * 1000); // Exponential backoff
                            continue;
                        }
                    }
                    
                    throw new Error(`API request failed: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`);
                }

                const data = await response.json();
                this.incrementRequestCount();
                return data;

            } catch (error) {
                if (attempt === retries - 1) {
                    throw error;
                }
                await this.delay(1000 * (attempt + 1));
            }
        }
    }

    // Parse Gemini response for sentence generation
    parseGenerationResponse(response) {
        try {
            if (!response || !response.candidates || response.candidates.length === 0) {
                throw new Error('Invalid response format');
            }

            const candidate = response.candidates[0];
            if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
                throw new Error('No content in response');
            }

            const textContent = candidate.content.parts[0].text;
            const jsonMatch = textContent.match(/\{[\s\S]*\}/);
            
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                return {
                    success: true,
                    sentence: parsed.sentence || '',
                    difficulty: parsed.difficulty || 'medium',
                    notes: parsed.notes || '',
                    rawResponse: textContent
                };
            } else {
                // If no JSON found, try to extract sentence directly
                return {
                    success: true,
                    sentence: textContent.trim(),
                    difficulty: 'medium',
                    notes: 'Generated without structured format',
                    rawResponse: textContent
                };
            }
        } catch (error) {
            console.error('Failed to parse generation response:', error);
            return {
                success: false,
                error: error.message,
                rawResponse: response
            };
        }
    }

    // Parse Gemini response for sentence analysis
    parseAnalysisResponse(response) {
        try {
            if (!response || !response.candidates || response.candidates.length === 0) {
                throw new Error('Invalid response format');
            }

            const candidate = response.candidates[0];
            if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
                throw new Error('No content in response');
            }

            const textContent = candidate.content.parts[0].text;
            const jsonMatch = textContent.match(/\{[\s\S]*\}/);
            
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                return {
                    success: true,
                    isCorrect: parsed.isCorrect || false,
                    accuracy: parsed.accuracy || 0,
                    adverbOrder: parsed.adverbOrder || [],
                    feedback: parsed.feedback || {},
                    errors: parsed.errors || [],
                    rawResponse: textContent
                };
            } else {
                // Fallback parsing
                return {
                    success: false,
                    error: 'Could not parse structured response',
                    rawResponse: textContent
                };
            }
        } catch (error) {
            console.error('Failed to parse analysis response:', error);
            return {
                success: false,
                error: error.message,
                rawResponse: response
            };
        }
    }

    // Check API quota and rate limiting
    checkQuota() {
        const now = Date.now();
        const hoursSinceReset = (now - this.lastResetTime) / (1000 * 60 * 60);
        
        // Reset counter if more than an hour has passed
        if (hoursSinceReset >= 1) {
            this.requestCount = 0;
            this.lastResetTime = now;
            this.rateLimitWarning = false;
        }
        
        // Warn when approaching limit
        if (this.requestCount >= this.hourlyLimit * 0.8 && !this.rateLimitWarning) {
            this.rateLimitWarning = true;
            console.warn(`API quota warning: ${this.requestCount}/${this.hourlyLimit} requests used`);
        }
        
        return this.requestCount < this.hourlyLimit;
    }

    // Increment request counter
    incrementRequestCount() {
        this.requestCount++;
    }

    // Handle rate limit exceeded
    handleRateLimit() {
        console.warn('Rate limit exceeded, switching to offline mode temporarily');
        this.offlineMode = true;
        
        // Re-enable after some time
        setTimeout(() => {
            this.offlineMode = false;
            console.log('API access restored');
        }, 60000); // 1 minute
    }

    // Get usage statistics
    getUsageStatistics() {
        const now = Date.now();
        const hoursSinceReset = (now - this.lastResetTime) / (1000 * 60 * 60);
        
        return {
            requestCount: this.requestCount,
            hourlyLimit: this.hourlyLimit,
            remainingRequests: Math.max(0, this.hourlyLimit - this.requestCount),
            resetTime: new Date(this.lastResetTime + 60 * 60 * 1000).toISOString(),
            minutesUntilReset: Math.max(0, Math.ceil((60 - hoursSinceReset * 60))),
            offlineMode: this.offlineMode
        };
    }

    // Fallback sentence generation for offline mode
    getFallbackSentence(level, components) {
        const templates = {
            A1: [
                'Tôi {temporal} {lokal}.',
                'Chúng tôi {temporal} {modal} {lokal}.'
            ],
            A2: [
                'Anh ấy {temporal} {kausal} {lokal}.',
                'Cô ấy {temporal} {modal} làm việc {lokal}.'
            ],
            B1: [
                'Họ {temporal} {kausal} {modal} đi {lokal}.',
                'Tôi {temporal} {kausal} học {modal} {lokal}.'
            ]
        };

        const levelTemplates = templates[level] || templates.A1;
        const template = levelTemplates[Math.floor(Math.random() * levelTemplates.length)];
        
        let sentence = template;
        components.forEach(comp => {
            sentence = sentence.replace(`{${comp.type}}`, comp.phraseVI);
        });

        return {
            success: true,
            sentence: sentence,
            difficulty: 'medium',
            notes: 'Generated offline using template',
            isOffline: true
        };
    }

    // Fallback analysis for offline mode
    getFallbackAnalysis(userDE, expectedCategories) {
        return {
            success: true,
            isCorrect: false,
            accuracy: 50,
            adverbOrder: [],
            feedback: {
                vietnamese: 'Đang ở chế độ offline, không thể phân tích chi tiết. Hãy kiểm tra kết nối internet.',
                explanation: 'Chế độ offline: Chỉ có thể đưa ra đánh giá cơ bản.',
                suggestions: ['Kiểm tra kết nối internet', 'Thử lại sau khi có kết nối']
            },
            errors: [],
            isOffline: true
        };
    }

    // Utility function for delays
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Enable/disable offline mode manually
    setOfflineMode(enabled) {
        this.offlineMode = enabled;
        if (enabled) {
            console.log('Offline mode enabled');
        } else {
            console.log('Online mode enabled');
        }
    }
}

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.GeminiClient = GeminiClient;
} else {
    module.exports = { GeminiClient };
}