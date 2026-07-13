# InvestiQ — AI Investment Research Agent

A full-stack, multi-agent investment analysis pipeline that researches any company in real time via web search, conducts parallel bull/bear debates, identifies downside red flags, and synthesizes an investment verdict (Invest / Pass / Watch) with self-critique adjustments and full source citations.

This application is built using **React** (frontend), **Express/Node.js** (backend), and **LangGraph.js StateGraph** (AI orchestration).

## 🚀 Live Deployment

* **Frontend App (Netlify):** [https://enchanting-syrniki-04e1ed.netlify.app/](https://enchanting-syrniki-04e1ed.netlify.app/)
* **Backend API (Render):** [https://minevera-capital.onrender.com/](https://minevera-capital.onrender.com/)
* **Backend Health Check:** [https://minevera-capital.onrender.com/api/health](https://minevera-capital.onrender.com/api/health)

---

## Architecture Diagram

```mermaid
graph TD
    START["🚀 START"] --> research["📊 Research Node"]
    research --> red_flag["🚩 Red-Flag Detection"]
    research --> bull["📈 Bull Agent"]
    research --> bear["📉 Bear Agent"]
    red_flag --> judge["⚖️ Judge / Synthesis"]
    bull --> judge
    bear --> judge
    judge --> self_critique["🔍 Self-Critique"]
    self_critique --> END["✅ END"]

    style research fill:#1a365d,stroke:#3182ce,color:#fff
    style red_flag fill:#742a2a,stroke:#e53e3e,color:#fff
    style bull fill:#22543d,stroke:#38a169,color:#fff
    style bear fill:#742a2a,stroke:#e53e3e,color:#fff
    style judge fill:#553c9a,stroke:#805ad5,color:#fff
    style self_critique fill:#744210,stroke:#d69e2e,color:#fff
```

---

## How It Works

### The Multi-Agent Design
Instead of using a single large language model call with a bloated prompt (which leads to high hallucinations, bias, and superficial analysis), InvestiQ models the analysis after a professional investment team's debate process:
1. **The Researcher** (`researchNode`): Gathers raw, real-time news and financial details using the Tavily Search API. This grounds all subsequent steps in real-world facts and prevents hallucination.
2. **The Red-Flag Inspector** (`redFlagNode`): A dedicated compliance pass that specifically searches for lawsuits, controversies, regulatory fines, and cash burn metrics. Keeping this structurally separate prevents high-risk red flags from being buried in a generic positive analysis.
3. **The Bull Agent** (`bullNode`): A biased advocate tasked with building the strongest possible case *for* investing using the gathered research, complete with inline citations.
4. **The Bear Agent** (`bearNode`): A parallel advocate tasked with building the strongest case *against* investing.
5. **The Judge** (`judgeNode`): An independent synthesizer that reviews the bull/bear debates and red flags, weighs them against the user's chosen **Investor Persona**, and issues an investment verdict.
6. **The Self-Critique Node** (`selfCritiqueNode`): Acts as a devil's advocate to critique the Judge's verdict, identify potential blind spots, and adjust the confidence score downward if critical risks were underestimated.

### Parameterized Investor Personas
The persona selected by the user influences how the Judge node weighs information:
- **🛡️ Conservative**: Weights risk factors twice as heavily, requires high confidence for an "Invest" verdict, and defaults to "Pass" when in doubt.
- **🚀 Growth**: Prioritizes TAM (Total Addressable Market) expansion and disruption, tolerating higher risk or current losses for scale.
- **🌱 ESG Focus**: Heavily penalizes companies with environmental, social, or governance violations, even if they are financially stellar.

### Real-Time SSE Streaming
The graph state is streamed from the backend to the frontend using **Server-Sent Events (SSE)**. As each node starts and finishes execution inside the LangGraph StateGraph, an event is sent to the client. This drives the interactive pipeline stepper in the UI with actual agent updates, rather than a faked progress bar.

---

## Key Decisions & Trade-Offs

- **Model Choice (Claude 3.5 Sonnet)**: We selected `claude-sonnet-4-20250514` via `@langchain/anthropic` because of its superior reasoning capability, code syntax execution, and highly structured JSON formatting reliability.
- **Tavily over Raw Scraping**: Tavily Search was chosen because it handles anti-scraping blocks, JavaScript rendering, search ranking, and semantic snippet formatting out of the box, ensuring faster, more reliable retrievals.
- **Local Storage for Query History**: Local browser storage was selected for saving query history to keep the build lightweight and eliminate server database complexity while still offering fully functional history recall.

---

## How to Run It

### 1. Requirements
Ensure you have [Node.js](https://nodejs.org/) (v18+) installed.

### 2. Setup Environment Variables
1. Navigate to the `server` directory.
2. Copy `.env.example` to `.env`.
3. Add your Anthropic and Tavily API keys:
   ```env
   ANTHROPIC_API_KEY=your_claude_api_key_here
   TAVILY_API_KEY=your_tavily_api_key_here
   PORT=3001
   ```

### 3. Run the Backend
```bash
cd server
npm install
npm start
```
The server will start on `http://localhost:3001`. You can test health by visiting `http://localhost:3001/api/health`.

### 4. Run the Frontend
```bash
cd client
npm install
npm run dev
```
The React frontend will be available at `http://localhost:5173`.

---

## Example Runs & Test Cases

1. **Stable / Public Company (e.g. NVIDIA)**:
   - *Expected Verdict*: **Invest** or **Watch** (depending on valuation concerns).
   - *Reasoning*: High positive growth, strong AI market share, balanced by valuation risk.
2. **Risky / Controversial Company (e.g. WeWork)**:
   - *Expected Verdict*: **Pass**.
   - *Reasoning*: Red Flag detection flags bankruptcy filings, lease renegotiations, and high cash burn.
3. **Obscure / Ambiguous Name (e.g. "asdfghjkl")**:
   - *Expected Verdict*: **Watch** (with low confidence).
   - *Reasoning*: Triggering the graceful fallback for insufficient information, outputting "insufficient public information to make a confident call".

---

## What We'd Improve With More Time

1. **Direct Document Upload**: Allow users to drag and drop SEC 10-K filings, earnings call transcripts, or pitch decks to run RAG (Retrieval-Augmented Generation) directly over internal company files.
2. **Competitor Benchmarking**: Add a node to find 2-3 key competitors and generate a comparative financial metrics table (P/E ratios, revenue growth, profit margins).
3. **Agent Backtesting**: Build a system that reviews past agent verdicts against actual stock performance 6-12 months later to automatically tune the prompts and weights of the Judge node.
