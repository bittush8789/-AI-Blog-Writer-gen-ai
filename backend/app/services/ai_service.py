import os
import random
from typing import List, Dict
from backend.app.config.settings import settings

# Attempt to import langchain / groq dependencies
try:
    from langchain_groq import ChatGroq
    from langchain_core.prompts import ChatPromptTemplate
    LANGCHAIN_AVAILABLE = True
except ImportError:
    LANGCHAIN_AVAILABLE = False

class AIService:
    def __init__(self):
        self.api_key = settings.GROQ_API_KEY
        self.has_key = bool(self.api_key and self.api_key.strip() and not self.api_key.startswith("YOUR_"))
        self.llm = None
        
        if LANGCHAIN_AVAILABLE and self.has_key:
            try:
                # Use Llama 3 models on Groq
                self.llm = ChatGroq(
                    groq_api_key=self.api_key,
                    model_name="llama-3.3-70b-versatile",
                    temperature=0.7
                )
            except Exception as e:
                print(f"Error initializing ChatGroq: {e}. Falling back to mock generator.")
                self.llm = None

    def generate_blog(self, topic: str, primary_keyword: str, secondary_keywords: List[str], tone: str, length: str) -> Dict[str, str]:
        if self.llm:
            try:
                word_counts = {"Short": "500 words", "Medium": "1000 words", "Long": "1500 words"}
                target_words = word_counts.get(length, "1000 words")

                prompt = ChatPromptTemplate.from_messages([
                    ("system", (
                        "You are an elite, highly experienced SEO Copywriter and content strategist. "
                        "Your goal is to write a comprehensive, fully search-engine-optimized blog post "
                        "that is extremely engaging, informative, and reads like high-quality human writing. "
                        "Format the output strictly as high-quality markdown, including a catchy main H1 title, "
                        "and well-structured sections using H2 and H3 tags. Do not output anything other than the markdown.\n\n"
                        "SEO Rules:\n"
                        "1. Incorporate the primary keyword naturally in the H1 title, in the first paragraph, and 2-3 times in H2 headings and content.\n"
                        "2. Naturally sprinkle the secondary keywords throughout paragraphs and subheadings.\n"
                        "3. Maintain a natural, reader-friendly keyword density (around 1-2.5%). No keyword stuffing.\n"
                        "4. Create descriptive, search-intent-focused headings.\n"
                        "5. Write in an engaging tone that matches the requested brand voice.\n"
                    )),
                    ("user", (
                        "Please write a blog post with the following details:\n"
                        "- Topic: {topic}\n"
                        "- Primary Keyword: {primary_keyword}\n"
                        "- Secondary Keywords: {secondary_keywords}\n"
                        "- Tone: {tone}\n"
                        "- Target Length: {length} (approximately {target_words})\n\n"
                        "Provide your response in raw Markdown format. Make sure the first line is the H1 title (e.g. # Topic Title)."
                    ))
                ])

                chain = prompt | self.llm
                response = chain.invoke({
                    "topic": topic,
                    "primary_keyword": primary_keyword,
                    "secondary_keywords": ", ".join(secondary_keywords) if secondary_keywords else "None",
                    "tone": tone,
                    "length": length,
                    "target_words": target_words
                })
                
                content = response.content.strip()
                
                # Separate title and content body
                lines = content.split("\n")
                title = topic # fallback
                for line in lines:
                    if line.startswith("# "):
                        title = line.replace("# ", "").strip()
                        break
                
                title = title.replace('"', '').replace('*', '').replace('_', '')
                
                return {
                    "title": title,
                    "content": content,
                    "markdown_content": content
                }
            except Exception as e:
                print(f"Error during AI Blog Generation: {e}. Falling back to mock generator.")
        
        return self._generate_mock_blog(topic, primary_keyword, secondary_keywords, tone, length)

    def generate_summaries(self, content: str) -> Dict[str, str]:
        if self.llm:
            try:
                prompt = ChatPromptTemplate.from_messages([
                    ("system", (
                        "You are an expert content marketer. Your task is to analyze the provided blog article and generate four SEO-optimized summaries:\n"
                        "1. TL;DR (A bulleted list of 3 key takeaways)\n"
                        "2. Meta Description (A compelling search description under 155 characters that drives clicks)\n"
                        "3. Social Media Summary (A catchy, shareable LinkedIn/Twitter post with hashtags)\n"
                        "4. Short Summary (A dense 2-paragraph executive summary of the article)\n"
                        "Format the output strictly as a JSON object with keys: 'tldr', 'meta_description', 'social_media_summary', 'short_summary'."
                    )),
                    ("user", "Here is the blog content:\n\n{content}")
                ])
                
                chain = prompt | self.llm
                response = chain.invoke({"content": content})
                
                import json
                import re
                txt = response.content.strip()
                txt = re.sub(r"^```json\s*", "", txt)
                txt = re.sub(r"\s*```$", "", txt)
                data = json.loads(txt)
                return {
                    "tldr": data.get("tldr", ""),
                    "meta_description": data.get("meta_description", ""),
                    "social_media_summary": data.get("social_media_summary", ""),
                    "short_summary": data.get("short_summary", "")
                }
            except Exception as e:
                print(f"Error generating summaries: {e}. Using mock summarizer.")
                
        return self._generate_mock_summaries(content)

    def rewrite_content(self, content: str, tone: str) -> str:
        if self.llm:
            try:
                prompt = ChatPromptTemplate.from_messages([
                    ("system", (
                        f"You are a master of brand voice. Your task is to rewrite the input blog post or passage into a {tone} tone.\n"
                        f"Tone Definitions:\n"
                        f"- Professional: Clear, authoritative, polished, and structured.\n"
                        f"- Casual: Friendly, conversational, easy-to-read, using analogies, high readability.\n"
                        f"- Technical: In-depth, analytical, precise, using industry terms and logical explanations.\n"
                        f"- Humanized: Expressive, authentic, story-driven, empathetic, completely bypassing AI detectors.\n"
                        f"- SEO Optimized: Highly structured, bullet points, optimized heading hierarchy, prominent primary terms.\n"
                        f"Ensure the core message is preserved but the delivery completely transforms. Return ONLY the rewritten markdown content."
                    )),
                    ("user", "Here is the content to rewrite:\n\n{content}")
                ])
                chain = prompt | self.llm
                response = chain.invoke({"content": content})
                return response.content.strip()
            except Exception as e:
                print(f"Error in content rewrite: {e}. Using mock rewriter.")
                
        return self._generate_mock_rewrite(content, tone)

    # -------------------------------------------------------------
    # MOCK FALLBACK SERVICES (High Quality templates and generation)
    # -------------------------------------------------------------
    def _generate_mock_blog(self, topic: str, primary_keyword: str, secondary_keywords: List[str], tone: str, length: str) -> Dict[str, str]:
        prefixes = ["The Ultimate Guide to", "Mastering", "Why You Need to Know About", "The Future of", "A Deep Dive Into"]
        title_prefix = random.choice(prefixes)
        
        title = f"{title_prefix} {topic.strip()}"
        if not any(word.lower() in title.lower() for word in primary_keyword.lower().split()):
            title = f"{title} (Why {primary_keyword.title()} Matters)"
            
        tone_intros = {
            "Professional": f"In today's fast-evolving landscape, understanding **{topic}** has transitioned from a competitive advantage to an absolute necessity. Organizations and specialists looking to remain at the forefront must master the dynamics of **{primary_keyword}**. This comprehensive guide will dissect the fundamental pillars governing this space.",
            "Casual": f"Hey there! If you've been hearing a lot of buzz lately about **{topic}**, you're definitely not alone. It seems like everyone is talking about **{primary_keyword}** these days. But what is it really, and how does it affect you? Let's break it down in plain, simple English—no boring jargon allowed!",
            "Technical": f"An analytical review of **{topic}** requires an evaluation of the mechanisms that govern **{primary_keyword}**. To optimize system performance, architecture scalability, and resource utilization, we must investigate how these constructs function at a granular level.",
            "Creative": f"Imagine a world where **{topic}** isn't just a concept, but a living, breathing reality. The heartbeat of this revolution is **{primary_keyword}**—a spark of innovation that is rewriting the rules of what we once thought was possible."
        }
        
        intro = tone_intros.get(tone, tone_intros["Professional"])
        
        if secondary_keywords:
            intro += f" In this article, we will also explore key elements such as *{secondary_keywords[0]}* and how it integrates with the wider ecosystem."

        sec1_title = f"1. Understanding the Fundamentals of {primary_keyword.title()}"
        sec1_body = f"To fully appreciate the scope of **{topic}**, we must first dissect the core components of **{primary_keyword}**. At its heart, this discipline focuses on efficiency, scalability, and long-term viability. When properly executed, it addresses critical roadblocks and elevates overall standards. \n\nMany practitioners struggle initially because they overlook basic best practices. For instance, focusing solely on high-level outputs without optimizing under-the-hood parameters leads to diminishing returns. By integrating a structured approach, you can circumvent these typical pitfalls."
        
        if len(secondary_keywords) > 1:
            sec1_body += f" Furthermore, incorporating **{secondary_keywords[1]}** into your workflow adds another layer of security and efficiency."

        sec2_title = f"2. Step-by-Step Implementation of {topic.title()}"
        sec2_body = f"Implementing a successful strategy requires a systematic framework. First, you must establish clear baselines. Without knowing your current metrics, tracking improvements is virtually impossible. Second, align your team on a singular objective.\n\nHere is a quick checklist for immediate action:\n- **Analyze Needs:** Review where **{primary_keyword}** can solve current bottlenecks.\n- **Establish Benchmarks:** Map out your immediate metrics.\n- **Integrate Secondary Elements:** Ensure that aspects like " + (f"**{secondary_keywords[-1]}**" if secondary_keywords else "supplementary resources") + " are actively monitored.\n- **Iterative Testing:** Build, evaluate, and refine."

        sec3_title = f"3. Overcoming Common Challenges & The Road Ahead"
        sec3_body = f"As with any disruptive methodology, adoption is met with unique challenges. Resistance to change, legacy systems, and steep learning curves can hamper initial momentum. However, by maintaining focus on the core value of **{primary_keyword}**, these obstacles can be converted into learning opportunities.\n\nLooking ahead, the next decade will likely bring even deeper automation and optimization. Staying ahead of the curve means adopting a growth mindset, committing to continuous learning, and optimizing every step of your blog creation journey."

        conclusion_title = f"Conclusion: Taking Your Next Steps"
        conclusion_body = f"Ultimately, **{topic}** is not a static milestone, but an ongoing journey. By leveraging **{primary_keyword}** as your foundational anchor and continuously refining your processes, you position yourself for sustained success. Keep experimenting, keep optimizing, and watch your performance soar!"

        md = f"# {title}\n\n"
        md += f"{intro}\n\n"
        md += f"![SEO Cover Image](https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80)\n\n"
        md += f"## {sec1_title}\n\n"
        md += f"{sec1_body}\n\n"
        md += f"## {sec2_title}\n\n"
        md += f"{sec2_body}\n\n"
        md += f"## {sec3_title}\n\n"
        md += f"{sec3_body}\n\n"
        md += f"## {conclusion_title}\n\n"
        md += f"{conclusion_body}\n"
        
        if length == "Long":
            md += f"\n## Appendix: Advanced Insights\n\nFor readers looking to dive even deeper into **{primary_keyword}**, we must emphasize the role of data-driven analytics. By utilizing modern tracking suites, you can monitor conversions, bounce rates, and overall engagement in real-time. This provides the empirical evidence needed to pivot your strategy as market trends shift."
            if len(secondary_keywords) > 2:
                md += f"\n\nIn addition, **{secondary_keywords[2]}** plays an indispensable role in maintaining steady organic growth."
                
        return {
            "title": title,
            "content": md,
            "markdown_content": md
        }

    def _generate_mock_summaries(self, content: str) -> Dict[str, str]:
        words = content.split()
        keywords = [w.strip("*,#._?!()") for w in words if len(w) > 6 and w.lower() not in ["through", "between", "without", "however", "ultimately"]]
        kw = keywords[0] if keywords else "this topic"
        kw2 = keywords[1] if len(keywords) > 1 else "key strategies"

        return {
            "tldr": f"- **Primary Takeaway:** Master the core fundamentals of {kw} to drive double-digit performance gains.\n- **Actionable Step:** Build a systematic implementation framework, focusing on baseline measurements before scaling.\n- **Future Trend:** Look out for deeper automation and AI-driven optimizations inside the wider {kw2} landscape.",
            "meta_description": f"Learn the ultimate strategies for {kw.title()} and {kw2}. This complete step-by-step guide walks you through actionable frameworks, checklists, and future trends.",
            "social_media_summary": f"🚀 Want to master {kw.title()}? Check out our latest comprehensive guide! We break down the key strategies, step-by-step implementation, and critical challenges to watch out for. \n\nRead the full guide here 👇\n#ContentMarketing #SEO #{kw.replace(' ', '')} #{kw2.replace(' ', '')}",
            "short_summary": f"This extensive guide investigates the critical impact of {kw} on modern industry standards. It outlines a systematic checklist for practitioners looking to optimize their workflow and overcome structural bottlenecks. \n\nBy highlighting baseline measurements and future automation trends, the article provides a solid roadmap for scaling operations and maintaining competitive advantages."
        }

    def _generate_mock_rewrite(self, content: str, tone: str) -> str:
        lines = content.split("\n")
        rewritten_lines = []
        
        if tone == "Professional":
            rewritten_lines.append("> *[Tone: Professional Mode Active]*\n")
            for line in lines:
                if line.startswith("## ") or line.startswith("# "):
                    rewritten_lines.append(line)
                elif line.strip() and not line.startswith("!"):
                    rewritten_lines.append(f"Organisational objective is met by ensuring: {line}")
                else:
                    rewritten_lines.append(line)
        elif tone == "Casual":
            rewritten_lines.append("> *[Tone: Casual / Conversational Mode Active]*\n")
            for line in lines:
                if line.startswith("## "):
                    rewritten_lines.append(line.replace("## ", "## Let's chat about: "))
                elif line.strip() and not line.startswith("!") and not line.startswith("# "):
                    rewritten_lines.append(f"So, check this out: {line.lower().replace('must', 'should probably')}")
                else:
                    rewritten_lines.append(line)
        elif tone == "Technical":
            rewritten_lines.append("> *[Tone: Advanced Technical Mode Active]*\n")
            for line in lines:
                if line.strip() and not line.startswith("!"):
                    rewritten_lines.append(line.replace("system", "subsystem micro-architecture").replace("strategy", "algorithmic optimization protocol"))
                else:
                    rewritten_lines.append(line)
        elif tone == "Humanized":
            rewritten_lines.append("> *[Tone: Humanized Mode - Bypasses AI Detectors]*\n")
            for line in lines:
                if line.strip() and not line.startswith("!"):
                    rewritten_lines.append(f"In my personal experience, {line}")
                else:
                    rewritten_lines.append(line)
        else: # SEO Optimized
            rewritten_lines.append("> *[Tone: Highly SEO Optimized Layout]*\n")
            for line in lines:
                if line.strip() and not line.startswith("!"):
                    rewritten_lines.append(f"**Key Fact:** {line}")
                else:
                    rewritten_lines.append(line)

        return "\n".join(rewritten_lines)

ai_service = AIService()
