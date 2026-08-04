from http import HTTPStatus
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
import hashlib
import hmac
import json
import secrets
import time

HOST = "127.0.0.1"
PORT = 8000
SESSION_TTL = 3600
RESET_TTL = 900
SALT = b"telligent-auth-salt"

USERS = {
    "20231456": {
        "name": "Mr. Emmanuel Dwamena",
        "email": "emmanuel.dwamena@example.com",
        "password_hash": None,
    },
    "admin": {
        "name": "System Administrator",
        "email": "admin@example.com",
        "password_hash": None,
    },
}

SESSIONS = {}
RESET_TOKENS = {}


def hash_password(password: str) -> str:
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), SALT, 120_000)
    return digest.hex()


def verify_password(password: str, password_hash: str) -> bool:
    if not password_hash:
        return False
    return hmac.compare_digest(hash_password(password), password_hash)


def initialize_users() -> None:
    if USERS["20231456"]["password_hash"] is None:
        USERS["20231456"]["password_hash"] = hash_password("Student@123")
    if USERS["admin"]["password_hash"] is None:
        USERS["admin"]["password_hash"] = hash_password("Admin@123")


def parse_json_body(handler: SimpleHTTPRequestHandler) -> dict:
    length = int(handler.headers.get("Content-Length", 0))
    raw = handler.rfile.read(length) if length else b""
    try:
        return json.loads(raw.decode("utf-8")) if raw else {}
    except json.JSONDecodeError:
        return {}


def make_json_response(handler: SimpleHTTPRequestHandler, payload: dict, status: int = HTTPStatus.OK) -> None:
    body = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def set_cookie(handler: SimpleHTTPRequestHandler, name: str, value: str, max_age: int | None = None) -> None:
    cookie = SimpleCookie()
    cookie[name] = value
    cookie[name]["path"] = "/"
    cookie[name]["httponly"] = True
    if max_age is not None:
        cookie[name]["max-age"] = str(max_age)
    handler.send_header("Set-Cookie", cookie.output(header=""))


def delete_cookie(handler: SimpleHTTPRequestHandler, name: str) -> None:
    cookie = SimpleCookie()
    cookie[name] = ""
    cookie[name]["path"] = "/"
    cookie[name]["max-age"] = "0"
    cookie[name]["expires"] = "Thu, 01 Jan 1970 00:00:00 GMT"
    handler.send_header("Set-Cookie", cookie.output(header=""))


def get_cookie(handler: SimpleHTTPRequestHandler, name: str) -> str | None:
    header = handler.headers.get("Cookie")
    if not header:
        return None
    cookie = SimpleCookie()
    cookie.load(header)
    return cookie.get(name).value if name in cookie else None


def current_session_user(handler: SimpleHTTPRequestHandler) -> dict | None:
    session_id = get_cookie(handler, "SESSION_ID")
    if not session_id:
        return None
    session = SESSIONS.get(session_id)
    if not session or session["expires"] < time.time():
        SESSIONS.pop(session_id, None)
        return None
    session["expires"] = time.time() + SESSION_TTL
    user_id = session["user_id"]
    user = USERS.get(user_id)
    if not user:
        return None
    return {"id": user_id, "name": user["name"], "email": user["email"]}


class AuthHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, directory: str | Path = None, **kwargs):
        super().__init__(*args, directory=str(directory or Path.cwd()), **kwargs)

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/":
            self.send_response(HTTPStatus.FOUND)
            self.send_header("Location", "/Index Recreation.html")
            self.end_headers()
            return

        if path == "/api/session":
            user = current_session_user(self)
            if not user:
                self.send_error(HTTPStatus.UNAUTHORIZED, "Authentication required")
                return
            make_json_response(self, {"authenticated": True, "user": user})
            return

        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        payload = parse_json_body(self)

        if path == "/api/login":
            return self.handle_login(payload)
        if path == "/api/logout":
            return self.handle_logout()
        if path == "/api/password-reset-request":
            return self.handle_password_reset_request(payload)
        if path == "/api/password-reset":
            return self.handle_password_reset(payload)

        self.send_error(HTTPStatus.NOT_FOUND, "Endpoint not found")

    def handle_login(self, payload: dict) -> None:
        user_id = str(payload.get("userId", "")).strip()
        password = str(payload.get("password", ""))

        if not user_id or not password:
            make_json_response(self, {"message": "User ID and password are required."}, HTTPStatus.BAD_REQUEST)
            return

        user = USERS.get(user_id)
        if not user or not verify_password(password, user.get("password_hash", "")):
            make_json_response(self, {"message": "Invalid User ID or password."}, HTTPStatus.UNAUTHORIZED)
            return

        session_id = secrets.token_urlsafe(32)
        SESSIONS[session_id] = {"user_id": user_id, "expires": time.time() + SESSION_TTL}
        self.send_response(HTTPStatus.OK)
        set_cookie(self, "SESSION_ID", session_id, max_age=SESSION_TTL)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.end_headers()
        self.wfile.write(json.dumps({"message": "Login successful.", "redirect": "Switchboard recreation.html"}).encode("utf-8"))

    def handle_logout(self) -> None:
        delete_cookie(self, "SESSION_ID")
        make_json_response(self, {"message": "Logged out."})

    def handle_password_reset_request(self, payload: dict) -> None:
        user_id = str(payload.get("userId", "")).strip()
        email = str(payload.get("email", "")).strip().lower()

        if not user_id or not email:
            make_json_response(self, {"message": "Student ID and email are required."}, HTTPStatus.BAD_REQUEST)
            return

        user = USERS.get(user_id)
        if not user or user.get("email", "").lower() != email:
            make_json_response(self, {"message": "No account matches the provided Student ID and email."}, HTTPStatus.NOT_FOUND)
            return

        token = secrets.token_urlsafe(28)
        RESET_TOKENS[token] = {"user_id": user_id, "expires": time.time() + RESET_TTL}
        reset_link = f"http://{HOST}:{PORT}/Recover Password.html?resetToken={token}"
        make_json_response(self, {
            "message": "Password reset token generated.",
            "resetLink": reset_link,
            "expiresInSeconds": RESET_TTL,
        })

    def handle_password_reset(self, payload: dict) -> None:
        token = str(payload.get("token", "")).strip()
        new_password = str(payload.get("newPassword", ""))

        if not token or not new_password:
            make_json_response(self, {"message": "Reset token and new password are required."}, HTTPStatus.BAD_REQUEST)
            return

        if len(new_password) < 8:
            make_json_response(self, {"message": "Password must be at least 8 characters long."}, HTTPStatus.BAD_REQUEST)
            return

        reset_record = RESET_TOKENS.get(token)
        if not reset_record or reset_record["expires"] < time.time():
            RESET_TOKENS.pop(token, None)
            make_json_response(self, {"message": "Reset token is invalid or has expired."}, HTTPStatus.UNAUTHORIZED)
            return

        user_id = reset_record["user_id"]
        user = USERS.get(user_id)
        if not user:
            make_json_response(self, {"message": "Associated account no longer exists."}, HTTPStatus.NOT_FOUND)
            return

        user["password_hash"] = hash_password(new_password)
        RESET_TOKENS.pop(token, None)
        make_json_response(self, {"message": "Password has been reset successfully."})


def serve() -> None:
    initialize_users()
    handler = lambda *args, directory=Path.cwd(), **kwargs: AuthHandler(*args, directory=directory, **kwargs)
    with ThreadingHTTPServer((HOST, PORT), handler) as httpd:
        print(f"Serving authentication stub at http://{HOST}:{PORT}/")
        print("Use the following credentials to log in:")
        print("  Student ID: 20231456   Password: Student@123")
        print("  Admin ID: admin         Password: Admin@123")
        httpd.serve_forever()


if __name__ == "__main__":
    serve()
