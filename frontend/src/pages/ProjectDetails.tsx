import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/useAuth";

import {
    useCallback, useEffect, useState, type FormEvent
} from "react";
import {
    fetchProjectById,
    updateProject,
    deleteProject,
    addProjectMember,
    removeProjectMember,
    fetchProjectPullRequests,
    syncProjectPullRequests,
    fetchAssignableUsers,
    type ProjectDetail,
    type ProjectMember,
    type ProjectStatus,
    type ProjectPullRequest,
    type AssignableUser
} from "../api/projects";

import { isAxiosError } from "axios";
import { Modal } from "../components/ui/Modal";
import { Badge } from "../components/ui/Badge";
import { formatDate, formatDateTime, formatRelativeTime } from "../utils/date";

export default function ProjectDetails() {
    const { id } = useParams<{ id: string }>();
    const projectId = Number(id);
    const navigate = useNavigate();
    const { user } = useAuth();
    const [project, setProject] = useState<ProjectDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [pageError, setPageError] = useState<string | null>(null);

    // Pull Requests State
    const [pullRequests, setPullRequests] = useState<ProjectPullRequest[]>([]);
    const [loadingPrs, setLoadingPrs] = useState(false);
    const [syncingPrs, setSyncingPrs] = useState(false);
    const [prSyncMessage, setPrSyncMessage] = useState<string | null>(null);

    // Available users for Add Member dropdown (Admin or ProjectManager)
    const [availableUsers, setAvailableUsers] = useState<AssignableUser[]>([]);

    // Edit Modal State
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editName, setEditName] = useState("");
    const [editDesc, setEditDesc] = useState("");
    const [editGitHubRepoUrl, setEditGitHubRepoUrl] = useState("");
    const [editStatus, setEditStatus] = useState<ProjectStatus>("Active");
    const [editError, setEditError] = useState<string | null>(null);
    const [savingEdit, setSavingEdit] = useState(false);

    // Add Member Modal State
    const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState<number | "">("");
    const [manualUserId, setManualUserId] = useState("");
    const [memberError, setMemberError] = useState<string | null>(null);
    const [addingMember, setAddingMember] = useState(false);

    // Delete Confirm Modal State
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    // Remove Member Modal State
    const [memberToRemove, setMemberToRemove] = useState<ProjectMember | null>(null);
    const [removeMemberError, setRemoveMemberError] = useState<string | null>(null);
    const [isRemovingMember, setIsRemovingMember] = useState(false);

    const loadProjects = useCallback(async () => {
        if (isNaN(projectId)) {
            setPageError("Invalid Project Id.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setPageError(null);
        try {
            const data = await fetchProjectById(projectId);
            setProject(data);
            setEditName(data.name);
            setEditDesc(data.description || "");
            setEditGitHubRepoUrl(data.gitHubRepoUrl || "");
            setEditStatus(data.status);

            // Fetch Pull Requests linked across project tasks
            setLoadingPrs(true);
            fetchProjectPullRequests(projectId)
                .then(setPullRequests)
                .catch(() => setPullRequests([]))
                .finally(() => setLoadingPrs(false));
        } catch (err) {
            if (isAxiosError(err)) {
                setPageError(err.response?.data?.error ?? "Failed to load Project details.");
            } else {
                setPageError("An unexpected error occurred.");
            }
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadProjects();
    }, [loadProjects]);

    useEffect(() => {
        if (user?.role === "Admin" || user?.role === "ProjectManager") {
            fetchAssignableUsers()
                .then((users) => setAvailableUsers(users))
                .catch(() => setAvailableUsers([]));
        }
    }, [user]);

    const isOwnerOrAdmin = user?.role === "Admin" || (project && user?.id === project.ownerUserId);

    async function handleSaveEdit(e: FormEvent) {
        e.preventDefault();
        if (!editName.trim()) {
            setEditError("Project name is required.");
            return;
        }
        setSavingEdit(true);
        setEditError(null);
        try {
            await updateProject(projectId, {
                name: editName.trim(),
                description: editDesc.trim() || undefined,
                gitHubRepoUrl: editGitHubRepoUrl.trim() || undefined,
                status: editStatus,
            });
            setIsEditOpen(false);
            loadProjects();
        } catch (err) {
            if (isAxiosError(err)) {
                setEditError(err.response?.data?.error ?? "Failed to update project.");
            } else {
                setEditError("An unexpected error occurred.");
            }
        } finally {
            setSavingEdit(false);
        }
    }

    async function handleAddMember(e: FormEvent) {
        e.preventDefault();
        const targetUserId = selectedUserId !== "" ? Number(selectedUserId) : Number(manualUserId);
        if (!targetUserId || isNaN(targetUserId)) {
            setMemberError("Please select or enter a valid User ID.");
            return;
        }
        setAddingMember(true);
        setMemberError(null);
        try {
            await addProjectMember(projectId, targetUserId);
            setIsAddMemberOpen(false);
            setSelectedUserId("");
            setManualUserId("");
            loadProjects();
        } catch (err) {
            if (isAxiosError(err)) {
                setMemberError(err.response?.data?.error ?? "Failed to add member.");
            } else {
                setMemberError("An unexpected error occurred.");
            }
        } finally {
            setAddingMember(false);
        }
    }

    async function handleConfirmRemoveMember() {
        if (!memberToRemove) return;
        setIsRemovingMember(true);
        setRemoveMemberError(null);
        try {
            await removeProjectMember(projectId, memberToRemove.userId);
            setMemberToRemove(null);
            loadProjects();
        } catch (err) {
            if (isAxiosError(err)) {
                setRemoveMemberError(err.response?.data?.error ?? "Failed to remove member.");
            } else {
                setRemoveMemberError("An unexpected error occurred.");
            }
        } finally {
            setIsRemovingMember(false);
        }
    }

    async function handleDeleteProject() {
        setDeleting(true);
        setDeleteError(null);
        try {
            await deleteProject(projectId);
            navigate("/projects", { replace: true });
        } catch (err) {
            if (isAxiosError(err)) {
                setDeleteError(err.response?.data?.error ?? "Cannot delete project.");
            } else {
                setDeleteError("An unexpected error occurred.");
            }
        } finally {
            setDeleting(false);
        }
    }

    async function handleSyncAllPrs() {
        setSyncingPrs(true);
        setPrSyncMessage(null);
        try {
            const updated = await syncProjectPullRequests(projectId);
            setPullRequests(updated);
            setPrSyncMessage(`Successfully refreshed ${updated.length} pull request(s) from GitHub.`);
            setTimeout(() => setPrSyncMessage(null), 4000);
        } catch (err) {
            if (isAxiosError(err)) {
                setPrSyncMessage(err.response?.data?.error ?? "Failed to sync pull requests with GitHub.");
            } else {
                setPrSyncMessage("An unexpected error occurred during sync.");
            }
        } finally {
            setSyncingPrs(false);
        }
    }

    function getStatusBadge(status: ProjectStatus) {
        switch (status) {
            case "Active": return <Badge variant="success">Active</Badge>;
            case "OnHold": return <Badge variant="warning">On Hold</Badge>;
            case "Archived": return <Badge variant="neutral">Archived</Badge>;
            default: return <Badge>{status}</Badge>;
        }
    }

    function getPrStateBadge(state: string, isDraft: boolean) {
        if (isDraft) {
            return <span className="badge badge-neutral">Draft</span>;
        }
        switch (state.toLowerCase()) {
            case "merged":
                return <span className="badge badge-purple">Merged</span>;
            case "closed":
                return <span className="badge badge-danger">Closed</span>;
            case "open":
            default:
                return <span className="badge badge-success">Open</span>;
        }
    }

    if (loading) return <p className="page-state">Loading project details…</p>;
    if (pageError || !project) {
        return (
            <div className="projects-container">
                <div className="form-error" role="alert">{pageError ?? "Project not found."}</div>
                <Link to="/projects" className="btn">← Back to Projects</Link>
            </div>
        );
    }

    // Filter out users who are already members
    const nonMemberUsers = availableUsers.filter(
        (u) => !project.members.some((m) => m.userId === u.id)
    );

    return (
        <div className="projects-container">
            <div className="page-header">
                <div>
                    <Link to="/projects" className="back-link">← All Projects</Link>
                    <div className="project-header-title">
                        <span className="project-key">{project.key}</span>
                        <h2>{project.name}</h2>
                        {getStatusBadge(project.status)}
                    </div>
                </div>

                {isOwnerOrAdmin && (
                    <div className="header-actions">
                        <button className="btn" onClick={() => setIsEditOpen(true)}>
                            Edit Project
                        </button>
                        <button className="btn btn-danger" onClick={() => setIsDeleteOpen(true)}>
                            Delete
                        </button>
                    </div>
                )}
            </div>

            {/* Overview Card */}
            <div className="detail-card">
                <h3>Overview</h3>
                <p className="detail-desc">{project.description || "No description provided."}</p>
                <div className="detail-grid">
                    <div>
                        <span className="detail-label">Project Owner</span>
                        <p className="detail-value">👤 {project.ownerName}</p>
                    </div>
                    <div>
                        <span className="detail-label">GitHub Repository</span>
                        <p className="detail-value">
                            {project.gitHubRepoUrl ? (
                                <a 
                                    href={project.gitHubRepoUrl} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                                >
                                    <span>🐙</span> {project.gitHubRepoUrl.replace(/^https?:\/\/github\.com\//, "")} ↗
                                </a>
                            ) : (
                                <span style={{ color: "var(--muted)", fontStyle: "italic", fontSize: "13px" }}>
                                    Not linked {isOwnerOrAdmin && <span style={{ cursor: "pointer", textDecoration: "underline", color: "var(--color-royal-violet)" }} onClick={() => setIsEditOpen(true)}>(Click to connect)</span>}
                                </span>
                            )}
                        </p>
                    </div>
                    <div>
                        <span className="detail-label">Created Date</span>
                        <p className="detail-value">{formatDate(project.createdAtUtc)}</p>
                    </div>
                    <div>
                        <span className="detail-label">Last Updated</span>
                        <p className="detail-value">{formatDate(project.updatedAtUtc)}</p>
                    </div>
                </div>
            </div>

            {/* Project Pull Requests Section */}
            <div className="detail-card" style={{ marginTop: "24px" }}>
                <div className="card-header-flex">
                    <div>
                        <h3>Pull Requests ({pullRequests.length})</h3>
                        <p className="page-subtitle">
                            All pull requests linked to tasks in this project, showing who created each PR and live status.
                        </p>
                    </div>
                    <button 
                        className="btn" 
                        onClick={handleSyncAllPrs}
                        disabled={syncingPrs}
                        style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                    >
                        <span>🔄</span> {syncingPrs ? "Syncing PRs…" : "Sync All PRs"}
                    </button>
                </div>

                {prSyncMessage && (
                    <div className="form-success" style={{ marginBottom: "16px" }}>
                        {prSyncMessage}
                    </div>
                )}

                {loadingPrs ? (
                    <p className="page-state">Loading pull requests…</p>
                ) : pullRequests.length === 0 ? (
                    <div className="empty-state" style={{ padding: "36px 16px" }}>
                        <div style={{ fontSize: "28px", marginBottom: "8px" }}>🔀</div>
                        <h4>No Pull Requests Linked Yet</h4>
                        <p style={{ margin: "4px 0 0", fontSize: "13px" }}>
                            When team members link GitHub PRs inside individual task details, they will automatically appear here with author details and status updates.
                        </p>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Pull Request</th>
                                    <th>Whose PR (Author)</th>
                                    <th>Status</th>
                                    <th>Task</th>
                                    <th>Last Synced</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pullRequests.map((pr) => (
                                    <tr key={pr.id}>
                                        <td>
                                            <a 
                                                href={pr.htmlUrl} 
                                                target="_blank" 
                                                rel="noreferrer" 
                                                style={{ fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "6px" }}
                                            >
                                                <span>#{pr.pullRequestNumber}</span>
                                                <span>{pr.title || `${pr.repositoryOwner}/${pr.repositoryName}#${pr.pullRequestNumber}`}</span>
                                                <span style={{ fontSize: "11px", color: "var(--muted)" }}>↗</span>
                                            </a>
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                {pr.authorAvatarUrl ? (
                                                    <img 
                                                        src={pr.authorAvatarUrl} 
                                                        alt={pr.authorGitHubUsername || "Author"} 
                                                        style={{ width: "24px", height: "24px", borderRadius: "50%", border: "1px solid var(--border)" }}
                                                    />
                                                ) : (
                                                    <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--bg)", display: "inline-grid", placeItems: "center", fontSize: "11px", border: "1px solid var(--border)" }}>
                                                        👤
                                                    </span>
                                                )}
                                                <div>
                                                    <div style={{ fontWeight: 500, fontSize: "13px" }}>
                                                        {pr.authorGitHubUsername ? (
                                                            <a 
                                                                href={`https://github.com/${pr.authorGitHubUsername}`} 
                                                                target="_blank" 
                                                                rel="noreferrer"
                                                            >
                                                                @{pr.authorGitHubUsername}
                                                            </a>
                                                        ) : (
                                                            <span className="text-muted">Unknown GitHub user</span>
                                                        )}
                                                    </div>
                                                    {pr.linkedByUserName && (
                                                        <div style={{ fontSize: "11px", color: "var(--muted)" }}>
                                                            Linked by {pr.linkedByUserName}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            {getPrStateBadge(pr.state, pr.isDraft)}
                                            {pr.syncError && (
                                                <span title={pr.syncError} style={{ marginLeft: "6px", cursor: "help", color: "var(--danger)" }}>
                                                    ⚠️
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            <Link 
                                                to={`/tasks/${pr.taskId}`} 
                                                style={{ fontSize: "13px", display: "inline-flex", alignItems: "center", gap: "4px" }}
                                            >
                                                <span className="project-key" style={{ fontSize: "10px", padding: "1px 5px" }}>
                                                    {pr.taskKey}
                                                </span>
                                                <span>{pr.taskTitle}</span>
                                            </Link>
                                        </td>
                                        <td style={{ fontSize: "12px", color: "var(--muted)" }}>
                                            {pr.lastSyncedAtUtc && formatDateTime(pr.lastSyncedAtUtc)
                                                ? `${formatDateTime(pr.lastSyncedAtUtc)}${formatRelativeTime(pr.lastSyncedAtUtc) ? ` (${formatRelativeTime(pr.lastSyncedAtUtc)})` : ""}`
                                                : "Never"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Team Members Section */}
            <div className="detail-card" style={{ marginTop: "24px" }}>
                <div className="card-header-flex">
                    <div>
                        <h3>Team Members ({project.members.length})</h3>
                        <p className="page-subtitle">Users assigned to collaborate on tasks in this project.</p>
                    </div>
                    {isOwnerOrAdmin && (
                        <button className="btn btn-primary" onClick={() => setIsAddMemberOpen(true)}>
                            + Add Member
                        </button>
                    )}
                </div>
                <div className="table-responsive">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Member</th>
                                <th>Email</th>
                                <th>System Role</th>
                                <th>Joined Date</th>
                                {isOwnerOrAdmin && <th>Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {project.members.map((member) => {
                                const isOwner = member.userId === project.ownerUserId;
                                return (
                                    <tr key={member.id}>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                {member.avatarUrl ? (
                                                    <img
                                                        src={member.avatarUrl}
                                                        alt={member.fullName}
                                                        className="assignee-bubble"
                                                        style={{ width: "24px", height: "24px", objectFit: "cover", borderRadius: "50%", border: "1px solid var(--border)" }}
                                                    />
                                                ) : (
                                                    <div
                                                        className="assignee-bubble"
                                                        style={{ width: "24px", height: "24px", fontSize: "10px" }}
                                                    >
                                                        {member.fullName.charAt(0).toUpperCase()}
                                                    </div>
                                                )}
                                                <div>
                                                    <strong>{member.fullName}</strong>
                                                    {member.gitHubUsername && (
                                                        <span style={{ fontSize: "11px", color: "var(--muted)", marginLeft: "4px" }}>
                                                            (@{member.gitHubUsername})
                                                        </span>
                                                    )}
                                                    {isOwner && <span className="owner-badge" style={{ marginLeft: "6px" }}>Owner</span>}
                                                </div>
                                            </div>
                                        </td>
                                        <td>{member.email}</td>
                                        <td>
                                            <Badge variant={member.role === "Admin" ? "primary" : member.role === "ProjectManager" ? "warning" : "neutral"}>{member.role}</Badge>
                                        </td>
                                        <td>{formatDate(member.addedAtUtc)}</td>
                                        {isOwnerOrAdmin && (
                                            <td>
                                                {!isOwner ? (
                                                    <button
                                                        type="button"
                                                        className="btn-action-delete"
                                                        onClick={() => {
                                                            setMemberToRemove(member);
                                                            setRemoveMemberError(null);
                                                        }}
                                                    >
                                                        Remove
                                                    </button>
                                                ) : (
                                                    <span className="text-muted" style={{ fontSize: "12px" }}>Owner</span>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Edit Project Modal */}
            <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Project Details">
                {editError && <div className="form-error">{editError}</div>}
                <form onSubmit={handleSaveEdit} noValidate>
                    <div className="field">
                        <label htmlFor="edit-name">Project Name</label>
                        <input
                            id="edit-name"
                            type="text"
                            maxLength={150}
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                        />
                    </div>
                    <div className="field">
                        <label htmlFor="edit-github">GitHub Repository Link (optional)</label>
                        <input
                            id="edit-github"
                            type="url"
                            placeholder="e.g. https://github.com/owner/repository"
                            maxLength={500}
                            value={editGitHubRepoUrl}
                            onChange={(e) => setEditGitHubRepoUrl(e.target.value)}
                        />
                    </div>
                    <div className="field">
                        <label htmlFor="edit-desc">Description</label>
                        <textarea
                            id="edit-desc"
                            rows={3}
                            className="field-textarea"
                            maxLength={2000}
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                        />
                    </div>
                    <div className="field">
                        <label htmlFor="edit-status">Status</label>
                        <select
                            id="edit-status"
                            className="filter-select"
                            style={{ width: "100%" }}
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value as ProjectStatus)}
                        >
                            <option value="Active">Active</option>
                            <option value="OnHold">On Hold</option>
                            <option value="Archived">Archived</option>
                        </select>
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn" onClick={() => setIsEditOpen(false)}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={savingEdit}>
                            {savingEdit ? "Saving…" : "Save Changes"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Add Member Modal */}
            <Modal isOpen={isAddMemberOpen} onClose={() => setIsAddMemberOpen(false)} title="Add Team Member">
                {memberError && <div className="form-error">{memberError}</div>}
                <form onSubmit={handleAddMember} noValidate>
                    {availableUsers.length > 0 ? (
                        <div className="field">
                            <label htmlFor="select-user">Select Developer</label>
                            <select
                                id="select-user"
                                className="filter-select"
                                style={{ width: "100%", padding: "8px" }}
                                value={selectedUserId}
                                onChange={(e) => setSelectedUserId(e.target.value ? Number(e.target.value) : "")}
                            >
                                <option value="">-- Choose an active user --</option>
                                {nonMemberUsers.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.fullName} ({u.email}) — {u.role}
                                    </option>
                                ))}
                            </select>
                        </div>
                    ) : (
                        <div className="field">
                            <label htmlFor="manual-user-id">User ID to Add</label>
                            <input
                                id="manual-user-id"
                                type="number"
                                placeholder="Enter user numeric ID (e.g. 2)"
                                value={manualUserId}
                                onChange={(e) => setManualUserId(e.target.value)}
                            />
                        </div>
                    )}
                    <div className="modal-actions">
                        <button type="button" className="btn" onClick={() => setIsAddMemberOpen(false)}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={addingMember}>
                            {addingMember ? "Adding…" : "Add to Team"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Remove Member Confirmation Modal */}
            <Modal
                isOpen={!!memberToRemove}
                onClose={() => {
                    if (!isRemovingMember) setMemberToRemove(null);
                }}
                title="Remove Team Member"
            >
                {removeMemberError && <div className="form-error">{removeMemberError}</div>}
                <p>
                    Are you sure you want to remove <strong>{memberToRemove?.fullName}</strong> ({memberToRemove?.email}) from this project?
                </p>
                <div className="modal-actions" style={{ marginTop: "20px" }}>
                    <button
                        type="button"
                        className="btn"
                        disabled={isRemovingMember}
                        onClick={() => setMemberToRemove(null)}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="btn btn-danger"
                        disabled={isRemovingMember}
                        onClick={handleConfirmRemoveMember}
                    >
                        {isRemovingMember ? "Removing…" : "Confirm Remove"}
                    </button>
                </div>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} title="Delete Project">
                {deleteError && <div className="form-error">{deleteError}</div>}
                <p>
                    Are you sure you want to permanently delete <strong>{project.name}</strong>?
                </p>
                <p style={{ color: "var(--muted)", fontSize: "13px" }}>
                    This action cannot be undone. Projects with active tasks cannot be deleted.
                </p>
                <div className="modal-actions">
                    <button type="button" className="btn" onClick={() => setIsDeleteOpen(false)}>
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="btn btn-danger"
                        disabled={deleting}
                        onClick={handleDeleteProject}
                    >
                        {deleting ? "Deleting…" : "Confirm Delete"}
                    </button>
                </div>
            </Modal>
        </div>
    );
}
