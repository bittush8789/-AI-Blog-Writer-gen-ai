import authService from '../services/auth.js';

export default function renderRegister(container) {
    container.innerHTML = `
        <div class="auth-wrapper">
            <div class="auth-card">
                <div class="auth-header">
                    <div class="auth-brand">✍️</div>
                    <h2 class="auth-title">Create Account</h2>
                    <p class="auth-subtitle">Get started with your AI copywriting suite</p>
                </div>
                
                <form id="register-form">
                    <div class="input-group">
                        <label class="input-label" for="register-name">Full Name</label>
                        <input class="input-field" type="text" id="register-name" placeholder="John Doe" required minlength="2">
                    </div>
                    
                    <div class="input-group">
                        <label class="input-label" for="register-email">Email Address</label>
                        <input class="input-field" type="email" id="register-email" placeholder="you@example.com" required>
                    </div>
                    
                    <div class="input-group">
                        <label class="input-label" for="register-password">Password</label>
                        <input class="input-field" type="password" id="register-password" placeholder="••••••••" required minlength="6">
                    </div>
                    
                    <button type="submit" id="btn-register-submit" class="btn-primary" style="width: 100%; margin-top: 10px;">
                        <span>Get Started</span>
                        <i data-lucide="user-plus"></i>
                    </button>
                </form>
                
                <div class="auth-footer">
                    <span>Already have an account? </span>
                    <a href="#login" class="auth-link">Sign in instead</a>
                </div>
            </div>
        </div>
    `;
    
    const form = document.getElementById('register-form');
    const submitBtn = document.getElementById('btn-register-submit');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        
        // Active visual loading feedback
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            <div class="spinner" style="width: 16px; height: 16px; border-width: 2px; border-top-color: white;"></div>
            <span>Creating account...</span>
        `;
        
        try {
            // 1. Call registration
            await authService.register(name, email, password);
            window.showToast('Account created successfully! Logging you in...');
            
            // 2. Automatically log in to save steps
            await authService.login(email, password);
            window.location.hash = '#dashboard';
        } catch (error) {
            console.error('Registration error:', error);
            window.showToast(error.message || 'Registration failed. Email may already be in use.', true);
            
            // Re-enable form
            submitBtn.disabled = false;
            submitBtn.innerHTML = `
                <span>Get Started</span>
                <i data-lucide="user-plus"></i>
            `;
            if (window.lucide) {
                window.lucide.createIcons();
            }
        }
    });
}
