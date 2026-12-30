const { app, BrowserWindow, BrowserView, session, shell, Menu, ipcMain } = require('electron');
const path = require('path');

const SITES = [
  { id: 'weather', icon: '☀',  label: '天气',     url: 'https://weather.koyi.uk/' },
  { id: 'port',    icon: '⚓',  label: '口岸',     url: 'https://port.koyi.uk/' },
  { id: 'ps',      icon: '🖨', label: '驱动',     url: 'https://ps.koyi.uk/' },
  { id: 'otp',     icon: '⚿',  label: '验证码',   url: 'https://otp.koyi.uk/' },
  { id: 'edge',    icon: '💬', label: '聊天',     url: 'https://edge.koyi.uk/' }
];
const SIDEBAR_W = 76;

// 启动优化：关掉用不上的 Chromium 功能，减少冷启动开销
app.commandLine.appendSwitch('disable-features', 'Translate,MediaRouter,OptimizationHints,AutofillServerCommunication');
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('no-first-run');
Menu.setApplicationMenu(null);

if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
const views = {};
let current = 'weather';

function isKoyi(url) {
  try { const h = new URL(url).hostname; return h === 'koyi.uk' || h.endsWith('.koyi.uk'); }
  catch (e) { return false; }
}

function layout() {
  if (!win) return;
  const b = win.getContentBounds();
  const v = views[current];
  if (v) v.setBounds({ x: SIDEBAR_W, y: 0, width: Math.max(0, b.width - SIDEBAR_W), height: b.height });
}

function getView(site) {
  if (views[site.id]) return views[site.id];
  const view = new BrowserView({
    webPreferences: { contextIsolation: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: false }
  });
  view.webContents.setWindowOpenHandler(({ url }) => {
    if (isKoyi(url)) { view.webContents.loadURL(url); }
    else shell.openExternal(url);
    return { action: 'deny' };
  });
  view.webContents.on('will-navigate', (e, url) => {
    if (!isKoyi(url) && !url.startsWith('about:')) { e.preventDefault(); shell.openExternal(url); }
  });
  view.webContents.loadURL(site.url);
  views[site.id] = view;
  return view;
}

function show(id) {
  const site = SITES.find(s => s.id === id) || SITES[0];
  current = site.id;
  win.setBrowserView(getView(site));
  layout();
  win.setTitle('Koyi · ' + site.label);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1180, height: 800, minWidth: 640, minHeight: 480,
    autoHideMenuBar: true, backgroundColor: '#0d1117', title: 'Koyi',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    webPreferences: {
      contextIsolation: true, nodeIntegration: false, spellcheck: false,
      preload: path.join(__dirname, 'preload.js')
    }
  });
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => {
    cb(isKoyi(wc.getURL()) &&
       ['media', 'audioCapture', 'videoCapture', 'geolocation', 'notifications'].indexOf(permission) >= 0);
  });
  // 启动优化：侧边栏与首站并行加载，不等侧边栏 did-finish-load
  win.loadFile(path.join(__dirname, 'sidebar.html'));
  show(current);
  win.on('resize', layout);
  win.on('closed', () => { win = null; });
}

ipcMain.on('show-site', (e, id) => show(id));
ipcMain.on('nav', (e, action) => {
  const wc = views[current] && views[current].webContents;
  if (!wc) return;
  if (action === 'back' && wc.canGoBack()) wc.goBack();
  if (action === 'forward' && wc.canGoForward()) wc.goForward();
  if (action === 'reload') wc.reload();
  if (action === 'external') shell.openExternal(wc.getURL());
});

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
app.on('activate', () => { if (!win) createWindow(); });
