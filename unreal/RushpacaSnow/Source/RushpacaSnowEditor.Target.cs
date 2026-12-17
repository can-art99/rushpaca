using UnrealBuildTool;
public class RushpacaSnowEditorTarget : TargetRules
{
    public RushpacaSnowEditorTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        ExtraModuleNames.Add("RushpacaSnow");
    }
}
