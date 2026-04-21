Set objShell = CreateObject("WScript.Shell")

' 先用 netstat 找占用 3000 端口的 PID 并杀掉
objShell.Run "cmd /c for /f ""tokens=5"" %a in ('netstat -ano ^| findstr :3000') do taskkill /PID %a /F >nul 2>&1", 0, True

' 兜底：杀掉所有 node 进程
objShell.Run "cmd /c taskkill /f /im node.exe >nul 2>&1", 0, True

' 等待端口释放
WScript.Sleep 2000

' 启动 PowerLink 开发服务器
Dim projectPath
projectPath = "C:\Users\Administrator\Desktop\电力宝可梦\Claude\Claude\Electric-humen\powerlink-frontend"

objShell.Run "cmd /c cd /d """ & projectPath & """ && npm run dev", 1, False

' 等待服务器启动
WScript.Sleep 5000

' 打开浏览器
objShell.Run "http://localhost:3000"
