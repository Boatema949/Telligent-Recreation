#!/usr/bin/env python3
"""Serve the current directory over HTTP and provide a minimal /api/login and /api/session for local testing.
Usage: python serve_with_api.py [port]

- POST /api/login with JSON {userId, password} responds 200 with {redirect} for credentials admin/password
- GET /api/session responds 200 if ?auth=1 else 401
"""
import http.server
import socketserver
import json
import sys
from urllib.parse import urlparse, parse_qs
from pathlib import Path

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
ROOT = Path(__file__).resolve().parent.parent

class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        # Serve files from ROOT
        path = urlparse(path).path
        full = (ROOT / path.lstrip('/')).resolve()
        if full.is_file():
            return str(full)
        # fallback to index if directory
        return str(full)

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == '/api/login':
            length = int(self.headers.get('content-length', 0))
            body = self.rfile.read(length).decode('utf-8')
            try:
                data = json.loads(body or '{}')
            except Exception:
                data = {}
            user = data.get('userId')
            pwd = data.get('password')
            if user == 'admin' and pwd == 'password':
                resp = {'redirect': 'Switchboard recreation.html'}
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps(resp).encode('utf-8'))
            else:
                resp = {'message': 'Invalid credentials'}
                self.send_response(401)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps(resp).encode('utf-8'))
        else:
            self.send_response(404)
            self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == '/api/session':
            q = parse_qs(parsed.query)
            if q.get('auth') == ['1']:
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'user': 'admin'}).encode('utf-8'))
                return
            else:
                self.send_response(401)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'message': 'No session'}).encode('utf-8'))
                return
        # fallback to default file serving
        return http.server.SimpleHTTPRequestHandler.do_GET(self)

if __name__ == '__main__':
    print(f"Serving {ROOT} on port {PORT} with simple /api endpoints")
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('Stopping server')
