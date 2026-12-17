using UnrealBuildTool;
public class RushpacaSnowTarget : TargetRules
{
    public RushpacaSnowTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        ExtraModuleNames.Add("RushpacaSnow");
    }
}
