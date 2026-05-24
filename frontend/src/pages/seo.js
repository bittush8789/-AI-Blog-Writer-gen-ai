import api from '../services/api.js';

export default function renderSEOAnalyzer(container) {
    container.innerHTML = `
        <div class="split-workspace" style="height: auto; min-height: 550px;">
            <!-- Left panel: Inputs -->
            <div class="workspace-panel">
                <div class="panel-header">
                    <span class="panel-title"><i data-lucide="text-quote"></i> Standalone Copy Analysis</span>
                </div>
                
                <div style="padding: 24px; display: flex; flex-direction: column; gap: 16px; flex-grow: 1;">
                    <div class="input-group">
                        <label class="input-label" for="seo-audit-primary">Focus Keyword</label>
                        <input class="input-field" type="text" id="seo-audit-primary" placeholder="e.g. quantum physics" required>
                    </div>
                    
                    <div class="input-group">
                        <label class="input-label" for="seo-audit-secondary">Secondary Keywords (Comma separated)</label>
                        <input class="input-field" type="text" id="seo-audit-secondary" placeholder="e.g. quantum technology, subatomic, qubits">
                    </div>
                    
                    <div class="input-group" style="flex-grow: 1; display: flex; flex-direction: column;">
                        <label class="input-label" for="seo-audit-text">Article Text Draft</label>
                        <textarea class="input-field" id="seo-audit-text" style="flex-grow: 1; min-height: 220px; resize: none; line-height: 1.6;" placeholder="Paste your article or copy block here to calculate density scores, Flesch reading flows, and structures..."></textarea>
                    </div>
                    
                    <button class="btn-primary" id="btn-run-audit" style="width: 100%;">
                        <i data-lucide="bar-chart-2"></i>
                        <span>Calculate SEO Performance</span>
                    </button>
                </div>
            </div>

            <!-- Right panel: HUD circular reports -->
            <div class="workspace-panel" id="audit-report-panel">
                <div class="panel-header">
                    <span class="panel-title"><i data-lucide="activity"></i> Quality Report Card</span>
                </div>
                <div class="panel-preview" style="display: flex; align-items: center; justify-content: center;" id="audit-report-body">
                    <div class="empty-state" style="border: none;">
                        <div class="empty-state-icon">📊</div>
                        <div class="empty-state-title">Awaiting Content Draft</div>
                        <div class="empty-state-text">Paste your copywriting in the left panel and click 'Calculate SEO Performance' to execute the semantic audit suite.</div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const btnRunAudit = document.getElementById('btn-run-audit');
    const auditReportBody = document.getElementById('audit-report-body');

    btnRunAudit.addEventListener('click', async () => {
        const primaryKeyword = document.getElementById('seo-audit-primary').value.trim();
        const secondaryRaw = document.getElementById('seo-audit-secondary').value.trim();
        const content = document.getElementById('seo-audit-text').value.trim();

        if (!content || !primaryKeyword) {
            window.showToast('Please provide both Focus Keyword and Article Text.', true);
            return;
        }

        btnRunAudit.disabled = true;
        btnRunAudit.innerHTML = `<span>Analyzing semantics...</span>`;

        try {
            const secList = secondaryRaw 
                ? secondaryRaw.split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
                : [];
                
            const res = await api.post('/seo/analyze', {
                content,
                primary_keyword: primaryKeyword,
                secondary_keywords: secList
            });

            // Re-render report card dynamically
            let strokeColor = '#ef4444';
            if (res.seo_score >= 80) strokeColor = '#10b981';
            else if (res.seo_score >= 50) strokeColor = '#f59e0b';

            auditReportBody.innerHTML = `
                <div style="width: 100%; display: flex; flex-direction: column; gap: 24px;">
                    <div class="seo-hud-card" style="box-shadow: none; border: none; padding: 0;">
                        <div class="hud-score-row">
                            <div class="circular-progress" style="background: conic-gradient(${strokeColor} ${res.seo_score * 3.6}deg, #e5e7eb 0deg)">
                                <span class="progress-value">${res.seo_score}</span>
                            </div>
                            <div class="hud-score-info">
                                <div class="hud-score-label">Density & Structure Score</div>
                                <div class="hud-score-sub">Flesch ease grade: <b>${res.readability_score}</b> (${res.readability_label})</div>
                            </div>
                        </div>
                        
                        <div class="hud-metrics-grid" style="margin-top: 16px;">
                            <div class="hud-metric-item">
                                <span class="hud-metric-label">Keyword Density</span>
                                <span class="hud-metric-value">${res.keyword_density}% (${res.keyword_count}x)</span>
                            </div>
                            <div class="hud-metric-item">
                                <span class="hud-metric-label">Readability Flow</span>
                                <span class="hud-metric-value" style="font-size: 0.85rem;">${res.readability_label}</span>
                            </div>
                            <div class="hud-metric-item">
                                <span class="hud-metric-label">Heading Audit</span>
                                <span class="hud-metric-value">H1: ${res.headings_count.h1} | H2: ${res.headings_count.h2} | H3: ${res.headings_count.h3}</span>
                            </div>
                        </div>
                        
                        <div style="border-top: 1px solid var(--border-light); padding-top: 20px;">
                            <span class="input-label" style="display: block; margin-bottom: 8px;">Actionable Audit Checklist:</span>
                            <div class="feedback-list">
                                ${res.suggestions.map(s => {
                                    const isIssue = s.includes('Issue') || s.includes('Warning') || s.includes('Density:');
                                    const isSuccess = s.includes('Excellent') || s.includes('Outstanding') || s.includes('conforms') || s.includes('meets');
                                    const icon = isIssue ? 'alert-triangle' : (isSuccess ? 'check-circle' : 'plus-circle');
                                    const statusClass = isIssue ? 'issue' : (isSuccess ? 'success' : 'boost');
                                    return `
                                        <div class="feedback-item ${statusClass}">
                                            <i data-lucide="${icon}"></i>
                                            <span>${s}</span>
                                        </div>
                                    `;
                                }).join('')}
                                
                                ${res.internal_linking_suggestions.map(s => `
                                    <div class="feedback-item boost">
                                        <i data-lucide="link"></i>
                                        <span>${s}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `;

            if (window.lucide) {
                window.lucide.createIcons();
            }

        } catch (err) {
            window.showToast('Could not audit copy.', true);
        } finally {
            btnRunAudit.disabled = false;
            btnRunAudit.innerHTML = `
                <i data-lucide="bar-chart-2"></i>
                <span>Calculate SEO Performance</span>
            `;
            if (window.lucide) {
                window.lucide.createIcons();
            }
        }
    });

    if (window.lucide) {
        window.lucide.createIcons();
    }
}
