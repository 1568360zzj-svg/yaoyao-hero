# 英雄摇一摇 - Gitee部署详细指南

## Gitee平台介绍

Gitee是国内领先的Git托管平台，访问速度快，适合国内开发者使用。

---

## 方案一：Gitee（推荐）

### 1. 创建Gitee仓库

1. 访问 https://gitee.com/projects/new
2. 填写仓库信息：
   - 项目名称: `yaoyao-hero`
   - 项目介绍: `H5小游戏开发框架 - 支持配置表、美术资源管理、UI设计、文档生成`
   - 是否开源: ✅（公开仓库）
   - 初始化仓库: 添加README
3. 点击"创建项目"按钮

### 2. 初始化本地Git仓库

在项目根目录打开终端，执行以下命令：

```bash
# 初始化Git仓库
git init

# 添加远程仓库
git remote add origin https://gitee.com/你的用户名/yaoyao-hero.git

# 添加所有文件
git add .

# 提交初始版本
git commit -m "Initial commit - 项目初始化"
```

### 3. 推送到Gitee

```bash
# 推送到Gitee（需要输入Gitee用户名和密码）
git push -u origin master
```

### 4. 克隆到其他设备

在任何设备上：

```bash
# 克隆仓库
git clone https://gitee.com/你的用户名/yaoyao-hero.git

# 进入项目目录
cd yaoyao-hero

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

---

## 方案二：Gitee + SSH（推荐）

### 1. 配置SSH密钥

如果使用SSH方式推送，需要先配置SSH密钥：

```bash
# 生成SSH密钥
ssh-keygen -t rsa -C "your_email@example.com"

# 查看公钥
cat ~/.ssh/id_rsa.pub

# 将公钥添加到Gitee
# 登录Gitee -> 设置 -> SSH公钥 -> 粘贴公钥
```

### 2. 使用SSH推送

```bash
# 使用SSH推送
git push -u origin master
```

---

## 方案三：Gitee + HTTPS（简单）

### 1. 创建Gitee仓库

同方案一的步骤1-3

### 2. 推送到Gitee

```bash
# 使用HTTPS推送（需要输入Gitee用户名和密码）
git push -u origin master
```

---

## Gitee常用命令

### 查看状态

```bash
# 查看当前状态
git status

# 查看提交历史
git log --oneline

# 查看远程仓库
git remote -v
```

### 提交代码

```bash
# 添加修改的文件
git add .

# 提交代码
git commit -m "描述信息"

# 推送到远程
git push
```

### 拉取更新

```bash
# 拉取远程更新
git pull origin master

# 拉取并合并
git pull --rebase origin master
```

---

## 注意事项

1. **敏感信息** - 不要提交包含密码、密钥等敏感信息的文件
2. **大文件** - 避免提交大文件（如node_modules）
3. **依赖安装** - 克隆后需要重新安装依赖
4. **分支管理** - 建议使用master/main分支
5. **备份** - 定期备份重要代码

---

## 推荐方案

**国内用户** - 推荐使用Gitee（访问速度快）
**国际用户** - 推荐使用GitHub（生态完善）
**企业用户** - 推荐使用GitLab（功能强大）

选择方案一（Gitee + HTTPS）最简单，适合快速部署！

---

## 快速开始

如果你已经有Gitee账号，可以直接使用方案三（HTTPS方式）：

```bash
# 在项目根目录执行
git init
git remote add origin https://gitee.com/你的用户名/yaoyao-hero.git
git add .
git commit -m "Initial commit"
git push -u origin master
```

如果还没有Gitee账号，需要先注册：https://gitee.com/signup

完成推送后，你就可以在任何设备上克隆项目继续工作了！
