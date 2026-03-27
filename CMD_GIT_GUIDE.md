# CMD环境下Git使用指南

## 问题分析

在CMD中执行Git命令时提示"不是命令"，通常有以下原因：

1. **Git未安装** - 系统没有安装Git
2. **环境变量未配置** - Git没有添加到系统PATH
3. **执行目录错误** - 在错误的目录执行命令
4. **权限问题** - 需要管理员权限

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

#### 步骤2：查看Git安装位置

如果Git已安装，查看安装路径：

```cmd
where git
```

**预期结果**：
- 显示Git安装路径（如：C:\Program Files\Git\cmd\git.exe）

---

### 方案二：配置Git环境变量

如果Git已安装但不在PATH中，需要手动添加：

#### Windows 7/8/10/11：

1. **右键"此电脑"** → "属性" → "高级系统设置" → "环境变量"
2. **编辑"系统变量"** → 新建/编辑变量
3. **添加Git路径** → 变量名：`Git`
4. **变量值** → Git安装路径（如：`C:\Program Files\Git\cmd\git.exe`）

#### Windows 10/11：

1. **搜索栏** → 输入"环境变量"
2. **编辑系统环境变量"** → 找到"Path"并编辑
3. **添加Git路径** → 在Path末尾添加`;C:\Program Files\Git\cmd\git.exe`

#### 临时方案（当前会话）

如果不想配置环境变量，可以在每次使用时指定完整路径：

```cmd
"C:\Program Files\Git\cmd\git.exe" --version
"C:\Program Files\Git\cmd\git.exe" init
"C:\Program Files\Git\cmd\git.exe" add .
"C:\Program Files\Git\cmd\git.exe" commit -m "Initial commit"
"C:\Program Files\Git\cmd\git.exe" push -u origin master
```

---

### 方案三：安装Git（如果未安装）

#### 下载Git for Windows

1. **访问官网**：https://git-scm.com/download/win
2. **选择版本**：推荐最新稳定版（如2.30.0）
3. **下载安装包**：Git-2.30.0-64-bit.exe
4. **运行安装**：双击安装包，按提示完成安装

#### 验证安装

安装完成后，重新打开CMD，执行：

```cmd
git --version
```

应该显示版本号，说明安装成功。

---

## 快速开始（推荐）

### 如果Git已安装

直接在项目目录执行：

```cmd
cd /d "英雄摇一摇\YaoyaoHero"
git init
git remote add origin https://gitee.com/你的用户名/yaoyao-hero.git
git add .
git commit -m "Initial commit"
git push -u origin master
```

### 如果Git未安装

**推荐使用Git Bash**（更稳定）：

1. **下载Git Bash**：https://gitforwindows.org/
2. **安装Git Bash**：按提示安装
3. **使用Git Bash**：安装后会自动配置环境变量

安装完成后，在Git Bash中执行：

```bash
cd /d/英雄摇一摇/YaoyaoHero
git init
git remote add origin https://gitee.com/你的用户名/yaoyao-hero.git
git add .
git commit -m "Initial commit"
git push -u origin master
```

---

## 常用Git命令（CMD）

### 查看状态

```cmd
git status
```

### 查看日志

```cmd
git log --oneline -5
```

### 查看远程仓库

```cmd
git remote -v
```

### 提交代码

```cmd
git add .
git commit -m "描述信息"
```

### 推送到远程

```cmd
git push -u origin master
```

### 拉取更新

```cmd
git pull origin master
```

---

## 注意事项

1. **路径问题** - CMD中路径使用反斜杠`\`，不是正斜杠`/`
2. **引号问题** - 路径包含空格时需要使用引号
3. **权限问题** - 某些操作可能需要管理员权限
4. **网络问题** - 推送时需要网络连接

---

## 推荐方案

**方案一**：使用Git Bash（推荐）
- 更稳定、更易用
- 自动配置环境变量
- 支持更多Git功能

**方案二**：配置环境变量（临时方案）
- 适合CMD环境
- 不需要重新安装Git

**方案三**：完整路径（最简单）
- 每次指定完整路径
- 适合快速测试

---

## 需要帮助吗？

请告诉我：
1. 执行`git --version`的结果是什么？
2. 你使用的是什么系统（Windows 7/8/10/11）？
3. 是否需要我提供其他帮助？

这样我就能更准确地帮你解决问题了！
