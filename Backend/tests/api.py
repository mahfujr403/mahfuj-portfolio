"""Load the API with a temporary database and call it without a network.

The real database is PostgreSQL. These tests use SQLite, so PostgreSQL list and
JSON columns are stored as plain JSON here.
"""

import asyncio
import json
import logging
import os
import tempfile
from types import SimpleNamespace

from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.ext.compiler import compiles

logging.disable(logging.INFO)  # Keep the test output short.

_FOLDER = tempfile.TemporaryDirectory(prefix="portfolio-tests-")

# Never read from the developer's own shell or .env file.
os.environ["PYTHON_DOTENV_DISABLED"] = "1"
os.environ["DATABASE_URL"] = "sqlite:///" + os.path.join(_FOLDER.name, "test.db")
os.environ["ADMIN_TOKEN"] = "only-for-tests"


@compiles(ARRAY, "sqlite")
@compiles(JSONB, "sqlite")
def _as_json(_type, _compiler, **_kwargs):
    return "JSON"


from app.database import SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from db import models  # noqa: E402


def fresh_database():
    models.Base.metadata.drop_all(engine)
    models.Base.metadata.create_all(engine)
    app.state.limiter.reset()


def call(method, path, body=None, content_type="application/json"):
    """Send one request. Return status, headers, text and data (parsed JSON)."""
    path, _, query = path.partition("?")
    content = b"" if body is None else json.dumps(body).encode()
    headers = [(b"content-length", str(len(content)).encode())]
    if content_type:
        headers.append((b"content-type", content_type.encode()))
    scope = {
        "type": "http", "asgi": {"version": "3.0"}, "http_version": "1.1", "scheme": "http",
        "method": method, "path": path, "raw_path": path.encode(), "root_path": "",
        "query_string": query.encode(), "client": ("127.0.0.1", 1), "server": ("test", 80),
        "headers": headers,
    }
    sent = []

    async def run():
        waiting = [{"type": "http.request", "body": content, "more_body": False}]
        finished = asyncio.Event()

        async def receive():
            if waiting:
                return waiting.pop()
            await finished.wait()
            return {"type": "http.disconnect"}

        async def send(message):
            sent.append(message)
            if message["type"] == "http.response.body" and not message.get("more_body"):
                finished.set()

        try:
            await app(scope, receive, send)
        except Exception:
            # The server has already answered 500. The error itself is for its log.
            if not sent:
                raise

    asyncio.run(run())
    text = b"".join(m.get("body", b"") for m in sent[1:]).decode()
    try:
        data = json.loads(text)
    except ValueError:
        data = None
    headers = {k.decode().lower(): v.decode() for k, v in sent[0]["headers"]}
    return SimpleNamespace(status=sent[0]["status"], headers=headers, text=text, data=data)


__all__ = ["SessionLocal", "app", "call", "fresh_database", "models"]
