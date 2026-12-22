"""Small Telegram feedback API. Python 3.12 standard library only."""
import collections
import contextlib
import json
import logging
import os
import sqlite3
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).parent
TOKEN = os.environ['BOT_TOKEN']
ORIGINS = set(os.environ['ALLOWED_ORIGINS'].split(','))
WORKS = json.loads((ROOT / 'works.json').read_text(encoding='utf-8'))
INVITES = json.loads(Path(os.environ['INVITES_FILE']).read_text(encoding='utf-8'))
DB = os.environ['DATABASE_FILE']
lock = threading.Lock()
recent = collections.defaultdict(collections.deque)


@contextlib.contextmanager
def database():
    db = sqlite3.connect(DB, timeout=10)
    db.execute('CREATE TABLE IF NOT EXISTS authors (author TEXT PRIMARY KEY, chat INTEGER NOT NULL)')
    db.execute('CREATE TABLE IF NOT EXISTS state (key TEXT PRIMARY KEY, value INTEGER NOT NULL)')
    try:
        with db:
            yield db
    finally:
        db.close()


def telegram(method, body, timeout=15):
    request = urllib.request.Request(
        'https://api.telegram.org/bot' + TOKEN + '/' + method,
        data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
    # Do not log exceptions containing the request URL: it includes the bot token.
    with urllib.request.urlopen(request, timeout=timeout) as response:
        result = json.load(response)
    if not result.get('ok'):
        raise RuntimeError('Telegram rejected request')
    return result['result']


def polling():
    while True:
        try:
            with database() as db:
                row = db.execute("SELECT value FROM state WHERE key='offset'").fetchone()
            offset = row[0] if row else 0
            updates = telegram('getUpdates', {'offset': offset, 'timeout': 25,
                                              'allowed_updates': ['message']}, timeout=35)
            for update in updates:
                msg = update.get('message', {})
                words = msg.get('text', '').split()
                # Only private chats, and only unguessable invitations issued by the administrator.
                if words and words[0].split('@')[0] == '/start' and msg.get('chat', {}).get('type') == 'private':
                    author = INVITES.get(words[1]) if len(words) == 2 else None
                    chat = msg['chat']['id']
                    if author:
                        with database() as db:
                            existing = db.execute('SELECT chat FROM authors WHERE author=?', (author,)).fetchone()
                            if not existing:
                                db.execute('INSERT INTO authors VALUES (?, ?)', (author, chat))
                        text = ('Telegram подключён. Отклики к вашим работам будут приходить сюда.'
                                if not existing or existing[0] == chat else
                                'Эта ссылка уже использована. Обратитесь к организатору выставки.')
                    else:
                        text = 'Для подключения откликов откройте персональную ссылку от организатора выставки.'
                    telegram('sendMessage', {'chat_id': chat, 'text': text})
                with database() as db:
                    db.execute("INSERT OR REPLACE INTO state VALUES ('offset', ?)", (update['update_id'] + 1,))
        except Exception as error:
            logging.warning('Telegram polling failed (%s, status=%s)', type(error).__name__, getattr(error, 'code', 'n/a'))
            time.sleep(60 if getattr(error, 'code', None) == 409 else 5)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def reply(self, status, body):
        data = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        origin = self.headers.get('Origin')
        if origin in ORIGINS:
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Vary', 'Origin')
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == '/health':
            self.reply(200, {'ok': True})
        else:
            self.reply(404, {'error': 'Not found'})

    def do_OPTIONS(self):
        if self.headers.get('Origin') not in ORIGINS or self.path != '/api/wishes':
            return self.reply(403, {'error': 'Forbidden'})
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', self.headers['Origin'])
        self.send_header('Vary', 'Origin')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_POST(self):
        if self.path != '/api/wishes':
            return self.reply(404, {'error': 'Not found'})
        if self.headers.get('Origin') not in ORIGINS:
            return self.reply(403, {'error': 'Forbidden'})
        if self.headers.get('Content-Type', '').split(';')[0] != 'application/json':
            return self.reply(415, {'error': 'Expected JSON'})
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 10000:
                return self.reply(413, {'error': 'Сообщение слишком большое.'})
            self.connection.settimeout(10)
            body = json.loads(self.rfile.read(size))
            work_id, message = body.get('workId'), body.get('message')
            if not isinstance(work_id, str) or not isinstance(message, str):
                raise ValueError()
            message = message.strip()
            if work_id not in WORKS or not 3 <= len(message) <= 1000:
                raise ValueError()
        except (ValueError, AttributeError, OSError):
            return self.reply(400, {'error': 'Напишите отклик от 3 до 1000 символов.'})
        work = WORKS[work_id]
        with database() as db:
            author = db.execute('SELECT chat FROM authors WHERE author=?', (work['author'],)).fetchone()
        if not author:
            return self.reply(409, {'error': 'Автор ещё не подключил Telegram. Попробуйте позже.'})
        # A global limit works even when a reverse proxy does not provide a trusted client IP.
        now = time.monotonic()
        with lock:
            for key, limit in [('global', 30), (work['author'], 5)]:
                queue = recent[key]
                while queue and queue[0] <= now - 60:
                    queue.popleft()
                if len(queue) >= limit:
                    return self.reply(429, {'error': 'Слишком много откликов. Подождите минуту.'})
            recent['global'].append(now)
            recent[work['author']].append(now)
        text = f"💌 Отклик к работе «{work['title']}»\nАвтор: {work['author']}\n\n{message}"
        try:
            telegram('sendMessage', {'chat_id': author[0], 'text': text})
        except Exception as error:
            logging.warning('Delivery failed (%s)', type(error).__name__)
            return self.reply(502, {'error': 'Не удалось доставить отклик. Попробуйте позже.'})
        self.reply(200, {'ok': True})


if __name__ == '__main__':
    logging.basicConfig(level=logging.INFO)
    with database():
        pass
    # Refuse to compete with an existing webhook or silently disable another service.
    try:
        if telegram('getWebhookInfo', {}).get('url'):
            raise SystemExit('Bot already has a webhook; use a separate bot or remove it deliberately.')
        telegram('getMe', {})
    except Exception as error:
        raise SystemExit('Telegram startup check failed (' + type(error).__name__ + ')') from None
    threading.Thread(target=polling, daemon=True).start()
    ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('PORT', '8787'))), Handler).serve_forever()
