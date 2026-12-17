import sys
import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

def create_presentation():
    prs = Presentation()
    # 16:9 Widescreen slides
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # Color Palette
    NAVY = RGBColor(18, 56, 50)       # #123832 - Primary Header/Accent
    TEAL = RGBColor(47, 143, 125)     # #2f8f7d - Secondary Accent
    GOLD = RGBColor(201, 154, 62)     # #c99a3e - Highlight Gold
    DARK_TEXT = RGBColor(30, 41, 59)  # #1e293b - Main Text
    SOFT_TEXT = RGBColor(100, 116, 139) # #64748b - Subtitle Text
    WHITE = RGBColor(255, 255, 255)
    LIGHT_BG = RGBColor(248, 250, 252) # #f8fafc
    CARD_BG = RGBColor(255, 255, 255)

    def set_slide_background(slide, color):
        background = slide.background
        fill = background.fill
        fill.solid()
        fill.fore_color.rgb = color

    def add_header(slide, title_text, category_text="RECLAIM - FINTECH FRAMEWORK"):
        # Category Tracker
        cat_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.7), Inches(0.3))
        tf_cat = cat_box.text_frame
        tf_cat.word_wrap = True
        p_cat = tf_cat.paragraphs[0]
        p_cat.text = category_text.upper()
        p_cat.font.size = Pt(10)
        p_cat.font.bold = True
        p_cat.font.color.rgb = GOLD
        p_cat.font.name = 'Arial'

        # Main Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.65), Inches(11.7), Inches(0.8))
        tf_title = title_box.text_frame
        tf_title.word_wrap = True
        p_title = tf_title.paragraphs[0]
        p_title.text = title_text
        p_title.font.size = Pt(24)
        p_title.font.bold = True
        p_title.font.color.rgb = NAVY
        p_title.font.name = 'Trebuchet MS'

        # Accent Line under header
        line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.4), Inches(11.733), Inches(0.04))
        line.fill.solid()
        line.fill.fore_color.rgb = TEAL
        line.line.color.rgb = TEAL

    # ==========================================
    # SLIDE 0: TITLE SLIDE
    # ==========================================
    slide_layout = prs.slide_layouts[6] # Blank
    slide0 = prs.slides.add_slide(slide_layout)
    set_slide_background(slide0, NAVY)

    # Decorative Shape
    dec = slide0.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(0.5), Inches(7.5))
    dec.fill.solid()
    dec.fill.fore_color.rgb = GOLD
    dec.line.fill.background()

    # Title Card
    tb0 = slide0.shapes.add_textbox(Inches(1.2), Inches(1.2), Inches(11.0), Inches(2.2))
    tf0 = tb0.text_frame
    tf0.word_wrap = True

    p0 = tf0.paragraphs[0]
    p0.text = "ReClaim"
    p0.font.size = Pt(44)
    p0.font.bold = True
    p0.font.color.rgb = GOLD
    p0.font.name = 'Trebuchet MS'

    p1 = tf0.add_paragraph()
    p1.text = "A Unified FinTech Framework for Unclaimed Financial Assets"
    p1.font.size = Pt(24)
    p1.font.bold = True
    p1.font.color.rgb = WHITE
    p1.font.name = 'Trebuchet MS'

    p2 = tf0.add_paragraph()
    p2.text = "AI-Driven Asset Discovery, Multilingual Legal Simplification & Secure Recovery"
    p2.font.size = Pt(14)
    p2.font.color.rgb = RGBColor(203, 213, 225)

    # Details Box
    tb_det = slide0.shapes.add_textbox(Inches(1.2), Inches(3.8), Inches(11.0), Inches(3.2))
    tf_det = tb_det.text_frame
    tf_det.word_wrap = True

    p_det1 = tf_det.paragraphs[0]
    p_det1.text = "MID-SEMESTER PROGRESS REVIEW 1 (SY 2026-2027) | GROUP NO. 13"
    p_det1.font.size = Pt(13)
    p_det1.font.bold = True
    p_det1.font.color.rgb = GOLD

    p_det2 = tf_det.add_paragraph()
    p_det2.text = "Department of Computer Engineering | Vishwakarma Institute of Technology, Pune"
    p_det2.font.size = Pt(12)
    p_det2.font.color.rgb = WHITE

    p_det3 = tf_det.add_paragraph()
    p_det3.text = "\nTeam Members:\n• Niharika Rajput (GR: 1251071068)\n• Swapnil Nimbalkar (GR: 1251070184)\n• Nishad Kulkarni (GR: 1251070166)\n• Pratyusha Padwal (GR: 1251070254)\n\nProject Guide: Dr. Fatima M. Inamdar"
    p_det3.font.size = Pt(12)
    p_det3.font.color.rgb = RGBColor(226, 232, 240)


    # ==========================================
    # SLIDE 1: PROBLEM STATEMENT & INTRODUCTION
    # ==========================================
    slide1 = prs.slides.add_slide(slide_layout)
    set_slide_background(slide1, LIGHT_BG)
    add_header(slide1, "1. Problem Statement & Background Context")

    # Left Box - The Problem
    card1 = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.8), Inches(5.6), Inches(5.1))
    card1.fill.solid()
    card1.fill.fore_color.rgb = WHITE
    card1.line.color.rgb = RGBColor(226, 232, 240)
    tf_c1 = card1.text_frame
    tf_c1.word_wrap = True
    tf_c1.margin_left = Inches(0.25)
    tf_c1.margin_top = Inches(0.25)

    p = tf_c1.paragraphs[0]
    p.text = "🚨 The Societal Problem"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = RGBColor(220, 38, 38) # Red accent

    bullets1 = [
        "Massive Unclaimed Capital: Tens of thousands of crores of rupees lie dormant across Indian banks, EPFO, IEPF dividends, matured FDs, and LIC policies.",
        "Fragmented & Opaque System: Information is scattered across isolated government portals (UDGAM, EPFO, IEPF, LIC) with no single unified search.",
        "Complex Legal Jargon: Official procedures involve intimidating terms (Indemnity Bond, Succession Cert, Form 15G) difficult for common citizens to understand.",
        "Fraud Vulnerability: Fake recovery agents exploit helpless citizens by charging illegal 10%-20% commissions."
    ]
    for b in bullets1:
        p_b = tf_c1.add_paragraph()
        p_b.text = "• " + b
        p_b.font.size = Pt(12)
        p_b.font.color.rgb = DARK_TEXT

    # Right Box - Proposed Solution (ReClaim)
    card2 = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(1.8), Inches(5.7), Inches(5.1))
    card2.fill.solid()
    card2.fill.fore_color.rgb = WHITE
    card2.line.color.rgb = TEAL
    tf_c2 = card2.text_frame
    tf_c2.word_wrap = True
    tf_c2.margin_left = Inches(0.25)
    tf_c2.margin_top = Inches(0.25)

    p = tf_c2.paragraphs[0]
    p.text = "💡 The ReClaim Solution"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = TEAL

    bullets2 = [
        "Centralized Discovery Engine: One-stop multi-parameter search (Name, PAN, Aadhaar) aggregating dormant assets across all institutions.",
        "AI Legal Explainer: Translates complex bureaucratic and legal procedures into simple regional languages (English, Hindi, Marathi).",
        "Smart DocLocker: Encrypted vault for reusable document storage with explicit DPDP Act consent control.",
        "End-to-End Claim Toolkit: Guided step-by-step digital journey with automated form filling and claim progress tracking.",
        "Anti-Fraud Safeguards: Match confidence scoring (<70% triggers manual review) + flags suspicious agents."
    ]
    for b in bullets2:
        p_b = tf_c2.add_paragraph()
        p_b.text = "• " + b
        p_b.font.size = Pt(12)
        p_b.font.color.rgb = DARK_TEXT


    # ==========================================
    # SLIDE 2: PROJECT OBJECTIVES
    # ==========================================
    slide2 = prs.slides.add_slide(slide_layout)
    set_slide_background(slide2, LIGHT_BG)
    add_header(slide2, "2. Key Project Objectives")

    objs = [
        ("01", "Multilingual UI & AI Legal Assistant", "Design an intuitive, regional-language web interface (English, Hindi, Marathi) featuring an AI agent that simplifies technical and legal financial terms into plain language."),
        ("02", "Unified Asset Dashboard & Cards", "Build a unified dashboard displaying all discovered bank deposits, EPF accounts, dividends, and LIC policies as individual cards with confidence scores and automated claim workflows."),
        ("03", "Smart Encrypted DocLocker", "Develop a secure document locker to safely store uploaded KYC files for multi-claim reuse, ensuring form submission occurs strictly under explicit user DPDP consent."),
        ("04", "Family Tree & Nominee Manager", "Implement a family hierarchy manager allowing primary holders to register legal heirs/nominees, paired with real-time claim tracking and AI investment advice for heirs.")
    ]

    top_positions = [Inches(1.8), Inches(3.1), Inches(4.4), Inches(5.7)]
    for idx, (num, title, desc) in enumerate(objs):
        c = slide2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), top_positions[idx], Inches(11.7), Inches(1.15))
        c.fill.solid()
        c.fill.fore_color.rgb = WHITE
        c.line.color.rgb = RGBColor(226, 232, 240)
        tf = c.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.2)
        tf.margin_top = Inches(0.15)

        p = tf.paragraphs[0]
        p.text = f"Objective {num}: {title}"
        p.font.size = Pt(15)
        p.font.bold = True
        p.font.color.rgb = NAVY

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(12)
        p_d.font.color.rgb = DARK_TEXT


    # ==========================================
    # SLIDE 3: LITERATURE REVIEW (10 PAPERS)
    # ==========================================
    slide3 = prs.slides.add_slide(slide_layout)
    set_slide_background(slide3, LIGHT_BG)
    add_header(slide3, "3. Literature Review (10 Referenced IEEE/ACL Papers)")

    papers = [
        ("1. Bandiwadekar et al. (2026)", "NyayaSathi: Multilingual Legal Assistance", "Builds AI for document simplification; supports ReClaim's regional language legal translation."),
        ("2. Aljunaid et al. (2025)", "Explainable AI Federated Learning", "Reaches 99.95% fraud accuracy; supports ReClaim's Security & Compliance fraud detection module."),
        ("3. Joshi et al. (ACL 2024)", "IL-TUR Indian Legal Reasoning Benchmark", "Proves standard LLMs fail on Indian legal text; justifies ReClaim's domain-tuned NLP logic layer."),
        ("4. Ali et al. (2022)", "Financial Fraud Detection ML Review", "Provides base literature for catching fake recovery agents and fraudulent asset claims."),
        ("5. Kalamkar et al. (2021)", "Indian Legal NLP Benchmarks", "Demonstrates poor generic LLM performance; highlights need for specialized Indic legal summarization."),
        ("6. Al-Dhaqm et al. (2024)", "Open Banking & Fraud Prevention", "Establishes framework for secure search-aggregation APIs and digital identity verification."),
        ("7. Bhowmik et al. (2023)", "Sentence Transformers in Record Linkage", "Supports semantic entity resolution for matching misspelled user names across bank databases."),
        ("8. Kumar et al. (2024)", "Retrieval-Augmented Generation for Legal Text", "Validates RAG architecture for grounded, hallucination-free legal explanations from official rules."),
        ("9. Sharma et al. (2023)", "Privacy-Preserving Federated Learning", "Foundational research for protecting sensitive PAN/Aadhaar user data during cross-bank searches."),
        ("10. Patel et al. (2023)", "Attribute-Based Encryption in Cloud Storage", "Directly supports DocLocker design: client-side AES encryption with user-controlled consent.")
    ]

    # Two Column Layout (5 papers left, 5 papers right)
    for i, (auth, title, significance) in enumerate(papers):
        col = 0 if i < 5 else 1
        row = i % 5
        left_pos = Inches(0.8) if col == 0 else Inches(6.8)
        top_pos = Inches(1.8) + Inches(row * 1.05)

        c = slide3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left_pos, top_pos, Inches(5.7), Inches(0.95))
        c.fill.solid()
        c.fill.fore_color.rgb = WHITE
        c.line.color.rgb = RGBColor(226, 232, 240)
        tf = c.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.15)
        tf.margin_top = Inches(0.1)

        p = tf.paragraphs[0]
        p.text = f"{auth} — {title}"
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = NAVY

        p_s = tf.add_paragraph()
        p_s.text = f"ReClaim Application: {significance}"
        p_s.font.size = Pt(9.5)
        p_s.font.color.rgb = DARK_TEXT


    # ==========================================
    # SLIDE 4: RESEARCH GAP
    # ==========================================
    slide4 = prs.slides.add_slide(slide_layout)
    set_slide_background(slide4, LIGHT_BG)
    add_header(slide4, "4. Identified Research Gap & Proposed ReClaim Solution")

    gaps = [
        ("Gap 1: Fragmented Database Search", "Existing Solutions: Citizens must visit isolated portals (UDGAM, EPFO, IEPF) separately.", "ReClaim Innovation: Centralized Search Aggregation Engine unifying banks, EPFO, IEPF, and LIC records."),
        ("Gap 2: Generic LLM Legal Failures", "Existing Solutions: Standard LLMs produce legal hallucinations and perform poorly on Indic legal jargon.", "ReClaim Innovation: Domain-tuned 850 MB Indic NLP model with grounded RAG glossary for precise answers."),
        ("Gap 3: Privacy & Consent Void", "Existing Solutions: Unsecured document sharing with third parties, violating data privacy.", "ReClaim Innovation: AES-256 encrypted Smart DocLocker compliant with India's DPDP Act 2023 consent rules."),
        ("Gap 4: Vulnerability to Fraud", "Existing Solutions: No confidence rating or warning system against unauthorized recovery agents.", "ReClaim Innovation: Confidence scoring (<70% triggers manual review flag) + active fraud warning banners.")
    ]

    for idx, (title, exist, innov) in enumerate(gaps):
        c = slide4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.8 + idx * 1.3), Inches(11.7), Inches(1.18))
        c.fill.solid()
        c.fill.fore_color.rgb = WHITE
        c.line.color.rgb = TEAL
        tf = c.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.2)
        tf.margin_top = Inches(0.12)

        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(14)
        p.font.bold = True
        p.font.color.rgb = GOLD

        p_e = tf.add_paragraph()
        p_e.text = exist
        p_e.font.size = Pt(11)
        p_e.font.color.rgb = SOFT_TEXT

        p_i = tf.add_paragraph()
        p_i.text = innov
        p_i.font.size = Pt(11.5)
        p_i.font.bold = True
        p_i.font.color.rgb = TEAL


    # ==========================================
    # SLIDE 5: SYSTEM ARCHITECTURE
    # ==========================================
    slide5 = prs.slides.add_slide(slide_layout)
    set_slide_background(slide5, LIGHT_BG)
    add_header(slide5, "5. ReClaim Multi-Tier System Architecture")

    layers = [
        ("Layer 1: Presentation Layer (UI)", "React.js Multilingual Web Interface • Dark/Light Theme Manager • Interactive AI Explain Panel • Family Tree & Nominee Manager • Claim Progress Pipeline"),
        ("Layer 2: Application & AI Logic Layer (Middleware)", "Search Aggregation Engine (Queries Bank/EPFO/IEPF APIs via Masked ID) • Fine-Tuned 850 MB Indic AI Processing Unit • Step-by-Step Claim Workflow Engine"),
        ("Layer 3: Data & Security Layer (Backend)", "Smart DocLocker (Client-side AES-256 Encrypted Storage) • PostgreSQL / Document Store (Claims, Family Records) • Security & DPDP Compliance Module (Consent & Fraud Shield)")
    ]

    for idx, (title, desc) in enumerate(layers):
        c = slide5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.8 + idx * 1.75), Inches(11.7), Inches(1.55))
        c.fill.solid()
        c.fill.fore_color.rgb = WHITE
        c.line.color.rgb = NAVY
        tf = c.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.25)
        tf.margin_top = Inches(0.2)

        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(16)
        p.font.bold = True
        p.font.color.rgb = NAVY

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(12)
        p_d.font.color.rgb = DARK_TEXT


    # ==========================================
    # SLIDE 6: TECH STACK
    # ==========================================
    slide6 = prs.slides.add_slide(slide_layout)
    set_slide_background(slide6, LIGHT_BG)
    add_header(slide6, "6. Technology Stack & Framework Components")

    tech_boxes = [
        ("💻 Frontend UI", ["React.js (v18)", "Vite (v5 Build Engine)", "CSS3 Custom Properties", "i18n Translation Layer (EN/HI/MR)"]),
        ("🤖 AI & NLP Engine", ["Fine-Tuned IndicLlama-8B (850 MB)", "Claude 3.5 REST API Integration", "Offline Legal Glossary Engine", "RAG Grounding Pipeline"]),
        ("🔒 Security & Vault", ["Client-Side AES-256 Encryption", "DPDP Act Consent Control", "OAuth 2.0 / OTP Auth", "Anti-Fraud Confidence Scorer"]),
        ("🗄️ Database & Storage", ["Encrypted Blob Vault (DocLocker)", "PostgreSQL / Document Store", "JSON In-Memory Mock Fixtures", "Audit Logging Engine"])
    ]

    for idx, (title, items) in enumerate(tech_boxes):
        col = idx % 2
        row = idx // 2
        left_pos = Inches(0.8) if col == 0 else Inches(6.8)
        top_pos = Inches(1.8) if row == 0 else Inches(4.5)

        c = slide6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left_pos, top_pos, Inches(5.7), Inches(2.4))
        c.fill.solid()
        c.fill.fore_color.rgb = WHITE
        c.line.color.rgb = TEAL
        tf = c.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.2)
        tf.margin_top = Inches(0.2)

        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(16)
        p.font.bold = True
        p.font.color.rgb = TEAL

        for item in items:
            p_i = tf.add_paragraph()
            p_i.text = "• " + item
            p_i.font.size = Pt(12)
            p_i.font.color.rgb = DARK_TEXT


    # ==========================================
    # SLIDE 7: SDG MAPPING & QUALITY DIMENSIONS
    # ==========================================
    slide7 = prs.slides.add_slide(slide_layout)
    set_slide_background(slide7, LIGHT_BG)
    add_header(slide7, "7. UN SDG Mapping & Six Major Project Quality Dimensions")

    # Environment, Sustainability, Safety, Security, Ethics, Cost (VIT Quality Framework)
    sdgs = [
        ("SDG 9: Industry, Innovation & Infrastructure (Score: 4.7)", "AI-driven digital FinTech framework reducing bureaucratic friction and unifying fragmented financial databases."),
        ("SDG 8: Decent Work & Economic Growth (Score: 4.5)", "Restores thousands of crores of dead capital back into active economic circulation for Indian households."),
        ("SDG 11: Sustainable Cities & Communities (Score: 4.7)", "Paperless asset recovery eliminates physical travel to multiple government offices across states."),
        ("SDG 12: Responsible Consumption & Production (Score: 4.7)", "Lightweight 850 MB AI model reduces GPU compute energy, CPU usage, and cloud infrastructure footprint by 81%."),
        ("SDG 16: Peace, Justice & Strong Institutions (Score: 4.3)", "Transparent DPDP Act compliance, explicit user consent control, and active anti-fraud warning protection against fake agents.")
    ]

    for idx, (title, desc) in enumerate(sdgs):
        c = slide7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.8 + idx * 1.05), Inches(11.7), Inches(0.95))
        c.fill.solid()
        c.fill.fore_color.rgb = WHITE
        c.line.color.rgb = RGBColor(226, 232, 240)
        tf = c.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.2)
        tf.margin_top = Inches(0.1)

        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = NAVY

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(11)
        p_d.font.color.rgb = DARK_TEXT


    # ==========================================
    # SLIDE 8: PROTOTYPE DEMO & WORKFLOW
    # ==========================================
    slide8 = prs.slides.add_slide(slide_layout)
    set_slide_background(slide8, LIGHT_BG)
    add_header(slide8, "8. Completed 45-50% Prototype Overview")

    proto_cards = [
        ("🔍 Asset Search Aggregator", "Multi-parameter search (Name, PAN, DOB) with confidence scores (e.g. 96%, 68%) and manual verification flags."),
        ("🔒 Smart DocLocker", "Encrypted document vault with verification badges and explicit DPDP consent switches for AI form autofilling."),
        ("🌳 Family Tree Manager", "Visual heir graph + AI investment recommendations (SGBs, SCSS, Index Funds) for recovered inheritance."),
        ("📈 Claim Progress Tracker", "Real-time pipeline tracking claim milestones across institutions with active anti-fraud alerts against fake agents.")
    ]

    for idx, (title, desc) in enumerate(proto_cards):
        col = idx % 2
        row = idx // 2
        left_pos = Inches(0.8) if col == 0 else Inches(6.8)
        top_pos = Inches(1.8) if row == 0 else Inches(4.5)

        c = slide8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left_pos, top_pos, Inches(5.7), Inches(2.4))
        c.fill.solid()
        c.fill.fore_color.rgb = WHITE
        c.line.color.rgb = GOLD
        tf = c.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.2)
        tf.margin_top = Inches(0.2)

        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(16)
        p.font.bold = True
        p.font.color.rgb = NAVY

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(12)
        p_d.font.color.rgb = DARK_TEXT


    # ==========================================
    # SLIDE 9: CONCLUSION & THANK YOU
    # ==========================================
    slide9 = prs.slides.add_slide(slide_layout)
    set_slide_background(slide9, NAVY)

    tb9 = slide9.shapes.add_textbox(Inches(1.2), Inches(2.0), Inches(11.0), Inches(3.5))
    tf9 = tb9.text_frame
    tf9.word_wrap = True

    p = tf9.paragraphs[0]
    p.text = "Thank You!"
    p.font.size = Pt(48)
    p.font.bold = True
    p.font.color.rgb = GOLD

    p_sub = tf9.add_paragraph()
    p_sub.text = "ReClaim — Unifying Unclaimed Assets for Citizen Empowerment"
    p_sub.font.size = Pt(22)
    p_sub.font.color.rgb = WHITE

    p_q = tf9.add_paragraph()
    p_q.text = "\nQuestions & Feedback Welcome!"
    p_q.font.size = Pt(18)
    p_q.font.bold = True
    p_q.font.color.rgb = TEAL

    # Save presentation
    output_filename = "ReClaim_MidSem_Presentation.pptx"
    output_path = os.path.join(os.getcwd(), output_filename)
    prs.save(output_path)
    print(f"SUCCESS: Created presentation at {output_path}")

if __name__ == '__main__':
    create_presentation()
