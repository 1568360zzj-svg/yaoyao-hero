# 英雄摇一摇 - 项目部署指南

## 前置要求

1. **Git账号** - 需要一个Git托管平台的账号
2. **开发工具** - 推荐使用VS Code
3. **Node.js** - 需要安装Node.js（建议v18+）

---

## 方案一：GitHub（推荐）

### 1. 创建GitHub仓库

1. 访问 https://github.com/new
2. 填写仓库信息：
   - Repository name: `yaoyao-hero`
   - Description: `H5小游戏开发框架 - 支持配置表、美术资源管理、UI设计、文档生成`
   - Public: ✅（公开仓库）
   - Initialize with: README（添加README）
3. 点击"Create repository"按钮

### 2. 初始化本地Git仓库

在项目根目录打开终端，执行以下命令：

```bash
# 初始化Git仓库
git init

# 添加远程仓库
git remote add origin https://github.com/你的用户名/yaoyao-hero.git

# 添加所有文件
git add .

# 提交初始版本
git commit -m "Initial commit - 项目初始化"
```

### 3. 推送到GitHub

```bash
# 推送到GitHub（需要输入GitHub用户名和密码）
git push -u origin master
```

### 4. 克隆到其他设备

在任何设备上：

```bash
# 克隆仓库
git clone https://github.com/你的用户名/yaoyao-hero.git

# 进入项目目录
cd yaoyao-hero

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

---

## 方案二：Gitee（国内推荐）

### 1. 创建Gitee仓库

1. 访问 https://gitee.com/projects/new
2. 填写仓库信息：
   - 项目名称: `yaoyao-hero`
   - 项目介绍: `H5小游戏开发框架 - 支持配置表、美术资源管理、UI设计、文档生成`
   - 是否开源: ✅（公开）
3. 点击"创建项目"按钮

### 2. 初始化本地Git仓库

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
# 推送到Gitee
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

## 方案三：GitLab（企业推荐）

### 1. 创建GitLab仓库

1. 访问 https://gitlab.com/projects/new
2. 填写仓库信息：
   - 项目名称: `yaoyao-hero`
   - 项目描述: `H5小游戏开发框架 - 支持配置表、美术资源管理、UI设计、文档生成`
   - 可见性: Public（公开）
3. 点击"Create project"按钮

### 2. 初始化本地Git仓库

```bash
# 初始化Git仓库
git init

# 添加远程仓库
git remote add origin https://gitlab.com/你的用户名/yaoyao-hero.git

# 添加所有文件
git add .

# 提交初始版本
git commit -m "Initial commit - 项目初始化"
```

### 3. 推送到GitLab

```bash
# 推送到GitLab
git push -u origin master
```

### 4. 克隆到其他设备

在任何设备上：

```bash
# 克隆仓库
git clone https://gitlab.com/你的用户名/yaoyao-hero.git

# 进入项目目录
cd yaoyao-hero

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

---

## 常用Git命令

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

选择一个方案后，按照步骤操作即可！
