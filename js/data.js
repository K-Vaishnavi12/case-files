/*
 * All editable site content lives here.
 * - Set a link to null to show a "placeholder" label instead of a link.
 * - Leetcode stats: set to null to show a placeholder instead.
 * - Optional skills: set confirmed: true only for skills you can back up.
 */
window.SITE = {
  profile: {
    name: "Katula Vaishnavi",
    email: "kvaishu0405@gmail.com",
    links: {
      github: "https://github.com/K-Vaishnavi12",
      leetcode: "https://leetcode.com/u/k-vaishnavi12/",
      linkedin: "https://www.linkedin.com/in/katula-vaishnavi-346a14338/",
      resume: "https://github.com/K-Vaishnavi12/resume/blob/main/Katula_Vaishnavi_Resume.pdf",
    },
  },

  leetcode: {
    solved: "130+",
    contestRating: "1552 (top ~32%)",
  },

  skills: [
    { group: "Languages", items: ["Python", "SQL", "JavaScript"] },
    { group: "Data engineering", items: ["PostgreSQL", "SQLite", "Parquet", "Airflow", "dbt"] },
    { group: "Applied AI", items: ["scikit-learn", "PyTorch", "Hugging Face", "FAISS", "LangChain", "RAGAS"] },
    { group: "Applications", items: ["Flask", "React", "Streamlit"] },
  ],

  optionalSkills: [
    { name: "C / C++", confirmed: false },
    { name: "Embedded programming", confirmed: false },
    { name: "Git", confirmed: false },
    { name: "Docker", confirmed: false },
    { name: "Jenkins", confirmed: false },
    { name: "Linux", confirmed: false },
    { name: "CI/CD", confirmed: false },
  ],

  cases: [
    {
      id: "cdc",
      label: "Data engineering",
      title: "The sync that must never double-count",
      project: "Mini CDC Pipeline",
      summary:
        "A database keeps changing, and the analytics copy has to follow it exactly, without re-copying everything or duplicating rows on a re-run.",
      problem:
        "Copying a whole database on every refresh is slow, and naive incremental syncs either miss changes or write the same change twice when a job is re-run.",
      approach:
        "Record every insert, update and delete as a change event, remember how far the last sync got, and prove the output matches the source instead of assuming it does.",
      implementation: [
        "A SQLite source with users and orders tables, plus a change log that captures each operation as a JSON payload with a timestamp.",
        "A sync step that reads only changes after the saved checkpoint and writes date-partitioned Parquet: change-event files and a current-state snapshot.",
        "Schema drift handling, so a column added to the source appears in the Parquet output without breaking the sync.",
        "A verification script that rebuilds each table from Parquet, compares it with the source, and prints PASS or FAIL.",
      ],
      result:
        "A second run right after a sync picks up zero changes, verification compares row counts per table and reports PASS, and pytest covers checkpointing, deletes and schema drift.",
      stack: ["Python", "SQLite", "Parquet", "pytest"],
      repo: "https://github.com/K-Vaishnavi12/olake-mini-cdc-pipeline",
      demo: null,
    },
    {
      id: "fakenews",
      label: "Software design · ML",
      title: "When 83% accuracy was the wrong answer",
      project: "FakeNewsAI",
      summary:
        "A news checker that pairs a text classifier with live news corroboration, and an honest evaluation that caught the model looking better than it was.",
      problem:
        "A single model score is easy to over-trust. A random train/test split let near-duplicate articles leak between sets, so the reported accuracy was inflated.",
      approach:
        "Treat the classifier as one signal, cross-check claims against live coverage, and re-evaluate the model with splits grouped by article.",
      implementation: [
        "A TF-IDF and Logistic Regression classifier with a training pipeline that saves the model with its evaluation metadata.",
        "A Flask API with a CORS allow-list, per-IP rate limits, input-size caps and parameter validation.",
        "A pipeline that fetches live news, scores corroboration and returns one JSON report, with thread-safe TTL caching.",
        "A React frontend, and pytest tests for the API, the pipeline and credibility scoring.",
      ],
      result:
        "Grouped 5-fold cross-validation gives about 67% accuracy against a 51% majority-class baseline, documented in the repo as the realistic figure instead of the leaky ~83%.",
      stack: ["Python", "scikit-learn", "Flask", "React", "pytest"],
      repo: "https://github.com/K-Vaishnavi12/FakeNewsAI",
      demo: null,
    },
    {
      id: "retail",
      label: "Data engineering · Data quality",
      title: "One source of truth for a retail chain",
      project: "Retail Data Warehouse",
      summary:
        "Daily CSV exports turned into a dimensional warehouse that tracks how customers and products change over time, with checks on every load.",
      problem:
        "Analysts needed daily sales KPIs, customer segments and product performance from raw CSV exports, plus a history of address and price changes that a simple overwrite would lose.",
      approach:
        "Layer the data from staging to a star schema to marts, keep history with SCD Type 2, and fail loudly when data quality breaks.",
      implementation: [
        "A PostgreSQL star schema with SCD Type 2 on the customer and product dimensions, using effective dates, a current flag and row hashes.",
        "Python extract and load steps orchestrated by Airflow with retries.",
        "dbt models that build pre-aggregated marts for BI.",
        "Automated data quality checks for null keys, duplicate primary keys, referential integrity and row-count reconciliation, plus tests for the ETL code.",
      ],
      result:
        "A layered warehouse that keeps the full change history for customers and products, with 10 automated data quality checks guarding each load.",
      stack: ["Python", "PostgreSQL", "Airflow", "dbt"],
      repo: "https://github.com/K-Vaishnavi12/retail-dwh",
      demo: null,
    },
    {
      id: "amazonqa",
      label: "Applied AI · Evaluation",
      title: "Does retrieval actually make answers better?",
      project: "AmazonQA-RAG",
      summary:
        "A product question-answering system that measures, rather than assumes, whether retrieval and fine-tuning improve the answers.",
      problem:
        "Base language models answer product questions confidently but not always faithfully, and the work had to fit free-tier, T4-class GPU hardware.",
      approach:
        "Compare three systems side by side, a base model, RAG with the base model, and RAG with a fine-tuned model, and score them with the same metrics.",
      implementation: [
        "QLoRA fine-tuning of an instruction LLM on Amazon Q&A data (4-bit NF4 with LoRA adapters).",
        "A retrieval pipeline with sentence-transformer embeddings, FAISS vector search and LangChain.",
        "RAGAS evaluation of faithfulness, answer relevancy, context precision and context recall.",
        "A Streamlit app with model switching and retrieved-context inspection, and unit, integration and smoke tests.",
      ],
      result:
        "A reproducible three-way benchmark with saved RAGAS results and comparison plots, and a demo where you can see the retrieved context behind each answer.",
      stack: ["Python", "PyTorch", "Hugging Face", "FAISS", "LangChain", "RAGAS", "Streamlit"],
      repo: "https://github.com/K-Vaishnavi12/QLORA",
      demo: null,
    },
    {
      id: "medicare",
      label: "Frontend · Responsible AI UX",
      title: "Helpful, but never a diagnosis",
      project: "MediCare AI Chatbot",
      summary:
        "A multilingual care-navigation chatbot that helps people find their way around a healthcare platform while staying clearly informational.",
      problem:
        "Health chatbots can drift into sounding like medical advice, and users may not all read the same language.",
      approach:
        "Scope the assistant to navigation questions, make the safety boundary visible in the interface, and keep it fully in the browser.",
      implementation: [
        "Answers about the platform, sample doctors, appointments, digital prescriptions and privacy.",
        "English, Hindi and Telugu interfaces.",
        "Clear informational-only messaging: no diagnosis and no prescriptions.",
        "Runs entirely in the browser and stores no patient data; every section is also published as plain HTML with a sitemap.",
      ],
      result: "A live public demo that anyone can open without logging in.",
      stack: ["JavaScript", "HTML", "CSS"],
      repo: "https://github.com/K-Vaishnavi12/medicare-ai-chatbot",
      demo: "https://k-vaishnavi12.github.io/medicare-ai-chatbot/",
    },
  ],
};
