# 使用 GitHub Pages 发布

项目已包含 `.github/workflows/pages.yml`。推送到 `main` 后，GitHub Actions 会构建并发布网站。

## 1. 上传项目

如果 GitHub 仓库是空的，在本项目目录的 PowerShell 中运行以下命令，将仓库地址换成自己的地址。

```powershell
git init -b main
git add .
git commit -m "Add birthday website"
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```

如果仓库已包含 README 等文件，先克隆该仓库，再将本项目文件复制进去。复制时包含隐藏的 `.github` 目录和 `.gitignore`，保留克隆目录自己的 `.git`。在克隆目录执行 `git add .`、`git commit`、`git push`。

## 2. 开启 Pages

在仓库页面进入 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。

进入 **Actions** 查看部署。若首次推送发生在启用 Pages 之前，可手动运行 **Deploy birthday card to GitHub Pages**。

## 3. 打开网站

部署成功后，在 **Settings → Pages** 查看地址。项目站点通常是 `https://USERNAME.github.io/REPOSITORY/`。

GitHub Pages 网站通常公开可访问，网站中的照片也会公开。发布前请确认照片中的人物同意公开展示。摄像头和麦克风功能需要 HTTPS 或 localhost。

后续修改后提交并推送到 `main` 即可重新部署。
