# Hướng Dẫn Compile LaTeX → PDF

## Cách 1: Sử Dụng Overleaf (Khuyến nghị - Dễ nhất)

1. Truy cập [Overleaf.com](https://www.overleaf.com)
2. Đăng ký/Đăng nhập tài khoản
3. **New Project** → **Upload Project**
4. Upload file `project-proposal.tex`
5. Click **Recompile** → Download PDF

## Cách 2: Compile Local với MiKTeX (Windows)

### Bước 1: Cài đặt MiKTeX
- Tải từ: https://miktex.org/download
- Cài đặt với option "Install missing packages on-the-fly"

### Bước 2: Compile
```powershell
cd c:\Users\DELL\research-diary-1\academic-orientation-system\docs\proposal
pdflatex project-proposal.tex
pdflatex project-proposal.tex  # Chạy 2 lần để có Table of Contents
```

### Bước 3: Mở PDF
```powershell
start project-proposal.pdf
```

## Cách 3: Visual Studio Code + LaTeX Workshop

1. Cài extension **LaTeX Workshop**
2. Mở file `.tex`
3. Nhấn `Ctrl+Alt+B` để build
4. Nhấn `Ctrl+Alt+V` để xem PDF

## Lưu ý về Package

File này sử dụng các package sau (sẽ tự động cài nếu dùng MiKTeX):
- `babel` (Vietnamese support)
- `tikz` (Diagrams)
- `tcolorbox` (Colored boxes)
- `hyperref` (Links)
- `fancyhdr` (Headers/Footers)

## Troubleshooting

| Lỗi | Giải pháp |
|-----|-----------|
| Missing package | MiKTeX sẽ tự cài, hoặc chạy `miktex-console` để cài thủ công |
| Vietnamese không hiển thị | Đảm bảo file được save với encoding UTF-8 |
| Table of Contents trống | Compile 2 lần |
