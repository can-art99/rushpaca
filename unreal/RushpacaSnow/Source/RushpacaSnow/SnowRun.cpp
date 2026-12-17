#include "SnowRun.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Engine/DirectionalLight.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "InputCoreTypes.h"

ASnowMode::ASnowMode()
{
    PlayerControllerClass = ASnowRun::StaticClass();
    HUDClass = ASnowHUD::StaticClass();
    DefaultPawnClass = nullptr;
}

ASnowRun::ASnowRun()
{
    bAutoManageActiveCameraTarget = false;
    bShowMouseCursor = true;
}

USceneComponent* ASnowRun::Group(USceneComponent* Parent, FVector Position)
{
    auto* Node = NewObject<USceneComponent>(Scene);
    Scene->AddInstanceComponent(Node);
    if (Parent) Node->SetupAttachment(Parent);
    else Scene->SetRootComponent(Node);
    Node->SetRelativeLocation(Position);
    Node->RegisterComponent();
    return Node;
}

UStaticMeshComponent* ASnowRun::Piece(USceneComponent* Parent, const TCHAR* Shape, FVector Pos, FVector Scale, FColor Tint)
{
    auto* Part = NewObject<UStaticMeshComponent>(Scene);
    Scene->AddInstanceComponent(Part);
    Part->SetupAttachment(Parent);
    const FString Path = FString::Printf(TEXT("/Engine/BasicShapes/%s.%s"), Shape, Shape);
    Part->SetStaticMesh(LoadObject<UStaticMesh>(nullptr, *Path));
    Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    Part->SetRelativeLocation(Pos);
    Part->SetRelativeScale3D(Scale);
    if (!Paint.Contains(Tint))
    {
        auto* Base = LoadObject<UMaterialInterface>(nullptr, TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
        auto* Mat = UMaterialInstanceDynamic::Create(Base, Scene);
        if (Mat) Mat->SetVectorParameterValue(TEXT("Color"), FLinearColor::FromSRGBColor(Tint));
        Paint.Add(Tint, Mat);
    }
    Part->SetMaterial(0, Paint[Tint]);
    Part->RegisterComponent();
    return Part;
}

void ASnowRun::BeginPlay()
{
    Super::BeginPlay();
    if (!IsLocalController()) return;
    Scene = GetWorld()->SpawnActor<AActor>();
    Build();
    Camera = GetWorld()->SpawnActor<ACameraActor>();
    Camera->GetCameraComponent()->FieldOfView = 74;
    SetViewTarget(Camera);
    ResetRun();
    Playing = false;
}

void ASnowRun::Build()
{
    auto* Root = Group(nullptr, FVector::ZeroVector);
    const FColor Snow(225,242,249), Fir(35,92,96), Bark(92,63,51), Cream(245,211,161), Ink(45,36,48);
    Piece(Root,TEXT("Cube"),{20500,0,4200},{2,650,100},FColor(147,200,221));
    for (int i=-7; i<=7; ++i)
    {
        const float Peak = i%2 ? 29.f : 39.f;
        Piece(Root,TEXT("Cone"),{17200.,i*2100.,Peak*45},{47,49,Peak},FColor(161,189,205));
    }
    Piece(Root,TEXT("Cube"),{6500,0,-80},{180,180,1.5},Snow);
    Piece(Root,TEXT("Cube"),{6500,0,-6},{165,5,0.1},FColor(178,211,226));
    FRandomStream Rng(1729);
    for (int i=0; i<58; ++i)
    {
        const float X = -500.f + i*270.f;
        const float Y = (i%2 ? 1 : -1)*Rng.FRandRange(430,1250);
        const float S = Rng.FRandRange(.8f,1.6f);
        Piece(Root,TEXT("Cylinder"),{X,Y,55*S},{.34*S,.34*S,1.1*S},Bark);
        Piece(Root,TEXT("Cone"),{X,Y,175*S},{2.3*S,2.3*S,2.8*S},Fir);
        Piece(Root,TEXT("Cone"),{X,Y,238*S},{1.5*S,1.5*S,1.7*S},Snow);
    }
    Runner = Group(Root,{0,0,0});
    Piece(Runner,TEXT("Sphere"),{0,0,78},{1.12,.65,.76},Cream);
    Head = Group(Runner,{39,0,88});
    Piece(Head,TEXT("Sphere"),{4,0,27},{.38,.39,.88},Cream);
    Piece(Head,TEXT("Sphere"),{12,0,69},{.53,.45,.46},Cream);
    Piece(Head,TEXT("Sphere"),{32,0,63},{.30,.37,.24},Snow);
    for (int Side : {-1,1})
    {
        Piece(Head,TEXT("Sphere"),{6,Side*14.,96},{.13,.12,.42},Cream);
        Piece(Head,TEXT("Sphere"),{23,Side*19.,73},{.065,.065,.075},Ink);
        for (int End : {-1,1})
        {
            auto* Hip = Group(Runner,{End*33.,Side*17.,61});
            Legs.Add(Hip);
            Piece(Hip,TEXT("Sphere"),{0,0,-27},{.17,.17,.65},Cream);
            Piece(Hip,TEXT("Sphere"),{1,0,-55},{.19,.18,.14},Bark);
        }
    }
    for (int i=0;i<8;++i)
        Powder.Add(Piece(Runner,TEXT("Sphere"),{0,0,0},{.09,.09,.09},Snow));
    Bear = Group(Root,{7200,300,0});
    Piece(Bear,TEXT("Sphere"),{0,0,88},{1.95,1.2,1.45},Snow);
    Piece(Bear,TEXT("Sphere"),{-82,0,120},{1.02,.96,.97},Snow);
    Piece(Bear,TEXT("Sphere"),{-124,0,112},{.44,.55,.40},Snow);
    Piece(Bear,TEXT("Sphere"),{-145,0,118},{.15,.28,.17},Ink);
    for (int Side : {-1,1})
    {
        Piece(Bear,TEXT("Sphere"),{-76,Side*32.,160},{.28,.27,.28},Snow);
        Piece(Bear,TEXT("Sphere"),{-116,Side*29.,135},{.1,.1,.1},Ink);
        for (int End : {-1,1})
            Piece(Bear,TEXT("Sphere"),{End*52.,Side*36.,37},{.44,.43,.79},Snow);
    }
    Shot = Piece(Root,TEXT("Sphere"),{0,0,0},{.21,.21,.21},FColor(71,215,190));
    auto* Sun = GetWorld()->SpawnActor<ADirectionalLight>();
    Sun->SetActorRotation(FRotator(-52,32,0));
    Sun->GetLightComponent()->SetIntensity(3.0f);
    auto* Fill = GetWorld()->SpawnActor<ADirectionalLight>();
    Fill->SetActorRotation(FRotator(-22,-140,0));
    Fill->GetLightComponent()->SetIntensity(1.4f);
    Fill->GetLightComponent()->SetCastShadows(false);
}

FVector ASnowRun::BearCenter() const
{
    return Bear->GetComponentLocation()+FVector(0,0,90);
}

void ASnowRun::ResetRun()
{
    Time = Lane = Flight = 0;
    Playing = true;
    Finished = Hit = Aiming = Flying = Steering = false;
    Shot->SetVisibility(false);
    Pose();
}

void ASnowRun::Pose()
{
    float X = Time*600.f;
    Runner->SetWorldLocation({X,Lane,3*FMath::Abs(FMath::Sin(Time*12))});
    for (int i=0;i<Legs.Num();++i)
        Legs[i]->SetRelativeRotation(FRotator((i==0 || i==3 ? 1 : -1)*30*FMath::Sin(Time*12),0,0));
    for (int i=0;i<Powder.Num();++i)
    {
        float T = FMath::Frac(Time*2+i/8.f);
        Powder[i]->SetRelativeLocation({-30-103*T,(i%2 ? 19 : -19)*(1+T),4+75*T*(1-T)});
    }
    Bear->SetWorldLocation({7200,Hit ? 130+FMath::Clamp(Flight,0.f,1.f)*500 : 270-155*FMath::Clamp((Time-7)/4,0.f,1.f),0});
    Bear->SetWorldRotation(FRotator(0,Hit ? -80 : 0,0));
    Camera->SetActorLocationAndRotation(FVector(X-345,Lane*.78,228),FRotator(-13,0,0));
}

void ASnowRun::Fire()
{
    FVector Origin, Direction;
    if (!DeprojectScreenPositionToWorld(Aim.X,Aim.Y,Origin,Direction)) return;
    const FVector Center = BearCenter();
    const double Distance = FMath::Clamp(FVector::DotProduct(Center-Origin,Direction),400.,5000.);
    const FVector Start = Head->GetComponentTransform().TransformPosition({41,0,63});
    Velocity = (Origin+Direction*Distance-Start).GetSafeNormal()*3700;
    Shot->SetWorldLocation(Start);
    Shot->SetVisibility(true);
    Flight = 0;
    Flying = true;
}

void ASnowRun::PlayerTick(float Dt)
{
    Super::PlayerTick(Dt);
    if (!Camera) return;
    int W,H;
    GetViewportSize(W,H);
    if (W<=0 || H<=0) return;
    Radius = FMath::Clamp(H*.08f,26.f,110.f);
    Button = {W-1.85f*Radius,H-1.7f*Radius};
    float Px=0,Py=0;
    bool Touch=false;
    GetInputTouchState(ETouchIndex::Touch1,Px,Py,Touch);
    bool Held = Touch;
    if (!Touch && IsInputKeyDown(EKeys::LeftMouseButton))
        Held = GetMousePosition(Px,Py);
    FVector2D P(Px,Py);
    if (Held && !Pressed)
    {
        Down = P;
        if (!Playing) ResetRun();
        else if (FVector2D::Distance(P,Button)<Radius*1.3)
        {
            Aiming = true;
            StartAim = Aim = FVector2D(W*.5,H*.47);
        }
        else { Steering = true; StartLane = Lane; }
    }
    if (Playing)
    {
        if (Held && Aiming)
        {
            Aim = StartAim+(P-Down)*1.45;
            Aim.X = FMath::Clamp(Aim.X,0.,double(W));
            Aim.Y = FMath::Clamp(Aim.Y,0.,double(H));
        }
        if (Held && Steering)
            Lane = FMath::Clamp(StartLane+float(P.X-Down.X)*850/W,-215.f,215.f);
        Time = FMath::Min(20.f,Time+Dt);
        Pose();
        Head->SetRelativeRotation(FRotator(Aiming ? (H*.47-Aim.Y)*60/H : 0,Aiming ? (Aim.X-W*.5)*110/W : 0,0));
        if (!Held && Pressed)
        {
            if (Aiming && !Hit) Fire();
            Steering = Aiming = false;
        }
        if (Flying)
        {
            const FVector A = Shot->GetComponentLocation(), B = A+Velocity*Dt;
            const FVector Nearest = FMath::ClosestPointOnSegment(BearCenter(),A,B);
            Flight += Dt;
            Hit = FVector::DistSquared(Nearest,BearCenter()) < 95.*95.;
            Shot->SetWorldLocation(B);
            if (Hit || Flight>1.5f)
            {
                Flying = false;
                Shot->SetVisibility(false);
                Flight = 0;
            }
        }
        else if (Hit) Flight += Dt;
        if (Time>=20) { Finished=true; Playing=Aiming=Steering=false; }
    }
    Pressed=Held;
}

void ASnowHUD::DrawHUD()
{
    Super::DrawHUD();
    auto* Run = Cast<ASnowRun>(GetOwningPlayerController());
    if (!Run || !Canvas) return;
    const float W=Canvas->SizeX, H=Canvas->SizeY;
    const float S=FMath::Clamp(H/500.f,.7f,3.f);
    const FLinearColor Navy(.035,.10,.13,.9), White=FLinearColor::White;
    auto Text = [&](const FString& Label,float X,float Y,float Size)
    {
        float Width, Height;
        auto* Font = GEngine->GetMediumFont();
        GetTextSize(Label,Width,Height,Font,Size);
        DrawText(Label,White,X-Width/2,Y-Height/2,Font,Size);
    };
    auto Ring = [&](FVector2D Center,float R,FLinearColor Color,float Thickness)
    {
        for (int i=0;i<32;++i)
        {
            float A=i*2*PI/32,B=(i+1)*2*PI/32;
            DrawLine(Center.X+R*FMath::Cos(A),Center.Y+R*FMath::Sin(A),
                     Center.X+R*FMath::Cos(B),Center.Y+R*FMath::Sin(B),Color,Thickness);
        }
    };
    if (!Run->Playing)
    {
        DrawRect(Navy,W*.12,H*.30,W*.76,H*.40);
        Text(Run->Finished ? (Run->Hit ? TEXT("İSABET!") : TEXT("PARKUR TAMAMLANDI")) : TEXT("RUSHPACA  /  KARLI PARKUR"),W*.5,H*.4,1.6*S);
        Text(Run->Finished ? TEXT("Tekrar koşmak için dokun") : TEXT("20 saniye  •  Başlamak için dokun"),W*.5,H*.51,S);
        Text(TEXT("Kaydır: yön ver     /     TÜKÜR: sürükle ve bırak"),W*.5,H*.60,.82*S);
        return;
    }
    DrawRect(Navy,W*.04,H*.06,94*S,34*S);
    Text(FString::Printf(TEXT("%02d sn"),FMath::CeilToInt(20-Run->Time)),W*.04+47*S,H*.06+17*S,1.2*S);
    const auto B=Run->Button;
    Ring(B,Run->Radius,Navy,Run->Radius*.30);
    Ring(B,Run->Radius,White,2*S);
    Text(TEXT("TÜKÜR"),B.X,B.Y,.95*S);
    if (Run->Aiming)
    {
        Ring(Run->Aim,10*S,Navy,4*S);
        Ring(Run->Aim,10*S,White,1.8*S);
    }
    if (Run->Hit) Text(TEXT("İSABET  +1"),W*.5,H*.13,1.25*S);
    else if (Run->Time>=6 && Run->Time<=12)
    {
        FVector2D Mark;
        if (Run->ProjectWorldLocationToScreen(Run->BearCenter()+FVector(0,0,125),Mark))
        {
            const float X=FMath::Clamp(float(Mark.X),W*.09f,W*.91f), Y=FMath::Clamp(float(Mark.Y),H*.15f,H*.78f);
            const float R=12*S;
            const FLinearColor Amber(1,.42,.05);
            DrawLine(X,Y-R,X+R,Y,Amber,3*S);
            DrawLine(X+R,Y,X,Y+R,Amber,3*S);
            DrawLine(X,Y+R,X-R,Y,Amber,3*S);
            DrawLine(X-R,Y,X,Y-R,Amber,3*S);
        }
    }
}
