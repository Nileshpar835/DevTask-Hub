using System;

namespace DevTaskHub.Api.Domain;

public class UserRole
{
    public const int AdminRoleId = Domain.Role.AdminId;
    public const int DeveloperRoleId = Domain.Role.DeveloperId;
    public const int ProjectManagerRoleId = Domain.Role.ProjectManagerId;
    public const string Admin = Domain.Role.Admin;
    public const string Developer = Domain.Role.Developer;
    public const string ProjectManager = Domain.Role.ProjectManager;

    public int Id { get; set; }
    public int UserId { get; set; }
    public int RoleId { get; set; } = DeveloperRoleId;
    public string Role { get; set; } = Developer;

    public User User { get; set; } = null!;
}
