#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/HUD.h"
#include "SnowRun.generated.h"

class UStaticMeshComponent;
class USceneComponent;
class UMaterialInstanceDynamic;
class ACameraActor;

UCLASS()
class ASnowMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    ASnowMode();
};

UCLASS()
class ASnowRun : public APlayerController
{
    GENERATED_BODY()
public:
    ASnowRun();
    void BeginPlay() override;
    void PlayerTick(float Delta) override;
    float Time = 0;
    bool Playing = false, Finished = false, Aiming = false, Hit = false;
    FVector2D Aim, Button;
    float Radius = 45;
    FVector BearCenter() const;
private:
    UPROPERTY() TObjectPtr<USceneComponent> Runner;
    UPROPERTY() TObjectPtr<USceneComponent> Head;
    UPROPERTY() TObjectPtr<USceneComponent> Bear;
    UPROPERTY() TObjectPtr<USceneComponent> Shot;
    UPROPERTY() TArray<TObjectPtr<USceneComponent>> Legs;
    UPROPERTY() TArray<TObjectPtr<USceneComponent>> Powder;
    UPROPERTY() TObjectPtr<ACameraActor> Camera;
    UPROPERTY() TObjectPtr<AActor> Scene;
    UPROPERTY() TMap<FColor,TObjectPtr<UMaterialInstanceDynamic>> Paint;
    bool Pressed = false, Steering = false, Flying = false;
    FVector2D Down, StartAim;
    FVector Velocity;
    float Lane = 0, StartLane = 0, Flight = 0;
    USceneComponent* Group(USceneComponent* Parent, FVector Position);
    UStaticMeshComponent* Piece(USceneComponent* Parent, const TCHAR* Shape, FVector Pos, FVector Scale, FColor Tint);
    void Build();
    void ResetRun();
    void Fire();
    void Pose();
};

UCLASS()
class ASnowHUD : public AHUD
{
    GENERATED_BODY()
public:
    void DrawHUD() override;
};
