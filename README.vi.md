# HueFrame for Paseo

[English](./README.md) · [日本語](./README.ja.md) · [简体中文](./README.zh-CN.md) · [繁體中文（台灣）](./README.zh-TW.md) · [한국어](./README.ko.md) · **Tiếng Việt**

v0.4.0 · Desktop / Web · Yêu cầu Paseo 0.21.6 trở lên

Đặt màu viền hoặc dải màu riêng cho từng không gian làm việc hoặc dự án để phân biệt các cửa sổ đang mở. Giao diện và thanh tiêu đề của hệ điều hành vẫn giữ nguyên. Không hỗ trợ Android và iOS.

![Ba không gian làm việc với viền màu san hô, vàng và xanh bạc hà](./assets/overview-en.png)

## Cài đặt và cập nhật

Trong **Settings → Plugins**, bật tính năng plugin, chọn cài đặt từ nguồn rồi dán chuỗi sau.

```text
github:akikuno/paseo-hueframe
```

Nếu đang dùng v0.2.0 trở xuống, hãy tắt paseo-peacock rồi cài HueFrame bằng mã trên. Màu đã lưu sẽ được nhập một lần trong cùng hồ sơ trình duyệt và nguồn gốc. Để cập nhật về sau, hãy chạy

```powershell
paseo plugin update paseo-hueframe
```

## Đổi màu trong phần cài đặt

1. Mở **Settings → Plugins → HueFrame**. Trong `Workspace colors`, tìm theo tên không gian làm việc, dự án hoặc nhánh. `Current` đánh dấu không gian làm việc đang mở hoặc vừa mở gần nhất.
2. Nhấn vào dòng tương ứng hoặc `Change color`. Trước tiên, chọn phạm vi trong `Apply to`. Chọn `Project` để đặt màu chung cho dự án hoặc `Workspace` để chỉ đổi màu cho không gian làm việc đã chọn.
3. Chọn một ô màu, dùng bộ chọn màu, nhập mã màu như `#3B82F6` hoặc nhấn `Random` để chọn màu ngẫu nhiên. Bạn có thể xem trước đường viền khi điều chỉnh.
4. Nhấn `Save` để lưu. Nhấn `Cancel` hoặc phím Esc để bỏ các thay đổi chưa lưu.

![Cài đặt màu và bốn kiểu viền của HueFrame](./assets/detail-en.png)

### Phím tắt

Khi đang mở một không gian làm việc, nhấn ⌘K trên macOS hoặc Ctrl+K trên Windows và Linux, tìm `HueFrame` rồi chọn lệnh sau.

`HueFrame: Change Workspace or Project Color`

### Tùy chỉnh đường viền

| Mục | Tùy chọn |
|---|---|
| `Style` | `Border` (bốn cạnh, mặc định), `Top bar` (trên), `Bottom bar` (dưới), `Top + bottom` (trên và dưới) |
| `Width` | Độ dày từ 1 đến 12 px (mặc định 3 px) |
| `Active` | Độ đục khi cửa sổ đang hoạt động, 1–100% (mặc định 100%) |
| `Inactive` | Độ đục khi cửa sổ không hoạt động, 0–100% (mặc định 50%) |

### Thứ tự ưu tiên và cách đặt lại màu

Danh sách hiển thị ô màu và nguồn của màu đó. `Default` nghĩa là không có viền. `Project` dùng màu chung của dự án. `Workspace` dùng màu riêng và được ưu tiên hơn màu chung.

Ví dụ, bạn đặt màu xanh dương cho dự án và màu cam cho một không gian làm việc. Để trở về màu xanh dương, chọn `Workspace` rồi nhấn `Reset`. Để xóa màu chung của dự án, chọn `Project` rồi nhấn `Reset`. Các màu riêng vẫn được giữ lại. **Thao tác đặt lại có hiệu lực ngay.**

## Lưu trữ và giới hạn

Màu được lưu trên máy chủ Paseo theo ID không gian làm việc hoặc dự án. Các thiết bị kết nối cùng máy chủ dùng chung màu, và cửa sổ đang mở được cập nhật mà không cần tải lại. Mọi người dùng cùng máy chủ sẽ thấy cùng màu. Màu không đồng bộ giữa các máy chủ khác nhau. Gỡ plugin sẽ xóa màu đã lưu trên máy chủ.

Mỗi trình duyệt cũng giữ một bản sao trong localStorage, nên viền vẫn hiển thị khi máy chủ ngoại tuyến. Cần kết nối với máy chủ để lưu hoặc Reset. Sau khi nâng cấp từ v0.3.2 trở xuống, thiết bị sẽ thêm các màu hiện có vào máy chủ trong lần kết nối đầu tiên. Nếu máy chủ đã có màu cho cùng không gian làm việc hoặc dự án, màu trên máy chủ được dùng.

Thay đổi cấu trúc URL hoặc DOM của Paseo có thể ảnh hưởng đến cách hiển thị.

## Cài đặt bằng dòng lệnh hoặc từ thư mục cục bộ

Chỉ chọn một cách cài đặt. Nếu cài từ máy tính, hãy giải nén tệp ZIP và mở PowerShell trong thư mục chứa `paseo-plugin.json`. Giữ lại thư mục sau khi cài. Không cần chạy npm install hay biên dịch.

### Cài từ GitHub

```powershell
paseo plugin install github:akikuno/paseo-hueframe
```

### Cài từ thư mục cục bộ

```powershell
paseo plugin install .
```

### Kiểm tra trạng thái, tải lại thay đổi cục bộ, tắt hoặc gỡ plugin

- `paseo plugin ls paseo-hueframe`
- `paseo plugin reload paseo-hueframe`
- `paseo plugin disable paseo-hueframe`
- `paseo plugin remove paseo-hueframe`

## Kiểm thử

Chạy kiểm thử mô phỏng bằng Node.js 24. Bài kiểm thử trình duyệt tùy chọn bằng Python cần Playwright và Chromium, đồng thời cũng dùng API Paseo mô phỏng.

```text
node tests/client.mjs
python tests/browser.py
```

Đã biên dịch bằng Paseo 0.21.6 và kiểm thử trong Chrome trên Windows với môi trường Paseo mô phỏng. Plugin khởi chạy được trên Windows. Chưa kiểm tra giao diện ứng dụng máy tính trên Windows, macOS hay Linux.

---

Plugin độc lập lấy cảm hứng từ [Peacock for Visual Studio Code](https://github.com/johnpapa/vscode-peacock) của John Papa. Plugin không liên kết với hai dự án và không được hai dự án này bảo trợ.
