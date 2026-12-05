const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const root = path.join(__dirname, 'site');
const startPort = Number(process.env.PORT) || 3000;
const maxPort = startPort + 10;
const statusFile = path.join(__dirname, 'server-status.txt');
const accessFile = path.join(__dirname, 'server-access.log');
const errorFile = path.join(__dirname, 'server-error.txt');

function logLine(file, text) {
  try {
    fs.appendFileSync(file, new Date().toISOString() + ' ' + text + '\n');
  } catch (err) {
    /* logging must never break the server */
  }
}

process.on('uncaughtException', (err) => {
  logLine(errorFile, 'uncaughtException: ' + (err && err.stack ? err.stack : err));
  console.error(err);
});
process.on('unhandledRejection', (err) => {
  logLine(errorFile, 'unhandledRejection: ' + (err && err.stack ? err.stack : err));
});

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

function handleRequest(req, res) {
  logLine(accessFile, req.method + ' ' + req.url);
  let pathname;
  try {
    pathname = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch (err) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Bad request');
  }

  if (pathname === '/') pathname = '/index.html';

  const filePath = path.normalize(path.join(root, pathname));
  if (!filePath.startsWith(root + path.sep) && filePath !== root) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, buffer) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    res.writeHead(200, {
      'Content-Type': types[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(buffer);
  });
}

function listen(port) {
  const server = http.createServer(handleRequest);

  server.on('error', (err) => {
    logLine(errorFile, 'listen error on port ' + port + ': ' + err.message);
    if (err.code === 'EADDRINUSE' && port < maxPort) {
      console.log('Port ' + port + ' sedang dipakai, mencoba port ' + (port + 1) + '...');
      listen(port + 1);
      return;
    }
    console.error('Gagal menyalakan server:', err.message);
    process.exit(1);
  });

  server.listen(port, () => {
    const url = 'http://localhost:' + port;
    try {
      fs.writeFileSync(
        statusFile,
        'URL=' + url + '\nPID=' + process.pid + '\nTIME=' + new Date().toISOString() +
          '\nROOT=' + root + '\nNODE=' + process.execPath + '\nCWD=' + process.cwd() + '\n'
      );
    } catch (err) {
      /* ignore status write errors */
    }
    console.log('ERIGO static clone running at ' + url);
    console.log('Folder: ' + root);
    if (process.env.OPEN_BROWSER === '1') {
      exec('start "" "' + url + '"');
    }
  });
}

listen(startPort);
