#!/bin/bash

echo "========================================"
echo "英雄摇一摇 - 项目初始化脚本"
echo "========================================"
echo ""

echo "[1/5] 安装依赖..."
npm install
if [ $? -ne 0 ]; then
    echo "依赖安装失败，请检查网络连接"
    exit 1
fi
echo "依赖安装完成！"
echo ""

echo "[2/5] 转换配置表..."
npm run config:convert
if [ $? -ne 0 ]; then
    echo "配置转换失败"
    exit 1
fi
echo "配置转换完成！"
echo ""

echo "[3/5] 优化美术资源..."
npm run assets:optimize
if [ $? -ne 0 ]; then
    echo "资源优化失败"
    exit 1
fi
echo "资源优化完成！"
echo ""

echo "[4/5] 生成文档..."
npm run docs:generate
if [ $? -ne 0 ]; then
    echo "文档生成失败"
    exit 1
fi
echo "文档生成完成！"
echo ""

echo "[5/5] 启动开发服务器..."
echo ""
echo "项目初始化完成！"
echo ""
echo "开发服务器即将启动..."
echo "请在浏览器中访问: http://localhost:3000"
echo ""

npm run dev