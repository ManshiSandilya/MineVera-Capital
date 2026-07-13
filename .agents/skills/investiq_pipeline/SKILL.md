---
name: investiq_pipeline
description: Guides development, debugging, and modifications of the InvestiQ multi-agent investment analysis pipeline.
---

# InvestiQ Pipeline Development & Maintenance

This skill provides reference guides, architecture maps, and patterns for modifying, debugging, or extending the InvestiQ multi-agent investment analysis graph.

## Graph State Reference
All nodes interact with the shared `StateGraph` state defined in [state.js](file:///d:/Ai_Model/server/src/graph/state.js). When adding or editing nodes, adhere to these schema fields:

* `companyName` (String): Input query representing the target company.
* `persona` (String): Input persona (`conservative` | `growth` | `esg`).
* `researchData` (Object): Container for structured search results (`news`, `financials`, `general`, `redFlagsSearch`).
* `companySnapshot` (Object): Parsed metadata representing the profile of the company.
* `bullCase` (Object): Positives list with citations and strength ratings.
* `bearCase` (Object): Negatives list with citations and strength ratings.
* `redFlags` (Object): Downside compliance risks (litigation, compliance, etc.).
* `verdict` (Object): Final synthesized verdict and confidence.
* `critique` (Object): Revised confidence score and adjustment details.
* `sources` (Array): Accumulated source URLs and metadata using a deduplication reducer.
* `errors` (Array): Accumulated pipeline error messages.

---

## Modifying Graph Nodes
The sequence of execution is configured in [pipeline.js](file:///d:/Ai_Model/server/src/graph/pipeline.js) and flows as follows:
`START` → `research` → `company_snapshot` → `bull_agent` → `bear_agent` → `red_flag` → `judge` → `self_critique` → `END`.

### Code Reference
Each node is located under [server/src/graph/nodes/](file:///d:/Ai_Model/server/src/graph/nodes/):
* **Research**: [research.js](file:///d:/Ai_Model/server/src/graph/nodes/research.js) (external calls to Tavily)
* **Metadata Snapshot**: [snapshot.js](file:///d:/Ai_Model/server/src/graph/nodes/snapshot.js)
* **Bull Case**: [bull.js](file:///d:/Ai_Model/server/src/graph/nodes/bull.js)
* **Bear Case**: [bear.js](file:///d:/Ai_Model/server/src/graph/nodes/bear.js)
* **Red Flags**: [redFlag.js](file:///d:/Ai_Model/server/src/graph/nodes/redFlag.js)
* **Judge/Verdict**: [judge.js](file:///d:/Ai_Model/server/src/graph/nodes/judge.js)
* **Self-Critique**: [selfCritique.js](file:///d:/Ai_Model/server/src/graph/nodes/selfCritique.js)

### Creating/Adding a New Node
1. Create your node file in [server/src/graph/nodes/](file:///d:/Ai_Model/server/src/graph/nodes/).
2. Define the handler function accepting the state:
   ```javascript
   export async function myNewNode(state) {
     const { companyName } = state;
     // business logic here
     return { myOutputField: data }; // state update
   }
   ```
3. Register the node in [pipeline.js](file:///d:/Ai_Model/server/src/graph/pipeline.js) via `.addNode("my_node", myNewNode)`.
4. Connect the node into the pipeline flow using `.addEdge()`.
5. Map the node event outcomes in [server/src/routes/analyze.js](file:///d:/Ai_Model/server/src/routes/analyze.js) to stream progress updates down to the frontend.

---

## Working with the LLM Layer
The pipeline queries Gemini models through `@langchain/google-genai` defined in [llm.js](file:///d:/Ai_Model/server/src/services/llm.js).

* **JSON Extraction**: The LLM prompts explicitly request structured JSON. The `callLLM` helper extracts JSON from markdown fence blocks or brace brackets automatically.
* **Rate Limit Handling**: Free-tier Google API has rate limits (10-15 RPM). To prevent rate limit failures (HTTP 429), `callLLM` spaces calls out by at least `MIN_LLM_INTERVAL_MS` (default 1500ms) and uses exponential backoff retries.
* **Model Fallbacks**: If the primary model `gemini-2.5-flash` fails or gets rate limited, the wrapper automatically falls back sequentially to `gemini-1.5` and then `gemini-1.0`.

---

## Local Verification & Debugging

### Running the API Server
Ensure the required environment variables are set in the `.env` file, then run:
```bash
cd server
npm start
```

### Testing a Single Node
You can run any node in isolation using the step-by-step debug endpoint:
* **Route**: `POST http://localhost:3001/api/analyze/debug-node`
* **Body Payload**:
  ```json
  {
    "node": "judge",
    "companyName": "Tesla",
    "persona": "conservative",
    "state": {
      "bullCase": { "arguments": [] },
      "bearCase": { "arguments": [] },
      "redFlags": { "flags": [] }
    }
  }
  ```
