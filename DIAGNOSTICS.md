# Zwiftalizer diagnostics

How Zwiftalizer turned a parsed Zwift `Log.txt` into a diagnosis: every rule the advanced
analysis used (2023–2026), the thresholds that trigger it, what it means, and the fixes to try in order.

**Generated** from the production rule definitions and their English text, so it states what each
rule was designed to check, in the author's words. Field names (e.g. `antRxFailures[].failureRate`) refer to the output of
`parseLog()` in this repo, plus a few derived values: `fps.*` (FPS statistics),
`hardwareInfo.*` (CPU/GPU/platform classification) and `SensorMetrics.*`.

**Using it with an AI assistant:** give it your `Log.txt` (or the JSON from `parseLog()`) and this
file, and ask it to check each rule's trigger against the log and recommend fixes.

Thresholds reflect Zwift and hardware as of 2026. Log formats and hardware move on; the radio,
USB and network fundamentals don't.

Copyright © 2016–2026 Mike Hanney. Licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): share and adapt with credit; adaptations must use the same licence.

43 rules · 69 fixes

## Contents

- [Graphics and CPU/GPU performance](#graphics-and-cpugpu-performance) (15)
- [System hardware](#system-hardware) (4)
- [ANT+ sensors](#ant-sensors) (8)
- [Bluetooth sensors](#bluetooth-sensors) (4)
- [Network](#network) (12)
- [Fixes](#fixes) (69)

## Graphics and CPU/GPU performance

**Background (from the source)**

> Rules for detecting and diagnosing graphics performance issues including:
> - CPU bottlenecks (single-threaded performance)
> - Network-induced FPS drops (UDP packet processing overhead)
> - Low FPS detection
> - Hardware capability mismatches

### Critical FPS Performance Issues

`graphics-low-fps-critical` · priority **critical** · severity **critical** · score penalty 40

*Average FPS below 30 or minimum below 15 detected*

**Trigger**

- `fps.avg` < 30
- **or**
  - `fps.min` < 15
- **and not**
  - `worldId` = 0

**What it means**

Your system is struggling to maintain playable frame rates. This severely impacts game responsiveness and visual smoothness.

**Technical details**

FPS below 30 creates noticeable stuttering. FPS below 15 makes the game nearly unplayable. This indicates either severely underpowered hardware or configuration issues.

**Impact on the rider**

Game feels laggy and unresponsive. Difficult to maintain position in group rides.

**Research notes (from the source)**

> Average FPS below 30 or minimum below 15 indicates severe performance issues.
> This significantly impacts user experience and game playability.
>
> IMPORTANT: Excludes worldId = 0 (Menu) which has unusually high GPU demand

**Fixes, in order**

- [Verify Minimum Hardware Requirements](#fix-verifyminimumspecs)
- [Lower Game Resolution](#fix-lowerresolution)
- [Close Background Applications](#fix-closebackgroundapps)

### Legacy CPU Unsuitable for Modern 3D Applications

`graphics-cpu-legacy` · priority **critical** · severity **critical** · score penalty 50

*CPU older than Intel 4th generation detected*

**Trigger**

- `hardwareInfo.Cpu.Generation` < 4
- **and**
  - `hardwareInfo.Cpu.Generation` > 0
- **and**
  - `hardwareInfo.Cpu.Brand` = "Intel"

**What it means**

Your CPU is too old for modern 3D applications like Zwift. CPUs older than Intel 4th gen (or AMD equivalent) fundamentally lack the single-thread performance needed.

**Technical details**

Zwift is highly single-threaded and requires strong per-core performance. Legacy CPUs (pre-2013) simply cannot keep up with modern game demands, regardless of GPU power.

**Impact on the rider**

Severe performance issues during all scenarios. No amount of GPU or RAM upgrades will fix this - the CPU is the fundamental bottleneck.

**Research notes (from the source)**

> CPUs older than 4th generation Intel (or equivalent) are too old for modern 3D applications.
> These CPUs fundamentally lack the single-thread performance needed for Zwift.
>
> Key Insight: This is a platform upgrade situation. No amount of GPU or RAM
> will fix performance with a CPU this old.

**Fixes, in order**

- [Platform Upgrade Required](#fix-platformupgrade)
- [Consider Apple TV 4K or iPad](#fix-appletvoption)

### Windows ARM Architecture Not Supported

`graphics-windows-arm-unsupported` · priority **critical** · severity **critical** · score penalty 50

*Your device uses Windows ARM architecture which Zwift does not currently support*

**Trigger**

- `hardwareInfo.Platform.IsWindowsArm` = true
- **and**
  - `system.profile` contains "basic"
- **and**
  - `fps.avg` < 30

**What it means**

You're using a Windows ARM device (most likely a Microsoft Surface Pro X, Surface Laptop with Snapdragon processor, or similar ARM-based Windows laptop/tablet). Unfortunately, Zwift does not currently support ARM architecture on Windows platform, which results in poor performance and Basic graphics profile regardless of your hardware capabilities.

**Technical details**

Common Windows ARM devices include Microsoft Surface Pro X, Surface Laptop (Snapdragon models), and laptops with Snapdragon X Elite or X Plus processors. These devices use ARM CPUs (like Qualcomm Snapdragon) with Adreno GPUs, and Windows DirectX (D3D12/D3D11), but Zwift is not optimized for this architecture combination. The application runs through emulation which causes significant performance degradation.

**Impact on the rider**

Severe performance limitations regardless of hardware quality. Your device may be powerful, but Zwift cannot utilize it effectively on Windows ARM architecture.

**Research notes (from the source)**

> Detects Windows ARM systems (Microsoft Surface, Snapdragon laptops/tablets)
> with poor performance due to unsupported ARM architecture on Windows.
>
> Key Insight: Zwift does not yet support ARM architecture on Windows platform.
> Common devices: Microsoft Surface Pro X, Surface Laptop with Snapdragon,
> Snapdragon X Elite/Plus laptops. These show Basic profile and low FPS.
>
> Detection Strategy:
> - Platform.IsWindowsArm = true (detects D3D12/D3D11 + ARM CPU/GPU)
> - Profile = Basic (Zwift doesn't optimize for Windows ARM)
> - FPS < 30 (poor performance due to lack of native support)
>
> User Action: Contact Zwift HQ to request Windows ARM architecture support.
> This is a platform limitation, not a hardware upgrade situation.

**Fixes, in order**

- [Contact Zwift HQ to Request Windows ARM Support](#fix-contactzwiftarmsupport)
- [Consider Alternative Platform for Zwift](#fix-alternativeplatformarm)

### Video Screenshots Enabled

`graphics-video-screenshots-enabled` · priority **high** · severity **warning** · score penalty 15

*Video screenshot feature adds 10-15% CPU overhead continuously*

**Trigger**

- `session.isVideoCaptureEnabled` = true

**What it means**

Zwift's video screenshot feature constantly records gameplay for automatic highlight clips. This consumes significant CPU resources at all times, even when not recording.

**Technical details**

The feature creates low-quality clips anyway. Third-party screen recording software like OBS produces far superior results with better compression and quality control.

**Impact on the rider**

10-15% lower FPS across all scenarios. Most noticeable during CPU-intensive moments (group rides, busy areas).

**Research notes (from the source)**

> Video screenshots feature adds 10-15% CPU overhead at all times.
> This is an easy performance win - just disable it in settings.
>
> Key Insight: Video screenshots create low-quality clips anyway.
> Users should use OBS or similar tools for better quality recordings.

**Fixes, in order**

- [Disable Video Screenshots](#fix-disablevideoscreenshots)
- [Use OBS for High-Quality Recording](#fix-useobs)

### Moderate FPS Performance Issues

`graphics-low-fps-warning` · priority **high** · severity **warning** · score penalty 20

*Average FPS between 30-45 detected*

**Trigger**

- `fps.avg` ≥ 30
- **and**
  - `fps.avg` < 45
- **and not**
  - `worldId` = 0

**What it means**

Your system is maintaining playable but suboptimal frame rates. Performance is acceptable but noticeably less smooth than ideal 60 FPS.

**Technical details**

FPS in 30-45 range is functional but impacts visual smoothness, especially during fast descents or group sprint finishes.

**Impact on the rider**

Game is playable but lacks the smoothness of 60 FPS. Noticeable during high-speed sections.

**Research notes (from the source)**

> Average FPS between 30-45 indicates moderate performance issues.
> Not critical but noticeably impacts smoothness.
>
> IMPORTANT: Excludes worldId = 0 (Menu) which has unusually high GPU demand

**Fixes, in order**

- [Optimize Resolution for Your Hardware](#fix-optimizeresolution)
- [Check GPU Profile Assignment](#fix-checkgpuprofile)
- [Close Background Applications](#fix-closebackgroundapps)

### 4K Resolution on Low Profile Wasted

`graphics-resolution-4k-wasted` · priority **high** · severity **warning** · score penalty 15

*Running 4K resolution with Basic or Medium graphics profile*

**Trigger**

- `system.resolution` = 2160
- **and**
  - `system.profile` contains "basic"
- **and**
  - `system.profile` contains "medium"

**What it means**

You're running 4K resolution but your GPU is assigned Basic or Medium profile, so you're not seeing High-quality textures, lighting, and effects. You're paying a huge performance penalty for minimal visual benefit.

**Technical details**

4K resolution makes edges sharper but doesn't improve texture quality, lighting, shadows, or environmental details - those come from the profile level. You're getting 4x the pixel count without 4x the visual quality.

**Impact on the rider**

Significantly lower FPS with minimal visual improvement. Better to run 1440p and upgrade GPU for Ultra profile.

**Research notes (from the source)**

> Running 4K resolution with Basic or Medium profile wastes GPU performance
> for no visual benefit. The detail level is limited by profile, not resolution.
>
> Key Insight: Profile determines visual features (foliage, reflections, shadows).
> Resolution only affects sharpness. High resolution + low profile = wasted performance.

**Fixes, in order**

- [Drop Resolution from 4K](#fix-dropfrom4k)
- [Upgrade GPU for Ultra Profile](#fix-gpuupgradeultra)

### GPU Capable of Ultra Profile Not Receiving It

`graphics-profile-gpu-mismatch` · priority **high** · severity **warning** · score penalty 25

*Your GPU should be getting Ultra profile but isn't*

**Trigger**

- `system.profile` exists
- **and**
  - `hardwareInfo.Gpu.ExpectedProfile` = "Ultra"
  - **and not**
    - `system.profile` contains "ultra"

**What it means**

Zwift automatically assigns graphics profiles based on GPU detection. Your GPU is capable of Ultra profile but is currently assigned a lower profile. This may be due to new GPU not yet recognized by Zwift, or driver issues.

**Technical details**

Graphics profile determines texture quality, lighting, shadows, environmental effects, and overall visual fidelity. Ultra profile shows significantly more detail than lower profiles.

**Impact on the rider**

Missing out on significantly better visuals that your GPU can easily handle. Lower quality textures, lighting, and environmental effects.

**Research notes (from the source)**

> Detects when GPU is capable of Ultra profile but system is receiving lower profile.
> Two possible causes:
> 1. Driver issue - outdated or missing Nvidia drivers
> 2. New GPU not yet ratified by Zwift HQ (e.g., Intel Arc, Nvidia 50-series)
>
> Key Insight: All Nvidia RTX GPUs get Ultra profile. If RTX GPU shows lower profile,
> it's a driver/detection issue. For new GPUs, user must wait for Zwift to add support.

**Fixes, in order**

- [Update GPU Drivers](#fix-updategpudrivers)
- [Wait for Zwift GPU Database Update](#fix-waitforzwiftupdate)
- [Contact Zwift Support](#fix-contactzwiftsupport)

### CPU May Struggle in Large Groups

`graphics-cpu-bottleneck-sweetspot` · priority **high** · severity **warning** · score penalty 25

*4th-8th gen Intel CPU - good cost/performance, but may bottleneck in crowded events*

**Trigger**

- `hardwareInfo.Cpu.Generation` ≥ 4
- **and**
  - `hardwareInfo.Cpu.Generation` ≤ 8
- **and**
  - `hardwareInfo.Cpu.Brand` = "Intel"
- **and**
  - `system.profile` = "ultra"

**What it means**

Your CPU is from the 4th-8th generation Intel era (roughly 2013-2018), which represented excellent cost/performance value. These CPUs handle solo rides and small groups well, but Zwift's single-threaded architecture means they can struggle during large group events (100+ riders) or busy spawn points where the CPU must process many nearby avatars simultaneously.

**Technical details**

Zwift's game engine is highly single-threaded - one CPU core renders all nearby riders with 30-40 draw calls per avatar. Your CPU generation balanced price and performance well, but lacks the single-core clock speeds of modern CPUs (12th gen+). During peak load scenarios (mass start races, popular RoboPacers, Tour de Zwift events), the CPU becomes the bottleneck while your GPU waits for instructions. This manifests as FPS drops when rider density and network packet rates increase simultaneously.

**Impact on the rider**

Solo rides and small group rides perform acceptably. FPS drops occur during crowded events, races, and popular group rides when 50+ riders are nearby. Performance is adequate for casual riding but may be frustrating during competitive events or social rides with high rider counts.

**Research notes (from the source)**

> 4th-8th gen Intel CPUs with Ultra profile are in "sweet spot" for value
> but will bottleneck during group events due to insufficient single-thread performance.
>
> Key Insight: These CPUs balanced cost/performance when new, but Zwift's
> single-threaded nature means they struggle with high rider counts.
> Recommend Intel 12th gen i3-12100F (not expensive i7/i9).

**Fixes, in order**

- [Upgrade CPU for Strong Single-Core Performance](#fix-cpuupgrade)
- [Understanding Diminishing Returns](#fix-understanddiminishingreturns)

### 4K Resolution with Insufficient GPU Performance

`graphics-4k-insufficient-gpu` · priority **high** · severity **warning** · score penalty 20

*Running 4K resolution but GPU struggles to maintain 50+ FPS*

**Trigger**

- `system.resolution` = 2160
- **and**
  - `fps.avg` < 50
- **and**
  - `hardwareInfo.Gpu.ExpectedProfile` = "Ultra"
- **and not**
  - `worldId` = 0

**What it means**

4K resolution has 4x the pixel count of 1080p, requiring significantly more GPU power. Your GPU is struggling to maintain acceptable frame rates at 4K.

**Technical details**

4K demands are especially high in dense foliage (Watopia jungle, Titans Grove, Makuri Islands) and dust clouds following large groups. 1440p provides 80% of the sharpness at 50% of the performance cost.

**Impact on the rider**

Stuttering and low FPS during visually demanding sections. Impacts overall smoothness experience.

**Research notes (from the source)**

> Running 4K resolution but GPU cannot maintain acceptable FPS.
> Recommend dropping to 1440p (the sweet spot) or upgrading GPU.
>
> Key Insight: 4K has massively higher demands, especially in dense foliage
> and dust clouds. 1440p looks great and performs much better.
>
> IMPORTANT: Excludes worldId = 0 (Menu) which has unusually high GPU demand

**Fixes, in order**

- [Drop to 1440p Resolution (Sweet Spot)](#fix-dropto1440p)
- [Upgrade GPU for 4K Performance](#fix-gpuupgrade4k)

### CPU Bottleneck Detected - Possibly Thermal Throttling

`graphics-cpu-thermal-throttling` · priority **high** · severity **error** · score penalty 30

*Your modern CPU is performing below expectations during group rides, likely due to thermal throttling*

**Trigger**

- `hardwareInfo.Cpu.Generation` ≥ 12
- **and**
  - `hardwareInfo.Cpu.Brand` = "Intel"
- **and**
  - `system.profile` = "ultra"
- **and**
  - `fps.avg` < 60

Correlation check: `fps` vs `udp_stc` (inverse, threshold 0.35). Frame rate drops when server-to-client packet rate increases - capable modern CPU is thermally throttling

**What it means**

You have a modern CPU (Intel 12th gen or newer) that should handle Zwift group rides easily, but frame rate drops suggest it's not running at full speed. The most common cause is thermal throttling - when your CPU gets too hot (95-100°C), it automatically reduces its clock speed to prevent damage, sometimes dropping performance by 50% or more. This explains why your capable hardware isn't delivering the performance it should. Check your CPU temperatures during gameplay and verify your cooling system is working properly.

**Technical details**

Zwift's game engine is single-threaded. One CPU core handles rendering all nearby riders (30-40 draw calls per rider). When network packet rates increase during group events, a slow or thermally-throttled CPU core becomes the bottleneck, causing GPU utilization to drop while waiting for CPU instructions. Modern CPUs thermal throttle at 95-100°C, reducing clock speed by 50%+ to prevent damage. Common cooling mistakes: cooler not seated properly, thermal paste missing, plastic film not removed from cooler base, poor case airflow.

**Impact on the rider**

Performance degrades during group rides, races, and busy spawn points. Solo rides in quiet areas perform fine. For modern CPUs: This is 100% fixable with proper cooling.

**Research notes (from the source)**

> Detects when FPS drops correlate with UDP network packet rate increases
> on modern CPUs (12th gen+), indicating thermal throttling from cooling issues.
>
> Key Insight: Zwift is highly single-threaded. More riders = more UDP packets
> = higher CPU load. If a capable modern CPU can't keep up, it's likely being
> thermally throttled due to inadequate cooling (unseated cooler, dried thermal
> paste, protective film not removed, poor case airflow).
>
> Correlation Detection: Uses early-session analysis (first 30 minutes) to catch
> bunch start patterns where correlation is strongest before dilution.

**Fixes, in order**

- [Check CPU Cooler Seating and Mounting Pressure](#fix-checkcpucoolerseating)
- [Verify Thermal Paste Application](#fix-verifythermalpaste)
- [Remove Protective Film from Cooler Base](#fix-removeprotectivefilm)
- [Verify Case Airflow and Intake/Exhaust Balance](#fix-checkcaseairflow)
- [Monitor CPU Temperature with HWiNFO64](#fix-monitorcputemperature)
- [Disable Video Screenshots](#fix-disablevideoscreenshots)
- [Close Background Applications](#fix-closebackgroundapps)

### CPU Performance Bottleneck Detected

`graphics-cpu-legacy-bottleneck` · priority **high** · severity **warning** · score penalty 25

*Frame rate drops correlate with network activity, indicating CPU bottleneck*

**Trigger**

- `hardwareInfo.Cpu.Generation` < 12
- **and**
  - `hardwareInfo.Cpu.Generation` > 0
- **and**
  - `hardwareInfo.Cpu.Brand` = "Intel"

Correlation check: `fps` vs `udp_stc` (inverse, threshold 0.35). Frame rate drops when server-to-client packet rate increases - CPU lacks sufficient single-core performance

**What it means**

Your CPU's single-thread performance is the bottleneck. Zwift is highly single-threaded and doesn't utilize many cores. Frame rate drops occur during big group events as the CPU struggles to process nearby riders. If you have an older CPU (11th gen or earlier), the CPU simply isn't fast enough for group rides.

**Technical details**

Zwift's game engine is single-threaded. One CPU core handles rendering all nearby riders (30-40 draw calls per rider). When network packet rates increase during group events, a slow CPU core becomes the bottleneck, causing GPU utilization to drop while waiting for CPU instructions.

**Impact on the rider**

Performance degrades during group rides, races, and busy spawn points. Solo rides in quiet areas perform fine. Consider upgrading to Intel 12th gen i3-12100F or newer.

**Research notes (from the source)**

> Detects when FPS drops correlate with UDP network packet rate increases
> on older CPUs (< 12th gen Intel) that lack sufficient single-core performance.
>
> Key Insight: Unlike the thermal throttling rule for modern CPUs, this rule
> identifies systems where the CPU is just too slow/old, not thermally limited.
> These CPUs (11th gen and older) fundamentally lack the single-thread speed
> needed for smooth performance in crowded Zwift events.
>
> Correlation Detection: Uses early-session analysis (first 30 minutes) to catch
> bunch start patterns where correlation is strongest before dilution.

**Fixes, in order**

- [Upgrade CPU for Strong Single-Core Performance](#fix-cpuupgrade)
- [Disable Video Screenshots](#fix-disablevideoscreenshots)
- [Avoid Large Group Events](#fix-avoidgroupevents)
- [Close Background Applications](#fix-closebackgroundapps)

### 4K FPS Locked - Possible Display Refresh Rate Cap

`graphics-4k-display-refresh-cap` · priority **high** · severity **warning** · score penalty 20

*Capable GPU at 4K producing unusually consistent low FPS, suggesting a display connection limit rather than a rendering bottleneck*

**Trigger**

- `system.resolution` = 2160
- **and**
  - `fps.avg` ≥ 30
- **and**
  - `fps.avg` ≤ 45
- **and**
  - `fps.stdev` < 5
- **and**
  - `hardwareInfo.Gpu.ExpectedProfile` = "Ultra"
- **and not**
  - `worldId` = 0

**What it means**

Your GPU is powerful enough to exceed 60 FPS at 4K, but the frame rate is locked in a narrow band around 30-45 FPS with almost no variation. Real rendering bottlenecks produce variance as scene complexity changes (dense foliage, large groups). A perfectly flat FPS line points to an artificial rate limiter - most commonly the display refresh rate. If Windows Display Settings has your monitor set to 40Hz or 30Hz at 4K, Zwift will VSync to that rate regardless of GPU capability.

**Technical details**

HDMI bandwidth determines the maximum refresh rate at 4K: HDMI 1.4 supports 4K@30Hz, HDMI 2.0 supports 4K@60Hz, and HDMI 2.1 supports 4K@120Hz+. Some GPU ports are HDMI 2.0 while others on the same card are HDMI 2.1 - using the wrong port silently halves the maximum refresh rate. Similarly, a cable that looks identical may be HDMI 2.0 instead of 2.1. GPU-Z PerfCap Reason = 4 (software power cap active) combined with very low board power draw (~30-38% TDP) at 100% GPU utilization is the hardware signature of this condition: the GPU finishes each frame and then waits for the next display sync event, appearing busy but doing minimal work.

**Impact on the rider**

Frame rate capped at display refresh rate despite having hardware capable of 100+ FPS. GPU appears to be at 100% utilization but draws very little power. The fix is free - just check the display connection and Windows refresh rate setting.

**Research notes (from the source)**

> Detects when a capable GPU at 4K is producing suspiciously consistent FPS
> locked around 30-45 fps with very low variance. Real rendering bottlenecks
> produce variance as scene complexity changes - a locked flat line points to
> an artificial rate limiter, most commonly the display refresh rate.
>
> Key Insight: HDMI 2.0 ports and cables support 4K@60Hz maximum, but some
> port or cable combinations negotiate to 4K@40Hz or 4K@30Hz. A monitor set
> to 40Hz in Windows Display Settings (or connected via the wrong HDMI port
> on the GPU) will VSync-cap the game to that refresh rate. The GPU then
> renders just enough to fill the display buffer, shows 100% utilization
> but very low power draw, because it finishes each frame quickly and waits.
>
> Detection: avg FPS 30-45 + stdev < 5 (nearly flat) + 4K + capable GPU.
> The stdev threshold is the discriminator - genuine GPU bottlenecks produce
> FPS variance of 10-20+; VSync-to-display locks produce near-zero variance.

**Fixes, in order**

- [Check Monitor Refresh Rate in Windows Display Settings](#fix-checkdisplayrefreshrate)
- [Verify HDMI Cable Version and GPU Port Selection](#fix-checkhdmicableandport)

### Resolution Underutilized

`graphics-resolution-underutilized` · priority **medium** · severity **info**

*Ultra profile capable GPU running at 1080p or lower*

**Trigger**

- `system.profile` = "ultra"
- **and**
  - `system.resolution` ≤ 1080

**What it means**

Your GPU has headroom to run at higher resolution with minimal performance impact. 1440p is the sweet spot - sharper image with negligible FPS loss.

**Technical details**

1440p on a 1080p display provides supersampling anti-aliasing effect, reducing jaggies and improving visual clarity. GPU performance impact is minimal (5-10%).

**Impact on the rider**

Missing out on sharper, cleaner visuals that your GPU can easily handle.

**Research notes (from the source)**

> User has Ultra profile but running at 1080p or lower.
> 1440p is the sweet spot - looks better with minimal performance impact.
>
> Key Insight: 1440p on 1080p display reduces jaggies and adds anti-aliasing effect.
> Performance penalty is negligible compared to visual improvement.

**Fixes, in order**

- [Increase Resolution to 1440p](#fix-increaseto1440p)

### High Uncapped FPS Causing Screen Tearing

`graphics-high-fps-erratic` · priority **medium** · severity **info** · score penalty 5

*FPS above 60 with high variance causing tearing on standard 60Hz monitor*

**Trigger**

- `fps.avg` > 60
- **and**
  - `fps.stdev` > 15
- **and not**
  - `worldId` = 0

**What it means**

Many users think higher FPS is always better, but on standard 60Hz monitors, fluctuating FPS above 60 causes screen tearing - frames out of sync with monitor refresh rate. This creates a stuttery, unsmooth visual experience despite high FPS numbers.

**Technical details**

Without adaptive sync (G-Sync/FreeSync), your monitor displays at fixed 60Hz. When GPU outputs 80-120 FPS with variation, frames arrive out of sync causing visible tearing and judder. Capping at 60 FPS or using VRR (variable refresh rate) solves this.

**Impact on the rider**

Visual tearing and lack of smoothness despite high FPS numbers. Counterintuitive problem that confuses many users.

**Research notes (from the source)**

> FPS above 60 with high standard deviation indicates uncapped frame rate
> causing screen tearing due to frames out of sync with monitor refresh rate.
>
> Key Insight: Many users let their GPU max out thinking higher FPS = better,
> but fluctuating FPS above 60 causes tearing on standard 60Hz monitors.
> The solution is to cap frame rate in Nvidia Control Panel or use FreeSync/G-Sync
> monitors with variable refresh rate (VRR).
>
> Reference: "Basics - The Ultimate Guide.md" - adaptive sync section
>
> IMPORTANT: This rule should only evaluate FPS from activities where worldId !== 0
> (Menu world has unusually high GPU demand and should be excluded from analysis)

**Fixes, in order**

- [Cap Frame Rate to 60 FPS](#fix-capframerate)
- [Enable Triple Buffering in NVIDIA Control Panel](#fix-enabletriplebuffering)
- [Upgrade to FreeSync or G-Sync Monitor](#fix-freesyncmonitor)
- [Use 4K 120Hz VRR (variable refresh rate) TV (Premium Option)](#fix-vrrtv)

### Your CPU is Over-Spec'd for Zwift

`graphics-cpu-excessive-cores` · priority **low** · severity **info**

*High core count CPU provides no benefit for Zwift - informational only*

**Trigger**

- `hardwareInfo.Cpu.CoreCount` > 4
- **and**
  - `hardwareInfo.Cpu.PerformanceTier` = "Enthusiast"

**What it means**

You have a high-end enthusiast CPU with many cores, but Zwift only uses 1-2 cores effectively. The extra cores provide zero performance benefit for Zwift. This is purely informational - your system performance is fine, you simply have more CPU than Zwift can utilize.

**Technical details**

Zwift is single-threaded by design. Whether you have 4 cores or 32 cores makes no difference to Zwift performance - only single-core clock speed matters. An Intel i3-12100F (4 cores) performs identically to an i7-12700 (16 cores) or i9-12900K (24 cores) in Zwift. Your Task Manager may show 25% CPU usage (1 core maxed, other 3 idle = 25% average) and you might think you need a better CPU, but you already have more than enough for Zwift.

**Impact on the rider**

No performance impact - your system runs Zwift perfectly fine. This is purely educational information. The money spent on extra CPU cores could have been invested in a better GPU, higher refresh rate monitor, or smart trainer instead, but there's nothing wrong with your current setup for Zwift.

**Research notes (from the source)**

> Zwift is highly single-threaded and doesn't benefit from more than 4 cores.
> Expensive enthusiast CPUs with many cores are wasted money for Zwift.
>
> Key Insight: An i3-12100F (4 cores) performs identically to an i7-12700
> (16 cores) in Zwift due to single-thread limitation. Users see 25% CPU
> usage (1 core maxed, others idle) and incorrectly think they need more cores.

**Fixes, in order**

- [Understanding Zwift's Single-Core Architecture](#fix-cpuexcessivecoreseducation)

## System hardware

**Background (from the source)**

> Rules for detecting and diagnosing hardware bottlenecks and compatibility issues.
>
> Key Insights:
> - Zwift minimum: 4GB RAM, recommended: 8GB
> - macOS dual-GPU laptops often use integrated Intel instead of discrete AMD/Nvidia
> - Automatic graphics switching on macOS can cause performance issues
> - Most hardware bottlenecks manifest as graphics/FPS issues (covered in graphicsRules.ts)

### Critical: RAM Below Minimum Requirements

`hardware-critical-low-ram` · priority **critical** · severity **critical**

*System has 2GB or less RAM - below Zwift minimum of 4GB*

**Trigger**

- `system.ram` < 4

**What it means**

Your system has critically insufficient RAM for Zwift. With 2GB or less, Zwift may be unplayable, crash frequently, or fail to launch. This is significantly below the 4GB minimum requirement.

**Technical details**

**Critical RAM shortage:** Zwift requires a minimum of 4GB RAM to function. Systems with 2GB or less simply don't have enough memory to:

- Load the Zwift application and 3D environment
- Maintain operating system functions
- Store nearby rider data and textures
- Process real-time network updates

**Expected behavior with 2GB or less:**

- Zwift may refuse to launch
- Frequent crashes during loading or riding
- Extreme stuttering making the game unplayable
- System may freeze or become unresponsive
- Other applications will be forced to close

**This is not fixable through settings:** No amount of graphics quality reduction or resolution lowering will make Zwift playable with insufficient RAM. This is a hard hardware limitation.

**Impact on the rider**

Zwift is likely unplayable on this system. You will experience frequent crashes, extreme stuttering, or inability to launch the application. System may become unresponsive during use. RAM upgrade to at least 8GB is essential before Zwift can be used.

**Research notes (from the source)**

> Detects systems with less than 4GB RAM - below Zwift minimum requirements.
> Zwift may crash or be unplayable at this level.

**Fixes, in order**

- [Consider Complete System Upgrade](#fix-hardwareconsidersystemupgrade)

### macOS Using Integrated GPU Instead of Discrete GPU

`hardware-macos-discrete-gpu-not-used` · priority **high** · severity **warning**

*MacBook Pro has discrete AMD/Nvidia GPU but Zwift is using Intel integrated graphics*

**Trigger**

- `hardwareInfo.Platform.Type` = "macOS"
- **and**
  - `hardwareInfo.Cpu.Brand` = "Intel"
- **and**
  - `system.profile` contains "basic"
- **or**
  - `hardwareInfo.Gpu.Brand` = "AMD"
- **and**
  - `hardwareInfo.Gpu.Brand` = "NVIDIA"
- **or**
  - `hardwareInfo.Gpu.ExpectedProfile` = "Medium"
- **or**
  - `hardwareInfo.Gpu.ExpectedProfile` = "High"
- **and**
  - `hardwareInfo.Gpu.ExpectedProfile` = "Ultra"

**What it means**

Your MacBook Pro has a more powerful discrete GPU (AMD Radeon or Nvidia) that should provide significantly better performance, but Zwift is currently using the weaker Intel integrated graphics instead. This is why you're getting Basic profile instead of the Medium/High/Ultra profile your discrete GPU is capable of.

**Technical details**

**Dual-GPU MacBook Pro issue:** Your MacBook Pro has two graphics processors:

- **Intel Integrated GPU:** Low power consumption, Basic profile in Zwift (poor performance)
- **Discrete GPU (AMD/Nvidia):** Higher power, Medium/High/Ultra profile (good performance)

**Why this happens:** macOS has "automatic graphics switching" enabled by default to save battery life. The system decides which GPU to use based on application requirements. Sometimes macOS incorrectly assigns Zwift to the integrated GPU instead of the discrete GPU.

**Common affected models:**

- MacBook Pro 15" 2012-2019 (Intel + AMD Radeon Pro)
- MacBook Pro 13" 2016-2020 (some models with dual GPU)
- Older MacBook Pro with Nvidia MX130/MX150 or GTX 850/950/960

**Performance difference:** Using the discrete GPU instead of integrated can improve FPS by 200-400% and enable higher graphics profiles with better visual quality.

**Note:** This does NOT affect Apple Silicon Macs (M1/M2/M3/M4) which only have one GPU.

**Impact on the rider**

You're getting significantly worse performance than your MacBook Pro is capable of. Zwift is stuck on Basic profile when your discrete GPU could handle Medium, High, or even Ultra profile. Forcing the discrete GPU will dramatically improve FPS and visual quality.

**Research notes (from the source)**

> Detects macOS systems with Intel CPU and discrete AMD/Nvidia GPU that should yield
> Medium/High/Ultra profile, but instead shows Basic profile indicating integrated
> Intel graphics is being used.
>
> Key Insight: MacBook Pro models with dual GPUs (Intel integrated + AMD Radeon discrete
> or Nvidia MX/GTX) have automatic graphics switching enabled by default. Zwift may
> incorrectly use the Intel integrated GPU instead of the more powerful discrete GPU,
> resulting in Basic profile and poor performance.
>
> Common Affected Models:
> - MacBook Pro 15" 2012-2019 (Intel + AMD Radeon)
> - MacBook Pro 13" 2016-2020 (some models with Intel Iris + AMD)
> - Older MacBook Pro with Nvidia MX130/MX150 or GTX 850/950/960
>
> Detection Strategy:
> - Platform = macOS
> - CPU = Intel (indicates dual-GPU laptop, not Apple Silicon)
> - GPU = AMD Radeon OR Nvidia (discrete GPU detected)
> - GPU ExpectedProfile = Medium, High, or Ultra
> - BUT actual profile = Basic (using Intel integrated instead)
>
> Solution: Disable automatic graphics switching in System Settings/Preferences
> or use pmset/gSwitch to force discrete GPU usage.

**Fixes, in order**

- [Disable Automatic Graphics Switching (macOS)](#fix-hardwaremacosdisableautographicsswitching)
- [Verify Discrete GPU is Active](#fix-hardwaremacosverifygpuactive)

### Battery Saver Mode Limiting FPS

`hardware-battery-saver-fps-cap` · priority **high** · severity **warning**

*FPS locked at 15, 20, or 30 FPS - Battery Saver mode is active*

**Trigger**

- `fps.stdev` < 3
- **and**
  - `fps.avg` ≥ 14
- **and**
  - `fps.avg` ≤ 31
- **or**
  - `hardwareInfo.Platform.Type` = "Windows"
- **and**
  - `hardwareInfo.Platform.Type` = "macOS"
- **or**
  - `hardwareInfo.Gpu.ExpectedProfile` = "Medium"
- **or**
  - `hardwareInfo.Gpu.ExpectedProfile` = "High"
- **and**
  - `hardwareInfo.Gpu.ExpectedProfile` = "Ultra"

**What it means**

Your system is capable of much higher performance, but FPS is locked at a suspiciously exact 15, 20, or 30 FPS with very low variation. This is the telltale signature of Zwift's Battery Saver feature or laptop power management limiting performance while running on battery power.

**Technical details**

**Zwift Battery Saver FPS caps:**

- **Max Battery Saver:** 15 FPS (extends battery life significantly)
- **Med Battery Saver:** 20 FPS (balanced battery/performance)
- **Min Battery Saver:** 30 FPS (slight battery savings)
- **Off (Max Speed):** Uncapped FPS (best performance)

**System-level battery FPS limiting:**

- **Nvidia BatteryBoost:** Caps FPS to 30 when laptop on battery (Windows)
- **Windows Battery Saver:** Reduces GPU performance, often resulting in 30 FPS cap
- **macOS Low Power Mode:** Throttles GPU performance on battery

**How to detect Battery Saver is active:**

- FPS is exactly 15, 20, or 30 (±1 FPS)
- FPS variation is extremely low (standard deviation < 3)
- System has capable hardware (should achieve 60+ FPS)
- Running on laptop (portable device)

**Why this happens:** Zwift detects when your laptop is running on battery power and automatically enables Battery Saver mode unless you've explicitly disabled it in settings. Similarly, Windows/Nvidia drivers cap FPS to extend battery life during gaming.

**Performance impact:** 15-30 FPS feels choppy and unsmooth compared to 60+ FPS. You're sacrificing significant visual smoothness for battery life that you may not need if you can plug in.

**Reference:** [Zwift Insider - All About Laptop Battery Saver Mode](https://zwiftinsider.com/laptop-battery-saver/)

**Impact on the rider**

Zwift feels choppy and stuttery even though your laptop is capable of smooth 60+ FPS performance. Visual experience is significantly degraded. In races or group rides, the low frame rate makes it harder to react quickly to attacks or navigate through crowds. Simply plugging in your laptop and disabling Battery Saver will dramatically improve smoothness.

**Research notes (from the source)**

> Detects when FPS is locked at exactly 15, 20, or 30 FPS on a capable laptop system.
> These are telltale signs of Zwift's Battery Saver feature or system power management
> limiting performance while running on battery.
>
> Key Insight: Zwift has Battery Saver modes that cap FPS to extend battery life:
> - Max Battery Saver: 15 FPS
> - Med Battery Saver: 20 FPS
> - Min Battery Saver: 30 FPS
>
> Additionally, Windows/Nvidia BatteryBoost caps FPS to 30 when on battery power.
>
> Detection Strategy:
> - FPS average is exactly or very close to 15, 20, or 30 (±1 FPS tolerance)
> - FPS standard deviation is very low (< 3) indicating locked frame rate
> - System has capable hardware (not just a weak system stuck at low FPS)
> - Platform is likely laptop (Windows or macOS portable)
>
> Common Misconception: Users don't realize Battery Saver is on or that they're
> running on battery power. They think their system has poor performance when
> it's just power management limiting FPS.
>
> Reference: https://zwiftinsider.com/laptop-battery-saver/

**Fixes, in order**

- [Disable Battery Saver Mode and Plug In Laptop](#fix-hardwaredisablebatterysaver)

### Insufficient System Memory (RAM)

`hardware-insufficient-ram` · priority **medium** · severity **warning** · score penalty 10

*System has less than recommended 8GB RAM*

**Trigger**

- `system.ram` < 8

**What it means**

Your system has less than the recommended 8GB of RAM for Zwift. While Zwift's minimum requirement is 4GB, systems with 4-6GB may experience stuttering and frame time spikes, especially during group rides with many nearby riders.

**Technical details**

**Memory requirements for Zwift:**

- **Minimum:** 4GB (bare minimum, may experience issues)
- **Recommended:** 8GB (smooth performance)
- **Optimal:** 16GB (future-proof, allows background apps)

**What happens with insufficient RAM:** When your system runs low on memory, Windows or macOS begins paging (swapping) data to disk. This causes sudden frame time spikes that feel like stuttering rather than consistent low FPS. You'll notice this most during:

- Group events with 50+ nearby riders
- Dense environments (Watopia jungle, Makuri Islands)
- When running other applications simultaneously (web browser, Discord, music)

**Why RAM matters for Zwift:** Zwift loads all nearby rider models, textures, and environment data into RAM. More riders = more memory usage. With insufficient RAM, the system must constantly swap data in and out of storage, causing performance hiccups.

**Impact on the rider**

You may experience stuttering (sudden brief freezes) during rides, especially in group events or populated areas. Frame rate may be inconsistent even if average FPS seems acceptable. Background applications may slow down Zwift noticeably.

**Research notes (from the source)**

> Detects systems with less than 8GB RAM which may experience stuttering and paging.
>
> Key Insight: Zwift requires 4GB minimum but 8GB is strongly recommended.
> Systems with 4-6GB may run but experience stuttering when Windows pages to disk.
> This is especially noticeable in group events with many riders.
>
> Impact: Memory paging causes frame time spikes (stuttering) rather than consistent low FPS.

**Fixes, in order**

- [Upgrade RAM to 8GB Minimum](#fix-hardwareupgraderam8gb)

## ANT+ sensors

**Background (from the source)**

> Rules for detecting and diagnosing ANT+ connectivity issues with sensors.
>
> Key Insights from Research:
> - 8 consecutive RxFail messages triggers global ANT+ re-pairing (all devices)
> - 15% average failure rate or lower is normal operation
> - WiFi Channel 10 (2457 MHz) overlaps with ANT+ frequency
> - Bluetooth is 3.5x more reliable than ANT+ (75k activities analyzed)
> - USB 3.0 ports generate RF interference affecting 2.4 GHz
>
> Data Series Available:
> - antDisconnects: DataSeries - Global disconnect/re-pairing events
> - antRxFailures: RxFails[] - Per-device reception failures with failureRate
> - antFetTransferFails: DataSeries - FE-C resistance change message failures
> - session.antDevices: DevicePairing[] - List of paired ANT+ devices

### Critical ANT+ Reception Failure Rate

`sensors-ant-critical-rxfail-rate` · priority **critical** · severity **error** · score penalty 40

*ANT+ device has critical failure rate - dropouts imminent*

**Trigger**

- any `antRxFailures[].failureRate` ≥ 30

**What it means**

This device is very likely to cause dropouts. At ≥30% failure rate, you'll frequently hit the 8-consecutive-fail threshold that triggers global re-pairing of all ANT+ devices.

**Technical details**

With ≥30% message failure rate, statistically you will experience 8 consecutive failures multiple times per ride. Each occurrence triggers global ANT+ re-pairing affecting all sensors.

**Math:** At 30% failure rate, probability of 8 consecutive fails = 0.3^8 = 0.0066% per 2-second window. Over a 60-minute ride (1,800 2-second windows), expected dropouts = ~12 events.

**Most common cause:** WiFi router using Channel 9, 10, 11, or 12 (all overlap 2457 MHz ANT+ frequency). Channel 10 is the worst offender using the exact frequency.

**Critical fix:** Change router to channels 1-5 immediately. Never use Auto channel selection.

**Impact on the rider**

Frequent power dropouts during rides. You will get dropped from groups and lose race positions multiple times per session. This needs immediate attention - your ANT+ environment is critically degraded.

**Research notes (from the source)**

> Flags devices with >= 30% failure rate approaching 8-consecutive-fail threshold.
>
> Key Insight: At 30% failure rate, statistically you will hit 8 consecutive failures
> multiple times per ride, triggering global re-pairing events.

**Fixes, in order**

- [Change WiFi Router to Channels 1-5 or Switch to 5 GHz](#fix-antfixwifichannel10)
- [Move ANT+ Dongle to USB 2.0 Port](#fix-antuseusb2port)
- [Optimize ANT+ Dongle Line of Sight](#fix-antlineofsight)
- [Disable USB Selective Suspend](#fix-antdisableusbsuspend)
- [Disable Old ANT+ Protocols (Tacx NEO)](#fix-anttacxneoprotocolfix)
- [Disable Garmin ANT Agent](#fix-antdisablegarminagent)
- [Consider Switching to Bluetooth](#fix-antswitchtobluetooth)

### ANT+ Sensor Dropouts Possibly Affecting Power

`sensors-ant-power-disconnects-critical` · priority **critical** · severity **critical** · score penalty 35

*Multiple ANT+ global re-pairing events detected while power sensor was paired*

**Trigger**

- `antDisconnects.points.length` ≥ 3
- **and**
  - any `session.antDevices[].profile` contains "Power"

**What it means**

ANT+ uses a global re-pairing mechanism: when ANY ANT+ sensor experiences 8 consecutive message failures (2-second window), Zwift re-pairs ALL ANT+ devices and channels simultaneously. Since you have a power sensor paired, these global re-pairing events very likely caused power dropouts. Unlike BLE where only the problematic sensor disconnects, ANT+ affects all sensors together.

**Technical details**

**ANT+ Global Re-Pairing Protocol:**

- ANY sensor with 8 consecutive RxFails (2 seconds @ 4Hz) triggers global event
- ALL ANT+ devices and channels re-pair simultaneously (power, HR, cadence, etc.)
- Re-pairing duration: Up to 3 seconds per channel
- Smart trainers use 2 channels (power + controllable resistance)
- Total re-pairing time: Up to 12 seconds (trainer 2 channels + HR + cadence = 4 channels)
- Power dropout is (almost) certain during re-pairing window

**Key Difference from BLE:** BLE disconnects are isolated to the problematic sensor. ANT+ global re-pairing affects every paired device and channel, making power dropouts virtually guaranteed when power sensor is present.

**Cannot differentiate:** Power meter (battery-powered: pedals, cranks, hub) vs smart trainer (AC-powered, built-in power). Recommendations apply to both types.

**Impact on the rider**

Power dropouts cause your avatar to coast for up to 12 seconds per event (3 seconds per channel × up to 4 channels), losing draft and position in races. With multiple global re-pairing events, you will get dropped from the pack repeatedly. Critical for race performance - these dropouts can cost you race positions and results.

**Research notes (from the source)**

> ANT+ global re-pairing events when power sensor is present.
>
> Key Insight: ANT+ global re-pairing affects ALL sensors and channels simultaneously.
> When any sensor fails (8 consecutive rxfails in 2s), all ANT+ devices re-pair.
> If power sensor is paired, power dropouts are (almost) certain during re_pairing.
> Re-pairing time: Up to 3 seconds per channel. Smart trainers use 2 channels
> (power + controllable resistance), plus HR and cadence sensors = up to 12 seconds total.
>
> This is fundamentally different from BLE where only the problematic sensor disconnects.

**Fixes, in order**

- [Change WiFi Router to Channels 1-5 or Switch to 5 GHz](#fix-antfixwifichannel10)
- [Move ANT+ Dongle to USB 2.0 Port](#fix-antuseusb2port)
- [Disable USB Selective Suspend](#fix-antdisableusbsuspend)
- [Optimize ANT+ Dongle Line of Sight](#fix-antlineofsight)
- [Disable Old ANT+ Protocols (Tacx NEO)](#fix-anttacxneoprotocolfix)
- [Disable Garmin ANT Agent](#fix-antdisablegarminagent)
- [Consider Switching to Bluetooth](#fix-antswitchtobluetooth)

### ANT+ Global Re-Pairing Event

`sensors-ant-global-repairing-event` · priority **high** · severity **warning**

*One ANT+ device triggered re-pairing of all sensors*

**Trigger**

- `antDisconnects.points.length` ≥ 1
- **and**
  - `session.antDevices.length` ≥ 2

Correlation check: `antRxFailures` vs `antDisconnects` (pattern, threshold 0.8). Correlate individual device RxFail spikes (8+ consecutive) with global disconnect timestamps to identify culprit device

**What it means**

When an ANT+ device fails to receive 8 consecutive messages, Zwift re-pairs ALL ANT+ sensors simultaneously. This analysis identified which device likely caused the global re-pairing event.

**Technical details**

ANT+ operates on a shared 2.4 GHz radio frequency (2457 MHz). When radio interference causes 8 consecutive message failures (2 seconds @ 4 Hz transmission rate), Zwift triggers a global re-pairing protocol affecting all ANT+ devices on all channels.

**Why this matters:** Even devices with perfect signal quality get disconnected when one problematic device triggers the global re-pairing. This is why you may see power, heart rate, and cadence all drop simultaneously.

**Source:** Zwiftalizer Deep Dive 2023, ANT+ protocol specification, analysis of 75,000 activities from 10,000 users

**Impact on the rider**

You may experience sudden power dropouts affecting all sensors simultaneously, even though only one device had the actual interference problem. This can cause you to get dropped from the pack in races and lose critical positions in events.

**Research notes (from the source)**

> Identifies when one problematic ANT+ device triggers global re-pairing of all sensors.
>
> Key Insight: When a device fails to receive 8 consecutive messages (2 seconds @ 4 Hz),
> Zwift re-pairs ALL ANT+ devices on all channels, even if they weren't the source.
> This rule correlates per-device RxFail spikes with global disconnect timestamps
> to identify the culprit device.

**Fixes, in order**

- [Change WiFi Router to Channels 1-5 or Switch to 5 GHz](#fix-antfixwifichannel10)
- [Move ANT+ Dongle to USB 2.0 Port](#fix-antuseusb2port)
- [Disable USB Selective Suspend](#fix-antdisableusbsuspend)
- [Optimize ANT+ Dongle Line of Sight](#fix-antlineofsight)
- [Disable Old ANT+ Protocols (Tacx NEO)](#fix-anttacxneoprotocolfix)

### High ANT+ Reception Failure Rate

`sensors-ant-excessive-rxfail-rate` · priority **high** · severity **warning** · score penalty 20

*ANT+ device has elevated message failure rate (normal ≤15%)*

**Trigger**

- any `antRxFailures[].failureRate` > 15

**What it means**

This device is experiencing radio frequency interference causing missed messages. While not yet critical, this indicates environmental RF issues that could lead to dropouts.

**Technical details**

ANT+ expects to receive 4 messages per second from each device (250ms intervals). Failure rates >15% indicate RF interference from:

- **WiFi Channel 10:** Uses 2457 MHz - exact same frequency as ANT+
- **USB 3.0 ports:** Generate RF noise in 2.4 GHz band (Intel white paper 2012)
- **Signal line crossing:** When ANT+ and WiFi signal paths intersect
- **Physical obstacles:** Low-power signals (1-3 milliwatts) don't penetrate well
- **Other 2.4 GHz devices:** Baby monitors, wireless cameras, microwave ovens

**Normal operation:** ≤15% failure rate is expected even in good environments due to the nature of unlicensed 2.4 GHz spectrum.

**Impact on the rider**

Increased likelihood of dropouts during rides, especially in critical race moments. May feel like sporadic power/cadence stuttering or brief signal losses. Not yet causing full dropouts but approaching the threshold.

**Research notes (from the source)**

> Flags devices with > 15% message failure rate indicating RF interference.
>
> Key Insight: ANT+ expects to receive 4 messages per second. Failure rates >15%
> indicate environmental RF interference from WiFi Channel 10, USB 3.0, or signal
> line crossing with WiFi router.

**Fixes, in order**

- [Change WiFi Router to Channels 1-5 or Switch to 5 GHz](#fix-antfixwifichannel10)
- [Move ANT+ Dongle to USB 2.0 Port](#fix-antuseusb2port)
- [Disable USB Selective Suspend](#fix-antdisableusbsuspend)
- [Optimize ANT+ Dongle Line of Sight](#fix-antlineofsight)
- [Disable Old ANT+ Protocols (Tacx NEO)](#fix-anttacxneoprotocolfix)
- [Disable Garmin ANT Agent](#fix-antdisablegarminagent)

### ANT+ Sensor Dropout Possibly Affecting Power

`sensors-ant-power-disconnects-high` · priority **high** · severity **error** · score penalty 25

*ANT+ global re-pairing event detected while power sensor was paired*

**Trigger**

- `antDisconnects.points.length` > 0
- **and**
  - `antDisconnects.points.length` < 3
- **and**
  - any `session.antDevices[].profile` contains "Power"

**What it means**

ANT+ uses a global re-pairing mechanism: when ANY ANT+ sensor experiences 8 consecutive message failures (2-second window), Zwift re-pairs ALL ANT+ devices and channels simultaneously. Since you have a power sensor paired, this global re-pairing event very likely caused a power dropout. Unlike BLE where only the problematic sensor disconnects, ANT+ affects all sensors together.

**Technical details**

**ANT+ Global Re-Pairing Protocol:**

- ANY sensor with 8 consecutive RxFails (2 seconds @ 4Hz) triggers global event
- ALL ANT+ devices and channels re-pair simultaneously (power, HR, cadence, etc.)
- Re-pairing duration: Up to 3 seconds per channel
- Smart trainers use 2 channels (power + controllable resistance)
- Total re-pairing time: Up to 12 seconds (trainer 2 channels + HR + cadence = 4 channels)
- Power dropout is (almost) certain during re-pairing window

**Key Difference from BLE:** BLE disconnects are isolated to the problematic sensor. ANT+ global re-pairing affects every paired device and channel, making power dropouts virtually guaranteed when power sensor is present.

**Cannot differentiate:** Power meter (battery-powered: pedals, cranks, hub) vs smart trainer (AC-powered, built-in power). Recommendations apply to both types.

**Impact on the rider**

Power dropout caused your avatar to coast for up to 12 seconds (3 seconds per channel × up to 4 channels) during re-pairing, potentially losing draft and position. Even a single dropout at a critical race moment (sprint, climb, attack) can be the difference between winning and getting dropped. Address the RF interference to prevent future occurrences.

**Research notes (from the source)**

> ANT+ global re-pairing events when power sensor is present (fewer events).

**Fixes, in order**

- [Change WiFi Router to Channels 1-5 or Switch to 5 GHz](#fix-antfixwifichannel10)
- [Move ANT+ Dongle to USB 2.0 Port](#fix-antuseusb2port)
- [Disable USB Selective Suspend](#fix-antdisableusbsuspend)
- [Optimize ANT+ Dongle Line of Sight](#fix-antlineofsight)
- [Disable Old ANT+ Protocols (Tacx NEO)](#fix-anttacxneoprotocolfix)
- [Disable Garmin ANT Agent](#fix-antdisablegarminagent)
- [Consider Switching to Bluetooth](#fix-antswitchtobluetooth)

### Multiple ANT+ Dropout Events

`sensors-ant-multiple-disconnects` · priority **high** · severity **warning** · score penalty 20

*Multiple ANT+ dropout events detected during this activity*

**Trigger**

- `SensorMetrics.HasPowerMeter` = false
- **and**
  - `antDisconnects.points.length` ≥ 2

**What it means**

Your ANT+ sensors disconnected and re-paired multiple times during this activity. Each dropout causes temporary power loss (1-3 seconds) and can drop you from the pack in group rides or races.

**Technical details**

Multiple dropouts indicate persistent RF interference in your environment. Common root causes:

- **WiFi Channel 9-12:** Overlaps 2457 MHz ANT+ frequency - change router to channels 1-5
- **USB 3.0 dongle:** Blue USB ports generate RF noise - move to black USB 2.0 port
- **Poor line of sight:** Dongle blocked by computer case, desk, or body
- **Signal line crossing:** ANT+ and WiFi signal paths intersecting
- **Multiple 2.4 GHz devices:** Baby monitors, wireless security cameras, cordless phones
- **Microwave oven:** Generates massive 2.4 GHz interference when running

**Bluetooth comparison:** Analysis of 75,000 activities shows Bluetooth is 3.5x more reliable than ANT+ with significantly fewer dropout events.

**Impact on the rider**

Power dropouts cost positions in races and cause you to lose contact with groups. Each dropout typically lasts 1-3 seconds - just enough time to lose the wheel you're following. In critical race moments (sprints, climbs, attacks), a single dropout can be the difference between winning and getting dropped. Environment optimization is critical for race performance.

**Research notes (from the source)**

> Flags activities with multiple dropout events when no power sensor is present.
>
> Key Insight: ANT+ global re-pairing affects ALL sensors and channels simultaneously.
> When any sensor fails (8 consecutive rxfails in 2s), all ANT+ devices re-pair.
> Re-pairing time: Up to 3 seconds per channel. Can total up to 12 seconds with
> multiple sensors (HR, cadence, etc.).

**Fixes, in order**

- [Change WiFi Router to Channels 1-5 or Switch to 5 GHz](#fix-antfixwifichannel10)
- [Move ANT+ Dongle to USB 2.0 Port](#fix-antuseusb2port)
- [Disable USB Selective Suspend](#fix-antdisableusbsuspend)
- [Optimize ANT+ Dongle Line of Sight](#fix-antlineofsight)
- [Disable Old ANT+ Protocols (Tacx NEO)](#fix-anttacxneoprotocolfix)
- [Disable Garmin ANT Agent](#fix-antdisablegarminagent)
- [Consider Switching to Bluetooth](#fix-antswitchtobluetooth)

### Dying Battery Pattern Detected

`sensors-ant-battery-low-pattern` · priority **medium** · severity **info**

*Regular dropout intervals suggest dying battery in wearable sensor*

**Trigger**

- `antDisconnects.points.length` ≥ 3
- **and**
  - `session.antDevices.length` ≥ 1

Correlation check: `antDisconnects` vs `time_intervals` (pattern, threshold 0.7). Regular time intervals between disconnects suggest dying battery in wearable sensor

**What it means**

ANT+ dropouts occurring at predictable time intervals indicate a battery-powered sensor (heart rate monitor or power meter) with insufficient voltage. The battery is dying and needs replacement.

**Technical details**

Battery-powered ANT+ devices reduce transmission power as battery voltage drops below operating threshold. This creates a regular pattern of dropouts as the weakened signal fails during normal RF interference that would otherwise be tolerable.

**Pattern recognition:** Regular intervals (every 5-10 minutes) indicate voltage dropping below critical threshold periodically. Random intervals would indicate RF interference instead.

**Typical battery life:**

- Heart rate monitors: 12-18 months (CR2032)
- Power meters: 100-300 hours depending on model
- Cadence sensors: 12+ months (CR2032)

**Impact on the rider**

Predictable dropouts every few minutes during rides. Pattern will worsen over time as battery voltage continues to drop until battery is replaced. Eventually will fail to pair at all.

**Research notes (from the source)**

> Detects regular dropout intervals indicating dying battery in wearable sensors.
>
> Key Insight: Battery-powered sensors (HR monitors, power meters) reduce transmission
> power as voltage drops, creating predictable dropout patterns at regular time intervals.

**Fixes, in order**

- [Replace or Recharge Sensor Battery Immediately](#fix-antreplacebattery)
- [Check for Sensor Firmware Updates](#fix-antchecksensorfirmware)

### ANT+ Resistance Change Failures

`sensors-ant-fet-transfer-failures` · priority **medium** · severity **info** · score penalty 10

*Smart trainer missed gradient/ERG resistance changes via ANT+*

**Trigger**

- `antFetTransferFails.points.length` ≥ 30

**What it means**

Your smart trainer failed to receive some resistance adjustment messages. The trainer may feel sluggish responding to gradient changes or ERG mode resistance adjustments.

**Technical details**

**ANT+ FE-C protocol limitations:** Resistance change messages are sent one-way with no acknowledgment or retry mechanism. If the message is lost to RF interference, the trainer simply waits for the next gradient change to receive a new command.

**Why Bluetooth is better for trainers:** Bluetooth FTMS (FiTness Machine Service) protocol supports acknowledgments and retries. If a resistance message fails, it gets automatically retried within milliseconds. This makes Bluetooth significantly more responsive for smart trainer control.

**ANT+ advantages:** Can broadcast to multiple receivers (use Garmin + Zwift simultaneously). Bluetooth can only connect to one device at a time.

**Impact on the rider**

Trainer feels unresponsive or sluggish to gradient changes. In ERG mode, power targets may feel delayed or take several seconds to adjust. Very noticeable on hilly routes or in ERG workouts with frequent power changes. Consider switching trainer connection to Bluetooth for better responsiveness.

**Research notes (from the source)**

> Flags high FET transfer failure rates affecting ERG/gradient responsiveness.
>
> Key Insight: ANT+ FE-C protocol sends resistance changes one-way with no retry.
> If the message is lost, trainer waits for next gradient change. Bluetooth FTMS
> supports acknowledgments and retries, making it more reliable for trainers.

**Fixes, in order**

- [Change WiFi Router to Channels 1-5 or Switch to 5 GHz](#fix-antfixwifichannel10)
- [Move ANT+ Dongle to USB 2.0 Port](#fix-antuseusb2port)
- [Disable USB Selective Suspend](#fix-antdisableusbsuspend)
- [Optimize ANT+ Dongle Line of Sight](#fix-antlineofsight)
- [Disable Old ANT+ Protocols (Tacx NEO)](#fix-anttacxneoprotocolfix)
- [Consider Switching to Bluetooth](#fix-antswitchtobluetooth)

## Bluetooth sensors

**Background (from the source)**

> Rules for detecting and diagnosing Bluetooth connectivity issues with sensors.

### Power Meter Device Experiencing Dropouts

`sensors-ble-device-power-critical` · priority **critical** · severity **critical** · score penalty 35

*Specific power meter device experienced multiple error disconnections*

**Trigger**

- `bleDisconnects.summary.errorDisconnects` > 0

_The original engine applied extra logic for this rule beyond the trigger above (for example per-device or duration filtering)._

**What it means**

Your power meter device experienced multiple error disconnections (not deliberate unpairs). This is critical because power data dropouts prevent you from maintaining contact with the peloton in group rides and races. Unlike generic sensor disconnections, we now know exactly which device is having problems, enabling targeted troubleshooting.

**Technical details**

Power data is transmitted via Bluetooth Low Energy (BLE) from either battery-powered power meters (pedals, cranks, hub-based) or AC-powered smart trainers with built-in power. The parser now tracks disconnections per device, distinguishing error disconnections (signal loss, interference) from deliberate disconnections (manual unpair commands). Error disconnections indicate signal interference, dying batteries (if battery-powered), or poor antenna positioning affecting this specific device.

**Impact on the rider**

Power sensor dropouts cause your avatar to coast, losing draft and position in races. Can result in missed race opportunities and disqualification from competitive events. Training data will have power gaps affecting FTP calculations and workout analysis.

**Research notes (from the source)**

> Identifies specific power meter devices experiencing dropouts IN THIS ACTIVITY.
> Checks if there are any error disconnects, then extractAffectedDevices filters by device type.
>
> This rule provides actionable device-specific diagnostics:
> - Identifies which power meter is problematic by name
> - Distinguishes error disconnects from deliberate unpairs
> - Only triggers for activities where power meters had error disconnects

**Fixes, in order**

- [Change WiFi Router to Channels 1-5 or Switch to 5 GHz](#fix-blefixwifichannel10)
- [Optimize Sensor Placement for Built-in Bluetooth](#fix-blelineofsight)
- [Use External BLE USB Dongle (Windows)](#fix-usebledongle)
- [Replace or Recharge Power Sensor Battery (If Battery-Powered)](#fix-replacepowermeterbattery)
- [Update Power Sensor Firmware](#fix-updatepowermeterfirmware)
- [Check Sensor Battery Levels](#fix-blecheckbattery)

### BLE Sensor Disconnections Detected

`sensors-ble-v21-disconnects` · priority **high** · severity **warning** · score penalty 20

*Bluetooth sensor disconnections detected during your ride*

**Trigger**

- `bleDisconnects.points.length` > 0

_The original engine applied extra logic for this rule beyond the trigger above (for example per-device or duration filtering)._

**What it means**

One or more Bluetooth Low Energy (BLE) sensor disconnections occurred during your ride. These could affect power meters, heart rate monitors, cadence sensors, or other BLE devices. Since your log format doesn't include device-specific information, we cannot determine which exact sensor(s) disconnected, but any BLE dropout can impact training data quality and race performance.

**Technical details**

Your log was created with parser version 2.1 or earlier, which records BLE disconnections but does not capture device names or types. This means we know disconnections occurred, but cannot identify whether they affected your power meter, heart rate monitor, cadence sensor, or other BLE devices. BLE operates on 2.4 GHz frequency and is susceptible to interference from WiFi (especially channels 9-12), physical obstacles, low batteries, and distance from the receiving antenna. Disconnections can be either error disconnections (signal loss, interference) or deliberate disconnections (manual unpair).

**Impact on the rider**

If power sensor disconnected: Avatar coasting, loss of draft, missed race opportunities. If heart rate sensor disconnected: Gaps in training zone data, inaccurate recovery metrics. If cadence sensor disconnected: Missing pedaling efficiency data. Any sensor dropout compromises training data quality and can impact race performance.

**Research notes (from the source)**

> For parser versions < 2.2 where bleDisconnects only has points array
> Points format: [timestamp, count] with no device name information
> Keep it simple - just detect disconnects without device type checking

**Fixes, in order**

- [Change WiFi Router to Channels 1-5 or Switch to 5 GHz](#fix-blefixwifichannel10)
- [Optimize Sensor Placement for Built-in Bluetooth](#fix-blelineofsight)
- [Use External BLE USB Dongle (Windows)](#fix-usebledongle)
- [Check Sensor Battery Levels](#fix-blecheckbattery)

### Heart Rate Monitor Device Experiencing Dropouts

`sensors-ble-device-hr-medium` · priority **medium** · severity **warning** · score penalty 10

*Specific heart rate monitor device experienced error disconnections*

**Trigger**

- `bleDisconnects.summary.errorDisconnects` > 0

_The original engine applied extra logic for this rule beyond the trigger above (for example per-device or duration filtering)._

**What it means**

Your heart rate monitor device experienced error disconnections during your ride. While less critical than power meter dropouts, heart rate data is essential for training zone accuracy, workout effectiveness tracking, and recovery analysis. The device-specific information helps identify whether it's a battery issue, positioning problem, or interference affecting this particular sensor.

**Technical details**

Heart rate monitors use Bluetooth Low Energy to transmit heart rate data continuously. Most use CR2032 coin cell batteries that last 12-18 months. As batteries age, transmission power decreases, increasing dropout rates. Physical positioning matters - chest strap monitors need good skin contact and clear line of sight to the receiving antenna. The parser distinguishes error disconnections from deliberate unpairs, so we know these were actual signal losses.

**Impact on the rider**

Missing heart rate data prevents accurate training zone analysis. Cannot determine if you trained in correct zones for workout type. Recovery metrics and training stress calculations will be inaccurate. Less critical than power dropouts but impacts training effectiveness analysis.

**Research notes (from the source)**

> Identifies specific heart rate monitors experiencing dropouts IN THIS ACTIVITY.
> Checks if there are any error disconnects, then extractAffectedDevices filters by device type.
> Less critical than power meters but still important for training data.

**Fixes, in order**

- [Change WiFi Router to Channels 1-5 or Switch to 5 GHz](#fix-blefixwifichannel10)
- [Optimize Sensor Placement for Built-in Bluetooth](#fix-blelineofsight)
- [Use External BLE USB Dongle (Windows)](#fix-usebledongle)
- [Check Sensor Battery Levels](#fix-blecheckbattery)

### Cadence Sensor Device Experiencing Dropouts

`sensors-ble-device-cadence-low` · priority **low** · severity **info** · score penalty 5

*Specific cadence sensor device experienced error disconnections*

**Trigger**

- `bleDisconnects.summary.errorDisconnects` > 0

_The original engine applied extra logic for this rule beyond the trigger above (for example per-device or duration filtering)._

**What it means**

Your cadence sensor device experienced error disconnections during your ride. Cadence dropouts are lowest priority since many power meters and smart trainers also report cadence, providing redundancy. However, if you rely on standalone cadence sensors, gaps in cadence data affect pedaling efficiency analysis and optimal cadence zone training.

**Technical details**

Standalone cadence sensors (crank-arm or pedal-mounted) use BLE to transmit pedal revolution data. Most use CR2032 batteries. Cadence is often transmitted by power meters or smart trainers as a secondary metric, so standalone sensor dropouts may have minimal impact if you have redundant cadence sources. The parser distinguishes error disconnections from deliberate unpairs.

**Impact on the rider**

Gaps in cadence data if no redundant cadence source available. Cannot analyze workout cadence zones accurately. Minimal impact if power meter or smart trainer also reports cadence.

**Research notes (from the source)**

> Identifies specific cadence sensors experiencing dropouts IN THIS ACTIVITY.
> Checks if there are any error disconnects, then extractAffectedDevices filters by device type.
> Lowest priority as cadence is often derived from power meter.

**Fixes, in order**

- [Change WiFi Router to Channels 1-5 or Switch to 5 GHz](#fix-blefixwifichannel10)
- [Optimize Sensor Placement for Built-in Bluetooth](#fix-blelineofsight)
- [Use External BLE USB Dongle (Windows)](#fix-usebledongle)
- [Check Sensor Battery Levels](#fix-blecheckbattery)

## Network

**Background (from the source)**

> Rules for detecting and diagnosing network connectivity issues including:
> - TCP and UDP disconnections and timeouts
> - UDP packet errors and quality degradation
> - Server connection instability
> - Timing issues during critical race moments
> - Network performance impact on gameplay
>
> Based on research from:
> - Zwiftalizer Network Troubleshooting documentation
> - Network drops troubleshooting article (Andrei Istratov)
> - MMOG latency handling principles
>
> Key insights:
> - 6+ second network interruptions cause riders to disappear
> - 4-second interruptions have no visible impact
> - 2-4.6% UDP packet loss causes rider disappearances
> - UDP data critical for real-time rider positions
> - TCP used for API requests (less critical for real-time gameplay)
> - Firewall UDP port 3022 blocking is common issue

### Critical TCP Network Disconnections

`network-tcp-disconnects-critical` · priority **critical** · severity **critical** · score penalty 50

*Multiple TCP disconnections indicate severe network stability issues*

**Trigger**

- `networkDisconnectsTcp.points.length` ≥ 5

**What it means**

Your connection experienced 5 or more TCP disconnections during this ride. While TCP is used for API requests (profiles, routes, Ride Ons) rather than real-time gameplay, these disconnections indicate serious underlying network problems that likely affect your UDP connection as well. TCP disconnections appear as red bars on the Zwiftalizer network graph.

**Technical details**

TCP disconnections mean your connection was interrupted long enough for TCP's built-in error recovery to fail. This suggests network interruptions of 6+ seconds, which is the threshold where riders disappear from screen. The underlying issue (ISP problems, WiFi instability, router issues) affects both TCP and UDP traffic.

**Impact on the rider**

Riders disappearing from screen, loss of draft, dropped from group, incorrect finishing positions in races. Ride Ons and profile data may fail to load or sync properly.

**Research notes (from the source)**

> Detects when TCP disconnections occur, indicating severe network interruptions.
> While TCP is used for API requests rather than realtime gameplay, disconnections
> indicate underlying connection stability issues that likely affect UDP as well.
>
> Key Insight: TCP disconnections visible in Zwiftalizer graph as red bars.
> These indicate connection was interrupted long enough for TCP to fail.

**Fixes, in order**

- [Restart Network Equipment and Computer](#fix-restartnetwork)
- [Check ISP Connection Stability](#fix-checkispstability)
- [Switch to Wired Ethernet Connection](#fix-useethernet)
- [Test Network Latency with Ping](#fix-checkping)
- [Contact ISP for Line Check](#fix-contactisp)

### UDP Real-Time Data Disconnections

`network-udp-disconnects` · priority **critical** · severity **critical** · score penalty 45

*Complete loss of UDP connection - riders WILL disappear*

**Trigger**

- any `networkDisconnectsUdp.points[].1` ≥ 6

_The original engine applied extra logic for this rule beyond the trigger above (for example per-device or duration filtering)._

**What it means**

Your UDP connection was lost [count] times during this session, totaling [totalSeconds] seconds of lost connection. The longest disconnect lasted [longestSeconds] seconds. Research shows that disconnects lasting 6+ seconds cause all riders to disappear from your screen. This is the most severe UDP issue - during these disconnections, you completely lose the real-time game data connection.

**Technical details**

UDP carries live rider position data on ports 3022, 3023, 3024. Complete disconnections mean zero real-time data flowing. Zwift attempts to reconnect to different servers, but during the disconnection period, you lose all visibility of other riders.

**Impact on the rider**

All riders disappear from screen, 'Zwifters Nearby' panel disappears, complete loss of draft, you appear frozen to other riders. By the time connection restores, you're far behind the group.

**Research notes (from the source)**

> UDP disconnections mean complete loss of real-time game data connection.
> This is the most severe UDP issue - riders will definitely disappear.
>
> Key Insight: 6+ seconds of no UDP data causes riders to disappear from screen.
> This rule checks for disconnections that lasted 6 seconds or longer.
> The parser now extracts actual disconnect duration (in seconds) rather than just counting events.

**Fixes, in order**

- [Configure Firewall for UDP Port 3022](#fix-configurefirewalludp)
- [Check Firewall for UDP Port 3022 Blocking](#fix-checkfirewalludp3022)
- [Restart Network Equipment and Computer](#fix-restartnetwork)
- [Switch to Wired Ethernet Connection](#fix-useethernet)
- [Check ISP Connection Stability](#fix-checkispstability)

### TCP Network Disconnections Detected

`network-tcp-disconnects-warning` · priority **high** · severity **warning** · score penalty 25

*TCP disconnections detected, indicating occasional network instability*

**Trigger**

- `networkDisconnectsTcp.points.length` ≥ 3
- **and**
  - `networkDisconnectsTcp.points.length` < 5

**What it means**

Your connection experienced 3-5 TCP disconnections. While less severe than frequent disconnections, this still indicates network stability issues that could worsen over time or affect critical moments like race finishes.

**Technical details**

TCP disconnections visible in log indicate connection interruptions long enough to fail TCP's retransmission mechanisms. These suggest brief but significant network issues.

**Impact on the rider**

Potential for riders to disappear briefly, interrupted API communications, possible issues during critical race moments.

**Research notes (from the source)**

> Detects 1-2 TCP disconnections, indicating occasional network instability.
> Less severe than multiple disconnections but still indicates issues.

**Fixes, in order**

- [Check WiFi Signal Strength](#fix-checkwifisignalstrength)
- [Restart Network Equipment and Computer](#fix-restartnetwork)
- [Check ISP Connection Stability](#fix-checkispstability)

### Frequent UDP Timeouts

`network-udp-timeouts-frequent` · priority **high** · severity **warning** · score penalty 30

*Multiple UDP timeouts detected, affecting real-time rider position data*

**Trigger**

- `networkTimeoutsUdp.points.length` ≥ 10

**What it means**

UDP carries the critical real-time data for rider positions, power output, and game state. Timeouts mean expected data packets aren't arriving on time. With 5 or more timeout events, your connection struggles to maintain the real-time data stream needed for smooth gameplay.

**Technical details**

UDP is connectionless and doesn't guarantee delivery like TCP. Timeouts indicate the game expected data but didn't receive it within acceptable time windows. This degrades real-time position accuracy and can cause riders to appear choppy or disappear.

**Impact on the rider**

Delayed or missing rider position updates, difficulty maintaining draft, choppy rider movements, potential disconnections during high-traffic areas.

**Research notes (from the source)**

> UDP timeouts indicate that expected data packets are not arriving in time.
> Multiple timeouts suggest connection quality issues affecting real-time gameplay.
>
> Key Insight: UDP carries live rider position data. Timeouts mean delayed or
> missing position updates, affecting draft, rider visibility, and race accuracy.

**Fixes, in order**

- [Configure Firewall for UDP Port 3022](#fix-configurefirewalludp)
- [Check Router Firewall Configuration](#fix-checkrouterfirewall)
- [Close Bandwidth-Heavy Background Applications](#fix-closebackgroundapps)
- [Enable QoS (Quality of Service) on Router](#fix-useqosrouter)

### UDP Transmission Errors

`network-udp-errors-detected` · priority **high** · severity **warning** · score penalty 35

*UDP packet transmission failures detected*

**Trigger**

- `networkErrorsUdp.points.length` ≥ 3

**What it means**

UDP errors represent confirmed failures in sending or receiving UDP packets. This is more serious than timeouts because these are actual packet failures, not just delays. Common cause: firewall blocking or dropping packets from Zwift's UDP port 3022.

**Technical details**

From network troubleshooting research: UDP errors often correlate with firewall state table expiration, where the firewall stops recognizing UDP traffic as legitimate and rejects packets from remote port 3022. Even 2-4.6% packet loss causes riders to disappear.

**Impact on the rider**

Riders disappearing from screen, erratic rider positions, loss of draft. Direct correlation with reported 'riders disappearing' issues in Zwift forums.

**Research notes (from the source)**

> UDP errors indicate actual failures in UDP packet transmission/reception.
> More serious than timeouts as these represent confirmed packet problems.
>
> Key Insight: From troubleshooting article - UDP errors correlate with
> firewall rejecting packets from remote port 3022.

**Fixes, in order**

- [Configure Firewall for UDP Port 3022](#fix-configurefirewalludp)
- [Check Firewall for UDP Port 3022 Blocking](#fix-checkfirewalludp3022)
- [Check Router Firewall Configuration](#fix-checkrouterfirewall)

### UDP Packet Receive Errors

`network-udp-receive-errors` · priority **high** · severity **warning** · score penalty 30

*Incoming UDP packets are being lost or corrupted - packet loss detected*

**Trigger**

- `networkMetricsUdp.points[0].rxerror` > 0

**What it means**

Receive errors (rxerror) show packets from Zwift servers are being lost or corrupted before reaching your game. Even small packet loss percentages (2-4.6%) are enough to cause riders to disappear. This is direct evidence of packet loss affecting your gameplay.

**Technical details**

Common causes from troubleshooting research: 1) Firewall rejecting packets from remote port 3022 due to state table expiration, 2) WiFi packet loss from poor signal or interference, 3) ISP routing issues. Receive errors are measured evidence of the packet loss that causes rider disappearances.

**Impact on the rider**

Missing rider position updates, riders appear choppy or teleporting, eventual rider disappearances if packet loss exceeds 2-4% threshold.

**Research notes (from the source)**

> Analyzes UDP metrics for receive errors (rxerror).
> Non-zero receive errors indicate packets from server are being lost or corrupted.
>
> Key Insight: Even small percentage of packet loss (2-4.6%) causes riders to disappear.
> Receive errors are direct evidence of packet loss.

**Fixes, in order**

- [Configure Firewall for UDP Port 3022](#fix-configurefirewalludp)
- [Check Firewall for UDP Port 3022 Blocking](#fix-checkfirewalludp3022)
- [Check WiFi Signal Strength](#fix-checkwifisignalstrength)
- [Restart Network Equipment and Computer](#fix-restartnetwork)

### TCP Connection Errors

`network-tcp-errors` · priority **medium** · severity **warning** · score penalty 20

*TCP API communication failures detected*

**Trigger**

- `networkErrorsTcp.points.length` ≥ 3

**What it means**

TCP errors indicate failed communications with Zwift's API servers. Unlike timeouts (which eventually succeed or fail), errors are immediate failures. This can affect non-realtime features like profile data, social features, and ride uploads.

**Technical details**

TCP errors can result from server issues, network routing problems, firewall interference with port 443, or connection drops during API calls.

**Impact on the rider**

Failed profile loads, missing Ride Ons, achievements not appearing, route selection failures, potential ride data upload issues after completion.

**Research notes (from the source)**

> TCP errors indicate communication failures with Zwift's API servers.
> Can affect profile loading, Ride Ons, achievements, route selection.

**Fixes, in order**

- [Check DNS Settings and Use Reliable DNS Servers](#fix-checkdnssettings)
- [Flush DNS Cache](#fix-flushdnscache)
- [Run Internet Speed and Quality Test](#fix-checkinternetspeed)
- [Restart Network Equipment and Computer](#fix-restartnetwork)

### TCP Connection Timeouts

`network-tcp-timeouts` · priority **medium** · severity **warning** · score penalty 15

*TCP API requests timing out - slow server responses*

**Trigger**

- `networkTimeoutsTcp.points.length` ≥ 3

**What it means**

TCP is used for Zwift's API requests including profile loading, route selection, teleport targets, and uploading ride metrics. Timeouts mean these requests are taking too long or failing. While less critical than UDP for real-time gameplay, this affects overall experience.

**Technical details**

TCP uses port 443 for secure HTTPS API communication. Timeouts indicate latency issues, server overload, or connection quality problems affecting request-response cycles.

**Impact on the rider**

Slow profile loading, delayed route selection, Ride Ons may not appear, achievements may not trigger properly, ride data upload delays.

**Research notes (from the source)**

> TCP timeouts indicate server requests are taking too long or failing.
> While less critical than UDP for gameplay, affects profile loading, teleports, metrics.

**Fixes, in order**

- [Check DNS Settings and Use Reliable DNS Servers](#fix-checkdnssettings)
- [Flush DNS Cache](#fix-flushdnscache)
- [Restart Network Equipment and Computer](#fix-restartnetwork)

### UDP Packet Transmit Errors

`network-udp-transmit-errors` · priority **medium** · severity **warning** · score penalty 20

*Outgoing UDP packets failing - your position data not reaching server*

**Trigger**

- `networkMetricsUdp.points[0].txerror` > 0

**What it means**

Transmit errors (txerror) mean your outgoing UDP packets (your position, power, cadence data) are failing to reach Zwift servers. While this doesn't make riders disappear from your screen, other riders see you teleporting, jumping, or moving erratically.

**Technical details**

UDP client-to-server (cts) packets carry your current state. Transmit failures mean the server doesn't receive accurate real-time updates about your position. The server may show you at incorrect positions or extrapolate/interpolate your movement incorrectly.

**Impact on the rider**

Other riders see you teleporting or moving erratically. You may get dropped from groups because server thinks you're in different position. Your finishing time may be inaccurate.

**Research notes (from the source)**

> Analyzes UDP metrics for transmit errors (txerror).
> Non-zero transmit errors indicate outgoing packets are failing.
>
> Key Insight: Prevents your position data from reaching server properly.
> Other riders may see you teleporting or moving erratically.

**Fixes, in order**

- [Configure Firewall for UDP Port 3022](#fix-configurefirewalludp)
- [Check Router Firewall Configuration](#fix-checkrouterfirewall)
- [Close Bandwidth-Heavy Background Applications](#fix-closebackgroundapps)
- [Run Internet Speed and Quality Test](#fix-checkinternetspeed)

### Low Server-to-Client Packet Rate

`network-udp-low-stc-traffic` · priority **medium** · severity **warning** · score penalty 20

*Receiving unusually low packet rate from server - degraded connection quality*

**Trigger**

- `networkMetricsUdp.avgStc` < 150

**What it means**

Normal server-to-client (stc) packet rate is approximately 285 packets per minute (max ~300). Your average is below 150 packets per minute, indicating you're receiving less than 50% of the normal packet rate. You're not receiving enough rider position updates to maintain smooth gameplay. This is a significantly degraded connection that affects your ability to see accurate rider positions.

**Technical details**

Zwift sends position updates for all nearby riders via UDP server-to-client packets. Low stc values mean fewer updates arriving, resulting in choppy rider movements, delayed position updates, or riders disappearing. Causes include bandwidth limitations, network congestion, or packet loss.

**Impact on the rider**

Choppy rider movements, outdated position information, difficulty maintaining accurate draft, riders may appear frozen then jump to new positions.

**Research notes (from the source)**

> Detects abnormally low server-to-client packet rate.
> Low stc values mean you're not receiving enough rider position updates.
>
> Key Insight: Normal stc is ~285 avg, 300 max packets/minute (from analysis of hundreds of real logs).
> Values below 150 packets/minute (~50% of normal) indicate degraded connection - not enough data
> to maintain smooth rider positions.

**Fixes, in order**

- [Check Firewall for UDP Port 3022 Blocking](#fix-checkfirewalludp3022)
- [Configure Firewall for UDP Port 3022](#fix-configurefirewalludp)
- [Disable VPN for Zwift Sessions](#fix-disablevpn)
- [Temporarily Disable Antivirus to Test](#fix-disableantivirustemp)
- [Restart Network Equipment and Computer](#fix-restartnetwork)
- [Contact ISP for Line Check](#fix-contactisp)

### Very High UDP Server Switching Rate

`network-udp-excessive-reconnects` · priority **low** · severity **info** · score penalty 5

*Zwift switched between servers at an unusually high rate - mostly normal during heavy server load*

**Trigger**

- `networkConnectionAttemptsUdp.points.length` > 60

_The original engine applied extra logic for this rule beyond the trigger above (for example per-device or duration filtering)._

**What it means**

Zwift's load balancing system switches your connection between servers to distribute load, especially during large events or peak usage times. Your session averaged more than 2 server switches per minute (equivalent to 60 switches in a 30-minute window). This is mostly Zwift's infrastructure design and not directly under your control. However, extremely high rates can sometimes indicate connection instability combined with server load.

**Technical details**

Zwift uses multiple UDP servers (ports 3022, 3023, 3024) for load distribution. When servers are under heavy load (large group rides, races, peak times), the system actively balances connections across available servers. Server switching is an expected part of Zwift's cloud infrastructure design. Zwiftalizer uses rate-based detection (>2 attempts per minute) to identify abnormally high switching that may indicate network issues. Users cannot prevent or control this behavior.

**Impact on the rider**

Generally minimal impact during normal switching. If combined with actual connection issues (packet loss, disconnects), you may experience brief interruptions during server transitions.

**Research notes (from the source)**

> Multiple UDP connection attempts indicate Zwift is switching between servers.
> This is normal behavior when Zwift's servers are under heavy load as the system
> distributes load across multiple servers. Users cannot control this as it's part
> of Zwift's infrastructure design.
>
> Key Insight: Server switching is expected during peak times (large events, group rides).
> Only flag if the rate is extremely high: more than 2 connection attempts per minute
> (60 attempts in a 30-minute window). This may indicate connection instability combined
> with server load.
>
> Note: This rule uses custom rate-based evaluation in ruleEngine.evaluateUdpReconnectRate().
> The Condition field below is not directly evaluated.

**Fixes, in order**

- [Restart Network Equipment and Computer](#fix-restartnetwork)
- [Run Internet Speed and Quality Test](#fix-checkinternetspeed)

### Network Latency Test Failures

`network-latency-test-failures` · priority **low** · severity **info** · score penalty 5

*Connection quality measurement tests failed*

**Trigger**

- `latencyTestFailures.points.length` ≥ 1

**What it means**

Zwift runs latency tests to measure your connection quality and determine optimal server routing and lag compensation settings. Failed tests mean Zwift couldn't accurately measure your connection, which may affect how it optimizes your gameplay experience.

**Technical details**

Latency tests help Zwift determine which cloud server to route you to and how much lag compensation to apply. Test failures don't directly cause gameplay issues but indicate connection measurement problems.

**Impact on the rider**

Potential suboptimal server routing, lag compensation may not be properly calibrated. Minor impact compared to actual connection failures.

**Research notes (from the source)**

> Failed latency tests indicate connection quality measurement problems.
> Zwift uses these tests to determine optimal server routing and lag compensation.

**Fixes, in order**

- [Test Network Latency with Ping](#fix-checkping)
- [Run Internet Speed and Quality Test](#fix-checkinternetspeed)
- [Disable VPN for Zwift Sessions](#fix-disablevpn)
- [Temporarily Disable Antivirus to Test](#fix-disableantivirustemp)
- [Restart Network Equipment and Computer](#fix-restartnetwork)

## Fixes

<a id="fix-avoidgroupevents"></a>

### Avoid Large Group Events

Effort: **instant** · used by: CPU Performance Bottleneck Detected

Temporarily avoid popular RoboPacers, and mass-start races to reduce network packet processing load.

**Expected impact:** Reduces frequency of FPS drops but limits Zwift social features

<a id="fix-capframerate"></a>

### Cap Frame Rate to 60 FPS

Effort: **quick** · used by: High Uncapped FPS Causing Screen Tearing

NVIDIA Control Panel → Manage 3D Settings → Max Frame Rate → Set to 60 FPS. Prevents tearing by matching monitor refresh rate.

**Expected impact:** Eliminates screen tearing, smooth consistent experience

<a id="fix-antfixwifichannel10"></a>

### Change WiFi Router to Channels 1-5 or Switch to 5 GHz

Effort: **moderate** · used by: Critical ANT+ Reception Failure Rate; ANT+ Sensor Dropouts Possibly Affecting Power; ANT+ Global Re-Pairing Event; High ANT+ Reception Failure Rate; ANT+ Sensor Dropout Possibly Affecting Power; Multiple ANT+ Dropout Events; ANT+ Resistance Change Failures

Your WiFi router is likely using Channel 10 (or 9, 11, 12) which overlaps with ANT+ frequency (2457 MHz). This is the #1 cause of ANT+ dropouts.

**Technical explanation:** ANT+ operates on a fixed frequency of 2457 MHz. WiFi Channel 10 uses the exact same center frequency (2457 MHz), while channels 9, 11, and 12 also overlap this frequency. When WiFi transmits high-power signals (100-200 milliwatts) at 2457 MHz, ANT+ sensors transmitting weak signals (1-3 milliwatts) get completely drowned out, causing RxFails and dropouts.

**Best solution - Switch to 5 GHz WiFi:**

1. Access your router admin page (usually 192.168.1.1 or 192.168.0.1)
2. Login with admin credentials (check router label if unknown)
3. Look for dual-band settings (2.4 GHz and 5 GHz networks)
4. Connect all devices to 5 GHz WiFi network (WiFi 5/802.11ac or WiFi 6/802.11ax)
5. Disable 2.4 GHz network entirely if all devices support 5 GHz

**Why 5 GHz is better:** 5 GHz WiFi operates on completely different frequencies (5.150-5.825 GHz) with zero interference to ANT+ (2.457 GHz). This is the most effective solution. Modern devices (2015+) almost all support 5 GHz WiFi.

**Alternative solution - Change 2.4 GHz channel (if 5 GHz not available):**

1. Access router admin page
2. Find WiFi settings for 2.4 GHz network
3. Change channel to 1, 2, 3, 4, or 5 (avoid 6-12)
4. Disable 'Auto' channel selection
5. Save settings and reboot router
6. Reboot all WiFi devices to reconnect

**Important:** Do this even if using Ethernet for Zwift. Other devices in your home (phones, tablets) on 2.4 GHz WiFi cause the interference.

**Apartment/neighbors:** If you live in apartments with many neighbors, check their WiFi channels using WiFi analyzer apps. Coordinate if possible or choose least-crowded channel from 1-5. If 2.4 GHz is too congested, switching to 5 GHz becomes even more critical.

**Expected impact:** Switching to 5 GHz WiFi eliminates 95-100% of WiFi-related ANT+ interference (best option). Changing to channels 1-5 eliminates 70-90% of interference. This single change has the highest return on investment of any ANT+ optimization. Expected RxFail rate reduction from 30%+ to <5% (5 GHz) or <10% (channels 1-5).

<a id="fix-blefixwifichannel10"></a>

### Change WiFi Router to Channels 1-5 or Switch to 5 GHz

Effort: **moderate** · used by: Power Meter Device Experiencing Dropouts; BLE Sensor Disconnections Detected; Heart Rate Monitor Device Experiencing Dropouts; Cadence Sensor Device Experiencing Dropouts

Your WiFi router is likely using Channel 9, 10, 11, or 12 which creates interference with Bluetooth. This is a major cause of Bluetooth dropouts.

**Technical explanation - Frequency overlap:**

- **BLE operates:** 2.4 GHz ISM band (2402-2480 MHz) with 40 channels spaced 2 MHz apart
- **WiFi Channel 9:** Center 2452 MHz (±11 MHz) = 2441-2463 MHz → **Overlaps BLE channels 16-28** (2440-2462 MHz)
- **WiFi Channel 10:** Center 2457 MHz (±11 MHz) = 2446-2468 MHz → **Overlaps BLE channels 19-31** (2446-2468 MHz) - WORST
- **WiFi Channel 11:** Center 2462 MHz (±11 MHz) = 2451-2473 MHz → **Overlaps BLE channels 22-34** (2450-2472 MHz)
- **WiFi Channel 12:** Center 2467 MHz (±11 MHz) = 2456-2478 MHz → **Overlaps BLE channels 25-37** (2454-2478 MHz)

**Why this matters:** WiFi channels 9-12 collectively overlap with BLE channels 16-37 (out of 40 total channels). This forces BLE's adaptive frequency hopping to avoid over half its available spectrum. When WiFi broadcasts high-power signals (100-200 milliwatts) in these frequencies, BLE sensors transmitting weak signals (1-10 milliwatts) get drowned out.

**Best solution - Switch to 5 GHz WiFi:**

1. Access your router admin page (usually 192.168.1.1 or 192.168.0.1)
2. Login with admin credentials (check router label if unknown)
3. Look for dual-band settings (2.4 GHz and 5 GHz networks)
4. Connect all devices to 5 GHz WiFi network (WiFi 5/802.11ac or WiFi 6/802.11ax)
5. Disable 2.4 GHz network entirely if all devices support 5 GHz

**Why 5 GHz is better:** 5 GHz WiFi operates on completely different frequencies (5.150-5.825 GHz) with zero interference to Bluetooth/BLE (2.4 GHz). This is the most effective solution. Modern devices (2015+) almost all support 5 GHz WiFi.

**Alternative solution - Change 2.4 GHz channel (if 5 GHz not available):**

1. Access router admin page
2. Find WiFi settings for 2.4 GHz network
3. Change channel to 1, 2, 3, 4, or 5 (avoid 6-12)
4. Disable 'Auto' channel selection
5. Save settings and reboot router
6. Reboot all WiFi devices to reconnect

**Important:** Do this even if using Ethernet for Zwift. Other devices in your home (phones, tablets) on 2.4 GHz WiFi cause the interference.

Turn off nearby 2.4GHz devices (smart home devices, baby monitors, wireless cameras).

**Apartment/neighbors:** If you live in apartments with many neighbors, check their WiFi channels using WiFi analyzer apps. Coordinate if possible or choose least-crowded channel from 1-5. If 2.4 GHz is too congested, switching to 5 GHz becomes even more critical.

**Expected impact:** Switching to 5 GHz WiFi eliminates 95-100% of WiFi-related Bluetooth interference (best option). Changing to channels 1-5 eliminates 60-80% of interference. This single change has very high return on investment for Bluetooth optimization.

<a id="fix-checkcpucoolerseating"></a>

### Check CPU Cooler Seating and Mounting Pressure

Effort: **moderate** · used by: CPU Bottleneck Detected - Possibly Thermal Throttling

Power off your PC and carefully check that the CPU cooler is mounted with even pressure on all mounting points. The cooler must make full contact with the CPU surface. With stock Intel coolers, all four push-pins must click firmly into place - it requires more force than you think. Listen for the click on each corner. Uneven mounting is the most common cause of thermal throttling in new builds.

**Expected impact:** Proper cooler seating can reduce CPU temperatures by 20-30°C, completely eliminating thermal throttling

<a id="fix-checkdnssettings"></a>

### Check DNS Settings and Use Reliable DNS Servers

Effort: **moderate** · used by: TCP Connection Errors; TCP Connection Timeouts

DNS issues can cause TCP connection errors and slow API requests. Switch to reliable public DNS servers for better performance.

**Why this matters:** Zwift uses TCP port 443 for API requests to load profiles, routes, achievements, and sync ride data. Slow or unreliable DNS resolution delays these requests, causing timeouts and errors.

**Recommended DNS servers:**

- **Google DNS:** Primary 8.8.8.8, Secondary 8.8.4.4
- **Cloudflare DNS:** Primary 1.1.1.1, Secondary 1.0.0.1
- **Quad9 DNS:** Primary 9.9.9.9, Secondary 149.112.112.112

**Windows - Change DNS:**

1. Control Panel → Network and Sharing Center → Change adapter settings
2. Right-click your connection → Properties
3. Select 'Internet Protocol Version 4 (TCP/IPv4)' → Properties
4. Select 'Use the following DNS server addresses'
5. Enter preferred and alternate DNS servers
6. Click OK

**Mac - Change DNS:**

1. System Preferences → Network
2. Select your connection → Advanced → DNS tab
3. Click '+' and add DNS servers
4. Click OK → Apply

**Flush DNS cache after changing:**

- Windows: Open Command Prompt as admin, run `ipconfig /flushdns`
- Mac: Open Terminal, run `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder`

**Expected impact:** Faster DNS resolution, reduced TCP timeouts, improved API request reliability, faster profile/route loading

<a id="fix-checkfirewalludp3022"></a>

### Check Firewall for UDP Port 3022 Blocking

Effort: **moderate** · used by: UDP Real-Time Data Disconnections; UDP Transmission Errors; UDP Packet Receive Errors; Low Server-to-Client Packet Rate

Verify your firewall is not blocking incoming UDP traffic from remote port 3022. This is the #1 cause of intermittent rider disappearances.

**Critical insight from research:** Firewalls use state tables to track UDP connections. When there's no outgoing traffic for a few seconds, the firewall removes the UDP session from its state table and starts rejecting incoming packets from remote port 3022 as 'unrecognized traffic'. Even 2-4.6% packet loss causes riders to disappear.

**How to check firewall logs (Windows):**

1. Open Windows Defender Firewall → Advanced Settings
2. Click 'Monitoring' → 'Firewall' → 'Dropped Packets'
3. Look for dropped UDP packets from remote port 3022
4. If you see rejections, you need to create an inbound rule (see 'Configure Firewall for UDP Port 3022' recommendation)

**Third-party firewalls:** Check your firewall's log viewer for rejected UDP packets from port 3022. If blocking is detected, create an exception rule allowing inbound UDP from remote port 3022 to all local ports.

**Expected impact:** Identifies if firewall is blocking UDP traffic, provides evidence for troubleshooting. If blocking is found and fixed, eliminates intermittent rider disappearances.

<a id="fix-antchecksensorfirmware"></a>

### Check for Sensor Firmware Updates

Effort: **moderate** · used by: Dying Battery Pattern Detected

Sensor manufacturers periodically release firmware updates that improve ANT+ connection stability, fix protocol bugs, and enhance performance.

**Common ANT+ sensor manufacturers:**

- **Garmin:** Use Garmin Express (desktop) or Garmin Connect app (mobile)
- **Wahoo:** Use Wahoo app (iOS/Android) to check for sensor firmware updates
- **Favero Assioma:** Use Assioma app (iOS/Android)
- **PowerTap:** Check PowerTap website for firmware update tools
- **Stages:** Use Stages Link app (iOS/Android)
- **4iiii:** Use 4iiii app (iOS/Android)
- **Tacx:** Use Tacx Utility app (desktop)
- **Elite:** Use My E-Training app (iOS/Android)

**How to update:**

1. Download manufacturer's app or desktop software
2. Connect sensor via Bluetooth (most apps prefer BLE for firmware updates)
3. Check for available firmware updates
4. Follow prompts to install updates
5. Ensure sensor is fully charged or has fresh battery before updating
6. Do not interrupt update process

**What firmware updates can fix:**

- ANT+ protocol handling improvements
- Better power management (extends battery life)
- Improved signal strength optimization
- Bug fixes for specific dropout scenarios
- Compatibility with newer head units and apps

**Frequency of updates:** Most manufacturers release 1-2 firmware updates per year. Check every 6 months or when experiencing new issues.

**Expected impact:** Firmware updates can resolve specific protocol bugs or improve connection stability. Impact varies by manufacturer and specific update, but can eliminate certain dropout patterns entirely if caused by firmware bugs.

<a id="fix-checkgpuprofile"></a>

### Check GPU Profile Assignment

Effort: **quick** · used by: Moderate FPS Performance Issues

Your GPU may be assigned Basic or Medium profile when it should be higher. This is automatic but can be wrong for new GPUs.

**Expected impact:** Profile upgrade provides significant visual quality improvement

<a id="fix-checkispstability"></a>

### Check ISP Connection Stability

Effort: **significant** · used by: Critical TCP Network Disconnections; UDP Real-Time Data Disconnections; TCP Network Disconnections Detected

Run extended tests to identify ISP-level connection stability problems.

**Extended ping test (15-30 minutes):**

1. Open Command Prompt (Windows) or Terminal (Mac)
2. Run continuous ping: `ping google.com -t` (Windows) or `ping google.com` (Mac)
3. Let run for entire Zwift session (15-30+ minutes)
4. Watch for timeout messages or latency spikes
5. Press Ctrl+C to stop and view statistics
6. Any packet loss or frequent timeouts indicate ISP issues

**Pathping test (Windows only):**

1. Open Command Prompt
2. Run: `pathping google.com`
3. Wait 5 minutes for test to complete
4. Identifies which network hops have packet loss
5. If loss occurs at ISP hops (first 3-5 hops), contact ISP

**Signs of ISP problems:**

- Consistent packet loss (>0%) during extended ping
- Issues occur at same time of day (congestion)
- Wired connection still has problems (rules out WiFi)
- Multiple devices affected (rules out single device)
- Router restart doesn't help

**When to contact ISP:** If extended tests show consistent packet loss or high latency, and wired connection still has issues, your ISP may have line quality problems or routing issues requiring service call.

**Expected impact:** Identifies ISP-level connection stability issues vs local network problems. Provides evidence for ISP support call. Distinguishes between WiFi issues (local) and line quality issues (ISP).

<a id="fix-checkdisplayrefreshrate"></a>

### Check Monitor Refresh Rate in Windows Display Settings

Effort: **instant** · used by: 4K FPS Locked - Possible Display Refresh Rate Cap

Right-click the desktop → **Display Settings** → scroll down and click **Advanced Display**. Look at the **Refresh rate** dropdown. If it shows 40Hz or 30Hz at 4K resolution, change it to 60Hz (or higher if your monitor supports it) and relaunch Zwift.

If 60Hz is not available as an option, your display connection is the bottleneck - see the cable and port check recommendation below.

**Expected impact:** Immediately unlocks FPS to match GPU capability. Expect FPS to jump from ~40 to 60+ or higher depending on GPU and in-game settings

<a id="fix-checkrouterfirewall"></a>

### Check Router Firewall Configuration

Effort: **moderate** · used by: Frequent UDP Timeouts; UDP Transmission Errors; UDP Packet Transmit Errors

Access router settings to ensure UDP ports 3022, 3023, 3024 are not blocked. Unlike PC firewalls which can cause intermittent issues, router firewalls either block completely or allow completely.

**Expected impact:** Ensures router isn't blocking required Zwift ports

<a id="fix-blecheckbattery"></a>

### Check Sensor Battery Levels

Effort: **quick** · used by: Power Meter Device Experiencing Dropouts; BLE Sensor Disconnections Detected; Heart Rate Monitor Device Experiencing Dropouts; Cadence Sensor Device Experiencing Dropouts

Low battery voltage causes reduced transmission power and increased dropout rates.

**Battery replacement schedule:**

- **Heart rate monitors:** CR2032 coin cell, 12-18 months typical
- **Cadence sensors:** CR2032 coin cell, 12+ months typical
- **Power meters (replaceable):** Varies by model, check manual
- **Power meters (rechargeable):** Recharge when below 50%

**Proactive replacement:**

1. Check battery level in sensor settings or companion apps
2. Replace when below 50% to prevent dropout issues
3. Use quality brand batteries (Energizer, Duracell, Panasonic)
4. Check O-ring seal when replacing, apply silicone grease
5. If using smart trainer with built-in power: Skip this step - smart trainers are AC-powered.

**Expected impact:** Eliminates low battery as cause of dropouts. Fresh batteries restore full signal strength and transmission power.

<a id="fix-checkwifisignalstrength"></a>

### Check WiFi Signal Strength

Effort: **quick** · used by: TCP Network Disconnections Detected; UDP Packet Receive Errors

Measure your WiFi signal strength to identify weak signal issues that cause packet loss.

**Windows - Check signal:**

1. Click WiFi icon in system tray
2. Current network shows signal bars (3-4 bars = good, 1-2 bars = poor)
3. For detailed measurement, download WiFi Analyzer app from Microsoft Store (free)
4. Signal strength shown in dBm: -30 to -50 dBm = Excellent, -50 to -60 dBm = Good, -60 to -70 dBm = Fair, -70 to -80 dBm = Weak (packet loss likely), -80+ dBm = Very weak (unusable)

**Mac - Check signal:**

1. Hold Option key and click WiFi icon in menu bar
2. Shows detailed info including RSSI (signal strength in dBm)
3. Use same dBm thresholds as Windows above

**Research finding:** Case study showed WiFi bridge at -73 dBm caused packet loss and rider disappearances. Upgrading to -55 dBm signal (closer router placement) eliminated all issues.

**Fixes for weak signal:**

- Move router closer to computer
- Reposition router antenna vertically
- Remove obstacles (walls, furniture) between router and computer
- Upgrade to mesh WiFi system (Google WiFi, Eero, etc.)
- Switch to wired ethernet connection (best solution)

**Expected impact:** Identifies WiFi signal weakness as root cause of packet loss. Provides baseline for troubleshooting. Signal improvement from -73 dBm to -55 dBm eliminated all connection issues in research case.

<a id="fix-closebackgroundapps"></a>

### Close Background Applications

Effort: **quick** · used by: Critical FPS Performance Issues; Moderate FPS Performance Issues; CPU Bottleneck Detected - Possibly Thermal Throttling; CPU Performance Bottleneck Detected; Frequent UDP Timeouts; UDP Packet Transmit Errors

Close all non-essential background apps (browsers, Discord, music players) to maximize available CPU resources.

**Expected impact:** Minor FPS improvement, frees 5-10% CPU headroom

<a id="fix-configurefirewalludp"></a>

### Configure Firewall for UDP Port 3022

Effort: **moderate** · used by: UDP Real-Time Data Disconnections; Frequent UDP Timeouts; UDP Transmission Errors; UDP Packet Receive Errors; UDP Packet Transmit Errors; Low Server-to-Client Packet Rate

Create Windows Defender Firewall inbound rule to allow UDP traffic from remote port 3022. This is the #1 fix for firewall-related rider disappearances.

**Windows Defender Firewall Setup:**

1. Open Windows Defender Firewall with Advanced Security (search 'firewall' in Start menu)
2. Click 'Inbound Rules' in left panel
3. Click 'New Rule...' in right panel
4. Select 'Port' → Next
5. Select 'UDP' → 'All local ports' → Next
6. Select 'Allow the connection' → Next
7. Check all profiles (Domain, Private, Public) → Next
8. Name: 'Zwift UDP Port 3022' → Finish
9. Find the new rule in the list, right-click → Properties
10. Go to 'Protocols and Ports' tab
11. Under 'Remote port', select 'Specific Ports' and enter: 3022
12. Click OK

**Third-party firewalls:** Create similar inbound rule allowing UDP from remote port 3022 to all local ports. Consult your firewall's documentation for specific steps.

**Why this works:** Prevents firewall from rejecting incoming UDP packets from Zwift servers when the firewall's state table expires during brief periods of no outgoing traffic.

**Expected impact:** Eliminates firewall-related UDP packet rejection. Fixes intermittent rider disappearances caused by firewall state table expiration. Most effective single fix for UDP issues.

<a id="fix-alternativeplatformarm"></a>

### Consider Alternative Platform for Zwift

Effort: **major** · used by: Windows ARM Architecture Not Supported

While your Windows ARM device isn't supported, you could use an alternative device for Zwift: Apple TV 4K (Basic profile but smooth 30 FPS), or iPad with Apple Silicon (good performance).

**Expected impact:** Provides working Zwift experience while waiting for Windows ARM support

<a id="fix-appletvoption"></a>

### Consider Apple TV 4K or iPad

Effort: **major** · used by: Legacy CPU Unsuitable for Modern 3D Applications

For budget-conscious users, Apple TV 4K provides better Zwift experience than upgrading ancient PC. Basic profile but smooth 30 FPS.

**Expected impact:** Smooth 30 FPS experience, Basic profile graphics, good Bluetooth connectivity but limited to two devices

<a id="fix-hardwareconsidersystemupgrade"></a>

### Consider Complete System Upgrade

Effort: **major** · used by: Critical: RAM Below Minimum Requirements

Systems with 2GB RAM or less are typically very old (8-12+ years) and may not be cost-effective to upgrade.

**Why complete replacement may be better than RAM upgrade:**

- Systems this old likely have other bottlenecks (old CPU, slow storage, outdated GPU)
- May not support modern RAM types (DDR4/DDR5)
- RAM upgrade costs may be disproportionate to system value
- Power consumption of old systems is high
- Lack of support for modern features (Bluetooth 4.0+, USB 3.0, etc.)

**Budget-friendly Zwift systems:**

- **New desktop:** $400-600 with Intel i3-12100F, 8GB RAM, entry GPU (GTX 1650 or better)
- **Used desktop:** $200-350 for 6th-8th gen Intel system with 8GB+ RAM
- **AppleTV 4K:** $129-179, works well for Zwift (medium profile, 1080p)
- **Budget laptop:** $500-700 new with integrated graphics capable of medium profile

**Compare upgrade vs replacement:**

- If RAM upgrade + other needed upgrades > $200 for very old system
- Consider putting that money toward newer used or budget new system instead
- Modern budget systems will outperform upgraded old systems significantly

**Expected impact:** Modern budget system will provide significantly better Zwift experience than upgrading very old hardware. Better long-term value and supports modern features (Bluetooth sensors, companion app, higher graphics profiles).

<a id="fix-antswitchtobluetooth"></a>

### Consider Switching to Bluetooth

Effort: **quick** · used by: Critical ANT+ Reception Failure Rate; ANT+ Sensor Dropouts Possibly Affecting Power; ANT+ Sensor Dropout Possibly Affecting Power; Multiple ANT+ Dropout Events; ANT+ Resistance Change Failures

Bluetooth is significantly more reliable than ANT+ for Zwift. Analysis of 75,000 activities from 10,000 Zwiftalizer users shows Bluetooth has 3.5x fewer dropouts than ANT+.

**Bluetooth advantages:**

- **Message acknowledgment:** Receiver confirms receipt, sender retries if failed
- **Adaptive frequency hopping:** Automatically avoids interference (37 channels vs ANT+ fixed frequency)
- **Better for trainers:** FTMS protocol has faster retry for resistance changes
- **Built-in to most devices:** No dongle required on modern computers

**Bluetooth limitations:**

- **Single device pairing:** Can't use Garmin watch + Zwift simultaneously
- **One-to-one connection:** Each sensor connects to one receiver only
- **Platform dependent:** Some older Windows PCs have poor BLE support

**ANT+ advantages:**

- **Multi-device broadcast:** Power meter → Garmin + Zwift simultaneously
- **Universal dongle:** Works on any platform with USB port

**Migration steps:**

1. Ensure computer has Bluetooth 4.0+ (BLE support)
2. Unpair all sensors from ANT+ in Zwift settings
3. Search for sensors using Bluetooth pairing
4. Test in short ride to verify stability
5. Keep ANT+ dongle as backup if issues arise

**Recommendation for racers:** Use Bluetooth for power meter (most critical). Can use ANT+ for heart rate (less critical). This hybrid approach maximizes power meter reliability while maintaining Garmin compatibility for HR.

**Expected impact:** Dramatic reduction in dropouts for most users (70-85% fewer dropout events). Best option if you have persistent ANT+ issues despite environment optimization. Single most effective change for users with critical RF interference that cannot be eliminated (apartments, shared spaces).

<a id="fix-contactisp"></a>

### Contact ISP for Line Check

Effort: **major** · used by: Critical TCP Network Disconnections; Low Server-to-Client Packet Rate

If you experience persistent TCP disconnections or packet loss despite trying all network fixes, your ISP may have line quality issues or routing problems.

**When to contact ISP:**

- Persistent TCP disconnections (3+ per session)
- Packet loss detected in speed tests (>1%)
- High latency (>100ms) to nearby servers
- Issues occur at same time of day (ISP network congestion)
- Wired connection still has problems (eliminates WiFi as cause)

**Information to provide ISP:**

- Specific times when issues occur
- Speed test results showing packet loss or high latency
- Ping test results to multiple servers showing packet loss
- Confirmation that you've tested with wired connection
- Confirmation that you've restarted modem/router

**What ISP can check:**

- Signal strength to your modem (cable/DSL)
- Line quality and noise levels
- Router/modem logs for errors
- Upstream network congestion
- Routing table issues

**Possible fixes:** Modem replacement, line repair, signal amplifier installation, route optimization, or service plan adjustment.

**Expected impact:** Resolves ISP-level infrastructure issues, line quality problems, routing issues, or equipment failures. May require modem/router replacement or line repair.

<a id="fix-contactzwiftarmsupport"></a>

### Contact Zwift HQ to Request Windows ARM Support

Effort: **significant** · used by: Windows ARM Architecture Not Supported

Unfortunately, your Windows ARM device (Microsoft Surface or Snapdragon-based laptop) is not currently supported by Zwift. Please contact Zwift Support to voice your request for Windows ARM architecture support. The more users request this feature, the higher priority it becomes for the development team.

**Expected impact:** No immediate solution available - this is a platform limitation that requires Zwift to add Windows ARM support in a future update

<a id="fix-contactzwiftsupport"></a>

### Contact Zwift Support

Effort: **significant** · used by: GPU Capable of Ultra Profile Not Receiving It

Submit a support ticket with your GPU model. They may be able to manually add your GPU to the Ultra profile list.

**Expected impact:** Possible manual profile upgrade from Zwift support team

<a id="fix-hardwaremacosdisableautographicsswitching"></a>

### Disable Automatic Graphics Switching (macOS)

Effort: **quick** · used by: macOS Using Integrated GPU Instead of Discrete GPU

Force your MacBook Pro to use the discrete AMD/Nvidia GPU instead of Intel integrated graphics.

**Method 1: System Settings (Simplest)**

This will disable automatic switching and always use the discrete GPU:

- **macOS Ventura or later:** Apple menu → System Settings → Battery → Options button → Uncheck "Automatic graphics switching"
- **macOS Monterey/Big Sur:** Apple menu → System Preferences → Battery → Battery tab → Uncheck "Automatic graphics switching"
- **macOS Catalina and earlier:** System Preferences → Energy Saver → Uncheck "Automatic graphics switching"

**Method 2: Terminal Command (Advanced)**

For more control, use the pmset command:

- Always use discrete GPU: `sudo pmset -a gpuswitch 1`
- Use discrete GPU when charging only: `sudo pmset -c gpuswitch 1`
- Return to automatic switching: `sudo pmset -a gpuswitch 2`

**Method 3: gSwitch App (Most Flexible)**

Download gSwitch (free app) from [https://codyschrank.github.io/gSwitch/](https://codyschrank.github.io/gSwitch/)

- Provides menu bar control for GPU selection
- Can quickly switch between integrated, discrete, or automatic
- Shows which GPU is currently active
- Set GPU preference per application

**Verify which GPU is active:**

1. Open Activity Monitor (Applications → Utilities)
2. Click "Window" menu → "GPU History"
3. The active GPU will show activity when running Zwift
4. OR check Energy pane - "Graphics Card" section shows active GPU

**Battery impact:** Using the discrete GPU will reduce battery life by approximately 30-50%. Always keep your MacBook Pro plugged in while Zwifting for best performance.

**Expected impact:** Dramatic performance improvement. FPS will increase by 200-400% in most cases. Graphics profile will change from Basic to Medium/High/Ultra depending on your discrete GPU model. Visual quality will improve significantly with higher detail textures, better lighting, and more environmental detail.

<a id="fix-hardwaredisablebatterysaver"></a>

### Disable Battery Saver Mode and Plug In Laptop

Effort: **quick** · used by: Battery Saver Mode Limiting FPS

Get smooth 60+ FPS performance by disabling Zwift's Battery Saver feature and plugging in your laptop.

**Step 1: Plug in your laptop**

- Connect your laptop to AC power before launching Zwift
- This disables automatic system-level power saving features
- Required for maximum performance from GPU and CPU

**Step 2: Disable Zwift Battery Saver**

1. Launch Zwift
2. Click Menu (top left, three horizontal lines)
3. Click Settings
4. Select Display tab
5. Look for "Battery Saver" setting
6. Set to "Max Speed" (uncapped FPS, best performance)
7. Click Save

**Battery Saver options explained:**

- **Max Speed:** No FPS cap, uses full GPU power (recommended when plugged in)
- **Min Battery Saver:** 30 FPS cap (slight power savings)
- **Med Battery Saver:** 20 FPS cap (moderate power savings)
- **Max Battery Saver:** 15 FPS cap (maximum battery extension)

**Step 3: Disable Nvidia BatteryBoost (Windows only, if applicable)**

1. Open Nvidia Control Panel (right-click desktop)
2. Navigate to "Manage 3D Settings"
3. Find "Battery Boost" option
4. Set to "Off" or disable entirely
5. Apply settings

**Step 4: Windows Power Plan (Windows only)**

1. Open Control Panel → Power Options
2. Select "High Performance" power plan (create if doesn't exist)
3. Or select "Balanced" and customize:  Advanced Settings → Processor Power Management → Maximum processor state → Set to 100%

**Step 5: Verify FPS is uncapped**

- Start a ride in Zwift
- Check FPS counter (Menu → Settings → Display → "Show FPS" if hidden)
- FPS should vary naturally based on scene complexity (40-120+ FPS typical)
- No longer locked at exactly 15, 20, or 30 FPS

**Performance vs Battery Life:** Running at uncapped FPS will drain battery 2-3x faster than Battery Saver modes. For best Zwift experience, always plug in laptop. Use Battery Saver only if you absolutely must ride unplugged (airports, outdoor events).

**Reference:** [Zwift Insider - All About Laptop Battery Saver Mode](https://zwiftinsider.com/laptop-battery-saver/)

**Expected impact:** Dramatic improvement in visual smoothness. FPS will increase from locked 15/20/30 to smooth 60+ FPS (depending on hardware). Gameplay feels much more responsive and fluid. In races, you'll be able to react faster and navigate through groups more easily. Eliminates choppy, stuttery feeling.

<a id="fix-antdisablegarminagent"></a>

### Disable Garmin ANT Agent

Effort: **quick** · used by: Critical ANT+ Reception Failure Rate; ANT+ Sensor Dropouts Possibly Affecting Power; High ANT+ Reception Failure Rate; ANT+ Sensor Dropout Possibly Affecting Power; Multiple ANT+ Dropout Events

Garmin ANT Agent running in background can conflict with Zwift trying to read the same ANT+ dongle simultaneously.

**How to check and disable:**

1. Check Windows system tray (bottom-right icons)
2. Look for Garmin ANT Agent icon (small red triangle)
3. Right-click icon → Exit or Quit
4. Open Task Manager (Ctrl+Shift+Esc)
5. Check 'Startup' tab for Garmin ANT Agent
6. Disable if present

**Permanent solution:**

1. Uninstall Garmin Express if not needed
2. Or configure it to not auto-start
3. Only run when syncing Garmin device data

**Why this matters:** Two applications trying to read the same ANT+ dongle causes USB resource contention and message conflicts. Zwift may miss messages while Garmin Agent has dongle locked.

**Expected impact:** Eliminates software-level conflicts for dongle access. Most beneficial for users who previously experienced dropouts only when Garmin Express was running. Typically resolves 100% of dropouts if this was the root cause.

<a id="fix-anttacxneoprotocolfix"></a>

### Disable Old ANT+ Protocols (Tacx NEO)

Effort: **moderate** · used by: Critical ANT+ Reception Failure Rate; ANT+ Sensor Dropouts Possibly Affecting Power; ANT+ Global Re-Pairing Event; High ANT+ Reception Failure Rate; ANT+ Sensor Dropout Possibly Affecting Power; Multiple ANT+ Dropout Events; ANT+ Resistance Change Failures

Tacx NEO smart trainers transmit multiple ANT+ formats simultaneously causing channel collisions every ~200 seconds. GPLama discovered this can be fixed by disabling legacy protocols.

**Watch GPLama's video tutorial:**

[Tacx NEO ANT+ Protocol Configuration](https://www.youtube.com/watch?v=itcEY7JrvSo)

**The issue:** Each ANT+ format broadcasts at slightly different frequencies (4.0 Hz vs 4.005 Hz). Every 200 seconds these streams synchronize and both try to access the radio transmitter simultaneously. Both messages fail for that 250ms window.

**The fix:** Disable older ANT+ formats (Power-only, Speed/Cadence) keeping only FE-C (Fitness Equipment Control). This gives exclusive radio access to the modern FE-C protocol.

**Configuration steps:**

1. Download Tacx Utility app
2. Connect NEO via USB or Bluetooth
3. Navigate to ANT+ configuration settings
4. Disable legacy protocols
5. Keep only FE-C enabled
6. Save and disconnect

**Impact:** Eliminates the regular 200-second collision pattern visible in Zwiftalizer charts. One packet dropped every 200 seconds isn't enough by itself to cause full dropouts, but every optimization helps. Combined with other fixes, achieves near-zero RxFail rate.

**Expected impact:** Eliminates regular ANT+ channel collision pattern specific to Tacx NEO. Reduces RxFail rate by 2-5%. Small improvement individually but combines with other optimizations for overall excellent performance.

<a id="fix-antdisableusbsuspend"></a>

### Disable USB Selective Suspend

Effort: **quick** · used by: Critical ANT+ Reception Failure Rate; ANT+ Sensor Dropouts Possibly Affecting Power; ANT+ Global Re-Pairing Event; High ANT+ Reception Failure Rate; ANT+ Sensor Dropout Possibly Affecting Power; Multiple ANT+ Dropout Events; ANT+ Resistance Change Failures

Windows USB selective suspend feature can put ANT+ dongle to sleep during rides, causing dropouts.

**Disable USB selective suspend:**

1. Open Control Panel → Power Options
2. Click 'Change plan settings' for current power plan
3. Click 'Change advanced power settings'
4. Expand 'USB settings' → 'USB selective suspend setting'
5. Set to 'Disabled' for both 'On battery' and 'Plugged in'
6. Click OK and Apply

**Enable High Performance power plan:**

1. Control Panel → Power Options
2. Select 'High performance' plan
3. If not visible, click 'Show additional plans'

**Laptop users - critical:**

- **Always plug in laptop during Zwift**
- Never run on battery power for performance
- CPU throttling occurs regardless of power plan when on battery
- USB power delivery is reduced on battery

**Expected impact:** Prevents Windows from powering down ANT+ dongle during rides. Most beneficial for laptop users. Can eliminate random dropouts that seemed to have no pattern or environmental cause.

<a id="fix-disablevideoscreenshots"></a>

### Disable Video Screenshots

Effort: **instant** · used by: Video Screenshots Enabled; CPU Bottleneck Detected - Possibly Thermal Throttling; CPU Performance Bottleneck Detected

Video screenshots add 10-15% CPU overhead constantly. Disable in Zwift settings menu.

**Expected impact:** Immediate 10-15% FPS improvement in CPU-limited scenarios

<a id="fix-disablevpn"></a>

### Disable VPN for Zwift Sessions

Effort: **quick** · used by: Low Server-to-Client Packet Rate; Network Latency Test Failures

VPNs add latency and can interfere with UDP traffic. Zwift doesn't require VPN for security. Disable VPN before starting Zwift.

**Expected impact:** Reduces latency, removes VPN UDP interference, improves connection stability

<a id="fix-dropfrom4k"></a>

### Drop Resolution from 4K

Effort: **instant** · used by: 4K Resolution on Low Profile Wasted

Reduce resolution to 1440p (or 1080p) to recover 50%+ FPS. Visual quality will barely change since profile level determines detail.

**Expected impact:** 50-100% FPS improvement with minimal visual difference

<a id="fix-dropto1440p"></a>

### Drop to 1440p Resolution (Sweet Spot)

Effort: **instant** · used by: 4K Resolution with Insufficient GPU Performance

Change resolution to 1440p in Zwift settings. This is the sweet spot - great visual quality with far better performance than 4K.

**Expected impact:** 50-100% FPS improvement with minimal visual quality loss

<a id="fix-useqosrouter"></a>

### Enable QoS (Quality of Service) on Router

Effort: **moderate** · used by: Frequent UDP Timeouts

Configure router QoS to prioritize Zwift traffic (UDP ports 3022-3024, TCP port 443). Ensures Zwift packets get priority over other household traffic.

**Expected impact:** Prioritizes Zwift traffic, reduces impact of competing bandwidth usage

<a id="fix-enabletriplebuffering"></a>

### Enable Triple Buffering in NVIDIA Control Panel

Effort: **quick** · used by: High Uncapped FPS Causing Screen Tearing

Open NVIDIA Control Panel → Manage 3D Settings → Program Settings → Zwift → Enable 'Triple Buffering'. Keep VSync enabled for smooth frame pacing.

**Expected impact:** Eliminates hard FPS drops to 30 FPS, allows smooth variable frame rate

<a id="fix-flushdnscache"></a>

### Flush DNS Cache

Effort: **instant** · used by: TCP Connection Errors; TCP Connection Timeouts

Clear your computer's DNS cache to eliminate stale DNS entries that may be causing connection issues.

**Windows:**

1. Open Command Prompt as Administrator (search 'cmd', right-click, 'Run as administrator')
2. Run: `ipconfig /flushdns`
3. You should see: 'Successfully flushed the DNS Resolver Cache'

**Mac:**

1. Open Terminal
2. Run: `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder`
3. Enter your password when prompted

**Linux:**

1. Open Terminal
2. Run: `sudo systemd-resolve --flush-caches` (for systemd-resolved)
3. Or: `sudo /etc/init.d/nscd restart` (for nscd)

**When to do this:** After experiencing TCP connection errors, slow profile loading, or after changing DNS settings. This is a quick, safe troubleshooting step that often resolves connection issues.

**Expected impact:** Eliminates stale DNS entries, resolves routing to wrong/old server IPs, improves connection reliability. Quick fix that takes 10 seconds.

<a id="fix-increaseto1440p"></a>

### Increase Resolution to 1440p

Effort: **instant** · used by: Resolution Underutilized

Open Zwift settings and change resolution to 1440p for sharper visuals with minimal FPS impact.

**Expected impact:** Significantly sharper image quality, 5-10% FPS reduction

<a id="fix-lowerresolution"></a>

### Lower Game Resolution

Effort: **instant** · used by: Critical FPS Performance Issues

Open Zwift settings and reduce resolution to 720p or 1080p. This significantly reduces GPU load.

**Expected impact:** Can double FPS on GPU-limited systems

<a id="fix-monitorcputemperature"></a>

### Monitor CPU Temperature with HWiNFO64

Effort: **quick** · used by: CPU Bottleneck Detected - Possibly Thermal Throttling

Download HWiNFO64 (free) and monitor your CPU temperature while running Zwift. Watch the 'CPU Package' temperature. Normal idle: 30-45°C. Normal gaming: 60-75°C. Thermal throttling begins: 95-100°C. If you're hitting 95°C+ during Zwift, you have a cooling problem. Compare your temperatures before and after fixing cooler installation to verify improvement. Take a screenshot of temperatures during group ride to share with PC building communities if you need help.

**Expected impact:** Temperature monitoring helps diagnose cooling issues and verify fixes are working properly

<a id="fix-antuseusb2port"></a>

### Move ANT+ Dongle to USB 2.0 Port

Effort: **instant** · used by: Critical ANT+ Reception Failure Rate; ANT+ Sensor Dropouts Possibly Affecting Power; ANT+ Global Re-Pairing Event; High ANT+ Reception Failure Rate; ANT+ Sensor Dropout Possibly Affecting Power; Multiple ANT+ Dropout Events; ANT+ Resistance Change Failures

USB 3.0 ports (blue) generate radio frequency interference in the 2.4 GHz band affecting ANT+ and Bluetooth devices.

**How to identify ports:**

- **USB 2.0:** Black or white port interior
- **USB 3.0:** Blue port interior
- **USB 3.1/3.2:** Teal/cyan port interior

**Steps:**

1. Identify USB 2.0 ports on your computer (black, not blue)
2. Move ANT+ dongle from USB 3.0 to USB 2.0 port
3. Use USB 2.0 extension cable if needed for positioning

**Technical background:** USB 3.0 uses 5 GHz signaling internally but generates harmonics in 2.4 GHz band. Intel published white paper in 2012 documenting this interference affecting wireless mice, keyboards, and sensor dongles.

**Reference:** [Intel USB 3.0 RF Interference Impact White Paper](https://www.usb.org/sites/default/files/327216.pdf)

**Expected impact:** Reduces local RF noise at dongle location. Can improve RxFail rate by 5-15% depending on USB 3.0 activity. Most beneficial when using external hard drives or high-bandwidth USB 3.0 devices simultaneously.

<a id="fix-antlineofsight"></a>

### Optimize ANT+ Dongle Line of Sight

Effort: **quick** · used by: Critical ANT+ Reception Failure Rate; ANT+ Sensor Dropouts Possibly Affecting Power; ANT+ Global Re-Pairing Event; High ANT+ Reception Failure Rate; ANT+ Sensor Dropout Possibly Affecting Power; Multiple ANT+ Dropout Events; ANT+ Resistance Change Failures

ANT+ is a low-power radio signal (1-3 milliwatts) that works best with direct, unobstructed line of sight to sensors. Signal strength degrades rapidly through obstacles.

**Optimal positioning:**

- **Distance:** 1-3 feet (30cm-1m) from sensors
- **Not too close:** <1 foot can cause signal distortion
- **Not too far:** >6 feet signal becomes too weak
- **Height:** Level with sensors (don't place on floor if sensors are waist-high)
- **Clear path:** No computer case, screen, bike, or body parts blocking

**USB extension cable technique:**

1. Purchase 3-6 foot USB 2.0 extension cable (shielded)
2. Connect dongle to extension cable
3. Position dongle in optimal location away from computer
4. Secure with velcro or tape to prevent movement
5. Ensure no sharp bends in cable (degrades shielding)

**Advanced: Signal line theory:**

- Draw imaginary line from WiFi router to each WiFi device
- Draw imaginary line from ANT+ dongle to each sensor
- Minimize crossings of these signal lines
- Interference is highest where signal paths intersect

**Expected impact:** Can reduce RxFails by 20-40% by eliminating physical obstacles and optimizing RF path. Combined with proper USB port selection, often achieves >50% total reduction in interference.

<a id="fix-optimizeresolution"></a>

### Optimize Resolution for Your Hardware

Effort: **instant** · used by: Moderate FPS Performance Issues

If running 4K, drop to 1440p. If at 1440p, try 1080p. Find the sweet spot for your hardware.

**Expected impact:** 20-40% FPS improvement from resolution reduction

<a id="fix-blelineofsight"></a>

### Optimize Sensor Placement for Built-in Bluetooth

Effort: **quick** · used by: Power Meter Device Experiencing Dropouts; BLE Sensor Disconnections Detected; Heart Rate Monitor Device Experiencing Dropouts; Cadence Sensor Device Experiencing Dropouts

Bluetooth Low Energy is a low-power radio signal (1-10 milliwatts) that works best with minimal obstacles between sensors and your computer's Bluetooth antenna. Signal strength degrades rapidly through obstacles like your body, screen, bike frame, and furniture.

**Optimal positioning strategy:**

- **Computer placement:** Position your computer device within 2-3 meters (6-10 feet) of sensors
- **Not too close:** Less than 0.5 meters can cause signal saturation
- **Not too far:** Beyond 5 meters signal becomes unreliable
- **Height matching:** Position computer at similar height to sensors (not on floor if sensors are waist-high)
- **Clear path:** Minimize obstacles - avoid placing computer behind monitor, under desk, or blocked by body
- **Body positioning:** Your body mass absorbs 2.4 GHz signals - avoid blocking line between sensors and computer

**Built-in Bluetooth antenna locations:**

- **Laptops:** Usually near screen hinge or keyboard (check manufacturer specs)
- **Desktop PC:** Rear I/O panel near WiFi antenna connectors, or internal motherboard location
- **Mac:** Varies by model - generally internal near WiFi antenna

**Computer positioning tips:**

1. Place laptop/computer to the side of your trainer setup, not behind you
2. Elevate computer to desk/table height if sensors are waist-high
3. Open laptop lid fully for better antenna exposure (if using external display)
4. Avoid metal surfaces directly under computer (can reflect/block signals)

**Advanced: Signal line theory:**

- Draw imaginary line from WiFi router to each WiFi device in your home
- Draw imaginary line from computer Bluetooth antenna to each sensor
- Minimize crossings of these signal lines
- Interference is highest where signal paths intersect
- Position computer so Bluetooth paths don't cross main WiFi traffic lanes

**Sensor-specific placement:**

- **Heart rate monitor:** Direct line from chest strap to computer, avoid turning body away
- **Power meter/smart trainer:** Computer in front or to side, not directly behind rider

**Alternative: Use Zwift Companion App for sensor pairing:** If you cannot position your computer optimally for direct line of sight to sensors, consider using the Zwift Companion App on your phone to pair sensors instead. Phones have superior antennas and can be positioned in an optimal location for sensor connectivity. However, this method depends on the phone also having a reliable WiFi connection on the same subnet as your computer running Zwift.

- Use the Zwiftalizer Companion App Connection Attempts chart to monitor connection reliability between phone and computer: fewer connection attempts indicates a more stable connection (reliable connections do not need to reconnect frequently).
- Disable cellular data for Companion app (Settings → Companion App → turn off Cellular Data). Ensure phone uses 5GHz WiFi. Position phone in direct line of sight to sensors, within 2 meters.

**Expected impact:** Can reduce dropouts by 30-50% by eliminating physical obstacles and optimizing signal path. Combined with proper WiFi channel selection, often achieves >60% total reduction in connectivity issues. Most beneficial for users with marginal signal strength or frequent dropouts during specific body positions (standing, out of saddle).

<a id="fix-platformupgrade"></a>

### Platform Upgrade Required

Effort: **major** · used by: Legacy CPU Unsuitable for Modern 3D Applications

Upgrade to modern platform: Intel 12th gen i3-12100F minimum. This requires new motherboard and RAM as well.

**Expected impact:** Transforms Zwift from slideshow to smooth 60 FPS experience

<a id="fix-removeprotectivefilm"></a>

### Remove Protective Film from Cooler Base

Effort: **moderate** · used by: CPU Bottleneck Detected - Possibly Thermal Throttling

CRITICAL: Many CPU coolers ship with a plastic protective film covering the copper or aluminum base that contacts the CPU. This MUST be removed before installation or your CPU will overheat immediately. Power off your PC, remove the cooler, and inspect the base for any plastic film, stickers, or protective covering. This is an extremely common mistake that causes severe thermal throttling.

**Expected impact:** Removing protective film immediately fixes catastrophic overheating - temperatures can drop 40-50°C

<a id="fix-replacepowermeterbattery"></a>

### Replace or Recharge Power Sensor Battery (If Battery-Powered)

Effort: **quick** · used by: Power Meter Device Experiencing Dropouts

If using battery-powered power meter (pedals, cranks, hub-based): Check battery level. If using replaceable batteries (CR2032, coin cell): Replace immediately. If using rechargeable power meter (e.g., Favero Assioma pedals, Garmin Rally pedals): Recharge if below 50%. Dying batteries cause regular dropout patterns. If using smart trainer with built-in power: Skip this step - smart trainers are AC-powered.

**Expected impact:** Eliminates dropouts caused by low battery voltage (if applicable)

<a id="fix-antreplacebattery"></a>

### Replace or Recharge Sensor Battery Immediately

Effort: **quick** · used by: Dying Battery Pattern Detected

Regular dropout pattern indicates dying battery in heart rate monitor or power meter. Replace or recharge battery to restore full functionality.

**Battery types by sensor:**

- **Heart rate monitors:** CR2032 coin cell (most common) - replaceable
- **Garmin sensors:** CR2032 coin cell - replaceable
- **Wahoo sensors:** CR2032 coin cell - replaceable
- **Rechargeable power meters:** Favero Assioma pedals, Garmin Rally pedals - recharge if below 50%
- **Replaceable battery power meters:** Check manufacturer (varies by model)
- **Crank-based power meters:** CR2450 or proprietary (check manual)

**For replaceable batteries:**

1. Use quality brand batteries (Energizer, Duracell, Panasonic)
2. Avoid cheap no-name brands - shorter lifespan
3. Check battery compartment O-ring seal for damage
4. Apply small amount of silicone grease to O-ring
5. Ensure compartment fully sealed to maintain waterproofing
6. Reset device after battery change (some sensors require this)

**For rechargeable power meters:**

1. Charge fully before next ride
2. Maintain charge above 50% to prevent dropout issues
3. Most rechargeable power meters last 50-70 hours per charge

**Expected battery life:**

- Heart rate monitors: 12-18 months typical use
- Cadence sensors: 12+ months
- Replaceable battery power meters: 100-300 hours (varies widely by model)
- Rechargeable power meters: 50-70 hours per charge

**Prevention:** Replace or recharge batteries proactively before they die.

**Expected impact:** Should eliminate dropout pattern immediately if battery is the root cause. Dropouts will stop completely upon battery replacement or recharge. If pattern continues, root cause is RF interference instead of battery.

<a id="fix-restartnetwork"></a>

### Restart Network Equipment and Computer

Effort: **quick** · used by: Critical TCP Network Disconnections; UDP Real-Time Data Disconnections; TCP Network Disconnections Detected; UDP Packet Receive Errors; TCP Connection Errors; TCP Connection Timeouts; Low Server-to-Client Packet Rate; Very High UDP Server Switching Rate; Network Latency Test Failures

Full restart of all network equipment and computer to clear connection state issues.

**Complete restart sequence:**

1. Close Zwift and all applications
2. Shut down computer completely (not sleep/hibernate)
3. Unplug modem power cable
4. Unplug router power cable (if separate device)
5. Wait 60 seconds (allows capacitors to fully discharge)
6. Plug modem back in, wait for full boot (lights stable, 2-3 minutes)
7. Plug router back in, wait for full boot (lights stable, 1-2 minutes)
8. Start computer
9. Test connection before starting Zwift

**This clears:**

- Router state tables and connection tracking
- Firewall UDP session state
- Computer network adapter state
- DNS cache
- Accumulated network errors
- ISP connection state

**When to do this:** First troubleshooting step for any network issue. Quick, safe, and often resolves intermittent problems. Do this before testing other fixes.

**Expected impact:** Clears all network state issues, resets connections, eliminates accumulated errors. Resolves many intermittent network problems. Takes 5 minutes.

<a id="fix-checkinternetspeed"></a>

### Run Internet Speed and Quality Test

Effort: **quick** · used by: TCP Connection Errors; UDP Packet Transmit Errors; Very High UDP Server Switching Rate; Network Latency Test Failures

Use speedtest.net or fast.com to test your connection quality and identify ISP-level issues.

**What to check:**

- **Download speed:** Zwift needs only 3-4 Mbps, but higher is better
- **Upload speed:** Minimum 1 Mbps required

**Expected impact:** Identifies ISP-level issues, provides baseline metrics for troubleshooting, reveals packet loss or latency problems

<a id="fix-useethernet"></a>

### Switch to Wired Ethernet Connection

Effort: **moderate** · used by: Critical TCP Network Disconnections; UDP Real-Time Data Disconnections

Replace WiFi with a wired ethernet connection. This is the single most effective network optimization for Zwift.

**Why ethernet is better:**

- **No packet loss:** Wired connections eliminate WiFi-related packet loss (2-4.6%) that causes riders to disappear
- **Lower latency:** Reduces ping by 2-3ms compared to WiFi
- **Stable signal:** No interference from other devices, microwave ovens, or neighboring WiFi networks
- **Consistent throughput:** No bandwidth drops from signal degradation
- **No connection drops:** Eliminates WiFi roaming and reconnection events

**Research findings:** Case study showed WiFi bridge at -73 dBm signal strength caused packet loss. Direct ethernet connection completely eliminated packet loss. Latency dropped 2-3ms. All rider disappearance issues resolved.

**How to connect:**

1. Purchase ethernet cable (Cat5e or Cat6) in appropriate length
2. Connect one end to router/modem ethernet port
3. Connect other end to computer ethernet port
4. Computer should automatically switch to wired connection
5. Disable WiFi to ensure all traffic uses ethernet

**Can't run cable?** Consider TP-Link powerline adapters (uses electrical wiring) or MoCA adapters (uses coax cable) for wired-equivalent connection without running new cables.

**Expected impact:** Eliminates 100% of WiFi-related issues. Reduces latency by 2-3ms. Zero packet loss from WiFi interference. Most effective single fix for network issues.

<a id="fix-disableantivirustemp"></a>

### Temporarily Disable Antivirus to Test

Effort: **quick** · used by: Low Server-to-Client Packet Rate; Network Latency Test Failures

Some antivirus software interferes with UDP traffic. Temporarily disable to test if it's causing packet loss. If this fixes the issue, configure antivirus exceptions for Zwift.

**Expected impact:** Identifies if antivirus is blocking UDP traffic, provides troubleshooting data

<a id="fix-checkping"></a>

### Test Network Latency with Ping

Effort: **quick** · used by: Critical TCP Network Disconnections; Network Latency Test Failures

Use ping tests to measure your connection latency and identify packet loss patterns.

**Basic ping test:**

1. Open Command Prompt (Windows) or Terminal (Mac)
2. Test general internet connectivity: `ping google.com -n 50` (Windows) or `ping google.com -c 50` (Mac)
3. Test Zwift server connectivity: `ping us-or-rly101.zwift.com -n 50` (Windows) or `ping us-or-rly101.zwift.com -c 50` (Mac)
4. Check statistics at end: packet loss should be 0%, average latency under 50ms

**Extended ping test to detect intermittent issues:**

1. Run continuous ping to general server: `ping google.com -t` (Windows) or `ping google.com` (Mac - press Ctrl+C to stop)
2. Run continuous ping to Zwift server: `ping us-or-rly101.zwift.com -t` (Windows) or `ping us-or-rly101.zwift.com` (Mac - press Ctrl+C to stop)
3. Let run for 5-10 minutes during a Zwift session
4. Look for request timeouts or high latency spikes
5. Packet loss or timeout messages indicate network problems

**Interpreting results:**

- **0% packet loss, <30ms average:** Excellent connection
- **0% packet loss, 30-50ms average:** Good connection
- **0% packet loss, 50-100ms average:** Acceptable but may notice lag
- **0% packet loss, >100ms average:** High latency - ISP routing issues or distance
- **1-5% packet loss:** Connection issues - will cause rider disappearances
- **>5% packet loss:** Severe issues - unplayable

**Research finding:** 2.1% packet loss was detected in case study and correlated with rider disappearances. Even small packet loss percentages are critical.

**Expected impact:** Identifies latency issues, detects packet loss patterns, provides data for ISP troubleshooting. Reveals intermittent connection problems that may not be visible otherwise.

<a id="fix-understanddiminishingreturns"></a>

### Understanding Diminishing Returns

Effort: **quick** · used by: CPU May Struggle in Large Groups

For Zwift-only builds, i3-12100F provides 95% of the performance of i9-12900K at 20% of the cost. Save money for GPU, monitor, or trainer upgrades instead.

**Expected impact:** Better budget allocation for overall Zwift setup quality

<a id="fix-cpuexcessivecoreseducation"></a>

### Understanding Zwift's Single-Core Architecture

Effort: **quick** · used by: Your CPU is Over-Spec'd for Zwift

Your CPU has more cores than Zwift can effectively use. Zwift is single-threaded by design and only uses 1-2 cores, regardless of how many cores you have. Whether you have 4 cores or 32 cores makes no difference to Zwift performance - only single-core clock speed matters. An Intel i3-12100F (4 cores) performs identically to an i7-12700 (16 cores) or i9-12900K (24 cores) in Zwift. If you built this system specifically for Zwift, you may have invested in extra CPU cores that provide no benefit. For future builds, the money spent on extra cores could be better allocated to a higher-end GPU, a 120Hz VRR (variable refresh rate) monitor, or a smart trainer upgrade instead.

**Expected impact:** No performance change - this is informational only. Your system already performs optimally for Zwift. This information helps with future hardware decisions and understanding why Zwift uses only a fraction of your CPU capacity.

<a id="fix-updategpudrivers"></a>

### Update GPU Drivers

Effort: **moderate** · used by: GPU Capable of Ultra Profile Not Receiving It

Update to latest GPU drivers from manufacturer website (NVIDIA, AMD, Intel). Restart Zwift after updating.

**Expected impact:** May trigger proper GPU detection and Ultra profile assignment

<a id="fix-updatepowermeterfirmware"></a>

### Update Power Sensor Firmware

Effort: **moderate** · used by: Power Meter Device Experiencing Dropouts

Check manufacturer website for latest firmware updates for your power meter or smart trainer. Newer firmware often improves BLE connection stability and protocol handling.

**Expected impact:** Improved BLE protocol handling and connection stability

<a id="fix-cpuupgrade"></a>

### Upgrade CPU for Strong Single-Core Performance

Effort: **major** · used by: CPU May Struggle in Large Groups; CPU Performance Bottleneck Detected

Replace CPU with Intel 12th gen i3-12100F or newer. Core count doesn't matter - Zwift can't effectively use more than 1-2 cores.

**Expected impact:** Eliminates FPS drops during group events and high traffic areas

<a id="fix-gpuupgrade4k"></a>

### Upgrade GPU for 4K Performance

Effort: **major** · used by: 4K Resolution with Insufficient GPU Performance

For consistent 60 FPS at 4K, upgrade to GTX 1080 Ti, RTX 2070, RTX 3060 or better. Warning: Expensive for diminishing visual returns.

**Expected impact:** Consistent 60 FPS at 4K, but 1440p at $0 cost provides 80% of the visual benefit

<a id="fix-gpuupgradeultra"></a>

### Upgrade GPU for Ultra Profile

Effort: **major** · used by: 4K Resolution on Low Profile Wasted

Upgrade to mid-range GPU (GTX 960+, RX 580+) to unlock Ultra profile. This provides far more visual improvement than 4K resolution.

**Expected impact:** Massive visual quality improvement from Ultra profile textures, lighting, and effects

<a id="fix-hardwareupgraderam8gb"></a>

### Upgrade RAM to 8GB Minimum

Effort: **moderate** · used by: Insufficient System Memory (RAM)

Upgrade your system RAM to at least 8GB for smooth Zwift performance. 16GB is recommended for future-proofing.

**Upgrade path:**

1. Check if your system supports RAM upgrades (some laptops have soldered RAM)
2. Identify current RAM type (DDR3, DDR4, DDR5) and speed
3. Purchase compatible RAM modules from reputable brands (Crucial, Corsair, Kingston)
4. Install RAM (desktop: simple, laptop: varies by model)
5. Verify upgrade in System Information

**Cost:** 8GB RAM upgrade typically costs $30-60 USD. 16GB upgrade costs $60-120 USD depending on RAM type.

**Desktop vs Laptop:**

- **Desktop:** Almost always upgradeable, easy DIY installation
- **Laptop:** Many modern laptops have soldered RAM (non-upgradeable). Check manufacturer specs first.

**If your RAM is soldered/non-upgradeable:** Consider a new system with at least 8GB. Running Zwift on 4GB or less will always be problematic regardless of other optimizations.

**Expected impact:** Eliminates stuttering caused by memory paging. Allows smooth performance during group rides. Enables running Zwift with other applications (browser, music, Discord) without performance degradation. Upgrade from 4GB to 8GB typically reduces stuttering events by 90%+.

<a id="fix-freesyncmonitor"></a>

### Upgrade to FreeSync or G-Sync Monitor

Effort: **major** · used by: High Uncapped FPS Causing Screen Tearing

Purchase FreeSync monitor (works with GTX 1000 series+ via DisplayPort). Provides adaptive sync for smooth variable frame rates.

**Expected impact:** Perfectly smooth experience at any frame rate, eliminates tearing and stuttering

<a id="fix-vrrtv"></a>

### Use 4K 120Hz VRR (variable refresh rate) TV (Premium Option)

Effort: **major** · used by: High Uncapped FPS Causing Screen Tearing

For big screen immersion, 4K 120Hz TV with HDMI 2.1 and VRR. Requires RTX 3000+ series GPU. Premium but ultimate experience.

**Expected impact:** Ultimate immersive experience with perfect smoothness at any frame rate

<a id="fix-usebledongle"></a>

### Use External BLE USB Dongle (Windows)

Effort: **moderate** · used by: Power Meter Device Experiencing Dropouts; BLE Sensor Disconnections Detected; Heart Rate Monitor Device Experiencing Dropouts; Cadence Sensor Device Experiencing Dropouts

Windows users: Use TP-Link BT500 USB dongle.

- Disable onboard Bluetooth in BIOS. Use built-in Windows Bluetooth stack (no manufacturer drivers).
- Connect dongle to USB 2.0 port (black), NOT USB 3.0 (blue) - USB 3.0 causes radio interference. Use short USB extension cable to position dongle within 2 meters from sensors with direct line of sight.
- Enable 'High Performance' power plan, disable 'USB selective suspend'. Laptop users: Keep laptop plugged in during sessions.

**Expected impact:** Dedicated BLE antenna provides significantly better range and stability

<a id="fix-useobs"></a>

### Use OBS for High-Quality Recording

Effort: **significant** · used by: Video Screenshots Enabled

If you want to record your rides, use OBS Studio (free) for professional-quality recordings with GPU encoding.

**Expected impact:** Better video quality with minimal CPU impact using GPU encoding

<a id="fix-checkcaseairflow"></a>

### Verify Case Airflow and Intake/Exhaust Balance

Effort: **moderate** · used by: CPU Bottleneck Detected - Possibly Thermal Throttling

Ensure your PC case has adequate airflow. At minimum, you need one intake fan (front) bringing cool air in, and one exhaust fan (rear or top) expelling hot air. The CPU cooler needs cool air to work with - if your case is full of hot stagnant air, even a properly mounted cooler cannot cool effectively. Remove any dust filters that are clogged. Ensure cables are not blocking airflow paths.

**Expected impact:** Proper case airflow can reduce overall system temperatures by 10-20°C, especially during extended Zwift sessions

<a id="fix-hardwaremacosverifygpuactive"></a>

### Verify Discrete GPU is Active

Effort: **quick** · used by: macOS Using Integrated GPU Instead of Discrete GPU

After changing GPU settings, verify that Zwift is actually using the discrete GPU:

**Activity Monitor method:**

1. Launch Zwift
2. Open Activity Monitor (Applications → Utilities → Activity Monitor)
3. Click "Window" menu → "GPU History"
4. You should see activity on the AMD/Nvidia GPU while Zwift is running
5. If you only see activity on "Intel" or "Intel Iris" - the integrated GPU is still being used

**Energy pane method:**

1. Open Activity Monitor
2. Click the "Energy" tab
3. Find "Graphics Card" section near bottom
4. With Zwift running, it should show your discrete GPU name (e.g., "AMD Radeon Pro 560X" or "Nvidia GeForce GTX 960")

**If still using integrated GPU:**

- Restart Mac after changing settings
- Try gSwitch app to force discrete GPU selection
- Some macOS versions have bugs - update to latest macOS version
- Check if discrete GPU is failing (older MacBook Pros had GPU failure issues)

**Zwift profile verification:** After switching to discrete GPU, check Zwift's graphics profile in-game (Menu → Settings → Display). Should show Medium, High, or Ultra instead of Basic.

**Expected impact:** Confirms that GPU switching worked and Zwift is receiving the full performance benefit of the discrete GPU. Prevents false sense of improvement when integrated GPU is still being used.

<a id="fix-checkhdmicableandport"></a>

### Verify HDMI Cable Version and GPU Port Selection

Effort: **quick** · used by: 4K FPS Locked - Possible Display Refresh Rate Cap

Check both the cable and which port on the GPU you are using:

- **Cable**: Look for "HDMI 2.1" printed on the cable or packaging. An HDMI 2.0 cable limits 4K to 60Hz maximum. An HDMI 1.4 cable limits 4K to 30Hz. Cables that look identical may carry different versions - replace with a certified HDMI 2.1 cable if unsure.
- **GPU port**: Modern NVIDIA RTX cards have multiple HDMI and DisplayPort outputs, but not all ports are equal. The primary HDMI port is typically HDMI 2.1 while secondary ports may be HDMI 2.0. Check your GPU manual or NVIDIA's spec page to identify which port supports the highest bandwidth at 4K.
- **DisplayPort alternative**: If your monitor has a DisplayPort input, use DisplayPort 1.4 instead of HDMI - it supports 4K@120Hz+ and removes the cable version ambiguity entirely.

**Expected impact:** Switching to HDMI 2.1 or DisplayPort 1.4 unlocks 4K@60Hz minimum, enabling the GPU to deliver its full performance

<a id="fix-verifyminimumspecs"></a>

### Verify Minimum Hardware Requirements

Effort: **quick** · used by: Critical FPS Performance Issues

Ensure your system meets Zwift's minimum requirements. Ultra profile requires mid-range GPU (GTX 960+) and modern CPU (Intel 4th gen+).

**Expected impact:** Meeting minimum specs provides 30-60 FPS baseline

<a id="fix-verifythermalpaste"></a>

### Verify Thermal Paste Application

Effort: **moderate** · used by: CPU Bottleneck Detected - Possibly Thermal Throttling

If your cooler didn't come with pre-applied thermal paste, ensure you applied a small rice-grain-sized dot (or pea-sized for larger CPUs) in the center of the CPU before installing the cooler. Do not spread it - the mounting pressure spreads it evenly. Too much paste acts as an insulator; too little leaves air gaps. Stock Intel coolers have pre-applied paste and should NOT have additional paste added.

**Expected impact:** Proper thermal paste application ensures optimal heat transfer, can improve temperatures by 5-15°C

<a id="fix-waitforzwiftupdate"></a>

### Wait for Zwift GPU Database Update

Effort: **major** · used by: GPU Capable of Ultra Profile Not Receiving It

If you have a very new GPU, Zwift may not have added it to their database yet. They update this periodically. Check Zwift forums for updates.

**Expected impact:** Eventual automatic upgrade to Ultra profile when Zwift updates GPU database
