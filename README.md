# 🚶 Zepp Life 步数修改服务（自建版）

> 基于 Zepp Life（原小米运动）API 的步数修改工具，支持自建服务器，保护账号隐私。

---

## 📋 目录

1. [功能特点](#功能特点)
2. [前置准备](#前置准备)
3. [服务器部署](#服务器部署)
   - [方案一：Vercel 部署（推荐，免费）](#方案一vercel-部署推荐免费)
   - [方案二：Railway 部署](#方案二railway-部署)
   - [方案三：自有服务器部署](#方案三自有服务器部署)
4. [iOS 快捷指令配置](#ios-快捷指令配置)
5. [API 文档](#api-文档)
6. [常见问题](#常见问题)
7. [免责声明](#免责声明)

---

## ✨ 功能特点

- 🔒 **自建服务器**：账号密码只经过你自己的服务器，不经过第三方
- 📱 **iOS 快捷指令支持**：一键修改步数，支持 Siri 语音触发
- 🌐 **Web 管理界面**：自带可视化操作页面
- 🆓 **免费部署**：支持 Vercel、Railway 等免费平台
- 🚀 **简单易用**：无需编程基础，按教程操作即可

---

## 📦 前置准备

### 1. 注册 Zepp Life 账号

1. 在 App Store 下载 **Zepp Life**（原小米运动）
2. 使用**手机号或邮箱**注册登录
   - ⚠️ **重要**：不要使用微信/QQ/Apple ID 等第三方快捷登录
3. 进入「我的」→「第三方接入」
4. 绑定你需要同步的平台（微信运动、支付宝、QQ 运动等）

### 2. 准备部署环境

- 一个 [GitHub](https://github.com) 账号（用于存放代码）
- 一个 [Vercel](https://vercel.com) 账号（推荐用 GitHub 登录）

---

## 🚀 服务器部署

### 方案一：Vercel 部署（推荐，免费）

Vercel 是一个免费的云服务平台，无需信用卡，注册即用。

#### 步骤 1：Fork 或创建仓库

1. 将所有代码上传到你的 GitHub 仓库
2. 仓库结构应保持如下：
   ```
   zepp-steps-api/
   ├── api/
   │   └── update-steps.js
   ├── public/
   │   └── index.html
   ├── package.json
   ├── vercel.json
   └── README.md
   ```

#### 步骤 2：导入到 Vercel

1. 访问 [vercel.com](https://vercel.com) 并登录
2. 点击「Add New...」→「Project」
3. 选择你刚刚创建的 GitHub 仓库
4. 配置选项保持默认，点击「Deploy」
5. 等待部署完成（约 1-2 分钟）

#### 步骤 3：获取域名

部署完成后，Vercel 会自动分配一个域名，例如：
```
https://zepp-steps-api-yourname.vercel.app
```

这个域名就是你的 API 地址，记下来，后面配置快捷指令会用到。

#### 步骤 4：测试 API

访问你的域名，应该能看到 Web 操作界面。

也可以直接测试 API：
```bash
curl "https://你的域名/api/update-steps?account=手机号&password=密码&steps=18888"
```

---

### 方案二：Railway 部署

Railway 也是一个免费托管平台，适合需要后台持续运行的场景。

1. 访问 [railway.app](https://railway.app) 并注册
2. 点击「New Project」→「Deploy from GitHub repo」
3. 选择你的仓库
4. Railway 会自动识别 Node.js 项目并部署
5. 部署完成后会分配一个域名

> ⚠️ Railway 免费额度有限，每月有使用时长限制。

---

### 方案三：自有服务器部署

如果你有自己的云服务器（阿里云、腾讯云等）：

#### 使用 Node.js 直接运行

```bash
# 克隆代码
git clone https://github.com/你的用户名/zepp-steps-api.git
cd zepp-steps-api

# 安装依赖
npm install

# 启动服务
npm start
```

> 默认运行在 3000 端口，可以用 Nginx 反向代理到 80/443 端口。

#### 使用 PM2 守护进程

```bash
# 安装 PM2
npm install -g pm2

# 启动
pm2 start server.js --name zepp-steps

# 设置开机自启
pm2 startup
pm2 save
```

---

## 📱 iOS 快捷指令配置

### 方法一：手动创建快捷指令（推荐）

1. 打开 iPhone 上的「快捷指令」App
2. 点击右上角「+」创建新快捷指令
3. 点击「添加操作」
4. 搜索并添加「请求输入」
   - 提示文字：`请输入 Zepp Life 账号`
   - 输入类型：`文本`
5. 搜索并添加「请求输入」
   - 提示文字：`请输入密码`
   - 输入类型：`文本`
6. 搜索并添加「请求输入」
   - 提示文字：`请输入目标步数`
   - 输入类型：`数字`
7. 搜索并添加「获取 URL 内容」
   - 方法：`POST`
   - URL：`https://你的域名/api/update-steps`
   - 点击「显示更多」，添加请求体：
     - 键：`account`，值：选择「请求输入」的账号变量
     - 键：`password`，值：选择「请求输入」的密码变量
     - 键：`steps`，值：选择「请求输入」的步数变量
8. 搜索并添加「显示通知」
   - 标题：`步数修改结果`
   - 内容：选择「获取 URL 内容」的结果
9. 点击右上角「完成」，给快捷指令命名，例如「修改步数」
10. 可选：点击快捷指令设置，开启「在 Apple Watch 上显示」

### 方法二：使用 Siri 语音触发

1. 在快捷指令中点击「设置」（右上角）
2. 点击「添加到 Siri」
3. 录制语音指令，例如："修改步数"、"刷步数"
4. 保存后，对 Siri 说"修改步数"即可运行

### 方法三：添加到主屏幕

1. 在快捷指令中点击「设置」
2. 点击「添加到主屏幕」
3. 自定义图标和名称
4. 点击「添加」

---

## 📡 API 文档

### 修改步数

```
POST /api/update-steps
```

#### 参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| account | string | 是 | Zepp Life 账号（手机号或邮箱） |
| password | string | 是 | Zepp Life 密码 |
| steps | int | 是 | 目标步数（0-98800） |

#### 请求示例

```bash
curl -X POST https://你的域名/api/update-steps \
  -H "Content-Type: application/json" \
  -d '{
    "account": "13800138000",
    "password": "yourpassword",
    "steps": 18888
  }'
```

#### 响应示例

```json
{
  "success": true,
  "message": "Successfully updated steps to 18888",
  "data": {
    "userId": "123456789",
    "steps": 18888,
    "result": {}
  }
}
```

#### 错误响应

```json
{
  "success": false,
  "message": "Login failed: No redirect location",
  "error": null
}
```

---

## ❓ 常见问题

### Q1: 提示 "Login failed" 怎么办？

- 检查账号密码是否正确
- 确认账号是手机号或邮箱注册的，不是第三方登录
- 手机号如果是中国大陆的，不需要加 +86，系统会自动添加

### Q2: 修改成功了但微信运动没有更新？

- 确保在 Zepp Life App 中绑定了微信
- 微信运动数据有延迟，通常几分钟到几小时同步
- 尝试在微信中搜索「微信运动」，进入后下拉刷新

### Q3: 步数上限是多少？

- 98800 步是微信运动显示的上限
- 超过这个数值微信运动只显示 98800

### Q4: 每天可以修改几次？

- 技术上是无限次
- 但建议不要频繁修改，避免触发平台风控

### Q5: 账号安全吗？

- 使用自建服务器，账号密码只经过你自己的服务器
- 建议定期修改 Zepp Life 密码
- 不要使用重要账号的常用密码

### Q6: Vercel 有访问限制吗？

- Vercel 免费版有每日函数调用次数限制（约 100 万次/天）
- 个人使用完全足够

---

## ⚠️ 免责声明

1. 本工具仅供学习研究使用，请勿用于商业用途
2. 修改步数可能违反相关平台的服务条款
3. 使用本工具产生的任何后果由使用者自行承担
4. 请遵守相关法律法规，合理使用

---

## 🔧 技术原理

本工具通过以下流程修改步数：

1. 调用华米（Huami）注册接口获取 access code
2. 使用 code 换取 login_token 和 user_id
3. 使用 login_token 获取 app_token
4. 构造运动数据（包含步数、时间分布等）
5. 调用数据上传接口提交到 Zepp Life 服务器
6. Zepp Life 同步数据到绑定的第三方平台（微信、支付宝等）

---

## 📄 开源协议

本项目仅供学习交流，使用请遵守当地法律法规。

---

**Made with ❤️ for self-hosted privacy.**
