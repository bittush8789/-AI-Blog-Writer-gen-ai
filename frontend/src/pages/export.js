import api from '../services/api.js';

export default async function renderExportCenter(container) {
    container.innerHTML = `
        <div class="loading-hud-layer">
            <div class="spinner"></div>
            <p>Syncing export environments...</p>
        </div>
    `;

    try {
        const blogs = await api.get('/blogs');
        let selectedBlogId = window.appState.activeBlogId || (blogs.length > 0 ? blogs[0].id : null);
        let selectedBlog = blogs.find(b => b.id == selectedBlogId);

        function renderExportWorkspace() {
            if (blogs.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">📥</div>
                        <div class="empty-state-title">No Articles Stored Yet</div>
                        <div class="empty-state-text">Before you can download exports, please create or generate an article draft using the AI Blog Writer.</div>
                        <button class="btn-primary" onclick="window.location.hash = '#generator'">
                            <i data-lucide="sparkles"></i>
                            <span>Write First Article</span>
                        </button>
                    </div>
                `;
                return;
            }

            // Expose export center panels
            container.innerHTML = `
                <div class="generator-layout">
                    <!-- Selector widget -->
                    <div class="generator-form-card">
                        <div class="input-group">
                            <label class="input-label" for="export-blog-select">Choose Saved Article</label>
                            <select class="input-field" id="export-blog-select" style="font-weight: 600;">
                                ${blogs.map(b => `
                                    <option value="${b.id}" ${b.id == selectedBlogId ? 'selected' : ''}>
                                        ${b.title} (SEO: ${b.seo_score})
                                    </option>
                                `).join('')}
                            </select>
                        </div>
                    </div>

                    <!-- Split layout: Left (AI summaries) and Right (Download Cards) -->
                    <div class="split-workspace" style="height: auto; grid-template-columns: 1.3fr 1fr;">
                        
                        <!-- Left: AI summaries & Meta descriptions -->
                        <div class="workspace-panel">
                            <div class="panel-header">
                                <span class="panel-title"><i data-lucide="sparkles"></i> AI Summaries & Meta Tag Optimizer</span>
                                <button class="btn-primary" id="btn-generate-summaries" style="padding: 6px 12px; font-size: 0.8rem; height: 32px;">
                                    <i data-lucide="refresh-cw" style="width: 12px; height: 12px;"></i>
                                    <span>Generate Summaries</span>
                                </button>
                            </div>
                            
                            <div class="panel-preview" style="padding: 24px; display: flex; flex-direction: column; gap: 20px;" id="summaries-panel-body">
                                <div class="empty-state" style="border: none; padding: 40px;" id="summaries-placeholder">
                                    <div class="empty-state-icon">📝</div>
                                    <div class="empty-state-title">Awaiting AI Analysis</div>
                                    <div class="empty-state-text">Click 'Generate Summaries' to extract structured TL;DR points, click-ready meta descriptions, and social media posts.</div>
                                </div>
                            </div>
                        </div>

                        <!-- Right: Document download cards -->
                        <div class="workspace-panel">
                            <div class="panel-header">
                                <span class="panel-title"><i data-lucide="download"></i> Download Formats</span>
                            </div>
                            
                            <div style="padding: 24px; display: flex; flex-direction: column; gap: 20px;">
                                <!-- Markdown -->
                                <div class="metric-card" style="cursor: pointer; flex-direction: row; align-items: center; gap: 16px;" id="card-download-md">
                                    <div class="metric-icon-box" style="background-color: var(--color-accent-blue-light); color: var(--color-accent-blue); width: 44px; height: 44px; border-radius: var(--radius-md);">
                                        <i data-lucide="file-text" style="width: 22px; height: 22px;"></i>
                                    </div>
                                    <div style="flex-grow: 1;">
                                        <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 2px;">Markdown Document (.md)</h3>
                                        <span style="font-size: 0.8rem; color: var(--color-text-muted);">Best for importing into CMS like WordPress or Medium</span>
                                    </div>
                                    <i data-lucide="chevron-right" style="color: var(--color-text-muted); width: 18px; height: 18px;"></i>
                                </div>

                                <!-- HTML -->
                                <div class="metric-card" style="cursor: pointer; flex-direction: row; align-items: center; gap: 16px;" id="card-download-html">
                                    <div class="metric-icon-box" style="background-color: #ecfdf5; color: #10b981; width: 44px; height: 44px; border-radius: var(--radius-md);">
                                        <i data-lucide="globe" style="width: 22px; height: 22px;"></i>
                                    </div>
                                    <div style="flex-grow: 1;">
                                        <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 2px;">Self-Rendering HTML Page (.html)</h3>
                                        <span style="font-size: 0.8rem; color: var(--color-text-muted);">Beautiful, fully styled offline-readable layout</span>
                                    </div>
                                    <i data-lucide="chevron-right" style="color: var(--color-text-muted); width: 18px; height: 18px;"></i>
                                </div>

                                <!-- PDF -->
                                <div class="metric-card" style="cursor: pointer; flex-direction: row; align-items: center; gap: 16px;" id="card-download-pdf">
                                    <div class="metric-icon-box" style="background-color: #fef2f2; color: #ef4444; width: 44px; height: 44px; border-radius: var(--radius-md);">
                                        <i data-lucide="file-check" style="width: 22px; height: 22px;"></i>
                                    </div>
                                    <div style="flex-grow: 1;">
                                        <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 2px;">ReportLab PDF Document (.pdf)</h3>
                                        <span style="font-size: 0.8rem; color: var(--color-text-muted);">Polished page flowables, margins, and custom branding</span>
                                    </div>
                                    <i data-lucide="chevron-right" style="color: var(--color-text-muted); width: 18px; height: 18px;"></i>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            `;

            // Active Lucide Icons update
            if (window.lucide) {
                window.lucide.createIcons();
            }

            // Select elements in workspace
            const selectEl = document.getElementById('export-blog-select');
            const btnGenSummaries = document.getElementById('btn-generate-summaries');
            const summariesBody = document.getElementById('summaries-panel-body');
            const btnMd = document.getElementById('card-download-md');
            const btnHtml = document.getElementById('card-download-html');
            const btnPdf = document.getElementById('card-download-pdf');

            // Select Dropdown event
            selectEl.addEventListener('change', () => {
                selectedBlogId = selectEl.value;
                selectedBlog = blogs.find(b => b.id == selectedBlogId);
                
                // Keep global cache synchronized
                window.appState.activeBlogId = selectedBlogId;
                window.appState.activeBlog = selectedBlog;
                
                renderExportWorkspace();
            });

            // Trigger document downloads
            btnMd.addEventListener('click', async () => {
                window.showToast('Compiling markdown bytes...');
                try {
                    await api.download(`/export/markdown/${selectedBlogId}`);
                } catch (err) {
                    window.showToast('Failed to download Markdown.', true);
                }
            });

            btnHtml.addEventListener('click', async () => {
                window.showToast('Compiling responsive HTML layout...');
                try {
                    await api.download(`/export/html/${selectedBlogId}`);
                } catch (err) {
                    window.showToast('Failed to download HTML.', true);
                }
            });

            btnPdf.addEventListener('click', async () => {
                window.showToast('Invoking ReportLab PDF builders...');
                try {
                    await api.download(`/export/pdf/${selectedBlogId}`);
                } catch (err) {
                    window.showToast('Failed to download PDF.', true);
                }
            });

            // Trigger AI Summaries extraction
            btnGenSummaries.addEventListener('click', async () => {
                if (!selectedBlog) return;

                btnGenSummaries.disabled = true;
                btnGenSummaries.innerHTML = `<span>Synthesizing summaries...</span>`;
                summariesBody.innerHTML = `
                    <div class="loading-hud-layer" style="padding: 20px;">
                        <div class="spinner" style="width: 24px; height: 24px;"></div>
                        <p>Llama-3 evaluating blog context structures...</p>
                    </div>
                `;

                try {
                    const sumRes = await api.post('/summary/', {
                        content: selectedBlog.markdown_content
                    });

                    summariesBody.innerHTML = `
                        <!-- Executive Summary -->
                        <div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                                <span class="input-label" style="font-size: 0.8rem; text-transform: uppercase; color: var(--color-accent-blue);">Executive Summary</span>
                                <button class="btn-secondary copy-meta" data-text="${sumRes.short_summary}" style="padding: 2px 6px; font-size: 0.7rem; height: 22px;">Copy</button>
                            </div>
                            <p style="font-size: 0.875rem; line-height: 1.5; color: var(--color-text-secondary); background-color: #fafafa; border: 1px solid var(--border-light); padding: 12px; border-radius: var(--radius-sm); margin: 0;">
                                ${sumRes.short_summary}
                            </p>
                        </div>

                        <!-- TL;DR Takeaways -->
                        <div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                                <span class="input-label" style="font-size: 0.8rem; text-transform: uppercase; color: var(--color-success);">Key Takeaways (TL;DR)</span>
                                <button class="btn-secondary copy-meta" data-text="${sumRes.tldr}" style="padding: 2px 6px; font-size: 0.7rem; height: 22px;">Copy</button>
                            </div>
                            <div style="font-size: 0.875rem; line-height: 1.5; color: var(--color-text-secondary); background-color: #fafafa; border: 1px solid var(--border-light); padding: 12px; border-radius: var(--radius-sm); margin: 0;">
                                ${window.marked ? window.marked.parse(sumRes.tldr) : sumRes.tldr}
                            </div>
                        </div>

                        <!-- Meta Description -->
                        <div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                                <span class="input-label" style="font-size: 0.8rem; text-transform: uppercase; color: var(--color-warning);">Meta Search Description</span>
                                <button class="btn-secondary copy-meta" data-text="${sumRes.meta_description}" style="padding: 2px 6px; font-size: 0.7rem; height: 22px;">Copy</button>
                            </div>
                            <p style="font-size: 0.875rem; font-style: italic; line-height: 1.5; color: var(--color-text-secondary); background-color: #fafafa; border: 1px solid var(--border-light); padding: 12px; border-radius: var(--radius-sm); margin: 0;">
                                "${sumRes.meta_description}"
                            </p>
                        </div>

                        <!-- Social Media post -->
                        <div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                                <span class="input-label" style="font-size: 0.8rem; text-transform: uppercase; color: var(--color-text-main);">Shareable Social Post</span>
                                <button class="btn-secondary copy-meta" data-text="${sumRes.social_media_summary}" style="padding: 2px 6px; font-size: 0.7rem; height: 22px;">Copy</button>
                            </div>
                            <p style="font-size: 0.875rem; white-space: pre-wrap; line-height: 1.5; color: var(--color-text-secondary); background-color: #fafafa; border: 1px solid var(--border-light); padding: 12px; border-radius: var(--radius-sm); margin: 0;">
${sumRes.social_media_summary}
                            </p>
                        </div>
                    `;

                    // Dynamic Copy Action Setup
                    summariesBody.querySelectorAll('.copy-meta').forEach(cbtn => {
                        cbtn.addEventListener('click', () => {
                            const val = cbtn.getAttribute('data-text');
                            navigator.clipboard.writeText(val)
                                .then(() => window.showToast('Copied summary element!'))
                                .catch(() => window.showToast('Could not copy metadata.', true));
                        });
                    });

                } catch (err) {
                    console.error('Error generating summaries:', err);
                    window.showToast('Failed to generate AI summaries.', true);
                    summariesBody.innerHTML = `
                        <div class="empty-state" style="border: none; padding: 20px;">
                            <div class="empty-state-icon">⚠️</div>
                            <div class="empty-state-title">Extraction Error</div>
                            <div class="empty-state-text">Verify your backend services are active.</div>
                        </div>
                    `;
                } finally {
                    btnGenSummaries.disabled = false;
                    btnGenSummaries.innerHTML = `
                        <i data-lucide="refresh-cw" style="width: 12px; height: 12px;"></i>
                        <span>Generate Summaries</span>
                    `;
                    if (window.lucide) {
                        window.lucide.createIcons();
                    }
                }
            });
        }

        renderExportWorkspace();

    } catch (err) {
        console.error('Error fetching blogs for export:', err);
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">⚠️</div>
                <div class="empty-state-title">Server Connection Failed</div>
                <div class="empty-state-text">Could not sync with the database. Please verify the FastAPI Uvicorn backend is running on http://127.0.0.1:8000.</div>
                <button class="btn-primary" id="btn-export-retry">
                    <i data-lucide="refresh-cw"></i>
                    <span>Retry Sync</span>
                </button>
            </div>
        `;
        document.getElementById('btn-export-retry').addEventListener('click', () => renderExportCenter(container));
    }
}
