namespace DevTaskHub.Api.Domain;

public static class Role
{
    public const int AdminId = 1;
    public const int DeveloperId = 2;
    public const int ProjectManagerId = 3;

    public const string Admin = "Admin";
    public const string Developer = "Developer";
    public const string ProjectManager = "ProjectManager";

    public const string AdminOrProjectManager = "Admin,ProjectManager";
}
