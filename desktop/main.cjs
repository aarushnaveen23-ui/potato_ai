'use strict';

const { app, BrowserWindow, dialog, shell, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const net = require('node:net');
const { spawn } = require('node:child_process');

const SINGLE_INSTANCE = app.requestSingleInstanceLock();
const APP_TITLE = 'Potato AI';
let mainWindow = null;
let backendProcess = null;
let backendLog = null;
let apiUrl = '';
let isQuitting = false;
let logPath = '';

if (!SINGLE_INSTANCE) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });
}

function getResourceRoot() {
  return app.isPackaged ? process.resourcesPath : path.resolve(__dirname, '..');
}

function tailLog(filePath, maxLines = 55) {
  try {
    return fs.readFileSync(filePath, 'utf8').split(/\r?\n/).slice(-maxLines).join('\n').trim();
  } catch {
    return '(The backend has not written a log yet.)';
  }
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = address && typeof address === 'object' ? address.port : 0;
      server.close(error => error ? reject(error) : resolve(port));
    });
  });
}

async function startBackend() {
  const resourceRoot = getResourceRoot();
  const userData = app.getPath('userData');
  const dataDir = path.join(userData, 'data');
  const modelsDir = path.join(userData, 'models');
  const logsDir = path.join(userData, 'logs');
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(modelsDir, { recursive: true });
  fs.mkdirSync(logsDir, { recursive: true });

  const apiPort = await getFreePort();
  const llamaPort = await getFreePort();
  apiUrl = `http://127.0.0.1:${apiPort}`;
  logPath = path.join(logsDir, 'backend.log');
  backendLog = fs.createWriteStream(logPath, { flags: 'a' });
  backendLog.write(`\n\n===== ${APP_TITLE} launch ${new Date().toISOString()} =====\n`);
  backendLog.write(`Resources: ${resourceRoot}\nUser data: ${userData}\nAPI port: ${apiPort}\nInference port: ${llamaPort}\n`);

  const env = {
    ...process.env,
    POTATO_AI_ROOT: resourceRoot,
    POTATO_AI_DATA: dataDir,
    POTATO_AI_MODELS: modelsDir,
    POTATO_AI_PORT: String(apiPort),
    POTATO_AI_LLAMA_PORT: String(llamaPort),
    PYTHONUTF8: '1',
    PYTHONIOENCODING: 'utf-8'
  };

  let command;
  let args;
  let cwd;
  if (app.isPackaged) {
    command = path.join(resourceRoot, 'backend', 'PotatoAI-backend.exe');
    args = ['--port', String(apiPort), '--no-browser'];
    cwd = resourceRoot;
    if (!fs.existsSync(command)) {
      throw new Error(`The packaged Python backend is missing:\n${command}\n\nRun BUILD_EXE.bat again and check the PyInstaller step.`);
    }
  } else {
    command = path.join(resourceRoot, '.venv', 'Scripts', 'python.exe');
    args = ['-X', 'utf8', '-m', 'potato_ai', '--port', String(apiPort), '--no-browser'];
    cwd = path.join(resourceRoot, 'backend');
    if (!fs.existsSync(command)) {
      throw new Error('The source environment is missing. Double-click INSTALL_DEPENDENCIES.bat first.');
    }
  }

  backendProcess = spawn(command, args, {
    cwd,
    env,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe']
  });
  backendProcess.stdout?.on('data', chunk => backendLog.write(chunk));
  backendProcess.stderr?.on('data', chunk => backendLog.write(chunk));
  backendProcess.on('error', error => backendLog?.write(`\n[backend spawn error] ${error.stack || error}\n`));
  backendProcess.on('exit', (code, signal) => {
    backendLog?.write(`\n[backend exited] code=${code} signal=${signal}\n`);
    if (!isQuitting) {
      const message = `The local Python engine exited (code ${code ?? 'unknown'}).\n\nLog file:\n${logPath}\n\n${tailLog(logPath)}`;
      if (mainWindow && !mainWindow.isDestroyed()) dialog.showErrorBox(`${APP_TITLE} engine stopped`, message);
      else if (app.isReady()) dialog.showErrorBox(`${APP_TITLE} engine stopped`, message);
      app.quit();
    }
  });
  return logPath;
}

async function waitForBackend(filePath, timeoutMs = 150000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = 'waiting for first response';
  while (Date.now() < deadline) {
    if (!backendProcess || backendProcess.exitCode !== null) {
      throw new Error(`The local engine exited before it became ready.\n\nLog file:\n${filePath}\n\n${tailLog(filePath)}`);
    }
    try {
      const response = await fetch(`${apiUrl}/api/status`, { signal: AbortSignal.timeout(2500) });
      if (response.ok) return;
      lastError = `HTTP ${response.status}`;
    } catch (error) {
      lastError = error.message || String(error);
    }
    await new Promise(resolve => setTimeout(resolve, 400));
  }
  throw new Error(`Timed out waiting for the local engine (${lastError}).\n\nLog file:\n${filePath}\n\n${tailLog(filePath)}`);
}

function createWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.focus();
    return;
  }

  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 850,
    minHeight: 620,
    show: false,
    title: APP_TITLE,
    backgroundColor: '#191714',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  Menu.setApplicationMenu(null);
  const localOrigin = new URL(apiUrl).origin;
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      if (new URL(url).origin !== localOrigin) shell.openExternal(url);
    } catch { /* reject malformed targets */ }
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    try {
      if (new URL(url).origin !== localOrigin) {
        event.preventDefault();
        shell.openExternal(url);
      }
    } catch {
      event.preventDefault();
    }
  });
  mainWindow.once('ready-to-show', () => {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.show();
  });
  mainWindow.on('closed', () => { mainWindow = null; });
  mainWindow.loadURL(apiUrl).catch(error => {
    dialog.showErrorBox(`${APP_TITLE} window error`, `${error.message || error}\n\nLog file:\n${logPath}`);
  });
}

function stopBackend() {
  if (backendProcess && backendProcess.exitCode === null) {
    try {
      if (process.platform === 'win32' && backendProcess.pid) {
        // Terminate the Python backend and its llama-server child together.
        spawn('taskkill', ['/PID', String(backendProcess.pid), '/T', '/F'], {
          windowsHide: true,
          stdio: 'ignore'
        });
      } else {
        backendProcess.kill();
      }
    } catch { /* the process tree may already have exited */ }
  }
  backendProcess = null;
  if (backendLog) {
    backendLog.end();
    backendLog = null;
  }
}

app.whenReady().then(async () => {
  if (!SINGLE_INSTANCE) return;
  app.setAppUserModelId('com.techgpt.potatoai');
  try {
    const backendLogPath = await startBackend();
    await waitForBackend(backendLogPath);
    createWindow();
  } catch (error) {
    dialog.showErrorBox(`${APP_TITLE} could not start`, error.message || String(error));
    isQuitting = true;
    stopBackend();
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0 && apiUrl) createWindow();
});
app.on('before-quit', () => {
  isQuitting = true;
  stopBackend();
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
