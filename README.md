# **🛡️ AI-Powered Phishing SOC Pipeline**

An automated Cyber Threat Intelligence (CTI) pipeline that ingests raw email data, orchestrates a Large Language Model (LLM) for semantic threat analysis, and pushes structured risk assessments into a centralized Security Operations Center (SOC) dashboard.

## **📝 Overview**

As phishing attacks become more sophisticated, manual triage by SOC analysts is prone to fatigue and delays. This project solves that bottleneck by using AI agentic automation to instantly act as a Level 1 SOC Analyst. The pipeline extracts Indicators of Compromise (IoCs), analyzes social engineering tactics using an LLM, and categorizes the threat level in real-time.

### **✨ Key Features**

* **High-Volume Ingestion:** Capable of processing large datasets (80,000+ rows) without memory crashes.  
* **Automated IoC Extraction:** Uses JavaScript and Regex to automatically rip, clean, and deduplicate URLs from raw email bodies.  
* **LLM Cognitive Layer:** Integrates the Groq API (Llama 3\) with strict system prompt constraints to dynamically assess threat levels.  
* **Structured Data Output:** Parses raw LLM text into clean JSON arrays for database integration.  
* **Live Dashboarding:** Pushes fully analyzed, color-coded incidents directly into an Airtable database for human review.

## **🏗️ System Architecture**

![System Architecture](images/workflow-architecture.png)

*Figure 1: Complete n8n orchestration pipeline from file ingestion to Airtable output.*

### **Technology Stack**

* **Orchestration:** n8n (Self-hosted via Docker)  
* **Cognitive Engine:** Groq API (Model: llama3-8b-8192)  
* **Data Parsing:** Custom JavaScript (Node.js) & Regex  
* **Database / Dashboard:** Airtable Platform

## **⚙️ Detailed Module Breakdown**

### **Phase 1: Data Ingestion & Normalization**

The pipeline begins by securely accessing local storage to ingest raw email dumps sourced from the [Kaggle Phishing Email Dataset](https://www.kaggle.com/datasets/naserabdullahalam/phishing-email-dataset).

* **Module 1A (File Access):** Uses n8n's Read/Write Files from Disk node mapped to a local Docker volume (/home/node/.n8n-files) to ingest a 107MB CSV file containing over 82,000 raw phishing and benign emails.  
* **Module 1B (Data Extraction):** Utilizes the Extract from File node to parse the CSV format. To manage memory and avoid pipeline crashes, testing logic was implemented to process batches sequentially rather than overloading the runtime environment.

![Phase 1 Data Extraction](images/phase1-extraction.png)

### **Phase 2: IoC (Indicator of Compromise) Extraction**

Raw email bodies are messy and contain unstructured data. Before sending data to the LLM, the pipeline sanitizes the text and extracts actionable intelligence.

* **Module 2A (Regex Processing):** A custom JavaScript Code node processes each email item dynamically (Run Once for Each Item). It applies Regular Expressions (/https?:\\/\\/\[^\\s\<\>"\]+|www\\.\[^\\s\<\>"\]+/g) to locate all URLs embedded in the text.  
* **Module 2B (Sanitization):** The script strips trailing punctuation \[.,;:()\\\[\\\]{}\]+$ from the URLs to ensure clean link formatting, removes duplicates using a JavaScript Set, and counts the total number of unique links to generate an ioc\_count metric.

![Phase 2 IoC Extraction](images/phase2-ioc-extraction.png)

### **Phase 3: AI Cognitive Layer & Parsing**

This phase replaces the manual review process. It uses an advanced LLM chain to "read" the email and evaluate its intent.

* **Module 3A (LLM Orchestration):** A Basic LLM Chain node is powered by the Groq API utilizing Llama-3.  
* **Module 3B (Prompt Engineering):** A strict System Prompt confines the LLM to outputting only three distinct structural markers without conversational filler:  
  ASSESSMENT: \<2-3 sentence analysis\>  
  TACTICS: \<comma-separated list\>  
  RISK: \<Low/Medium/High\>

* **Module 3C (Output Parsing):** Because LLMs natively output single blocks of text, a secondary JavaScript node uses regex capture groups (e.g., llmResponse.match(/ASSESSMENT:\\s\*(.\*)/i)) to slice the AI's response into discrete JSON keys (llm\_assessment, llm\_tactics, risk\_score) while bridging the original sender/subject data from Phase 2\.

![Phase 3 AI Cognitive Layer](images/phase3-llm-chain.png)

### **Phase 4: SOC Dashboard Integration**

The final JSON payload is mapped and routed to a live database for the security team.

* **Module 4A (API Authentication):** Connects to Airtable using a scoped Personal Access Token (PAT).  
* **Module 4B (Schema Mapping):** The Airtable node is configured with a Create Record operation. Dynamic expressions (e.g., {{ $json.risk\_score }}) map the parsed JSON outputs to their respective Airtable columns, seamlessly translating the raw data into a structured UI with color-coded risk tags.

![Phase 4 SOC Dashboard](images/phase4-airtable-dashboard.png)

*Figure 2: The automated SOC dashboard populating in real-time.*

## **🚀 How to Run Locally**

1. **Clone the repository:**  
   git clone https://github.com/yourusername/phishing-soc-pipeline.git

2. **Spin up n8n via Docker:**  
   docker run \-it \--rm \--name n8n \-p 5678:5678 \-v "/path/to/your/project:/home/node/.n8n-files" n8nio/n8n

3. **Import the Workflow:**  
   * Open http://localhost:5678.  
   * Click Import from File and select the workflow.json included in this repository.  
4. **Configure API Credentials:**  
   * **Groq:** Add your Groq API key to the OpenAI Chat Model node (Change Base URL to https://api.groq.com/openai/v1).  
   * **Airtable:** Add your Personal Access Token (PAT) to the Airtable node and select your specific Base/Table.