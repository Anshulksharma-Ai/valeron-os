backend/
├── alembic/                          # Database migrations
│   ├── versions/                     # Migration scripts
│   ├── env.py                        # Alembic environment configuration
│   └── alembic.ini                   # Alembic configuration file
├── app/
│   ├── __init__.py
│   ├── main.py                       # FastAPI application entry point
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py                 # Pydantic settings (env vars, secrets)
│   │   ├── security.py               # JWT, auth dependencies
│   │   ├── dependencies.py           # Dependency injection (DB, Redis, etc.)
│   │   ├── events.py                 # Startup/shutdown event handlers
│   │   └── logging_config.py         # Centralized logging
│   │
│   ├── models/                       # SQLAlchemy ORM models
│   │   ├── __init__.py
│   │   ├── base.py                   # Declarative base, mixins
│   │   ├── user.py                   # User, Role, Permission
│   │   ├── agent.py                  # Agent registration, status
│   │   ├── task.py                   # AutonomousTask, TaskAssignment
│   │   ├── workflow.py               # WorkflowDefinition, WorkflowInstance, Node
│   │   ├── decision.py               # DecisionLog, ReasoningTrace
│   │   ├── memory.py                 # MemorySnapshot, VectorEmbedding
│   │   ├── notification.py           # Notification, Alert
│   │   ├── analytics.py              # KPI, EventLog, Metric
│   │   └── constitution.py           # ConstitutionalRule, AuditEntry
│   │
│   ├── schemas/                      # Pydantic request/response schemas
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── agent.py
│   │   ├── task.py
│   │   ├── workflow.py
│   │   ├── decision.py
│   │   ├── memory.py
│   │   ├── notification.py
│   │   ├── analytics.py
│   │   └── websocket.py
│   │
│   ├── api/                          # Route definitions (REST endpoints)
│   │   ├── __init__.py
│   │   ├── v1/
│   │   │   ├── __init__.py
│   │   │   ├── router.py             # Aggregated v1 router
│   │   │   ├── auth.py               # Login, token refresh
│   │   │   ├── users.py              # User CRUD
│   │   │   ├── agents.py             # Agent management
│   │   │   ├── tasks.py              # Task CRUD & status
│   │   │   ├── workflows.py          # Workflow definitions & instances
│   │   │   ├── decisions.py          # Decision log queries
│   │   │   ├── memory.py             # Memory snapshot & retrieval
│   │   │   ├── notifications.py      # Notification endpoints
│   │   │   ├── analytics.py          # Dashboard analytics
│   │   │   ├── constitution.py       # Constitutional rule CRUD
│   │   │   └── websocket.py          # WebSocket connection endpoint
│   │   └── deps.py                   # Route-specific dependency helpers
│   │
│   ├── services/                     # Business logic layer
│   │   ├── __init__.py
│   │   ├── agent_service.py          # Agent lifecycle, orchestration
│   │   ├── task_service.py           # Task creation, assignment, routing
│   │   ├── workflow_service.py       # Workflow execution engine
│   │   ├── decision_service.py       # Decision logging, reasoning chains
│   │   ├── memory_service.py         # Vector memory, context retrieval
│   │   ├── notification_service.py   # Notification dispatch
│   │   ├── analytics_service.py      # Metrics aggregation
│   │   ├── constitution_service.py   # Constitutional rule validation
│   │   └── communication_service.py  # WebSocket broadcast, SSE
│   │
│   ├── repositories/                 # Data access layer (repository pattern)
│   │   ├── __init__.py
│   │   ├── base_repository.py        # Generic CRUD repository
│   │   ├── user_repository.py
│   │   ├── agent_repository.py
│   │   ├── task_repository.py
│   │   ├── workflow_repository.py
│   │   ├── decision_repository.py
│   │   ├── memory_repository.py
│   │   ├── notification_repository.py
│   │   └── analytics_repository.py
│   │
│   ├── orchestration/                # AI agent orchestration layer
│   │   ├── __init__.py
│   │   ├── engine.py                 # Orchestration engine (task → agent mapping)
│   │   ├── router.py                 # Intelligent task routing (load, capability)
│   │   ├── delegation.py             # Delegation logic, handoff protocols
│   │   ├── constitution_guard.py     # Pre/post execution constitutional checks
│   │   └── mesh_monitor.py           # Orchestration mesh health & metrics
│   │
│   ├── agents/                       # AI agent implementations
│   │   ├── __init__.py
│   │   ├── base_agent.py             # Abstract agent class (LangGraph interface)
│   │   ├── aria.py                   # Strategy Orchestrator (reasoning + planning)
│   │   ├── nexus.py                  # Revenue Intelligence (analytics + churn)
│   │   ├── sentinel.py               # Compliance Guardian (rules + GDPR)
│   │   ├── forge.py                  # Workflow Automation (execution)
│   │   ├── vault.py                  # Decision Governance (approval + auditing)
│   │   └── tools/                    # Agent tool integrations
│   │       ├── __init__.py
│   │       ├── crm_tools.py          # Salesforce/CRM integration
│   │       ├── analytics_tools.py    # Data analysis functions
│   │       ├── compliance_tools.py   # Legal/compliance checkers
│   │       └── communication_tools.py# Email, Slack, notifications
│   │
│   ├── workflows/                    # LangGraph workflow definitions
│   │   ├── __init__.py
│   │   ├── recovery_workflow.py      # Account recovery pipeline
│   │   ├── compliance_workflow.py    # GDPR audit workflow
│   │   ├── renewal_workflow.py       # Automated renewal workflow
│   │   ├── strategy_brief.py         # Executive brief generation
│   │   └── templates/               # Reusable sub-graphs
│   │       ├── __init__.py
│   │       ├── compliance_check.py
│   │       ├── notification_node.py
│   │       └── escalation_node.py
│   │
│   ├── memory/                       # Vector memory & RAG pipeline
│   │   ├── __init__.py
│   │   ├── vector_store.py           # PostgreSQL pgvector / Redis operations
│   │   ├── embeddings.py             # Embedding generation (Gemini, local)
│   │   ├── retriever.py              # Context retrieval with similarity search
│   │   ├── context_manager.py        # Context window management
│   │   └── memory_indexer.py         # Batch indexing of memories
│   │
│   ├── realtime/                     # WebSocket & realtime infrastructure
│   │   ├── __init__.py
│   │   ├── connection_manager.py     # WebSocket connection registry
│   │   ├── event_handler.py          # Incoming event routing
│   │   ├── broadcaster.py            # Outgoing event broadcasting
│   │   └── events.py                 # Event type definitions (pydantic)
│   │
│   ├── integrations/                 # External service integrations
│   │   ├── __init__.py
│   │   ├── supabase.py               # Supabase client (auth/storage/realtime)
│   │   ├── gemini.py                 # Gemini Pro/Flash API client
│   │   ├── redis_client.py           # Redis connection pool
│   │   └── celery_app.py             # Background task queue (if needed)
│   │
│   └── utils/                        # Shared utilities
│       ├── __init__.py
│       ├── pagination.py
│       ├── exceptions.py             # Custom exception classes
│       ├── constants.py              # Enums, magic numbers
│       └── helpers.py                # Common helper functions
│
├── tests/                            # Test suite (mirrors app structure)
│   ├── __init__.py
│   ├── conftest.py                   # Test fixtures, DB setup
│   ├── test_auth.py
│   ├── test_agents.py
│   ├── test_tasks.py
│   ├── test_workflows.py
│   ├── test_memory.py
│   └── test_orchestration.py
│
├── docker/                           # Containerization
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── .env.example
│
├── scripts/                          # Utility scripts
│   ├── seed_data.py                  # Initial data seeding (agents, rules)
│   ├── run_migrations.sh
│   └── start_workers.sh
│
├── requirements.txt                  # Python dependencies
├── pyproject.toml                    # Project metadata & tool config
└── README.md                         # Backend documentation
