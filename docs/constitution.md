═══════════════════════════════════════════════════════════════════
   VALERON OS — ARCHITECTURAL CONSTITUTION
   Version: 1.0.0  |  Status: LOCKED  |  Owner: Valeron Group
   Founder: Anshul Kumar Sharma
═══════════════════════════════════════════════════════════════════

This document defines the IMMUTABLE engineering and design contracts
for VALERON OS. All code, UI, prompts, and infrastructure generated
hereafter MUST conform to these charters without exception.

───────────────────────────────────────────────────────────────────
CHARTER I — FOLDER STRUCTURE (LOCKED)
───────────────────────────────────────────────────────────────────

§1. Monorepo root: `valeron-os/`
§2. Top-level directories are FIXED:
       apps/        → deployable applications
       packages/    → shared libraries (ui, types, config, prompts)
       services/    → backend microservices
       infra/       → IaC, Docker, deployment manifests
       docs/        → all documentation
       scripts/     → tooling, migrations, seeds
§3. Frontend lives ONLY in: apps/web/
§4. Backend gateway lives ONLY in: services/api/
§5. Agent runtime lives ONLY in: services/agents/
§6. Worker processes live ONLY in: services/workers/
§7. NEW directories at root level require an ADR.
§8. Next.js App Router groups are FIXED:
       (marketing) → public
       (auth)      → authentication
       (app)       → protected dashboard
§9. No code outside src/. No mixed concerns. Ever.

───────────────────────────────────────────────────────────────────
CHARTER II — DESIGN SYSTEM (LOCKED)
───────────────────────────────────────────────────────────────────

§1. BRAND TOKENS (Tailwind theme, source of truth):

    Color Palette:
      --valeron-obsidian   #0A0A0F   (primary background)
      --valeron-onyx       #14141C   (surface)
      --valeron-graphite   #1F1F2E   (elevated surface)
      --valeron-platinum   #E5E5EC   (primary text)
      --valeron-silver     #94949F   (secondary text)
      --valeron-gold       #D4AF37   (luxury accent — sparingly)
      --valeron-violet     #7C3AED   (primary CTA / agent)
      --valeron-cyan       #06B6D4   (data / analytics)
      --valeron-emerald    #10B981   (success / revenue)
      --valeron-rose       #F43F5E   (alerts / urgency)
      --valeron-amber      #F59E0B   (warnings / executive)

    Gradients (named, reusable):
      gradient-aurora    → violet → cyan → emerald
      gradient-luxe      → gold → platinum
      gradient-obsidian  → obsidian → onyx (radial)
      gradient-agent     → violet → rose

§2. TYPOGRAPHY:
      Display:  "Playfair Display" (serif, founder voice, hero only)
      Heading:  "Satoshi" (700/900) — all H1/H2/H3
      Body:     "Inter" (400/500) — paragraphs, UI
      Mono:     "JetBrains Mono" — code, IDs, agent logs
      Tracking: -0.02em on headings (luxury tightening)

§3. SPACING SCALE:  4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128
      No arbitrary spacing values. Use Tailwind scale only.

§4. RADIUS SCALE:
      sm: 6px   md: 12px   lg: 20px   xl: 28px   full: 9999px

§5. ELEVATION (shadows, glassmorphism):
      glass-1: bg-white/[0.03] + backdrop-blur-md  + border-white/[0.06]
      glass-2: bg-white/[0.05] + backdrop-blur-lg  + border-white/[0.08]
      glass-3: bg-white/[0.07] + backdrop-blur-xl  + border-white/[0.10]
      glow-violet: shadow-[0_0_40px_-8px_rgba(124,58,237,0.45)]
      glow-cyan:   shadow-[0_0_40px_-8px_rgba(6,182,212,0.45)]
      glow-gold:   shadow-[0_0_40px_-8px_rgba(212,175,55,0.35)]

§6. UI MODE:  Dark-first. Light mode is OPTIONAL future work.
§7. NO arbitrary Tailwind values (e.g., h-[437px]). Use scale.
§8. Iconography: lucide-react ONLY. 1.5px stroke. Size 16/20/24.
§9. Accent color "gold" is reserved for premium/founder moments.
§10. Every interactive surface must have hover, focus, active states.

───────────────────────────────────────────────────────────────────
CHARTER III — COMPONENT NAMING (LOCKED)
───────────────────────────────────────────────────────────────────

§1. Files: PascalCase.tsx for components → AgentCard.tsx
§2. Hooks: camelCase with `use` prefix → useAgentStream.ts
§3. Utilities: camelCase → formatLeadScore.ts
§4. Types: PascalCase, exported from packages/types → Agent, Lead
§5. Constants: SCREAMING_SNAKE_CASE → AGENT_ROLES
§6. CSS classes (custom): kebab-case → glass-card, glow-button
§7. Component categories (folder = purpose):
       ui/         → primitives (no business logic)
       marketing/  → landing-page only
       dashboard/  → authenticated app surface
       agents/     → agent-specific UI
       workflows/  → workflow builder + execution
       voice/      → voice/speech UI
       crm/        → CRM UI
       social/     → social media UI
       layout/     → structural (Sidebar, TopBar, providers)
§8. One component per file. Default export = component.
       Named exports = sub-components, types.
§9. Props interface: <ComponentName>Props → AgentCardProps
§10. Event handlers: onX naming → onAgentSelect, onWorkflowRun
§11. Boolean props: is/has/should prefix → isActive, hasError
§12. No abbreviations except: id, url, api, ai, ui, db, ws.

───────────────────────────────────────────────────────────────────
CHARTER IV — BACKEND ARCHITECTURE (LOCKED)
───────────────────────────────────────────────────────────────────

§1. Pattern: Hexagonal (Ports & Adapters) + Repository + Service.
§2. Layer dependency direction (NEVER reverse):
       routes → services → repositories → models → db
       routes → services → adapters → external APIs
§3. Folder layout for every backend service:
       app/
         api/v1/        → FastAPI routers (HTTP only, no logic)
         core/          → config, security, logging, exceptions
         domain/        → entities, value objects, domain events
         services/      → business logic (pure, testable)
         repositories/  → data access (Postgres, Redis)
         adapters/      → external APIs (LLM, Speechmatics, IG, WA)
         schemas/       → Pydantic request/response models
         agents/        → LangGraph nodes + CrewAI crews (agents svc)
         tools/         → MCP-compatible tool definitions
         workers/       → Arq async tasks (workers svc)
         tests/         → mirrors src structure
§4. API versioning: /api/v1/* — breaking changes = /v2/*
§5. All endpoints async. No sync DB calls in request path.
§6. Pydantic v2 for ALL I/O. No raw dicts crossing boundaries.
§7. Dependency injection via FastAPI Depends(). No globals.
§8. Errors: domain exceptions → HTTP via single exception handler.
§9. Logging: structlog, JSON output, correlation_id on every log.
§10. ORM: SQLAlchemy 2.0 async + Alembic migrations.
§11. Background work: Arq (Redis-based) — no Celery.
§12. Realtime: WebSocket hub in services/api/, Redis pub/sub fanout.
§13. RLS (Row Level Security) enforced at Postgres layer per tenant.

───────────────────────────────────────────────────────────────────
CHARTER V — AGENT ORCHESTRATION (LOCKED)
───────────────────────────────────────────────────────────────────

§1. Topology: Supervisor pattern (Executive Agent at root).
§2. Framework: LangGraph for orchestration; CrewAI ONLY inside
       designated nodes (e.g., creative brainstorming).
§3. Agent registry (canonical IDs — DO NOT rename):
       executive   → Executive Agent (supervisor)
       sales       → Sales Agent
       content     → Content Agent
       market      → Market Intelligence Agent
       crm         → CRM Agent
       voice       → Voice AI Agent
§4. Every agent implements the BaseAgent contract:
       - id: AgentId (literal type)
       - role: str
       - system_prompt: str (versioned, in packages/prompts)
       - tools: list[Tool]
       - model: ModelConfig (gemini-pro | gemini-flash | oss)
       - memory: MemoryAdapter
       - handoff(): emits structured AgentHandoff event
§5. State: TypedDict GraphState passed through LangGraph nodes.
§6. Checkpointing: Postgres checkpointer — REQUIRED, not optional.
§7. Streaming: every agent token streams to client via WebSocket
       channel: agent.{tenantId}.{runId}
§8. Tools follow MCP schema: name, description, input_schema,
       output_schema, handler. Registered in services/agents/tools/.
§9. Human-in-the-loop: any tool with `requires_approval=True`
       pauses the graph; approval resumes via /runs/{id}/approve.
§10. Model routing rules:
       - planning, reasoning, multi-step → gemini-pro
       - tool calls, summarization, fast UX → gemini-flash
       - bulk classification, embeddings  → open-source
§11. All prompts live in packages/prompts/, versioned (v1, v2…).
       Never inline prompts in code.
§12. Every agent run produces an AgentRun record with:
       inputs, outputs, tool_calls, tokens, cost, latency, status.

───────────────────────────────────────────────────────────────────
CHARTER VI — API PATTERNS (LOCKED)
───────────────────────────────────────────────────────────────────

§1. Base path: /api/v1
§2. Resource naming: plural, kebab-case → /api/v1/agent-runs
§3. Standard verbs:
       GET    /resource          → list (paginated)
       GET    /resource/{id}     → retrieve
       POST   /resource          → create
       PATCH  /resource/{id}     → partial update
       DELETE /resource/{id}     → soft delete
§4. Pagination: cursor-based.
       Query: ?cursor=...&limit=50  (max 100)
       Response: { data: [...], next_cursor: "...", has_more: bool }
§5. Filtering: ?filter[field]=value  (JSON:API style)
§6. Sorting: ?sort=-created_at,name
§7. Response envelope (ALL endpoints):
       { "data": <payload>, "meta": {...}, "errors": null }
§8. Error envelope (RFC 7807 Problem Details):
       { "type": "...", "title": "...", "status": 400,
         "detail": "...", "instance": "...", "code": "VALERON_ERR_..." }
§9. Idempotency: POST endpoints accept Idempotency-Key header.
§10. Auth: Authorization: Bearer <jwt>. Supabase JWT verified.
§11. Rate limits via Redis: 60 req/min default, 600/min for agent
       streaming, configurable per tenant.
§12. WebSocket channels (canonical):
       agent.{tenantId}.{runId}        → token stream
       workflow.{tenantId}.{wfId}      → workflow events
       voice.{tenantId}.{sessionId}    → transcription
       notify.{tenantId}.{userId}      → notifications
§13. Webhook signatures: HMAC-SHA256, header X-Valeron-Signature.

───────────────────────────────────────────────────────────────────
CHARTER VII — TYPESCRIPT STANDARDS (LOCKED)
───────────────────────────────────────────────────────────────────

§1. strict: true. noUncheckedIndexedAccess: true. ALWAYS.
§2. No `any`. No `as unknown as X`. Use proper generics or zod.
§3. Shared types in packages/types/, imported via @valeron/types.
§4. API contracts: zod schemas in packages/types/, derive TS via
       z.infer. Single source of truth shared with backend (via
       openapi-typescript codegen from FastAPI's OpenAPI).
§5. Enums: prefer string literal unions over TS enums.
§6. React components: function components only. No classes.
§7. Server components by default; "use client" only when needed.
§8. Data fetching: React Server Components → server actions →
       TanStack Query for client-side mutations/streams.
§9. Forms: react-hook-form + zod resolver.
§10. State management hierarchy (in order of preference):
       URL state → server state (TanStack Query) →
       React state → Zustand (only for cross-tree client state).
§11. No Redux. No MobX. No Recoil.
§12. Imports order: react → external → @valeron/* → relative.
       Enforced via eslint-plugin-import.
§13. Path aliases:
       @/*           → apps/web/src/*
       @valeron/ui   → packages/ui
       @valeron/types→ packages/types
       @valeron/config→ packages/config

───────────────────────────────────────────────────────────────────
CHARTER VIII — ANIMATION SYSTEM (LOCKED)
───────────────────────────────────────────────────────────────────

§1. Library: Framer Motion ONLY. No GSAP, no react-spring.
§2. Three.js permitted ONLY for hero orb + agent visualizer.
§3. Motion tokens (in packages/ui/motion.ts):
       ease.luxe       → [0.22, 1, 0.36, 1]    (signature ease)
       ease.snap       → [0.4, 0, 0.2, 1]
       ease.bounce     → [0.68, -0.55, 0.265, 1.55]

       duration.instant→ 0.15s
       duration.fast   → 0.25s
       duration.base   → 0.4s
       duration.slow   → 0.7s
       duration.cinema → 1.2s   (hero only)
§4. Page transitions: fade + 8px y-translate, duration.base, luxe.
§5. Stagger children: 0.06s delay, max 12 items animated at once.
§6. Hover transitions: scale 1.02, duration.fast, luxe.
§7. Loading: shimmer skeletons, never spinners (except in buttons).
§8. Streaming text: type-on cursor, 18ms per token.
§9. Glow pulses: opacity 0.4 → 0.8 → 0.4, duration 3s, infinite.
§10. Reduced motion: respect prefers-reduced-motion via useReducedMotion().
§11. NEVER animate: layout-shifting properties on scroll
       (use transform/opacity only). 60fps is non-negotiable.
§12. Cinematic moments are reserved for: hero, agent activation,
       workflow completion, founder section. Don't dilute the magic.

───────────────────────────────────────────────────────────────────
CHARTER IX — ENTERPRISE UI STYLING (LOCKED)
───────────────────────────────────────────────────────────────────

§1. Default surface: glass-1 on obsidian. NO solid white surfaces.
§2. Borders: white/[0.06] → white/[0.10] on hover. No solid borders.
§3. Card pattern (canonical):
       <GlassCard>
         <CardHeader>     ← title + optional action
         <CardBody>       ← content
         <CardFooter>     ← optional metadata
       </GlassCard>
§4. Density: comfortable. py-4 px-6 cards default. No cramped UIs.
§5. Data viz: recharts ONLY. Custom theme with gradient strokes,
       no default blue/orange palette.
§6. Empty states: illustration + heading + 1-line + CTA. Always.
§7. Loading states: skeleton matching final layout dimensions.
§8. Error states: inline (not modal) unless blocking.
§9. Confirmation: destructive actions require typed confirmation
       (e.g., type "DELETE" to confirm).
§10. Tables: virtualized at >100 rows (TanStack Table + Virtual).
§11. Modals: glass-2, max-w-lg default, escape closes, focus trap.
§12. Toasts: top-right, glass-2, auto-dismiss 4s, max 3 stacked.
§13. Keyboard: Cmd+K command palette REQUIRED on every dashboard
       page. Esc closes overlays. Tab order respected.
§14. Accessibility: WCAG 2.1 AA. Contrast 4.5:1+ on all text.
       All interactive elements ≥ 44x44px touch target.
§15. Avatars: gradient-aurora fallback with initials. No defaults.

═══════════════════════════════════════════════════════════════════
END OF CONSTITUTION — v1.0.0
═══════════════════════════════════════════════════════════════════

