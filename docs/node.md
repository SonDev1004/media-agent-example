1. POST /streams → Tạo stream config
2. POST /streams/:id/start → Bắt đầu live + recording
3. GET /streams/:id → Kiểm tra status (optional)
4. GET /streams/:id/recordings → Lấy danh sách recordings
5. GET /streams/:id/recordings/:recordingId → Lấy playback URL
6. POST /streams/:id/stop → Dừng stream
