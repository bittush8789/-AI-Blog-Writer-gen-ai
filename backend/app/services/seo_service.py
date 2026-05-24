import re
from typing import List, Dict

class SEOService:
    def count_syllables(self, word: str) -> int:
        word = word.lower().strip(".:;?!()\"'-")
        if not word:
            return 0
        
        vowels = "aeiouy"
        count = 0
        is_prev_vowel = False
        
        for char in word:
            if char in vowels:
                if not is_prev_vowel:
                    count += 1
                is_prev_vowel = True
            else:
                is_prev_vowel = False
                
        # Handle trailing silent e
        if word.endswith("e") and count > 1:
            # Avoid cutting "le" preceded by a consonant (e.g. table)
            if len(word) >= 2 and word[-2] in vowels:
                pass
            else:
                count -= 1
                
        return max(1, count)

    def calculate_readability(self, text: str) -> Dict[str, any]:
        # Strip out markdown symbols for clean text
        clean_text = re.sub(r"[#*_\[\]()]", "", text)
        
        # Split into sentences and words
        sentences = [s.strip() for s in re.split(r"[.!?]+", clean_text) if s.strip()]
        words = [w.strip() for w in clean_text.split() if w.strip()]
        
        total_sentences = len(sentences)
        total_words = len(words)
        
        if total_sentences == 0 or total_words == 0:
            return {"score": 100.0, "label": "Very Easy"}
            
        total_syllables = sum(self.count_syllables(w) for w in words)
        
        # Flesch Reading Ease formula
        score = 206.835 - 1.015 * (total_words / total_sentences) - 84.6 * (total_syllables / total_words)
        score = max(0.0, min(100.0, score))
        
        if score >= 90.0:
            label = "Very Easy (5th-grade level)"
        elif score >= 80.0:
            label = "Easy (6th-grade level)"
        elif score >= 70.0:
            label = "Fairly Easy (7th-grade level)"
        elif score >= 60.0:
            label = "Standard (8th & 9th-grade level)"
        elif score >= 50.0:
            label = "Fairly Difficult (High School)"
        elif score >= 30.0:
            label = "Difficult (College level)"
        else:
            label = "Very Confusing (College Graduate)"
            
        return {"score": round(score, 1), "label": label}

    def analyze_seo(self, content: str, primary_keyword: str, secondary_keywords: List[str]) -> Dict[str, any]:
        words = content.lower().split()
        total_words = len(words)
        if total_words == 0:
            total_words = 1
            
        # Count primary keyword matches
        pk_clean = primary_keyword.strip().lower()
        # Find exact whole phrase occurrences
        pk_matches = re.findall(rf"\b{re.escape(pk_clean)}\b", content.lower())
        pk_count = len(pk_matches)
        pk_density = (pk_count / total_words) * 100.0
        
        # Analyze markdown headings
        lines = content.split("\n")
        h1_headings = [line for line in lines if line.startswith("# ")]
        h2_headings = [line for line in lines if line.startswith("## ")]
        h3_headings = [line for line in lines if line.startswith("### ")]
        
        headings_count = {
            "h1": len(h1_headings),
            "h2": len(h2_headings),
            "h3": len(h3_headings)
        }
        
        readability = self.calculate_readability(content)
        
        score = 0
        suggestions = []
        
        # 1. H1 Auditing (20 points max)
        if headings_count["h1"] == 1:
            score += 10
        elif headings_count["h1"] > 1:
            suggestions.append("SEO Warning: Multiple H1 headings found. Use exactly one # heading for your blog title.")
        else:
            suggestions.append("SEO Issue: No H1 title found. Make sure to define a # Title at the beginning.")
            
        if h1_headings and pk_clean in h1_headings[0].lower():
            score += 10
        else:
            suggestions.append(f"SEO Boost: Include your primary keyword '{primary_keyword}' in the main H1 heading.")
            
        # 2. H2 Auditing (20 points max)
        if headings_count["h2"] >= 2:
            score += 10
        else:
            suggestions.append("SEO Structure: Use at least two H2 headings (##) to divide content sections.")
            
        pk_in_h2 = any(pk_clean in h2.lower() for h2 in h2_headings)
        if pk_in_h2:
            score += 10
        else:
            suggestions.append(f"SEO Keyword: Add the primary keyword '{primary_keyword}' to at least one H2 subheading.")
            
        # 3. Density Auditing (30 points max)
        if 1.0 <= pk_density <= 2.5:
            score += 30
        elif pk_density < 1.0:
            suggestions.append(f"SEO Density: Primary keyword '{primary_keyword}' density is low ({pk_density:.2f}%). Naturally mention it a few more times (target 1.0% - 2.5%).")
            score += int(pk_density * 10)
        else:
            suggestions.append(f"SEO Warning: Keyword density is high ({pk_density:.2f}%). Avoid keyword stuffing to bypass search engine penalties.")
            score += 15 # partial score
            
        # 4. Readability (20 points max)
        if readability["score"] >= 60.0:
            score += 20
        else:
            suggestions.append(f"Readability: Text is fairly difficult ({readability['score']}). Keep sentences concise and clear to improve accessibility.")
            score += int((readability["score"] / 100) * 20)
            
        # 5. Secondary Keyword inclusion (10 points max)
        sec_found = []
        sec_missing = []
        for sk in secondary_keywords:
            sk_clean = sk.strip().lower()
            if sk_clean and sk_clean in content.lower():
                sec_found.append(sk)
            else:
                sec_missing.append(sk)
                
        if secondary_keywords:
            sec_score_part = (len(sec_found) / len(secondary_keywords)) * 10
            score += int(sec_score_part)
            if sec_missing:
                suggestions.append(f"SEO Keyword: Add missing secondary keywords: {', '.join(sec_missing)}.")
        else:
            score += 10
            
        score = min(100, max(0, score))
        
        # 6. Internal Linking Opportunities
        linking_suggestions = []
        site_links = {
            "seo": "[SEO Analyzer](/seo-analyzer)",
            "rewrite": "[Rewrite Studio](/rewrite)",
            "blog": "[Blog Generator](/generator)",
            "dashboard": "[Dashboard](/dashboard)",
            "export": "[Export Center](/export)",
            "google": "[Google Search Console](https://search.google.com/search-console)"
        }
        
        for term, link in site_links.items():
            if term in content.lower():
                linking_suggestions.append(f"Add internal link for '{term}': link this keyword to the {link} article/page.")
                
        if not linking_suggestions:
            linking_suggestions.append("Ensure you link to relevant authority resources inside your niche as needed.")
        else:
            linking_suggestions = linking_suggestions[:3]
            
        return {
            "seo_score": score,
            "keyword_density": round(pk_density, 2),
            "keyword_count": pk_count,
            "readability_score": readability["score"],
            "readability_label": readability["label"],
            "headings_count": headings_count,
            "suggestions": suggestions if suggestions else ["Excellent! Your text conforms to key SEO best practices."],
            "internal_linking_suggestions": linking_suggestions
        }

seo_service = SEOService()
