# 施工项目安全管理系统 - Vercel 部署指南

## 📋 部署前准备

### 需要的东西
- 一个 GitHub 账号（免费注册：https://github.com）
- 一个 Vercel 账号（免费注册，可用 GitHub 登录）

---

## 🚀 第一步：注册 GitHub 账号

1. 访问 https://github.com
2. 点击右上角 **Sign up**（注册）
3. 填写邮箱、密码、用户名
4. 验证邮箱

---

## 📦 第二步：创建 GitHub 仓库

1. 登录 GitHub
2. 点击右上角 **+** → **New repository**
3. 填写信息：
   - Repository name: `safety-management`
   - 选择 **Public**（公开，可以部署）
   - 勾选 **Add a README file**
4. 点击 **Create repository**

---

## 📤 第三步：上传项目代码

### 方法一：在浏览器上传（最简单）

1. 在你的 GitHub 仓库页面，点击 **uploading an existing file**
2. 将以下文件夹中的所有文件拖拽上传：
   - `src` 文件夹
   - `public` 文件夹
   - `.coze` 文件
   - `package.json`
   - `next.config.ts`
   - `tsconfig.json`
   - `tailwind.config.ts`（如果有）
   - `postcss.config.mjs`
   - `.babelrc`
3. 点击 **Commit changes**

### 方法二：使用 Git 命令（需要安装 Git）

```bash
# 在项目目录打开终端
git init
git add .
git commit -m "初始化项目"
git branch -M main
git remote add origin https://github.com/你的用户名/safety-management.git
git push -u origin main
```

---

## 🌐 第四步：注册 Vercel 并部署

### 4.1 注册 Vercel

1. 访问 https://vercel.com
2. 点击 **Sign Up**（注册）
3. 选择 **Continue with GitHub**（用 GitHub 登录）
4. 授权 Vercel 访问你的 GitHub

### 4.2 导入项目

1. 登录 Vercel 后，点击 **Add New...** → **Project**
2. 在列表中找到你的 `safety-management` 仓库
3. 点击 **Import**

### 4.3 配置项目

在配置页面：

| 配置项 | 填写内容 |
|--------|----------|
| Framework Preset | **Next.js**（自动检测） |
| Root Directory | `./`（默认） |
| Build Command | `pnpm run build` |
| Output Directory | `.next`（默认） |
| Install Command | `pnpm install` |

### 4.4 环境变量设置

如果需要 AI 分类功能，需要添加环境变量：

1. 点击 **Environment Variables**
2. 添加变量：
   - Name: `COZE_API_KEY`
   - Value: （如果有 API Key 就填写，没有可以先留空）

### 4.5 开始部署

1. 点击 **Deploy** 按钮
2. 等待 2-3 分钟
3. 看到 🎉 庆祝动画，表示部署成功！

---

## 🔗 第五步：获取访问地址

部署成功后：

1. Vercel 会自动生成一个地址，格式如：
   ```
   https://safety-management-xxx.vercel.app
   ```
2. 点击 **Visit** 或直接访问这个地址
3. 把这个链接发给你项目上的工程师就能用了！

---

## 🎨 可选：自定义域名

如果你有自己的域名：

1. 在 Vercel 项目页面，点击 **Settings**
2. 点击 **Domains**
3. 添加你的域名，如 `safety.yourcompany.com`
4. 按照提示配置 DNS

---

## 📱 分享给工程师使用

部署完成后，你可以：

1. **生成二维码**：用在线工具将网址生成二维码
2. **发送链接**：通过微信群、QQ 群发送网址
3. **保存书签**：让工程师保存到手机书签

工程师打开链接就能直接使用！

---

## ⚠️ 注意事项

### 当前限制
- 数据保存在浏览器中，刷新页面会重置
- 不同设备的数据不共享

### 如果需要数据持久化
告诉我，我可以帮你：
- 添加免费云端数据库
- 实现数据长期保存
- 多人数据共享

---

## 🆘 遇到问题？

| 问题 | 解决方案 |
|------|----------|
| 部署失败 | 检查 Build Command 是否正确 |
| 页面打不开 | 查看部署日志，找错误信息 |
| AI 分类不工作 | 检查环境变量是否设置 |

---

## 📞 需要帮助？

如果在部署过程中遇到问题，可以告诉我：
1. 具体在哪一步卡住了
2. 看到什么错误提示
3. 我来帮你解决！
