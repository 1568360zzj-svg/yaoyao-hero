# 英雄摇一摇 - Git安装和配置完整指南

## 问题诊断

在CMD中执行`git init`时提示"不是命令"，通常有以下原因：

1. **Git未安装** - 系统没有安装Git
2. **Git未在PATH中** - Git安装了但没有添加到系统环境变量
3. **Git Bash未安装** - Windows上可能只安装了Git for Windows，没有安装Git Bash
4. **CMD无法识别Git命令** - CMD的命令解析器可能有问题
5. **权限问题** - 可能需要管理员权限

---

## 解决方案

### 方案一：检查Git安装状态

#### 步骤1：检查Git是否安装

在CMD中执行：

```cmd
git --version
```

**预期结果**：
- 如果显示版本号（如：git version 2.30.0.windows.1），说明Git已安装
- 如果提示"不是命令"，说明Git未安装
- 如果提示"'git'不是内部或外部命令"，说明CMD无法识别git命令

#### 步骤2：查看Git安装位置

如果Git已安装，查看安装路径：

```cmd
where git
```

**预期结果**：
- 显示Git安装路径（如：C:\Program Files\Git\cmd\git.exe）
- 如果显示多个路径，说明有多个Git版本

#### 步骤3：检查Git Bash

如果Windows上同时安装了Git Bash：

```cmd
where git-bash
```

**预期结果**：
- 如果显示Git Bash路径，说明Git Bash已安装
- 如果提示"未找到"，说明Git Bash未安装

---

### 方案二：安装Git Bash（推荐）

#### Windows 7/8/10/11

1. **下载Git Bash**
   - 访问：https://gitforwindows.org/
   - 选择版本：Git for Windows v2.30.0
   - 下载：Git-2.30.0-64-bit.exe
   - 安装：双击安装包，按提示完成

2. **验证安装**
   安装完成后，重新打开CMD，执行：
   ```cmd
   git-bash --version
   ```
   应该显示版本号

#### Windows 10/11

1. **下载Git Bash**
   - 访问：https://github.com/git-for-windows/git/releases/latest
   - 选择版本：推荐最新稳定版
   - 下载：MinGit-2.30.0-64-bit.exe
   - 安装：双击安装包

2. **验证安装**
   安装完成后，重新打开CMD，执行：
   ```cmd
   git-bash --version
   ```

---

### 方案三：使用Git Bash（最简单）

如果Git Bash已安装，直接使用Git Bash：

```cmd
git-bash init
git-bash remote add origin https://gitee.com/zhangjian428/yaoyao-hero.git
git-bash add .
git-bash commit -m "Initial commit"
git-bash push -u origin master
```

---

## 快速开始（推荐）

### 如果Git Bash已安装

直接在CMD中执行：

```cmd
git-bash init
git-bash remote add origin https://gitee.com/zhangjian428/yaoyao-hero.git
git-bash add .
git-bash commit -m "Initial commit"
git-bash push -u origin master
```

### 如果Git Bash未安装

**推荐下载并安装Git Bash**：

1. 访问 https://gitforwindows.org/
2. 下载Git for Windows v2.30.0
3. 双击安装包
4. 验证安装：执行`git-bash --version`

---

## 注意事项

1. **选择合适的方案**
   - 如果Git Bash已安装：直接使用
   - 如果未安装：推荐下载Git Bash
   - 如果CMD无法识别：推荐安装Git Bash

2. **验证安装**
   - 安装后重新打开CMD验证
   - 确认Git命令可用

3. **权限问题**
   - 某些操作可能需要管理员权限
   - 以管理员身份运行CMD

4. **网络问题**
   - 确保网络连接正常
   - 推送时可能需要等待

---

## 需要帮助吗？

请告诉我：
1. 执行`git --version`的结果是什么？
2. 你使用的是什么系统（Windows 7/8/10/11）？
3. 是否需要我提供其他帮助？

这样我就能更准确地帮你解决问题了！
