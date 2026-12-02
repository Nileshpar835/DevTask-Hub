import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const FLOW_STEPS = [
  {
    num: "01",
    title: "Sign Up or Sign In",
    desc: "Authenticate with PBKDF2-hashed credentials, signed JWT access tokens, and automatic HTTP-only refresh token rotation.",
    routeLabel: "Start Auth",
    to: "/register",
  },
  {
    num: "02",
    title: "Role-Scoped Dashboard",
    desc: "Land automatically on your Admin KPI Console, Project Manager Delivery Hub, or Developer Personal Queue.",
    routeLabel: "Open Dashboard",
    to: "/dashboard",
  },
  {
    num: "03",
    title: "Create Projects & Teams",
    desc: "Launch uppercase-keyed repositories (e.g., DTH27), link GitHub repos, and onboard active members cleanly.",
    routeLabel: "View Projects",
    to: "/projects",
  },
  {
    num: "04",
    title: "Kanban & State Machine",
    desc: "Move work across ToDo, InProgress, InReview, and Done with server-enforced workflow guards and full audit logs.",
    routeLabel: "Explore Board",
    to: "/tasks",
  },
  {
    num: "05",
    title: "Live GitHub PR Sync",
    desc: "Link public GitHub profiles and Pull Requests directly to tasks to sync live state, commits, and reviewer metadata.",
    routeLabel: "Profile & Sync",
    to: "/profile",
  },
];

const ROLES = [
  {
    badge: "RoleId 1 · Full System Access",
    variant: "primary",
    title: "Administrator",
    summary: "Complete organization governance across users, normalized roles, system KPIs, projects, and tasks.",
    points: [
      "User Directory (/users): search, toggle active status, delete accounts safely",
      "Normalized Roles table control: promote/demote Admin, ProjectManager, Developer",
      "Organization Dashboard with PM, Developer, Project, and Overdue metrics",
    ],
  },
  {
    badge: "RoleId 3 · Delivery Governance",
    variant: "warning",
    title: "Project Manager",
    summary: "Own project execution, assemble teams, assign deliverables, and resolve bottlenecks before deadlines slip.",
    points: [
      "Create projects, link GitHub repositories, and manage team membership",
      "Dedicated PM Dashboard tracking managed projects, InReview & overdue alerts",
      "Reassign tasks, trigger bulk project PR syncs, and reopen completed tasks",
    ],
  },
  {
    badge: "RoleId 2 · Engineering Execution",
    variant: "neutral",
    title: "Developer",
    summary: "Focused workspace built around assigned Kanban tasks, clear priorities, and live GitHub PR linkage.",
    points: [
      "Personal workload dashboard with Overdue and Due-in-7-Days prioritization",
      "Interactive 4-column Kanban drag-and-drop board with instant status updates",
      "Link GitHub profile avatar and sync PR commits right from Task Details",
    ],
  },
];

export default function Home() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await logout();
    navigate("/");
  }

  return (
    <div className="home-page">
      {/* Top Navigation */}
      <header className="home-nav-wrap">
        <div className="home-container home-nav">
          <Link to="/" className="home-logo">
            <span className="home-logo-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor" />
                <rect x="13" y="3" width="8" height="8" rx="2" fill="#d4c7ff" />
                <rect x="3" y="13" width="8" height="8" rx="2" fill="#714cb6" />
                <path d="M14 17.5L16.5 20L21 15" stroke="#d4c7ff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>DevTask Hub</span>
          </Link>

          <nav className="home-nav-links" aria-label="Landing sections">
            <a href="#workflow">Complete Flow</a>
            <a href="#roles">3-Role RBAC</a>
            <a href="#features">Architecture</a>
          </nav>

          <div className="home-nav-actions">
            {loading ? (
              <span className="text-muted" style={{ fontSize: "13px" }}>Checking session…</span>
            ) : user ? (
              <>
                <span className="home-user-pill">
                  {user.fullName} · <strong>{user.role}</strong>
                </span>
                <Link to="/dashboard" className="btn btn-primary home-cta-sm">
                  Open Dashboard →
                </Link>
                <button type="button" className="btn home-cta-sm" onClick={() => void handleSignOut()}>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn home-cta-sm">Sign In</Link>
                <Link to="/register" className="btn btn-primary home-cta-sm">Get Started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="home-hero-section">
        <div className="home-container home-hero-grid">
          <div className="home-hero-copy">
            <div className="home-eyebrow">
              <span className="home-eyebrow-dot" />
              <span>Software Engineering Delivery · 3-Role RBAC + Live GitHub Sync</span>
            </div>

            <h1 className="home-hero-title">
              Ship code, sprints &amp; pull requests in <span className="home-highlight">one unified flow.</span>
            </h1>

            <p className="home-hero-subtitle">
              DevTask Hub connects project governance, deterministic Kanban state transitions, normalized
              role-based access control, and real-time GitHub pull request tracking — from kickoff to release.
            </p>

            <div className="home-hero-actions">
              {user ? (
                <>
                  <Link to="/dashboard" className="btn btn-primary home-btn-lg">
                    Continue to {user.role} Dashboard →
                  </Link>
                  <Link to="/projects" className="btn home-btn-lg">
                    Browse Projects
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary home-btn-lg">
                    Create Free Account →
                  </Link>
                  <Link to="/login" className="btn home-btn-lg">
                    Sign In to Workspace
                  </Link>
                </>
              )}
            </div>

            <div className="home-stack-row" aria-label="Platform Stack">
              <span>.NET 10 Web API</span>
              <span>React 19 + TypeScript</span>
              <span>SQL Server EF Core</span>
              <span>GitHub REST v3</span>
            </div>
          </div>

          {/* Live Workspace Preview Card */}
          <div className="home-preview-card" aria-label="Workspace workflow preview">
            <div className="home-preview-top">
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span className="project-key">DTH27</span>
                <strong>DevTask Core Platform</strong>
              </div>
              <span className="badge badge-success">Active</span>
            </div>

            <div className="home-preview-columns">
              <div className="home-preview-col">
                <div className="home-preview-col-head">
                  <span>To Do</span>
                  <span className="column-count">2</span>
                </div>
                <div className="home-mini-task">
                  <div className="home-mini-meta">
                    <span className="category-chip cat-documentation">Documentation</span>
                    <span className="badge badge-neutral">Medium</span>
                  </div>
                  <p>Finalize OpenAPI RBAC specification</p>
                </div>
              </div>

              <div className="home-preview-col">
                <div className="home-preview-col-head">
                  <span>In Progress</span>
                  <span className="column-count">3</span>
                </div>
                <div className="home-mini-task">
                  <div className="home-mini-meta">
                    <span className="category-chip cat-feature">Feature</span>
                    <span className="badge badge-danger">Critical</span>
                  </div>
                  <p>Implement JWT Refresh Rotation</p>
                  <div className="home-mini-pr">PR #2 · octocat/Hello-World · Synced</div>
                </div>
              </div>

              <div className="home-preview-col">
                <div className="home-preview-col-head">
                  <span>In Review</span>
                  <span className="column-count">1</span>
                </div>
                <div className="home-mini-task">
                  <div className="home-mini-meta">
                    <span className="category-chip cat-bug">Bug</span>
                    <span className="badge badge-warning">High</span>
                  </div>
                  <p>Validate Assignee Team Membership</p>
                </div>
              </div>
            </div>

            <div className="home-preview-footer">
              <span className="home-audit-dot" />
              <span>Audit Log: <strong>Nilesh Parmar</strong> moved Task #8 → <em>InReview</em></span>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Workflow Band */}
      <section id="workflow" className="home-flow-band">
        <div className="home-container">
          <div className="home-band-header">
            <span className="home-band-kicker">End-to-End Flow</span>
            <h2>From first sign-in to synced pull request</h2>
            <p>
              Follow the complete five-stage lifecycle designed for clear accountability across every engineering team.
            </p>
          </div>

          <div className="home-flow-grid">
            {FLOW_STEPS.map((step) => {
              const target = !user && step.to !== "/login" && step.to !== "/register" ? "/login" : step.to;
              return (
                <div key={step.num} className="home-flow-card">
                  <div className="home-flow-num">{step.num}</div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                  <Link to={target} className="home-flow-link">
                    {user || step.to === "/register" ? step.routeLabel : `Sign in for ${step.routeLabel}`} →
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3-Role Governance Showcase */}
      <section id="roles" className="home-section">
        <div className="home-container">
          <div className="home-section-head">
            <span className="home-section-kicker">Normalized Access Control</span>
            <h2>Built around three distinct operational roles</h2>
            <p>
              Every API endpoint and interface route adapts automatically based on claims stored in the normalized{" "}
              <code>Roles</code> table.
            </p>
          </div>

          <div className="home-role-grid">
            {ROLES.map((r) => (
              <article key={r.title} className="home-role-card">
                <span className={`badge badge-${r.variant}`}>{r.badge}</span>
                <h3>{r.title}</h3>
                <p className="home-role-summary">{r.summary}</p>
                <ul className="home-role-list">
                  {r.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Key Architecture Capabilities */}
      <section id="features" className="home-section home-section-muted">
        <div className="home-container">
          <div className="home-section-head">
            <span className="home-section-kicker">Engineering Architecture</span>
            <h2>Designed for reliability and traceability</h2>
          </div>

          <div className="home-bento-grid">
            <div className="home-bento-card">
              <h4>Deterministic Task State Machine</h4>
              <p>
                Backend validation prevents illegal status jumps (such as <code>ToDo → Done</code>) and reverts optimistic UI moves automatically with clear JSON error responses.
              </p>
            </div>
            <div className="home-bento-card">
              <h4>Immutable Task Activity Logs</h4>
              <p>
                Every status change, assignee update, field edit, task reopen, and PR link/unlink appends a timestamped record to <code>TaskActivityLogs</code>.
              </p>
            </div>
            <div className="home-bento-card">
              <h4>GitHub REST v3 Integration</h4>
              <p>
                Link GitHub profiles for synchronized user avatars across the workspace and attach live Pull Requests to tasks with one-click commit and review sync.
              </p>
            </div>
            <div className="home-bento-card">
              <h4>Secure JWT + Refresh Token Rotation</h4>
              <p>
                Short-lived HS256 JWT tokens pair with SHA-256 hashed HTTP-only refresh cookies featuring rotation and automatic token-reuse theft protection.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="home-cta-section">
        <div className="home-container home-cta-box">
          <div>
            <h2>Ready to launch your DevTask Hub workspace?</h2>
            <p>
              Sign in as an Administrator, Project Manager, or create a new Developer account to start tracking tasks immediately.
            </p>
          </div>
          <div className="home-hero-actions" style={{ margin: 0 }}>
            {user ? (
              <Link to="/dashboard" className="btn btn-primary home-btn-lg">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary home-btn-lg">
                  Create Account
                </Link>
                <Link to="/login" className="btn home-btn-lg">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <div className="home-container home-footer-inner">
          <span><strong>DevTask Hub</strong> · Engineering Project &amp; Task Tracker</span>
          <div className="home-footer-links">
            <Link to="/login">Sign In</Link>
            <Link to="/register">Register</Link>
            <Link to="/dashboard">Workspace</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
