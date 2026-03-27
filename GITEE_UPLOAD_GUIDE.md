# 英雄摇一摇 - Gitee上传步骤指南

## 前置条件

1. ✅ **已确认Gitee用户名** - 你已经知道了自己的Gitee用户名
2. ✅ **项目已准备好** - 项目位于 `d:\英雄摇一摇\YaoyaoHero`

---

## 完整上传步骤

### 步骤1：在Gitee创建仓库（如果还没有）

1. 访问 https://gitee.com/projects/new
2. 填写仓库信息：
   - **项目名称**：`yaoyao-hero`
   - **项目介绍**：`H5小游戏开发框架 - 支持配置表、美术资源管理、UI设计、文档生成`
   - **是否开源**：✅ 公开
   - **初始化仓库**：✅ 添加README
3. 点击"创建项目"按钮

### 步骤2：在本地初始化Git仓库

在项目根目录（`d:\英雄摇一摇\YaoyaoHero`）打开CMD，执行以下命令：

```cmd
REM 切换到项目目录
cd /d "英雄摇一摇\YaoyaoHero"

REM 初始化Git仓库
git init

REM 添加远程仓库（替换为你的Gitee用户名）
git remote add origin https://gitee.com/你的用户名/yaoyao-hero.git

REM 添加所有文件
git add .

REM 提交初始版本
git commit -m "Initial commit - 项目初始化"

REM 推送到Gitee
git push -u origin master
```

**执行时会提示**：
- 输入Gitee用户名
- 输入Gitee密码

---

### 步骤3：验证上传成功

1. 访问你的Gitee项目页面
   ```
   https://gitee.com/你的用户名/yaoyao-hero
   ```

2. 检查项目文件是否显示

---

## 注意事项

1. **用户名替换** - 在命令中需要将`你的用户名`替换为实际的Gitee用户名
2. **密码安全** - 推送时需要输入密码，请确保密码安全
3. **网络连接** - 确保网络连接正常
4. **文件大小** - 避免提交过大文件（如node_modules）

---

## 快速开始（推荐）

直接复制以下命令，在CMD中执行：

```cmd
cd /d "英雄摇一摇\YaoyaoHero"
git init
git remote add origin https://gitee.com/你的用户名/yaoyao-hero.git
git add .
git commit -m "Initial commit - 项目初始化"
git push -u origin master
```

---

## 需要帮助吗？

如果在上传过程中遇到问题，请告诉我具体的错误信息，我会继续帮你解决！

常见问题：
- **认证失败** - 检查用户名和密码是否正确
- **网络错误** - 检查网络连接
- **权限错误** - 检查是否有写入权限
- **文件冲突** - 需要先拉取远程更新
