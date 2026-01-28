## AI Code Review Assistant

An AI-powered code review assistant built with Next.js and the Vercel AI SDK. It takes your code and context as input, then generates structured reviews based on a JSON schema.

### Features

- **Schema-based reviews**: Responses are validated against a JSON schema defined in `src/lib/schema.json`.
- **Configurable prompts**: Review behavior and instructions are managed in `src/lib/prompts.ts`.
- **API endpoint**: Single `/api/review` route that accepts your code and returns a structured review.

---

## Prerequisites

- **Node.js**: 18+ (recommended: the same version Vercel/Next.js recommends).
- **Package manager**: `npm` (project uses `package-lock.json`), or adapt for `yarn`/`pnpm`.
- **OpenAI / compatible API key**: Exposed as an environment variable (see below).

---

## Setup

1. **Install dependencies**

```bash
cd /Users/davitgelovani/Desktop/AI\ Code\ Review\ Assistant/ai-code-review-assistant
npm install
```

2. **Create environment file**

Create a `.env.local` file in the project root:

```bash
OPENAI_API_KEY=your_api_key_here
```

If you are using a compatible provider (e.g. Vercel AI, other hosted models), also configure the corresponding base URL / model name according to how `src/app/api/review/route.ts` is implemented.

3. **Run the development server**

```bash
npm run dev
```

Then open `http://localhost:3000` in your browser.

---

## Usage

- **Web UI**:  
  Open the app in the browser, paste or upload your code, add any context or requirements, and submit. The app will call the `/api/review` endpoint and show a structured review response.

- **API (programmatic) usage**:  
  Send a POST request to `/api/review` with the expected payload (as defined in `src/lib/reviewSchema.ts`). For example:

```bash
curl -X POST http://localhost:3000/api/review \
  -H "Content-Type: application/json" \
  -d '{
    "code": "function add(a, b) { return a + b; }",
    "language": "javascript",
    "context": "Simple demo function"
  }'
```

The response will conform to the JSON schema in `src/lib/schema.json`.

---

## Model & Temperature Notes (Important)

- **Testing configuration**:  
  The current model and temperature settings in this project are intended for **testing and experimentation**, not for production. A relatively higher temperature might be used to see diverse outputs and to simplify local development.

- **Production recommendations**:
  - **Model**: For real-world, production-grade usage, you should configure a **stronger model**, ideally a **GPT-4 or GPT-5 class model** (e.g. `gpt-4.x` / `gpt-5.x` depending on your provider and availability).
  - **Temperature**: For consistent, reliable, and deterministic code review behavior, it is **better to significantly lower or even remove temperature randomness** (e.g. set `temperature` close to `0`, or omit it and rely on provider defaults). This helps reduce hallucinations and keeps reviews stable across runs.
  - **Costs & latency**: Higher-tier models provide better reasoning and code understanding, but are more expensive and slower. Choose the version that matches your budget and latency requirements.

Make sure you review and tune the model name and temperature in `src/app/api/review/route.ts` (and any other places where the model is configured) before deploying to production.

---

## Project Structure (Relevant Files)

- **`src/app/page.tsx`**: Main UI for the code review assistant.
- **`src/app/api/review/route.ts`**: API route that calls the LLM and validates responses.
- **`src/lib/prompts.ts`**: System and user prompt templates controlling review behavior.
- **`src/lib/reviewSchema.ts`**: Zod schema (or similar) describing the review structure.
- **`src/lib/schema.json`**: JSON schema representation of the expected model output.

---

## Deployment

You can deploy this project like any standard Next.js app:

- **Vercel**: Connect your Git repository, set `OPENAI_API_KEY` (and any model-related env vars) in the project settings, and deploy.
- **Self-hosted**: Build and serve the Next.js app, ensuring environment variables are correctly configured on your host or container platform.

Always verify that your production environment is using:

- A **GPT-4 or GPT-5 class model** (or equivalent high-quality model).
- A **low or zero temperature** for deterministic and safe reviews.

