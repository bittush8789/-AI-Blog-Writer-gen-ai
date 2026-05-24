import authService from '../services/auth.js';

export default function renderLogin(container) {
    container.innerHTML = `
        <div class="auth-wrapper">
            <div class="auth-card">
                <div class="auth-header">
                    <div class="auth-brand">✍️</div>
                    <h2 class="auth-title">Welcome Back</h2>
                    <p class="auth-subtitle">Sign in to your SEO copywriting suite</p>
                </div>
                
                <form id="login-form">
                    <div class="input-group">
                        <label class="input-label" for="login-email">Email Address</label>
                        <input class="input-field" type="email" id="login-email" placeholder="you@example.com" required autocomplete="username">
                    </div>
                    
                    <div class="input-group">
                        <label class="input-label" for="login-password">Password</label>
                        <input class="input-field" type="password" id="login-password" placeholder="••••••••" required autocomplete="current-password">
                    </div>
                    
                    <button type="submit" id="btn-login-submit" class="btn-primary" style="width: 100%; margin-top: 10px;">
                        <span>Sign In</span>
                        <i data-lucide="arrow-right"></i>
                    </button>
                </form>
                
                <div class="auth-footer">
                    <span>Don't have an account? </span>
                    <a href="#register" class="auth-link">Create one now</a>
                </div>
            </div>
        </div>
    `;
    
    const form = document.getElementById('login-form');
    const submitBtn = document.getElementById('btn-login-submit');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        // Active visual loading feedback
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            <div class="spinner" style="width: 16px; height: 16px; border-width: 2px; border-top-color: white;"></div>
            <span>Signing in...</span>
        `;
        
        try {
            await authService.login(email, password);
            window.showToast('Successfully signed in! Welcome back.');
            window.location.hash = '#dashboard';
        } catch (error) {
            console.error('Login error:', error);
            window.showToast(error.message || 'Incorrect email or password.', true);
            
            // Re-enable form
            submitBtn.disabled = false;
            submitBtn.innerHTML = `
                <span>Sign In</span>
                <i data-lucide="arrow-right"></i>
            `;
            if (window.lucide) {
                window.lucide.createIcons();
            }
        }
    });
}
