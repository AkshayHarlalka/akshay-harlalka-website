#!/usr/bin/env python3
import json
import re
import hashlib
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import urllib.request
import base64
from pathlib import Path
import os
import mimetypes

# Mailchimp config (read from environment; never hardcode keys)
MAILCHIMP_API_KEY = os.environ.get('MAILCHIMP_API_KEY', '')
MAILCHIMP_AUDIENCE_ID = os.environ.get('MAILCHIMP_AUDIENCE_ID', '')
SERVER_PREFIX = MAILCHIMP_API_KEY.split('-')[-1] if '-' in MAILCHIMP_API_KEY else ''

# Get project directory
PROJECT_DIR = Path(__file__).parent

class WebHandler(BaseHTTPRequestHandler):
    def do_POST(self):
        if self.path == '/api/subscribe':
            self.handle_subscribe()
        else:
            self.send_error(404)

    def do_GET(self):
        # Route API requests
        if self.path == '/api/health':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({'status': 'ok'}).encode())
            return

        # Serve static files
        path = self.path.lstrip('/')
        if path == '' or path == '/':
            path = 'index.html'

        file_path = PROJECT_DIR / path

        # Security: prevent directory traversal
        try:
            file_path = file_path.resolve()
            if not str(file_path).startswith(str(PROJECT_DIR.resolve())):
                self.send_error(403)
                return
        except:
            self.send_error(403)
            return

        if file_path.exists() and file_path.is_file():
            mime_type, _ = mimetypes.guess_type(str(file_path))
            if mime_type is None:
                mime_type = 'text/plain'

            self.send_response(200)
            self.send_header('Content-Type', mime_type)
            self.end_headers()

            with open(file_path, 'rb') as f:
                self.wfile.write(f.read())
        else:
            # Fallback to index.html for SPA navigation
            index_path = PROJECT_DIR / 'index.html'
            if index_path.exists():
                self.send_response(200)
                self.send_header('Content-Type', 'text/html')
                self.end_headers()
                with open(index_path, 'rb') as f:
                    self.wfile.write(f.read())
            else:
                self.send_error(404)

    def handle_subscribe(self):
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length)

        try:
            data = json.loads(body.decode())
            email = data.get('email', '').strip()

            # Validate email
            if not email or not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email):
                self.send_json_response(400, {'error': 'Invalid email address'})
                return

            # Subscribe to Mailchimp
            success = self.subscribe_mailchimp(email)

            if success:
                self.send_json_response(200, {
                    'success': True,
                    'message': 'Successfully subscribed to Hardware Thinking newsletter!'
                })
            else:
                self.send_json_response(500, {
                    'error': 'Failed to subscribe. Please try again.'
                })

        except Exception as e:
            print(f"Error: {e}")
            self.send_json_response(500, {'error': 'Server error'})

    def subscribe_mailchimp(self, email):
        try:
            url = f'https://{SERVER_PREFIX}.api.mailchimp.com/3.0/lists/{MAILCHIMP_AUDIENCE_ID}/members'
            print(f"[DEBUG] Subscribing {email} to Mailchimp at {url}")

            # Prepare request
            payload = {
                'email_address': email,
                'status': 'subscribed',
                'tags': ['website-subscriber']
            }

            # Basic auth
            auth_string = f'anystring:{MAILCHIMP_API_KEY}'
            auth_bytes = auth_string.encode('ascii')
            auth_b64 = base64.b64encode(auth_bytes).decode('ascii')

            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode('utf-8'),
                headers={
                    'Authorization': f'Basic {auth_b64}',
                    'Content-Type': 'application/json'
                },
                method='POST'
            )

            response = urllib.request.urlopen(req)
            print(f"[DEBUG] Success! Response: {response.status}")
            return True

        except urllib.error.HTTPError as e:
            error_body = e.read().decode()
            print(f"[DEBUG] Mailchimp HTTP error {e.code}: {error_body}")

            if e.code == 400:
                try:
                    error_data = json.loads(error_body)
                    # If member already exists, treat as success
                    if error_data.get('title') == 'Member Exists':
                        print(f"[DEBUG] Member already exists, returning success")
                        return True
                except:
                    pass
            return False
        except Exception as e:
            print(f"[DEBUG] Error: {type(e).__name__}: {e}")
            import traceback
            traceback.print_exc()
            return False

    def send_json_response(self, status_code, data):
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

    def end_headers(self):
        # CORS headers
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def log_message(self, format, *args):
        # Log messages
        print(format % args)


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8000))
    server = HTTPServer(('localhost', port), WebHandler)
    print(f'Server running on http://localhost:{port}')
    print(f'Serving files from {PROJECT_DIR}')
    server.serve_forever()
