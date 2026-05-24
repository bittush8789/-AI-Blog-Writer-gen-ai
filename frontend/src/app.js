import authService from './services/auth.js';

// Core UI Nodes
const appContainer = document.getElementById('app-container');
const sidebarNav = document.getElementById('sidebar-nav');
const topHeader = document.getElementById('top-header');
const appView = document.getElementById('app-view');
const pageTitle = document.getElementById('page-title');
const logoutBtn = document.getElementById('logout-btn');

// Dynamic Page Import Map
const pages = {
    dashboard: () => import('./pages/dashboard.js'),
    generator: () => import('./pages/generator.js'),
    seo: () => import('./pages/seo.js'),
    rewrite: () => import('./pages/rewrite.js'),
    export: () => import('./pages/export.js'),
    login: () => import('./pages/login.js'),
    register: () => import('./pages/register.js')
};

// Global App States (Accessible by separate pages)
window.appState = {
    activeBlog: null, // Holds the currently selected blog object
    activeBlogId: null
};

// Premium Alert Toast notification
window.showToast = function(message, isError = false) {
    const toast = document.getElementById('toast-notification');
    const msgEl = toast.querySelector('.toast-message');
    msgEl.textContent = message;
    
    if (isError) {
        toast.style.backgroundColor = '#ef4444';
    } else {
        toast.style.backgroundColor = '#111827';
    }
    
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3500);
};

// Navigation controller
async function handleRouting() {
    const hash = window.location.hash || '#dashboard';
    const isAuthed = authService.isAuthenticated();
    
    // Auth Redirect Rules
    if (!isAuthed) {
        if (hash !== '#login' && hash !== '#register') {
            window.location.hash = '#login';
            return;
        }
    } else {
        if (hash === '#login' || hash === '#register') {
            window.location.hash = '#dashboard';
            return;
        }
    }
    
    // Extract base page keys
    const pageKey = hash.replace('#', '').split('/')[0] || 'dashboard';
    
    // Update active nav-highlight bindings
    document.querySelectorAll('.nav-links .nav-item').forEach(item => {
        if (item.getAttribute('data-page') === pageKey) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
    
    // Layout and Topbar structures
    if (pageKey === 'login' || pageKey === 'register') {
        appContainer.classList.add('auth-locked');
        sidebarNav.classList.add('hidden');
        topHeader.classList.add('hidden');
    } else {
        appContainer.classList.remove('auth-locked');
        sidebarNav.classList.remove('hidden');
        topHeader.classList.remove('hidden');
        
        // Update profile in sidebar
        const currentUser = authService.getCurrentUser();
        if (currentUser) {
            document.getElementById('nav-user-name').textContent = currentUser.name;
            document.getElementById('nav-user-email').textContent = currentUser.email;
            document.getElementById('nav-user-avatar').textContent = currentUser.name.charAt(0);
        }
        
        // Page Title maps
        const titleMap = {
            dashboard: 'Console Dashboard',
            generator: 'AI SEO Blog Generator',
            seo: 'Keyword Studio & Analyzer',
            rewrite: 'Content Rewrite Studio',
            export: 'Document Export Center'
        };
        pageTitle.textContent = titleMap[pageKey] || 'AI Blog Writer';
    }
    
    // Dynamically inject components
    try {
        appView.innerHTML = `
            <div class="fullscreen-loader">
                <div class="spinner"></div>
                <p>Syncing environment files...</p>
            </div>
        `;
        
        const pageLoader = pages[pageKey];
        if (!pageLoader) {
            throw new Error(`Resource not found: ${pageKey}`);
        }
        
        const module = await pageLoader();
        await module.default(appView);
        
        // Re-compile SVG icons
        if (window.lucide) {
            window.lucide.createIcons();
        }
    } catch (err) {
        console.error('Router navigation error:', err);
        appView.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">⚠️</div>
                <div class="empty-state-title">Component Error</div>
                <div class="empty-state-text">${err.message}</div>
                <button class="btn-primary" onclick="window.location.hash = '#dashboard'">Go Back</button>
            </div>
        `;
    }
}

// Set up Hash Change bindings
window.addEventListener('hashchange', handleRouting);

// Load App
window.addEventListener('DOMContentLoaded', () => {
    // Logout Action
    logoutBtn.addEventListener('click', () => {
        authService.logout();
        window.showToast('Logged out successfully.');
    });
    
    handleRouting();
});
