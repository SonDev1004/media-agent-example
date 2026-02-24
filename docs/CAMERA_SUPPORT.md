# Camera Support - Multi-Brand RTSP URL Builder

## 🎯 Tổng quan

Media Agent đã được tích hợp **logic xử lý 11+ loại camera khác nhau** từ các hãng khác nhau, được trích xuất từ file `index.cjs`. Mỗi hãng camera có **RTSP URL format riêng biệt**.

## 📋 Các hãng camera được hỗ trợ

### 1. **Dahua** 
```
Format: rtsp://user:pass@ip:port/cam/realmonitor?channel=1&subtype=0
Example: rtsp://admin:123456@192.168.1.100:554/cam/realmonitor?channel=1&subtype=0
```
- **Subtype**: 0 = Main Stream (high quality), 1 = Sub Stream (low quality)
- **Channel**: Camera channel number (default: 1)

### 2. **Hikvision**
```
Format: rtsp://user:pass@ip:port/Streaming/Channels/101
Example: rtsp://admin:123456@192.168.1.100:554/Streaming/Channels/101
```
- **Channel format**: `{channel}0{stream}` (e.g., 101, 102, 201, 202)
  - 101 = Channel 1, Main Stream
  - 102 = Channel 1, Sub Stream
  - 201 = Channel 2, Main Stream

### 3. **KBVision**
```
Format: Giống Dahua
Example: rtsp://admin:123456@192.168.1.100:554/cam/realmonitor?channel=1&subtype=0
```

### 4. **Tiandy**
```
Format: Giống Hikvision
Example: rtsp://admin:123456@192.168.1.100:554/Streaming/Channels/101
```

### 5. **EZviz**
```
Format: rtsp://user:pass@ip:port/h264/ch1/main
Example: rtsp://admin:123456@192.168.1.100:554/h264/ch1/main
```
- **Stream types**: `main` hoặc `sub`

### 6. **Vivotek**
```
Format: rtsp://user:pass@ip:port/live1.sdp
Example: rtsp://admin:123456@192.168.1.100:554/live1.sdp
```

### 7. **UNV (Uniview)**
```
Format: rtsp://user:pass@ip:port/stream1
Example: rtsp://admin:123456@192.168.1.100:554/stream1
```
- **stream1** = Main Stream
- **stream2** = Sub Stream

### 8. **Avtech**
```
Format: rtsp://user:pass@ip:port/live/ch00_0
Example: rtsp://admin:123456@192.168.1.100:554/live/ch00_0
```
- **Channel format**: (channel + 99).toString().substring(1)
  - Channel 1 → ch00_0
  - Channel 2 → ch01_0

### 9. **Axis Communications**
```
Format: rtsp://user:pass@ip:port/axis-media/media.amp
Example: rtsp://admin:123456@192.168.1.100:554/axis-media/media.amp
```

### 10. **Bosch**
```
Format: rtsp://user:pass@ip:port/rtsp_tunnel?h26x=4
Example: rtsp://admin:123456@192.168.1.100:554/rtsp_tunnel?h26x=4
```

### 11. **Samsung**

Format: rtsp://user:pass@ip:port/profile2/media.smp
Example: rtsp://admin:123456@192.168.1.100:554/profile2/media.smp

- **profile2** = Main Stream
- **profile1** = Sub Stream

### 12. **Generic/Unknown Cameras**
```
Format: rtsp://user:pass@ip:port
Example: rtsp://admin:123456@192.168.1.100:554
