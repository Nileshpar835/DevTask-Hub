namespace DevTaskHub.Api.Dtos;

public record TaskStatusBreakdownDto(
    int ToDo,
    int InProgress,
    int InReview,
    int Done
);

public record UrgentTaskSummaryDto(
    int Id,
    int ProjectId,
    string ProjectKey,
    string Title,
    string Priority,
    string Status,
    DateTime? DueDateUtc
);

public record AdminDashboardDto(
    int TotalProjects,
    int TotalActiveProjects,
    int TotalUsers,
    int TotalDevelopers,
    int TotalTasks,
    int OverdueTasksCount,
    TaskStatusBreakdownDto StatusBreakdown,
    IReadOnlyList<TaskActivityLogDto> RecentActivities,
    int TotalProjectManagers = 0
);

public record ProjectManagerDashboardDto(
    int TotalManagedProjects,
    int ActiveManagedProjects,
    int TotalProjectTasks,
    int OverdueTasksCount,
    TaskStatusBreakdownDto StatusBreakdown,
    IReadOnlyList<UrgentTaskSummaryDto> OverdueTasks,
    IReadOnlyList<TaskActivityLogDto> RecentActivities,
    IReadOnlyList<ProjectSummaryDto> ManagedProjects
);

public record DeveloperDashboardDto(
    int TotalAssignedTasks,
    TaskStatusBreakdownDto StatusBreakdown,
    IReadOnlyList<UrgentTaskSummaryDto> OverdueTasks,
    IReadOnlyList<UrgentTaskSummaryDto> DueSoonTasks,
    IReadOnlyList<ProjectSummaryDto> MyProjects
);