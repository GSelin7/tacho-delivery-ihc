"""Gera Relatorio-IHC-Tacho.pdf a partir de relatorio/relatorio.html usando Chrome headless."""
import base64
import json
import os
import socket
import struct
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML_PATH = ROOT / "relatorio" / "relatorio.html"
PDF_PATH = ROOT / "Relatorio-IHC-Tacho.pdf"

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]


def find_browser():
    for path in CHROME_CANDIDATES:
        if os.path.exists(path):
            return path
    raise FileNotFoundError("Chrome ou Edge não encontrado para geração do PDF.")


class SimpleCDP:
    def __init__(self, ws_url):
        rest = ws_url.replace("ws://", "")
        host_port, path = rest.split("/", 1)
        host, port = host_port.split(":")
        self.sock = socket.create_connection((host, int(port)), timeout=20)
        key = base64.b64encode(os.urandom(16)).decode()
        req = (
            f"GET /{path} HTTP/1.1\r\n"
            f"Host: {host_port}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.sock.recv(4096)
        self.buf = buf.split(b"\r\n\r\n", 1)[1]
        self.msg_id = 0

    def _recv_exact(self, n):
        while len(self.buf) < n:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise RuntimeError("Conexão CDP encerrada inesperadamente.")
            self.buf += chunk
        out, self.buf = self.buf[:n], self.buf[n:]
        return out

    def send(self, method, params=None):
        self.msg_id += 1
        mid = self.msg_id
        payload = json.dumps({"id": mid, "method": method, "params": params or {}}).encode()
        mask = os.urandom(4)
        header = bytearray([0x81])
        length = len(payload)
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", length))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", length))
        header.extend(mask)
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
        self.sock.sendall(bytes(header) + masked)
        while True:
            b1, b2 = self._recv_exact(2)
            plen = b2 & 0x7F
            if plen == 126:
                plen = struct.unpack("!H", self._recv_exact(2))[0]
            elif plen == 127:
                plen = struct.unpack("!Q", self._recv_exact(8))[0]
            data = self._recv_exact(plen)
            if (b1 & 0x0F) == 1:
                msg = json.loads(data.decode())
                if msg.get("id") == mid:
                    return msg.get("result", {})

    def close(self):
        self.sock.close()


def main():
    browser = find_browser()
    port = 9229
    proc = subprocess.Popen(
        [
            browser,
            "--headless=new",
            "--disable-gpu",
            "--no-first-run",
            f"--remote-debugging-port={port}",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        ws_url = None
        for _ in range(30):
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=2) as r:
                    targets = json.loads(r.read())
                    page = next((t for t in targets if t.get("type") == "page"), None)
                    if page:
                        ws_url = page["webSocketDebuggerUrl"]
                        break
            except Exception:
                time.sleep(0.25)

        if not ws_url:
            raise RuntimeError("Não foi possível conectar ao Chrome headless.")

        cdp = SimpleCDP(ws_url)
        cdp.send("Page.enable")
        file_url = HTML_PATH.as_uri()
        cdp.send("Page.navigate", {"url": file_url})
        time.sleep(2.2)  # Aguarda Google Fonts e todas as capturas em alta resolução

        footer_html = (
            '<div style="width:100%;font-family:DM Sans,Segoe UI,sans-serif;font-size:8pt;'
            'color:#6B5F53;text-align:center;padding:0 16mm;">'
            'Prototipação de aplicativo de delivery · Tacho Cozinha Mineira &nbsp;•&nbsp; '
            'Página <span class="pageNumber"></span> de <span class="totalPages"></span>'
            '</div>'
        )

        result = cdp.send(
            "Page.printToPDF",
            {
                "printBackground": True,
                "preferCSSPageSize": True,
                "displayHeaderFooter": True,
                "headerTemplate": "<div></div>",
                "footerTemplate": footer_html,
                "marginTop": 0.63,
                "marginBottom": 0.72,
                "marginLeft": 0.63,
                "marginRight": 0.63,
            },
        )
        pdf_bytes = base64.b64decode(result["data"])
        PDF_PATH.write_bytes(pdf_bytes)
        cdp.close()
        print(f"PDF gerado com sucesso: {PDF_PATH} ({len(pdf_bytes):,} bytes)")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()


if __name__ == "__main__":
    sys.exit(main())
