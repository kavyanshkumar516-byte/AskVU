# AskVU - Vikrant University Gwalior RAG Assistant

A Gemini-inspired Next.js (JavaScript + CSS) frontend for Vikrant University, Gwalior's Retrieval-Augmented Generation (RAG) project.

## Features
- **Gemini-like UI & Theme**: Clean dark/light mode toggle, collapsible sidebar, smooth animations, and responsive design.
- **3 AI Models**:
  - **VU Nexus**: Deep reasoning & complex academic/research queries.
  - **VU Core**: Balanced everyday campus & syllabus assistant.
  - **VU Flash**: Ultra-fast answers for notices, timetables, and quick facts.
- **RAG Ready**: Includes a built-in Next.js API route (`/api/chat`) that you can easily connect to your Python/LangChain/Vector DB backend.
- **Source Citations**: Displays retrieved university document citations under each assistant response.

## Getting Started in VS Code
1. Extract this ZIP file and open the `askvu-rag-frontend` folder in **VS Code**.
2. Open the integrated terminal (`Ctrl + ~` or `Cmd + ~`).
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Connecting Your RAG Backend
Open `src/app/api/chat/route.js` and replace the mock response logic with a `fetch()` call to your RAG backend (e.g., FastAPI, Express, or LangChain endpoint).
