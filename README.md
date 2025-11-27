# Viz - Spec-Driven Development Demo

A demonstration application showcasing **spec-driven development** using [Spec Kit](https://github.com/github/spec-kit) and AI coding assistants. Built with Next.js, TypeScript, and Tailwind CSS.

This project serves as a practical example of how to use specifications to guide AI-assisted development, producing predictable, high-quality outcomes.

## What is Spec-Driven Development?

Spec-driven development shifts focus from "vibe coding" to **intent-driven development**:

1. **Specify** - Define what you want to build (user requirements, scenarios, success criteria)
2. **Plan** - Create a technical implementation strategy
3. **Implement** - Let AI generate code that follows your specifications

The result: More predictable outcomes, better documentation, and code that actually solves the defined problem.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18.17 or later
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) (recommended) or another AI coding assistant
- [uv](https://docs.astral.sh/uv/) package manager (for Spec Kit installation)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd Viz
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install Spec Kit** (if not already installed globally):
   ```bash
   uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
   ```

### Running the Application

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Using Spec-Driven Development

### Available Commands

Once you have Claude Code (or a compatible AI assistant) running, use these slash commands:

| Command | Purpose |
|---------|---------|
| `/speckit.specify` | Create a feature specification from natural language |
| `/speckit.clarify` | Ask clarifying questions to refine the spec |
| `/speckit.plan` | Generate a technical implementation plan |
| `/speckit.tasks` | Break the plan into actionable tasks |
| `/speckit.implement` | Execute the implementation |
| `/speckit.analyze` | Cross-check spec, plan, and tasks for consistency |
| `/speckit.constitution` | Define project principles and standards |

### Example Workflow

```bash
# 1. Start Claude Code in your project
claude

# 2. Describe a feature you want to build
/speckit.specify Add a dashboard that shows repository statistics

# 3. Answer any clarifying questions, then create the plan
/speckit.plan

# 4. Generate tasks from the plan
/speckit.tasks

# 5. Implement the feature
/speckit.implement
```

### Project Structure

```
.
├── app/                    # Next.js application code
├── specs/                  # Feature specifications
│   ├── 001-feature-name/   # Each feature has its own directory
│   │   ├── spec.md         # User requirements and scenarios
│   │   ├── plan.md         # Technical implementation plan
│   │   ├── tasks.md        # Actionable task list
│   │   └── research.md     # Data analysis and research
├── .specify/               # Spec Kit configuration
│   ├── memory/             # Project constitution
│   ├── templates/          # Spec, plan, and task templates
│   └── scripts/            # Helper scripts
└── .claude/                # Claude Code commands
    └── commands/           # Slash command definitions
```

## Using Alternative AI Assistants

While this demo uses [Claude Code](https://docs.anthropic.com/en/docs/claude-code), Spec Kit works with many AI coding assistants. See the [Spec Kit documentation](https://github.com/github/spec-kit) for a complete list of compatible tools and setup instructions.

The spec-driven workflow is **tool-agnostic** - the slash commands in `.claude/commands/` are markdown files containing prompts that can be used with any AI assistant supporting custom commands or copied manually into chat interfaces

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) 15.1.0
- **Language**: [TypeScript](https://www.typescriptlang.org/) 5.x
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) 3.4.1
- **Visualization**: [Nivo](https://nivo.rocks/) 0.99.0
- **Bundler**: Turbopack

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

## Learn More

### Spec-Driven Development
- [Spec Kit Repository](https://github.com/github/spec-kit) - The toolkit powering this workflow
- [Claude Code Documentation](https://docs.anthropic.com/en/docs/claude-code) - Official Claude Code docs

### Framework Documentation
- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Nivo Charts Documentation](https://nivo.rocks/components/)

## License

This project is for demonstration purposes.
