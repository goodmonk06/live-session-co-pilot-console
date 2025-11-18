# Live Session Co-Pilot Console

A real-time AI-powered console for facilitating live sessions, workshops, seminars, and events. This tool acts as your co-pilot during facilitation, helping you track agenda, capture key moments, and get AI-powered suggestions for next steps.

**Japanese**: ライブセッション共催AIコンソール - セミナーやワークショップのリアルタイム進行をサポートする、ファシリテーター向けAIアシスタント

## 🎯 Concept

The Live Session Co-Pilot Console is designed for facilitators who need to:

- **Track session progress** against a planned agenda
- **Capture important moments** (notes, questions, highlights, decisions)
- **Get AI assistance** for next questions and closing statements
- **Maintain flow** without switching between multiple tools

### Key Features

1. **Session Bootstrapping**
   - Create sessions with predefined agenda steps
   - Import playbooks as structured agendas
   - Pre-populate with session metadata

2. **Timeline Logging**
   - Capture notes, questions, and highlights in real-time
   - Timestamped entries for session history
   - Visual categorization by item type

3. **AI Suggestions**
   - Context-aware question suggestions
   - Closing statement recommendations
   - Based on current agenda step and recent timeline

4. **Live Console Interface**
   - Split-panel layout: Agenda (left) + Timeline (right)
   - AI suggestions panel (bottom)
   - Status tracking for agenda steps (upcoming → active → completed)
   - Real-time updates via polling

## 🏗️ Architecture

### Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes (fullstack)
- **Database**: PostgreSQL with Prisma ORM
- **AI**: Anthropic Claude 3.5 Sonnet
- **Infrastructure**: Docker Compose for local development

### Domain Model

```typescript
LiveSession {
  id: string
  externalRef?: string       // e.g., ritualInstanceId from ritual-event-orchestrator
  title: string
  facilitatorName: string
  startPlannedAt: DateTime
  endPlannedAt: DateTime
  createdAt: DateTime

  // Relations
  timelineItems: LiveSessionTimelineItem[]
  agendaSteps: LiveSessionAgendaStep[]
}

LiveSessionTimelineItem {
  id: string
  sessionId: string
  ts: DateTime
  itemType: 'note' | 'question' | 'highlight' | 'system'
  contentMarkdown: string
  metaJson?: Json             // Additional metadata
}

LiveSessionAgendaStep {
  id: string
  sessionId: string
  sourcePlaybookId?: string   // Reference to external playbook
  phaseName: string
  stepTitle: string
  plannedStartOffsetMinutes: number
  plannedDurationMinutes: number
  status: 'upcoming' | 'active' | 'completed'
}
```

### API Endpoints

**Sessions**
- `GET /api/sessions` - List all sessions
- `POST /api/sessions` - Create a new session
- `GET /api/sessions/:id` - Get session details
- `PATCH /api/sessions/:id` - Update session
- `DELETE /api/sessions/:id` - Delete session

**Timeline Items**
- `GET /api/sessions/:id/timeline` - Get timeline items
- `POST /api/sessions/:id/timeline` - Add timeline item

**Agenda Steps**
- `GET /api/sessions/:id/agenda` - Get agenda steps
- `POST /api/sessions/:id/agenda` - Add agenda step
- `PATCH /api/sessions/:id/agenda/:stepId` - Update step status
- `DELETE /api/sessions/:id/agenda/:stepId` - Delete step

**AI Suggestions**
- `POST /api/sessions/:id/ai-suggest-next` - Generate AI suggestions

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- Anthropic API key (for AI suggestions)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd live-session-co-pilot-console
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Anthropic API key:
   ```
   ANTHROPIC_API_KEY=your-api-key-here
   ```

4. **Start the database**
   ```bash
   docker-compose up -d
   ```

5. **Run database migrations**
   ```bash
   npm run db:push
   ```

6. **Seed the database (optional)**
   ```bash
   npm run db:seed
   ```

7. **Start the development server**
   ```bash
   npm run dev
   ```

8. **Open the application**

   Navigate to http://localhost:3000

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📖 Usage Guide

### Creating a Session

1. Click "Create New Session" from the home page
2. Fill in session details:
   - Title (e.g., "Product Strategy Workshop")
   - Facilitator name
   - Start and end times
3. Optionally add agenda steps:
   - Phase name (e.g., "Opening", "Discovery", "Ideation")
   - Step title
   - Start offset in minutes from session start
   - Duration in minutes
4. Click "Create Session"

### Using the Console

Once in the console view:

**Agenda Panel (Left)**
- View all agenda steps in chronological order
- See current status: Upcoming (blue), Active (green), or Completed (gray)
- Use "Set Active" to mark the current step
- Use "Mark Done" to complete a step

**Timeline Panel (Right)**
- Add notes, questions, or highlights as they occur
- Select the item type before adding
- All items are timestamped automatically
- Scroll to view session history

**AI Suggestions Panel (Bottom)**
- Click "Get Suggestions" at any time
- Receive context-aware suggestions for:
  - Next questions to ask participants
  - Closing statements to transition or conclude
- Suggestions are based on:
  - Current active agenda step
  - Recent timeline items
  - Session context

### Best Practices

1. **Set up agenda before the session** - Import from a playbook or create steps manually
2. **Mark steps as active** as you progress through the agenda
3. **Capture liberally** - Add timeline items for all important moments
4. **Use AI suggestions** when transitioning between phases or when energy is low
5. **Review timeline** after the session for documentation and follow-ups

## 🔗 Integration Concepts

This console is designed to integrate with:

- **circle-facilitation-playbook-hub**: Import playbooks as agenda templates
- **ritual-event-orchestrator**: Link sessions via `externalRef` field

Integration is currently conceptual - use the `externalRef` and `sourcePlaybookId` fields to establish relationships.

## 🛠️ Development

### Project Structure

```
live-session-co-pilot-console/
├── app/                      # Next.js App Router
│   ├── api/                  # API routes
│   │   └── sessions/         # Session endpoints
│   ├── sessions/             # Session UI pages
│   │   ├── [id]/console/     # Main console
│   │   └── new/              # Create session
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Home page
├── components/               # React components
│   └── console/              # Console-specific components
├── lib/                      # Shared libraries
│   ├── ai/                   # AI integration
│   └── prisma.ts             # Prisma client
├── prisma/                   # Database schema and migrations
│   ├── schema.prisma         # Data model
│   └── seed.ts               # Seed data
├── __tests__/                # Test files
├── docker-compose.yml        # PostgreSQL container
└── package.json              # Dependencies and scripts
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm test` - Run tests
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Run migrations
- `npm run db:seed` - Seed database with demo data
- `npm run db:studio` - Open Prisma Studio

### Database Management

View and manage data with Prisma Studio:
```bash
npm run db:studio
```

Reset database and reseed:
```bash
npm run db:push
npm run db:seed
```

## 🤖 AI Configuration

The console uses Anthropic's Claude 3.5 Sonnet for generating suggestions. To configure:

1. Get an API key from https://console.anthropic.com/
2. Add it to your `.env` file:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```

The AI analyzes:
- Session title and context
- Current active agenda step
- Last 10 timeline items
- Phase and timing information

## 📝 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

This project conceptually integrates with:
- circle-facilitation-playbook-hub (playbook templates)
- ritual-event-orchestrator (event management)

---

**Need help?** Check the API documentation in the code or open an issue.

**Want to contribute?** Pull requests are welcome!
