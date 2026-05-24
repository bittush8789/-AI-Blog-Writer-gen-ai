import api from '../services/api.js';

export default function renderRewriteStudio(container) {
    let blogContent = '';

    // Check if an active draft exists in cache to pre-populate Original Content
    if (window.appState.activeBlog) {
        blogContent = window.appState.activeBlog.markdown_content;
    }

    container.innerHTML = `
        <div class="split-workspace" style="height: auto; min-height: 550px;">
            <!-- Left panel: Inputs -->
            <div class="workspace-panel">
                <div class="panel-header">
                    <span class="panel-title"><i data-lucide="edit-3"></i> Original Article Draft</span>
                    ${window.appState.activeBlog ? `
                        <span class="badge" style="background-color: var(--color-accent-blue-light); color: var(--color-accent-blue); font-size: 0.75rem; font-weight: 600; padding: 4px 8px; border-radius: var(--radius-sm);">
                            Synced Draft
                        </span>
                    ` : ''}
                </div>
                
                <div style="padding: 24px; display: flex; flex-direction: column; gap: 16px; flex-grow: 1;">
                    <div class="input-group">
                        <label class="input-label" for="rewrite-tone">Target Rewrite Tone</label>
                        <select class="input-field" id="rewrite-tone">
                            <option value="Professional">Professional & Polished</option>
                            <option value="Casual">Casual & conversational</option>
                            <option value="Technical">Technical & Analytical</option>
                            <option value="Humanized">Humanized (By-pass detectors)</option>
                            <option value="SEO Optimized">SEO Optimized Layouts</option>
                        </select>
                    </div>
                    
                    <div class="input-group" style="flex-grow: 1; display: flex; flex-direction: column;">
                        <label class="input-label" for="rewrite-input-text">Content Draft to Transform</label>
                        <textarea class="input-field" id="rewrite-input-text" style="flex-grow: 1; min-height: 250px; resize: none; line-height: 1.6;" placeholder="Paste the content paragraph or draft here that you want the AI assistant to rewrite...">${blogContent}</textarea>
                    </div>
                    
                    <button class="btn-primary" id="btn-run-rewrite" style="width: 100%;">
                        <i data-lucide="zap"></i>
                        <span>Rewrite Paragraph Draft</span>
                    </button>
                </div>
            </div>

            <!-- Right panel: Transformed content outputs -->
            <div class="workspace-panel">
                <div class="panel-header">
                    <span class="panel-title"><i data-lucide="check-square"></i> Transformed Variation</span>
                    <button class="btn-secondary hidden" id="btn-copy-rewritten" style="padding: 6px 12px; font-size: 0.8rem; height: 32px;">
                        <i data-lucide="copy" style="width: 12px; height: 12px;"></i>
                        <span>Copy Output</span>
                    </button>
                </div>
                
                <div class="panel-preview" style="display: flex; flex-direction: column; padding: 0;" id="rewrite-preview-wrapper">
                    <!-- Default placeholder view -->
                    <div class="empty-state" style="border: none; flex-grow: 1; justify-content: center; padding: 40px;" id="rewrite-placeholder">
                        <div class="empty-state-icon">🤖</div>
                        <div class="empty-state-title">Transformed Viewport</div>
                        <div class="empty-state-text">Your rewritten paragraph variations will be generated here block-by-block with formatting preserved.</div>
                    </div>
                    
                    <!-- Output Viewport (Hidden initially) -->
                    <textarea class="panel-textarea hidden" id="rewrite-output-textarea" style="flex-grow: 1; min-height: 400px; border: none; padding: 24px; resize: none; background-color: transparent;" readonly placeholder="Generating variation content..."></textarea>
                </div>
            </div>
        </div>
    `;

    const btnRunRewrite = document.getElementById('btn-run-rewrite');
    const btnCopyRewritten = document.getElementById('btn-copy-rewritten');
    const rewritePlaceholder = document.getElementById('rewrite-placeholder');
    const rewriteOutputTextarea = document.getElementById('rewrite-output-textarea');

    btnRunRewrite.addEventListener('click', async () => {
        const tone = document.getElementById('rewrite-tone').value;
        const text = document.getElementById('rewrite-input-text').value.trim();

        if (!text) {
            window.showToast('Please provide some content inside the original text box.', true);
            return;
        }

        btnRunRewrite.disabled = true;
        btnRunRewrite.innerHTML = `<span>Rewriting draft...</span>`;
        
        // Visual triggers
        rewritePlaceholder.classList.add('hidden');
        rewriteOutputTextarea.classList.remove('hidden');
        rewriteOutputTextarea.value = 'Analyzing original context and mapping semantic keywords to tone template...';
        btnCopyRewritten.classList.add('hidden');

        try {
            const res = await api.post('/rewrite/', {
                content: text,
                tone: tone
            });

            // Fast simulated typewriter block output
            const newText = res.rewritten_content;
            rewriteOutputTextarea.value = '';
            
            let charIndex = 0;
            const chunkSize = 20;
            const typingInterval = setInterval(() => {
                if (charIndex >= newText.length) {
                    clearInterval(typingInterval);
                    rewriteOutputTextarea.value = newText;
                    btnCopyRewritten.classList.remove('hidden');
                    btnRunRewrite.disabled = false;
                    btnRunRewrite.innerHTML = `<i data-lucide="zap"></i><span>Rewrite Paragraph Draft</span>`;
                    if (window.lucide) {
                        window.lucide.createIcons();
                    }
                } else {
                    rewriteOutputTextarea.value += newText.substring(charIndex, charIndex + chunkSize);
                    charIndex += chunkSize;
                }
            }, 10);

        } catch (err) {
            console.error('Error in Rewrite Studio API calls:', err);
            window.showToast('Failed to rewrite content.', true);
            
            rewritePlaceholder.classList.remove('hidden');
            rewriteOutputTextarea.classList.add('hidden');
            btnRunRewrite.disabled = false;
            btnRunRewrite.innerHTML = `<i data-lucide="zap"></i><span>Rewrite Paragraph Draft</span>`;
            if (window.lucide) {
                window.lucide.createIcons();
            }
        }
    });

    btnCopyRewritten.addEventListener('click', () => {
        navigator.clipboard.writeText(rewriteOutputTextarea.value)
            .then(() => window.showToast('Rewritten text successfully copied to clipboard!'))
            .catch(() => window.showToast('Could not copy to clipboard.', true));
    });

    if (window.lucide) {
        window.lucide.createIcons();
    }
}
