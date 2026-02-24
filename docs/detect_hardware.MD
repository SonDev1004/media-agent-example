# Hardware Detection Guide

## Mục đích

Hướng dẫn cách detect hardware (GPU, hwaccels, encoders) trên các hệ điều hành khác nhau để phục vụ cho việc transcode
video.

---

## I. macOS

### 1. Kiểm tra GPU

```bash
# Xem tất cả GPU
system_profiler SPDisplaysDataType

# Hoặc dùng sysctl
sysctl hw.model
```

### 2. Kiểm tra FFmpeg hwaccels & encoders

```bash
# Xem hardware accelerators hỗ trợ
ffmpeg -hwaccels

# Xem encoders có sẵn
ffmpeg -encoders | grep videotoolbox
```

### 3. GPU được hỗ trợ

- Apple Silicon (M1/M2/M3): VideoToolbox
- Intel Mac: VideoToolbox hoặc QSV (Quick Sync Video)

### 4. Hwaccels thường có

- videotoolbox: Apple`s hardware acceleration framework
- qsv: Intel Quick Sync Video (chỉ trên Intel Mac)

<hr>

## II. Windows

###. 1 Kiểm tra GPU

```powershell
# Xem GPU bằng PowerShell
Get-WmiObject Win32_VideoController | Select-Object Name, AdapterRAM

#Command Prompt
wmic path win32_VideoController get name
```

### 2. Kiểm tra FFmpeg

```bash
ffmpeg -hwaccels
ffmpeg -encoders | findstr /i "nvenc qsv amf d3d11"
```

### 3. GPU được hỗ trợ

- NVIDIA: NVENC(nvenc_h264, nvenc_hevc, nvenc_av1)
- Intel: QSV( h264_qsv, hevc_qsv, av1_qsv)
- AMD: AMF (h264_amf, hevc_amf)
- All GPUs: D3D11VA (Direct3D 11 Video Acceleration)

### 4. Hwaccels thường có

- d3d11va - Direct3D 11 Video Acceleration (hỗ trợ trên hầu hết GPU)
- cuda - NVIDIA GPU
- qsv - Intel Quick Sync Video
- dxva2 - DirectX Video Acceleration 2.0 (legacy)

<hr>

## III. Linux

### 1. Kiểm tra GPU

```bash
# Xem tất cả GPU
lspci | grep -i vga

# Chi tiết hơn
lshw -C display

# NVIDIA GPU
nvidia-smi

# AMD GPU
lspci | grep -EA3 'VGA|3D|Display'

# Intel GPU
vainfo
```

### 2. Kiểm tra FFmpeg

```bash
ffmpeg -hwaccels
ffmpeg -encoders | grep -E "vaapi|nvenc|qsv|v4l2"
```

### 3. GPU được hỗ trợ

- NVIDIA: CUDA, NVENC (nvenc_h264, nvenc_hevc)
- Intel: VAAPI, QSV (h264_vaapi, h264_qsv, hevc_qsv)
- AMD: VAAPI, AMF (h264_vaapi, hevc_vaapi)
- General: V4L2M2M (Video4Linux2 Memory-to-Memory)

### 4. Hwaccels thường có

- vaapi - Video Acceleration API (Intel/AMD)
- cuda - NVIDIA CUDA
- nvdec - NVIDIA Video Decoder
- qsv - Intel Quick Sync Video
- vdpau - Video Decode and Presentation API for Unix (NVIDIA)
- drm - Direct Rendering Manager
- opencl - OpenCL acceleration

<hr>

## Bảng tóm tắt mapping GPU- Hwaccel

| GPU Brand     | macOS             | Windows              | Linux                     |
|---------------|-------------------|----------------------|---------------------------|
| NVIDIA        | -                 | d3d11va, cuda, nvenc | cuda, nvenc, nvdec, vdpau |
| Intel         | videotoolbox, qsv | d3d11va, qsv         | vaapi, qsv                |
| AMD           | -                 | d3d11va, amf         | vaapi, amf                |
| Apple Silicon | videotoolbox      | -                    | -                         |
| Generic       | -                 | d3d11va, dxva2       | drm, opencl               |


## Ví dụ output

macos - Apple Silicon M2

```terminal 
$ ffmpeg -hwaccels
Hardware acceleration methods:
videotoolbox

$ ffmpeg -encoders | grep videotoolbox
V..... h264_videotoolbox    VideoToolbox H.264 Encoder
V..... hevc_videotoolbox    VideoToolbox H.265 Encoder
```

Windows - NVIDIA GPU

```terminal
> ffmpeg -hwaccels
Hardware acceleration methods:
cuda
dxva2
d3d11va
nvdec

> ffmpeg -encoders | findstr nvenc
V..... h264_nvenc           NVIDIA NVENC H.264 encoder
V..... hevc_nvenc           NVIDIA NVENC hevc encoder
V..... av1_nvenc            NVIDIA NVENC AV1 encoder
```

Linux - Intel GPU

```terminal
$ ffmpeg -hwaccels
Hardware acceleration methods:
vaapi
qsv
drm
opencl

$ ffmpeg -encoders | grep vaapi
V..... h264_vaapi           H.264/AVC (VAAPI)
V..... hevc_vaapi           H.265/HEVC (VAAPI)
V..... av1_vaapi            AV1 (VAAPI)
```