const fs = require('fs')
const path = require('path')

class UIEditor {
  constructor() {
    this.configDir = path.join(__dirname, '../../configs')
    this.outputDir = path.join(__dirname, '../../assets/config')
    this.uiConfigPath = path.join(this.configDir, 'uiConfig.json')
    this.ensureDirs()
  }

  ensureDirs() {
    if (!fs.existsSync(this.configDir)) {
      fs.mkdirSync(this.configDir, { recursive: true })
    }
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true })
    }
  }

  start() {
    console.log('UI编辑器启动中...')
    console.log('请在浏览器中打开 http://localhost:8080 进行UI设计')
    
    this.createUIEditorHTML()
    this.startServer()
  }

  createUIEditorHTML() {
    const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>UI编辑器 - 英雄摇一摇</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Microsoft YaHei', sans-serif;
            background: #1a1a2e;
            color: #fff;
            display: flex;
            height: 100vh;
        }
        .sidebar {
            width: 300px;
            background: #16213e;
            padding: 20px;
            overflow-y: auto;
        }
        .main {
            flex: 1;
            display: flex;
            flex-direction: column;
        }
        .toolbar {
            background: #0f3460;
            padding: 10px 20px;
            display: flex;
            gap: 10px;
            align-items: center;
        }
        .canvas-container {
            flex: 1;
            display: flex;
            justify-content: center;
            align-items: center;
            background: #0a0a15;
            overflow: auto;
        }
        .canvas {
            width: 750px;
            height: 1334px;
            background: #2d2d2d;
            position: relative;
            overflow: hidden;
        }
        .element {
            position: absolute;
            border: 2px dashed #4a90e2;
            cursor: move;
            min-width: 20px;
            min-height: 20px;
        }
        .element.selected {
            border-color: #e74c3c;
            border-style: solid;
        }
        .element .resize-handle {
            position: absolute;
            width: 10px;
            height: 10px;
            background: #4a90e2;
            border-radius: 50%;
        }
        .element .resize-handle.se {
            right: -5px;
            bottom: -5px;
            cursor: se-resize;
        }
        button {
            padding: 8px 16px;
            background: #4a90e2;
            color: #fff;
            border: none;
            border-radius: 4px;
            cursor: pointer;
        }
        button:hover {
            background: #357abd;
        }
        .section {
            margin-bottom: 20px;
        }
        .section h3 {
            margin-bottom: 10px;
            color: #4a90e2;
        }
        .form-group {
            margin-bottom: 10px;
        }
        label {
            display: block;
            margin-bottom: 5px;
            color: #aaa;
        }
        input, select, textarea {
            width: 100%;
            padding: 8px;
            background: #0f3460;
            border: 1px solid #4a90e2;
            color: #fff;
            border-radius: 4px;
        }
        .element-list {
            max-height: 300px;
            overflow-y: auto;
        }
        .element-item {
            padding: 10px;
            background: #0f3460;
            margin-bottom: 5px;
            border-radius: 4px;
            cursor: pointer;
        }
        .element-item:hover {
            background: #1a4a7a;
        }
        .element-item.selected {
            background: #4a90e2;
        }
        .preview-text {
            color: #fff;
            text-align: center;
            line-height: 1.5;
        }
    </style>
</head>
<body>
    <div class="sidebar">
        <div class="section">
            <h3>页面管理</h3>
            <div class="form-group">
                <select id="pageSelect">
                    <option value="mainMenu">主菜单</option>
                    <option value="game">游戏界面</option>
                    <option value="settings">设置界面</option>
                </select>
            </div>
            <button onclick="addPage()">+ 新建页面</button>
        </div>

        <div class="section">
            <h3>添加元素</h3>
            <div class="form-group">
                <select id="elementType">
                    <option value="text">文本</option>
                    <option value="button">按钮</option>
                    <option value="image">图片</option>
                    <option value="panel">面板</option>
                    <option value="progress">进度条</option>
                </select>
            </div>
            <button onclick="addElement()">+ 添加元素</button>
        </div>

        <div class="section">
            <h3>元素列表</h3>
            <div class="element-list" id="elementList"></div>
        </div>

        <div class="section">
            <h3>属性编辑</h3>
            <div id="propertyEditor"></div>
        </div>

        <div class="section">
            <h3>操作</h3>
            <button onclick="saveConfig()" style="width: 100%; margin-bottom: 10px;">保存配置</button>
            <button onclick="exportConfig()" style="width: 100%;">导出JSON</button>
        </div>
    </div>

    <div class="main">
        <div class="toolbar">
            <button onclick="deleteSelected()">删除选中</button>
            <button onclick="duplicateSelected()">复制</button>
            <button onclick="bringToFront()">置顶</button>
            <button onclick="sendToBack()">置底</button>
            <button onclick="preview()">预览</button>
        </div>
        <div class="canvas-container">
            <div class="canvas" id="canvas"></div>
        </div>
    </div>

    <script>
        let currentPage = 'mainMenu'
        let selectedElement = null
        let isDragging = false
        let isResizing = false
        let dragOffset = { x: 0, y: 0 }
        let uiConfig = {
            mainMenu: {
                elements: []
            },
            game: {
                elements: []
            },
            settings: {
                elements: []
            }
        }

        function loadConfig() {
            try {
                const saved = localStorage.getItem('uiConfig')
                if (saved) {
                    uiConfig = JSON.parse(saved)
                }
            } catch (e) {
                console.error('加载配置失败:', e)
            }
            renderCanvas()
            updateElementList()
        }

        function saveConfig() {
            localStorage.setItem('uiConfig', JSON.stringify(uiConfig))
            alert('配置已保存到本地存储')
        }

        function exportConfig() {
            const json = JSON.stringify(uiConfig, null, 2)
            const blob = new Blob([json], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = 'uiConfig.json'
            a.click()
            URL.revokeObjectURL(url)
        }

        function addElement() {
            const type = document.getElementById('elementType').value
            const element = {
                id: Date.now(),
                type: type,
                x: 100,
                y: 100,
                width: type === 'text' ? 200 : 150,
                height: type === 'text' ? 40 : 50,
                text: type === 'text' ? '文本内容' : '按钮',
                style: {
                    fontSize: '20px',
                    color: '#ffffff',
                    backgroundColor: '#4a90e2'
                }
            }

            uiConfig[currentPage].elements.push(element)
            renderCanvas()
            updateElementList()
            selectElement(element)
        }

        function renderCanvas() {
            const canvas = document.getElementById('canvas')
            canvas.innerHTML = ''

            uiConfig[currentPage].elements.forEach(element => {
                const div = document.createElement('div')
                div.className = 'element'
                div.dataset.id = element.id
                div.style.left = element.x + 'px'
                div.style.top = element.y + 'px'
                div.style.width = element.width + 'px'
                div.style.height = element.height + 'px'

                if (element.type === 'text') {
                    div.innerHTML = '<span class="preview-text">' + element.text + '</span>'
                } else {
                    div.innerHTML = '<span class="preview-text">' + element.text + '</span>'
                }

                const resizeHandle = document.createElement('div')
                resizeHandle.className = 'resize-handle se'
                div.appendChild(resizeHandle)

                div.addEventListener('mousedown', (e) => {
                    if (e.target.classList.contains('resize-handle')) {
                        isResizing = true
                    } else {
                        isDragging = true
                        dragOffset.x = e.clientX - element.x
                        dragOffset.y = e.clientY - element.y
                    }
                    selectElement(element)
                    e.stopPropagation()
                })

                canvas.appendChild(div)
            })

            document.addEventListener('mousemove', handleMouseMove)
            document.addEventListener('mouseup', handleMouseUp)
        }

        function handleMouseMove(e) {
            if (!selectedElement) return

            const canvas = document.getElementById('canvas')
            const rect = canvas.getBoundingClientRect()
            const x = e.clientX - rect.left
            const y = e.clientY - rect.top

            if (isDragging) {
                selectedElement.x = Math.max(0, Math.min(x - dragOffset.x, 750 - selectedElement.width))
                selectedElement.y = Math.max(0, Math.min(y - dragOffset.y, 1334 - selectedElement.height))
                renderCanvas()
            } else if (isResizing) {
                selectedElement.width = Math.max(20, x - selectedElement.x)
                selectedElement.height = Math.max(20, y - selectedElement.y)
                renderCanvas()
            }
        }

        function handleMouseUp() {
            isDragging = false
            isResizing = false
        }

        function selectElement(element) {
            selectedElement = element
            document.querySelectorAll('.element').forEach(el => {
                el.classList.remove('selected')
            })
            const div = document.querySelector('.element[data-id="' + element.id + '"]')
            if (div) {
                div.classList.add('selected')
            }
            updatePropertyEditor()
            updateElementList()
        }

        function updateElementList() {
            const list = document.getElementById('elementList')
            list.innerHTML = ''

            uiConfig[currentPage].elements.forEach(element => {
                const item = document.createElement('div')
                item.className = 'element-item'
                if (selectedElement && selectedElement.id === element.id) {
                    item.classList.add('selected')
                }
                item.textContent = element.type + ' - ' + element.text
                item.onclick = () => selectElement(element)
                list.appendChild(item)
            })
        }

        function updatePropertyEditor() {
            const editor = document.getElementById('propertyEditor')
            if (!selectedElement) {
                editor.innerHTML = '<p style="color: #aaa;">请选择一个元素</p>'
                return
            }

            editor.innerHTML = \`
                <div class="form-group">
                    <label>ID</label>
                    <input type="text" value="\${selectedElement.id}" disabled>
                </div>
                <div class="form-group">
                    <label>类型</label>
                    <input type="text" value="\${selectedElement.type}" disabled>
                </div>
                <div class="form-group">
                    <label>X坐标</label>
                    <input type="number" value="\${selectedElement.x}" onchange="updateProperty('x', this.value)">
                </div>
                <div class="form-group">
                    <label>Y坐标</label>
                    <input type="number" value="\${selectedElement.y}" onchange="updateProperty('y', this.value)">
                </div>
                <div class="form-group">
                    <label>宽度</label>
                    <input type="number" value="\${selectedElement.width}" onchange="updateProperty('width', this.value)">
                </div>
                <div class="form-group">
                    <label>高度</label>
                    <input type="number" value="\${selectedElement.height}" onchange="updateProperty('height', this.value)">
                </div>
                <div class="form-group">
                    <label>文本内容</label>
                    <input type="text" value="\${selectedElement.text}" onchange="updateProperty('text', this.value)">
                </div>
                <div class="form-group">
                    <label>字体大小</label>
                    <input type="text" value="\${selectedElement.style.fontSize}" onchange="updateStyle('fontSize', this.value)">
                </div>
                <div class="form-group">
                    <label>文字颜色</label>
                    <input type="color" value="\${selectedElement.style.color}" onchange="updateStyle('color', this.value)">
                </div>
                <div class="form-group">
                    <label>背景颜色</label>
                    <input type="color" value="\${selectedElement.style.backgroundColor}" onchange="updateStyle('backgroundColor', this.value)">
                </div>
            \`
        }

        function updateProperty(prop, value) {
            if (selectedElement) {
                selectedElement[prop] = Number(value)
                renderCanvas()
            }
        }

        function updateStyle(prop, value) {
            if (selectedElement) {
                selectedElement.style[prop] = value
                renderCanvas()
            }
        }

        function deleteSelected() {
            if (selectedElement) {
                uiConfig[currentPage].elements = uiConfig[currentPage].elements.filter(
                    el => el.id !== selectedElement.id
                )
                selectedElement = null
                renderCanvas()
                updateElementList()
                updatePropertyEditor()
            }
        }

        function duplicateSelected() {
            if (selectedElement) {
                const newElement = JSON.parse(JSON.stringify(selectedElement))
                newElement.id = Date.now()
                newElement.x += 20
                newElement.y += 20
                uiConfig[currentPage].elements.push(newElement)
                renderCanvas()
                updateElementList()
                selectElement(newElement)
            }
        }

        function bringToFront() {
            if (selectedElement) {
                const elements = uiConfig[currentPage].elements
                const index = elements.findIndex(el => el.id === selectedElement.id)
                if (index > -1) {
                    elements.splice(index, 1)
                    elements.push(selectedElement)
                    renderCanvas()
                }
            }
        }

        function sendToBack() {
            if (selectedElement) {
                const elements = uiConfig[currentPage].elements
                const index = elements.findIndex(el => el.id === selectedElement.id)
                if (index > -1) {
                    elements.splice(index, 1)
                    elements.unshift(selectedElement)
                    renderCanvas()
                }
            }
        }

        function preview() {
            const canvas = document.getElementById('canvas')
            canvas.style.transform = 'scale(0.5)'
            canvas.style.transformOrigin = 'top left'
            
            setTimeout(() => {
                canvas.style.transform = ''
                canvas.style.transformOrigin = ''
            }, 2000)
        }

        document.getElementById('pageSelect').addEventListener('change', (e) => {
            currentPage = e.target.value
            selectedElement = null
            renderCanvas()
            updateElementList()
            updatePropertyEditor()
        })

        loadConfig()
    </script>
</body>
</html>
    `

    const outputPath = path.join(__dirname, '../../tools/ui-editor.html')
    fs.writeFileSync(outputPath, html)
    console.log('UI编辑器已创建:', outputPath)
  }

  startServer() {
    const http = require('http')
    const fs = require('fs')
    const path = require('path')

    const server = http.createServer((req, res) => {
      let filePath = '.' + req.url
      if (filePath === './') {
        filePath = './tools/ui-editor.html'
      }

      const extname = String(path.extname(filePath)).toLowerCase()
      const mimeTypes = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.json': 'application/json'
      }

      const contentType = mimeTypes[extname] || 'application/octet-stream'

      fs.readFile(filePath, (error, content) => {
        if (error) {
          if (error.code === 'ENOENT') {
            res.writeHead(404)
            res.end('File not found')
          } else {
            res.writeHead(500)
            res.end('Server error: ' + error.code)
          }
        } else {
          res.writeHead(200, { 'Content-Type': contentType })
          res.end(content, 'utf-8')
        }
      })
    })

    server.listen(8080, () => {
      console.log('UI编辑器服务器已启动: http://localhost:8080')
      console.log('按 Ctrl+C 停止服务器')
    })
  }
}

const editor = new UIEditor()
editor.start()