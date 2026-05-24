import api from '../services/api.js';

export default function renderGenerator(container) {
    let secondaryKeywords = [];
    let isGenerating = false;
    let blogId = null;
    let blogTitle = "";

    // Render workspace base shell
    container.innerHTML = `
        <div class="generator-layout">
            <!-- Form Card -->
            <div class="generator-form-card" id="form-card">
                <div class="dashboard-section-header" style="margin-bottom: 20px;">
                    <h2 class="section-title">Configure Blog Parameters</h2>
                    <button class="btn-secondary hidden" id="btn-clear-session">
                        <i data-lucide="plus-circle"></i>
                        <span>Start New Blog</span>
                    </button>
                </div>
                
                <form id="generator-form">
                    <div class="input-group">
                        <label class="input-label" for="blog-topic">Blog Topic / Main Focus</label>
                        <input class="input-field" type="text" id="blog-topic" placeholder="e.g. The Future of Decentralized Finance in 2026" required>
                    </div>
                    
                    <div class="form-grid-columns">
                        <div class="input-group">
                            <label class="input-label" for="blog-primary-kw">Primary Keyword</label>
                            <input class="input-field" type="text" id="blog-primary-kw" placeholder="e.g. decentralized finance" required>
                        </div>
                        
                        <div class="input-group">
                            <label class="input-label" for="blog-secondary-kw-input">Secondary Keywords (Press Enter)</label>
                            <input class="input-field" type="text" id="blog-secondary-kw-input" placeholder="Type keyword & hit Enter">
                            <div class="keyword-tags-container" id="tags-container"></div>
                        </div>
                    </div>
                    
                    <div class="form-grid-columns">
                        <div class="input-group">
                            <label class="input-label" for="blog-tone">Tone of Voice</label>
                            <select class="input-field" id="blog-tone">
                                <option value="Professional">Professional & Authoritative</option>
                                <option value="Casual">Casual & Conversational</option>
                                <option value="Technical">Technical & Analytical</option>
                                <option value="Creative">Creative & Engaging</option>
                            </select>
                        </div>
                        
                        <div class="input-group">
                            <label class="input-label" for="blog-length">Length Target</label>
                            <select class="input-field" id="blog-length">
                                <option value="Short">Short (~500 words)</option>
                                <option value="Medium" selected>Medium (~1000 words)</option>
                                <option value="Long">Long (~1500 words)</option>
                            </select>
                        </div>
                    </div>
                    
                    <button type="submit" id="btn-generator-submit" class="btn-primary" style="width: 100%; margin-top: 10px;">
                        <i data-lucide="sparkles"></i>
                        <span>Generate SEO Blog Post</span>
                    </button>
                </form>
            </div>

            <!-- Editor Split Workspace (Hidden by default, shown after select or generation) -->
            <div id="editor-workspace" class="hidden">
                <div class="seo-hud-card" style="margin-bottom: 32px;" id="seo-hud">
                    <!-- Dynamic circular progress and status indicators -->
                </div>

                <div class="split-workspace">
                    <!-- Left: Markdown Raw Editor -->
                    <div class="workspace-panel">
                        <div class="panel-header">
                            <span class="panel-title"><i data-lucide="code"></i> Markdown Editor</span>
                            <div class="panel-actions">
                                <button class="btn-secondary" id="btn-save-draft" style="padding: 6px 12px; font-size: 0.8rem; height: 32px;">
                                    <i data-lucide="save" style="width: 12px; height: 12px;"></i>
                                    <span>Save Draft</span>
                                </button>
                                <button class="btn-primary" id="btn-goto-export" style="padding: 6px 12px; font-size: 0.8rem; height: 32px; background-color: var(--color-accent-blue);">
                                    <i data-lucide="download-cloud" style="width: 12px; height: 12px;"></i>
                                    <span>Export Options</span>
                                </button>
                            </div>
                        </div>
                        <textarea class="panel-textarea" id="markdown-textarea" placeholder="Paste or type markdown here..."></textarea>
                    </div>

                    <!-- Right: Live Formatted HTML Preview -->
                    <div class="workspace-panel">
                        <div class="panel-header">
                            <span class="panel-title"><i data-lucide="eye"></i> Real-time Preview</span>
                            <button class="btn-secondary" id="btn-copy-markdown" style="padding: 6px 12px; font-size: 0.8rem; height: 32px;" title="Copy raw markdown content">
                                <i data-lucide="copy" style="width: 12px; height: 12px;"></i>
                                <span>Copy MD</span>
                            </button>
                        </div>
                        <div class="panel-preview" id="preview-panel"></div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Cache elements
    const formCard = document.getElementById('form-card');
    const generatorForm = document.getElementById('generator-form');
    const submitBtn = document.getElementById('btn-generator-submit');
    const secKwInput = document.getElementById('blog-secondary-kw-input');
    const tagsContainer = document.getElementById('tags-container');
    const editorWorkspace = document.getElementById('editor-workspace');
    const markdownTextarea = document.getElementById('markdown-textarea');
    const previewPanel = document.getElementById('preview-panel');
    const btnSaveDraft = document.getElementById('btn-save-draft');
    const btnCopyMarkdown = document.getElementById('btn-copy-markdown');
    const btnGotoExport = document.getElementById('btn-goto-export');
    const btnClearSession = document.getElementById('btn-clear-session');

    // 1. Manage interactive secondary keyword tag creation
    secKwInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const val = secKwInput.value.trim().toLowerCase();
            if (val && !secondaryKeywords.includes(val)) {
                secondaryKeywords.push(val);
                renderTags();
            }
            secKwInput.value = '';
        }
    });

    function renderTags() {
        tagsContainer.innerHTML = secondaryKeywords.map((kw, idx) => `
            <span class="keyword-tag">
                <span>${kw}</span>
                <span class="keyword-tag-delete" data-index="${idx}" style="cursor: pointer;">&times;</span>
            </span>
        `).join('');

        // Tag deletes
        tagsContainer.querySelectorAll('.keyword-tag-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-index'));
                secondaryKeywords.splice(idx, 1);
                renderTags();
            });
        });
    }

    // 2. Render Circular Progress Ring HUD
    function renderSeoHUD(score, density, count, readability, headings, suggestions, linkSuggestions) {
        let scoreClass = 'low';
        let strokeColor = '#ef4444';
        if (score >= 80) {
            scoreClass = '';
            strokeColor = '#10b981';
        } else if (score >= 50) {
            scoreClass = 'medium';
            strokeColor = '#f59e0b';
        }

        const hudContainer = document.getElementById('seo-hud');
        hudContainer.innerHTML = `
            <div class="hud-score-row">
                <div class="circular-progress" id="progress-circle" style="background: conic-gradient(${strokeColor} ${score * 3.6}deg, #e5e7eb 0deg)">
                    <span class="progress-value">${score}</span>
                </div>
                <div class="hud-score-info">
                    <div class="hud-score-label">SEO Audit Score</div>
                    <div class="hud-score-sub">Article is graded on density compliance, reading flow ease, and paragraph structures.</div>
                </div>
            </div>
            
            <div class="hud-metrics-grid">
                <div class="hud-metric-item">
                    <span class="hud-metric-label">Density (Primary)</span>
                    <span class="hud-metric-value">${density}% (${count}x)</span>
                </div>
                <div class="hud-metric-item">
                    <span class="hud-metric-label">Reading Flow</span>
                    <span class="hud-metric-value" style="font-size: 0.9rem;">${readability}</span>
                </div>
                <div class="hud-metric-item">
                    <span class="hud-metric-label">Structural Headings</span>
                    <span class="hud-metric-value">H1: ${headings.h1} | H2: ${headings.h2} | H3: ${headings.h3}</span>
                </div>
            </div>
            
            <div style="border-top: 1px solid var(--border-light); padding-top: 20px;">
                <span class="input-label" style="display: block; margin-bottom: 8px;">Actionable Optimization Checklist:</span>
                <div class="feedback-list">
                    ${suggestions.map(s => {
                        const isIssue = s.includes('Issue') || s.includes('Warning') || s.includes('Density:');
                        const isSuccess = s.includes('Outstanding') || s.includes('Excellent') || s.includes('conforms') || s.includes('meets');
                        const icon = isIssue ? 'alert-triangle' : (isSuccess ? 'check-circle' : 'plus-circle');
                        const statusClass = isIssue ? 'issue' : (isSuccess ? 'success' : 'boost');
                        return `
                            <div class="feedback-item ${statusClass}">
                                <i data-lucide="${icon}"></i>
                                <span>${s}</span>
                            </div>
                        `;
                    }).join('')}
                    
                    ${linkSuggestions.map(s => `
                        <div class="feedback-item boost">
                            <i data-lucide="link"></i>
                            <span>${s}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    // 3. Real-time HTML Preview sync
    markdownTextarea.addEventListener('input', () => {
        const markdown = markdownTextarea.value;
        if (window.marked) {
            previewPanel.innerHTML = window.marked.parse(markdown);
        }
    });

    // 4. Submit Generator Pipeline Action
    generatorForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isGenerating) return;

        const topic = document.getElementById('blog-topic').value;
        const primaryKeyword = document.getElementById('blog-primary-kw').value;
        const tone = document.getElementById('blog-tone').value;
        const length = document.getElementById('blog-length').value;

        isGenerating = true;
        submitBtn.disabled = true;

        // Visual Pipeline Loader Stages
        const stages = [
            "Initiating campaign audit filters...",
            "Validating primary and secondary keywords...",
            "Connecting to Groq high-intelligence servers...",
            "Llama-3 processing text semantic mappings...",
            "Generating search intent headings and visual dividers...",
            "Calculating density distributions..."
        ];
        
        let currentStageIdx = 0;
        submitBtn.innerHTML = `
            <div class="spinner" style="width: 16px; height: 16px; border-width: 2px; border-top-color: white; margin-right: 8px;"></div>
            <span id="stage-text">${stages[0]}</span>
        `;

        const interval = setInterval(() => {
            currentStageIdx = (currentStageIdx + 1) % stages.length;
            const stageTextNode = document.getElementById('stage-text');
            if (stageTextNode) {
                stageTextNode.textContent = stages[currentStageIdx];
            }
        }, 3200);

        try {
            const result = await api.post('/blogs/generate', {
                topic,
                primary_keyword: primaryKeyword,
                secondary_keywords: secondaryKeywords,
                tone,
                length
            });

            clearInterval(interval);
            window.showToast("Blog article generated successfully!");
            
            blogId = result.id;
            blogTitle = result.title;
            
            // Set global active state
            window.appState.activeBlog = result;
            window.appState.activeBlogId = result.id;

            // Trigger AI Typing effect
            formCard.classList.add('hidden');
            editorWorkspace.classList.remove('hidden');
            btnClearSession.classList.remove('hidden');

            const textToType = result.markdown_content;
            markdownTextarea.value = '';
            
            // Fast simulated block chunk typewriter to feel responsive yet satisfy typing criteria
            let charIndex = 0;
            const chunkSize = 25; // Type 25 characters at a time for fast delivery
            
            const typingInterval = setInterval(() => {
                if (charIndex >= textToType.length) {
                    clearInterval(typingInterval);
                    markdownTextarea.value = textToType;
                    // Trigger final parser
                    if (window.marked) {
                        previewPanel.innerHTML = window.marked.parse(textToType);
                    }
                    isGenerating = false;
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = `<i data-lucide="sparkles"></i><span>Generate SEO Blog Post</span>`;
                    
                    // Fetch live SEO stats to build HUD
                    fetchAndBuildHUD(result.id);
                } else {
                    markdownTextarea.value += textToType.substring(charIndex, charIndex + chunkSize);
                    charIndex += chunkSize;
                    if (window.marked) {
                        previewPanel.innerHTML = window.marked.parse(markdownTextarea.value);
                    }
                }
            }, 15);

        } catch (err) {
            clearInterval(interval);
            console.error('Generation error:', err);
            window.showToast('Generation pipeline failed. Verify Groq connections.', true);
            isGenerating = false;
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<i data-lucide="sparkles"></i><span>Generate SEO Blog Post</span>`;
            if (window.lucide) {
                window.lucide.createIcons();
            }
        }
    });

    // 5. Fetch and Render Live SEO Score HUD
    async function fetchAndBuildHUD(id) {
        try {
            const blog = await api.get(`/blogs/${id}`);
            const secList = blog.keywords && blog.keywords.secondary_keywords 
                ? blog.keywords.secondary_keywords.split(',') 
                : [];
                
            const seoRes = await api.post('/seo/analyze', {
                content: blog.markdown_content,
                primary_keyword: blog.keywords ? blog.keywords.primary_keyword : "",
                secondary_keywords: secList
            });

            renderSeoHUD(
                seoRes.seo_score,
                seoRes.keyword_density,
                seoRes.keyword_count,
                seoRes.readability_label,
                seoRes.headings_count,
                seoRes.suggestions,
                seoRes.internal_linking_suggestions
            );
        } catch (err) {
            console.error('Error fetching SEO stats:', err);
        }
    }

    // 6. Manual Draft Saving & Live Re-Scoring
    btnSaveDraft.addEventListener('click', async () => {
        if (!blogId) return;

        btnSaveDraft.disabled = true;
        const oldHtml = btnSaveDraft.innerHTML;
        btnSaveDraft.innerHTML = `<span>Saving...</span>`;

        try {
            const updateRes = await api.put(`/blogs/${blogId}`, {
                markdown_content: markdownTextarea.value,
                content: markdownTextarea.value.replace(/[#*`\[\]()]/g, '')
            });

            window.showToast('Draft successfully auto-saved and re-scored!');
            
            // Re-render SEO HUD circular scores
            fetchAndBuildHUD(blogId);
            
            // Update global cached state
            window.appState.activeBlog = updateRes;
        } catch (err) {
            window.showToast('Failed to save draft.', true);
        } finally {
            btnSaveDraft.disabled = false;
            btnSaveDraft.innerHTML = oldHtml;
            if (window.lucide) {
                window.lucide.createIcons();
            }
        }
    });

    // 7. Clipboard copying
    btnCopyMarkdown.addEventListener('click', () => {
        navigator.clipboard.writeText(markdownTextarea.value)
            .then(() => window.showToast('Raw markdown content copied to clipboard!'))
            .catch(() => window.showToast('Failed to copy to clipboard.', true));
    });

    // 8. Navigation redirects
    btnGotoExport.addEventListener('click', () => {
        if (blogId) {
            window.location.hash = '#export';
        }
    });

    btnClearSession.addEventListener('click', () => {
        window.appState.activeBlog = null;
        window.appState.activeBlogId = null;
        blogId = null;
        secondaryKeywords = [];
        editorWorkspace.classList.add('hidden');
        btnClearSession.classList.add('hidden');
        formCard.classList.remove('hidden');
        generatorForm.reset();
        renderTags();
        if (window.lucide) {
            window.lucide.createIcons();
        }
    });

    // 9. Load Active Draft Workspace directly if passed from Dashboard
    if (window.appState.activeBlog) {
        const blog = window.appState.activeBlog;
        blogId = blog.id;
        blogTitle = blog.title;

        // Skip Form, show Editor
        formCard.classList.add('hidden');
        editorWorkspace.classList.remove('hidden');
        btnClearSession.classList.remove('hidden');

        markdownTextarea.value = blog.markdown_content;
        if (window.marked) {
            previewPanel.innerHTML = window.marked.parse(blog.markdown_content);
        }
        
        fetchAndBuildHUD(blog.id);
    }
    
    if (window.lucide) {
        window.lucide.createIcons();
    }
}
