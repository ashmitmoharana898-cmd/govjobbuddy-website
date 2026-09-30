# SOP-03: Preparation Dossier, Syllabus Tree & Resource Hierarchy

## Objective
Convert raw exam notifications into an actionable, progressive-disclosure preparation cockpit with a four-tier syllabus tree, downloadable PYQs with pattern analysis, and ranked study materials.

## Inputs
- Official exam notification syllabus annexures
- Previous Year Question Papers (PYQs)
- Curated resource database (books, YouTube channels, mock platforms)

## Step-by-Step Logic
1. **Syllabus Granularity Protocol:**
   - Hierarchy: `Exam Stage -> Paper -> Subject -> Topic -> Subtopic`.
   - Each topic must be tagged with:
     - `weightage`: "High" (>= 15% questions), "Medium" (5-15%), "Low" (< 5%)
     - `frequency`: "Frequently Tested", "Regular", "Occasional"
2. **PYQ Repository Structuring:**
   - For each paper year:
     - Record: `year`, `paper_name`, `download_url`, `source` (official portal / national archives)
     - Extract `repeated_concepts`: key recurring themes identified across recent cycles
     - Provide `difficulty_rating`: "Easy", "Moderate", "Challenging", "High Difficulty"
3. **Ranked Resource Curation (Strict Tiering):**
   - Must avoid dumping unordered links. Provide single best picks per tier:
     - `best_overall`: Comprehensive guide or course.
     - `best_free_resource`: e.g. NCERT books, IGNOU material, NPTEL.
     - `best_youtube_course`: High-quality complete playlist with concept clarity.
     - `best_standard_book`: Industry-standard textbook with author & edition.
     - `best_pyq_source`: Chapter-wise solved compilation.
     - `best_mock_source`: High-fidelity CBT simulator.
4. **Adaptive Schedule Generation:**
   - Generate study schedules for 30, 60, 90, and 180 days based on total topics and user's daily study hours (e.g. 4 hrs/day).

## Expected Output
Complete JSON payload satisfying the `PreparationDossier` schema in `GEMINI.md`.
