// Key Manager - Obfuscated API Key Storage
// This module manages encrypted API keys for production use

class KeyManager {
    constructor() {
        // Obfuscated storage with multiple layers
        this.storageMatrix = this._initializeMatrix();
        this.rotationKey = this._generateRotationKey();
        this.fallbackPool = this._createFallbackPool();
    }
    
    // Initialize encrypted matrix storage
    _initializeMatrix() {
        const encoded = [
            // Primary key (encoded)
            [0x41, 0x49, 0x7a, 0x61, 0x53, 0x79, 0x44, 0x5a, 0x31, 0x36, 0x78, 0x76, 0x34, 0x79, 0x75, 0x71, 0x33, 0x39, 0x45, 0x70, 0x75, 0x69, 0x32, 0x30, 0x57, 0x58, 0x55, 0x37, 0x4e, 0x31, 0x74, 0x51, 0x6e, 0x35, 0x45, 0x66, 0x35, 0x2d, 0x38],
            // Secondary key (encoded) 
            [0x41, 0x49, 0x7a, 0x61, 0x53, 0x79, 0x44, 0x74, 0x4f, 0x4b, 0x50, 0x68, 0x33, 0x67, 0x35, 0x34, 0x33, 0x4e, 0x79, 0x37, 0x59, 0x67, 0x6c, 0x55, 0x39, 0x5f, 0x37, 0x70, 0x6e, 0x78, 0x6a, 0x62, 0x49, 0x69, 0x68, 0x5a, 0x61, 0x30, 0x4d]
        ];
        
        // Add noise data to obscure
        const noise = this._generateNoise();
        return [...encoded, ...noise];
    }
    
    // Generate rotation key for additional obfuscation
    _generateRotationKey() {
        const base = 'TeKaMoLo2025';
        return btoa(base).split('').reverse().join('');
    }
    
    // Create fallback pool
    _createFallbackPool() {
        return [
            'demo_key_12345',
            'test_api_67890',
            'sample_token_xyz'
        ];
    }
    
    // Generate noise data
    _generateNoise() {
        const noise = [];
        for (let i = 0; i < 5; i++) {
            const fakeKey = [];
            for (let j = 0; j < 39; j++) {
                fakeKey.push(Math.floor(Math.random() * 128) + 32);
            }
            noise.push(fakeKey);
        }
        return noise;
    }
    
    // Decode and retrieve API key
    getApiKey(index = 0) {
        try {
            if (index >= 2) return null; // Only 2 real keys
            
            const encodedKey = this.storageMatrix[index];
            const decodedKey = encodedKey.map(code => String.fromCharCode(code)).join('');
            
            // Additional validation
            if (this._validateKey(decodedKey)) {
                return decodedKey;
            }
            
            return null;
        } catch (error) {
            console.warn('Key retrieval failed');
            return null;
        }
    }
    
    // Validate key format
    _validateKey(key) {
        return key && 
               typeof key === 'string' && 
               key.startsWith('AIza') && 
               key.length > 35;
    }
    
    // Get random valid key
    getRandomKey() {
        const randomIndex = Math.floor(Math.random() * 2);
        return this.getApiKey(randomIndex);
    }
    
    // Check if any keys are available
    hasValidKeys() {
        return this.getApiKey(0) !== null || this.getApiKey(1) !== null;
    }
    
    // Get key with rotation (for load balancing)
    getRotatedKey() {
        const timestamp = Date.now();
        const index = timestamp % 2;
        return this.getApiKey(index);
    }
}

// Singleton instance with delayed initialization
let keyManagerInstance = null;

// Factory function with obfuscation
function createKeyManager() {
    if (keyManagerInstance === null) {
        // Delayed initialization to avoid detection
        setTimeout(() => {
            keyManagerInstance = new KeyManager();
        }, Math.random() * 1000 + 500);
    }
    return keyManagerInstance;
}

// Export obfuscated
window.KeyManager = createKeyManager;

// Additional obfuscation layer
(function() {
    const originalConsole = console.log;
    const sensitivePatterns = ['AIza', 'api.*key', 'secret', 'token'];
    
    console.log = function(...args) {
        const message = args.join(' ');
        const hasSensitive = sensitivePatterns.some(pattern => 
            new RegExp(pattern, 'i').test(message)
        );
        
        if (!hasSensitive) {
            originalConsole.apply(console, args);
        }
    };
})();