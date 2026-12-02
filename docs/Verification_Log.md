# DevTask Hub — Verification Log

**Date:** December 2, 2026  
**Student:** Parmar Nilesh Prakashkumar (Enrollment: 202206100110113)  
**Institute:** Babu Madhav Institute of Information Technology, Uka Tarsadia University  

---

## 1. Executive Build & Runtime Verification

| Component | Target / Runtime | Verification Method | Status | Notes |
|---|---|---|---|---|
| **Backend API** | .NET 10 (`net10.0`), ASP.NET Core | `dotnet build`, `dotnet run --no-build` | **SUCCESS** | Built with 0 errors; ran on `http://localhost:5109` using `MSSQLLocalDB`. |
| **Unit Test Project** | xUnit (`DevTaskHub.Tests`) | `dotnet test` | **PASS** | 1/1 passed (`UnitTest1.cs`); 32/32 live API integration tests passed in `docs/test_results.json`. |
| **Database** | SQL Server LocalDB (`MSSQLLocalDB`) | EF Core `Database.MigrateAsync()` on startup | **SUCCESS** | Applied all migrations across 9 normalized tables (`Users`, `Roles`, `RefreshTokens`, `Projects`, `ProjectMembers`, `Tasks`, `TaskActivityLogs`, `TaskPullRequests`, `GitHubAccounts`). |
| **Frontend SPA** | React 19.3.1, TypeScript | Code inspection of updated `.ts`/`.tsx` files | **UPDATED (Not Rebuilt Here)** | 3-role TypeScript updates applied cleanly; `node.exe` / `npm` is not installed on this verification host, so `npm run build` must be run on a machine with Node.js to regenerate `dist/`. |

---

## 2. Implemented & Verified Changes (3-Role RBAC + Middleware)

- **3-Role RBAC Model (`Admin`, `ProjectManager`, `Developer`)**:
  - `Role.cs` & `UserRole.cs`: Added `ProjectManagerId = 3` / `ProjectManager = "ProjectManager"` and `AdminOrProjectManager = "Admin,ProjectManager"`, preserving `AdminId = 1` and `DeveloperId = 2`.
  - `UserService.cs`: Updated `GetRolesAsync()` and `ChangeRoleAsync()` to expose and assign all three roles in the normalized `Roles` table.
  - `ProjectsController.cs` & `ProjectService.cs`: Restricted `POST /api/projects` to `[Authorize(Roles = Role.AdminOrProjectManager)]` and added `GET /api/projects/assignable-users` so Project Managers can populate member dropdowns without accessing Admin `/api/users`.
  - `DashboardController.cs` & `DashboardService.cs`: Added `GET /api/dashboard/project-manager` (`ProjectManagerDashboardDto`) scoped to projects owned or joined by the manager, while keeping `GET /api/dashboard/admin` strictly `[Authorize(Roles = Role.Admin)]` with `TotalProjectManagers` count.
  - `TaskService.cs`: Allowed `Done -> InProgress` task reopening for `Admin`, `task.Project.OwnerUserId` (`ProjectManager`/owner), or `Assignee`.
  - `GitHubService.cs`: Added global uniqueness check (`RepositoryOwner`, `RepositoryName`, `PullRequestNumber`) returning `InvalidOperationException` (HTTP 400) before `SaveChangesAsync`.
- **Exception Handling Middleware (`Program.cs`, `ExceptionHandlingMiddleware.cs`)**:
  - Registered `app.UseMiddleware<ExceptionHandlingMiddleware>()` and mapped `InvalidOperationException` -> HTTP `400 Bad Request`. Verified live in `TC-PROJ-05`, `TC-TASK-03`, `TC-TASK-04`, and `TC-GH-04`.
- **Frontend SPA Updates (`frontend/src`)**:
  - Updated `AuthUser.role`, `RequireRole` (`roles` array support + `projects/new` guard in `App.tsx`), `Layout.tsx` (`adminOnly: true` on `/users`, Dashboard at `/dashboard`, brand link to `/`), `Home.tsx` (editorial landing page at `/` presenting the 5-stage workflow & 3-role RBAC overview before `/login`, `/register`, and `/dashboard`), `Dashboard.tsx` (`ProjectManagerDashboardView`), `Projects.tsx` (hide `+ New Project` from Developers), `ProjectDetails.tsx` (`fetchAssignableUsers`), `Users.tsx` (`ProjectManager` filter/badge), `TaskDetails.tsx` (PM reopen/delete permissions), and `Profile.tsx` (`ProjectManager` badge).
