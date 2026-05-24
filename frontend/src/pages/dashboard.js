import api from '../services/api.js';

export default async function renderDashboard(container) {
    container.innerHTML = `
        <div class="loading-hud-layer">
            <div class="spinner"></div>
            <p>Compiling article statistics...</p>
        </div>
    `;
    
    try {
        const blogs = await api.get('/blogs');
        
        const totalBlogs = blogs.length;
        const avgSeo = totalBlogs > 0 
            ? Math.round(blogs.reduce((acc, curr) => acc + curr.seo_score, 0) / totalBlogs) 
            : 0;
        
        let blogsHtml = '';
        if (totalBlogs === 0) {
            blogsHtml = `
                <div class="empty-state">
                    <div class="empty-state-icon">✍️</div>
                    <div class="empty-state-title">No Articles Found</div>
                    <div class="empty-state-text">Welcome! Let's generate your first SEO-optimized blog using our AI assistant. Click below to begin.</div>
                    <button class="btn-primary" onclick="window.location.hash = '#generator'">
                        <i data-lucide="sparkles"></i>
                        <span>Create First Blog</span>
                    </button>
                </div>
            `;
        } else {
            blogsHtml = `
                <div class="blogs-grid">
                    ${blogs.map(blog => {
                        const date = new Date(blog.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                        });
                        
                        let scoreClass = 'low';
                        if (blog.seo_score >= 80) scoreClass = 'success';
                        else if (blog.seo_score >= 50) scoreClass = 'medium';
                        
                        // Clean excerpt extraction (strip headers and tags)
                        let rawBody = blog.content || '';
                        let cleanExcerpt = rawBody
                            .replace(/[#*`\[\]()]/g, '')
                            .substring(0, 150);
                        if (rawBody.length > 150) cleanExcerpt += '...';

                        return `
                            <div class="blog-card" data-id="${blog.id}">
                                <div class="blog-card-meta">
                                    <span class="blog-card-date">${date}</span>
                                    <span class="blog-score-badge ${scoreClass}">SEO: ${blog.seo_score}</span>
                                </div>
                                <h3 class="blog-card-title">${blog.title}</h3>
                                <p class="blog-card-excerpt">${cleanExcerpt || 'No excerpt available.'}</p>
                                <div class="blog-card-footer">
                                    <div class="blog-card-actions">
                                        <button class="btn-icon view-blog" title="Open in Workspace Editor" data-id="${blog.id}">
                                            <i data-lucide="edit-3"></i>
                                        </button>
                                        <button class="btn-icon export-blog" title="Download & Export" data-id="${blog.id}">
                                            <i data-lucide="download-cloud"></i>
                                        </button>
                                    </div>
                                    <button class="btn-icon delete delete-blog" title="Delete Article" data-id="${blog.id}">
                                        <i data-lucide="trash-2"></i>
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        }

        container.innerHTML = `
            <div class="dashboard-metrics">
                <div class="metric-card">
                    <div class="metric-header">
                        <span class="metric-title">Articles Written</span>
                        <div class="metric-icon-box"><i data-lucide="files"></i></div>
                    </div>
                    <span class="metric-value">${totalBlogs}</span>
                    <span class="metric-sub">Stored in local database</span>
                </div>
                
                <div class="metric-card">
                    <div class="metric-header">
                        <span class="metric-title">Average SEO Score</span>
                        <div class="metric-icon-box"><i data-lucide="trending-up"></i></div>
                    </div>
                    <span class="metric-value">${avgSeo}</span>
                    <span class="metric-sub">SaaS standard aims for 80+</span>
                </div>
                
                <div class="metric-card">
                    <div class="metric-header">
                        <span class="metric-title">Active Keywords</span>
                        <div class="metric-icon-box"><i data-lucide="key-round"></i></div>
                    </div>
                    <span class="metric-value">${totalBlogs}</span>
                    <span class="metric-sub">Tracked campaigns</span>
                </div>
            </div>
            
            <div class="dashboard-section-header">
                <h2 class="section-title">Saved Articles</h2>
                ${totalBlogs > 0 ? `
                    <button class="btn-primary" onclick="window.location.hash = '#generator'">
                        <i data-lucide="plus"></i>
                        <span>Generate Article</span>
                    </button>
                ` : ''}
            </div>
            
            ${blogsHtml}
        `;
        
        // Dynamic event attachments
        container.querySelectorAll('.view-blog').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const selected = blogs.find(b => b.id == id);
                window.appState.activeBlog = selected;
                window.appState.activeBlogId = id;
                window.location.hash = '#generator';
            });
        });
        
        container.querySelectorAll('.export-blog').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const selected = blogs.find(b => b.id == id);
                window.appState.activeBlog = selected;
                window.appState.activeBlogId = id;
                window.location.hash = '#export';
            });
        });
        
        container.querySelectorAll('.delete-blog').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                const card = container.querySelector(`.blog-card[data-id="${id}"]`);
                
                if (confirm('Are you sure you want to delete this blog? This will delete all associated keyword data.')) {
                    try {
                        await api.delete(`/blogs/${id}`);
                        window.showToast('Article deleted successfully.');
                        card.remove();
                        if (container.querySelectorAll('.blog-card').length === 0) {
                            renderDashboard(container);
                        }
                    } catch (err) {
                        window.showToast('Could not delete blog post.', true);
                    }
                }
            });
        });

    } catch (err) {
        console.error('Error fetching dashboard content:', err);
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">⚠️</div>
                <div class="empty-state-title">Server Connection Failed</div>
                <div class="empty-state-text">Could not sync with the database. Please verify the FastAPI Uvicorn backend is running on http://127.0.0.1:8000.</div>
                <button class="btn-primary" id="btn-dashboard-retry">
                    <i data-lucide="refresh-cw"></i>
                    <span>Retry Sync</span>
                </button>
            </div>
        `;
        document.getElementById('btn-dashboard-retry').addEventListener('click', () => renderDashboard(container));
    }
}
