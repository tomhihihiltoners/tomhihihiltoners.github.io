import importlib.util
import json
import os
from pathlib import Path
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from unittest.mock import patch


class FeedbackTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        root = Path(cls.temp.name)
        (root / 'invites.json').write_text('{}')
        with patch.dict(os.environ, {'BOT_TOKEN': 'test', 'ALLOWED_ORIGINS': 'https://site.test',
                                    'INVITES_FILE': str(root / 'invites.json'),
                                    'DATABASE_FILE': str(root / 'test.sqlite3')}):
            spec = importlib.util.spec_from_file_location('feedback_server', Path(__file__).with_name('server.py'))
            cls.app = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(cls.app)
        cls.http = cls.app.ThreadingHTTPServer(('127.0.0.1', 0), cls.app.Handler)
        threading.Thread(target=cls.http.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.http.shutdown()
        cls.http.server_close()
        cls.temp.cleanup()

    def setUp(self):
        self.app.recent.clear()
        with self.app.database() as db:
            db.execute('DELETE FROM authors')

    def post(self, payload, origin='https://site.test'):
        request = urllib.request.Request(f'http://127.0.0.1:{self.http.server_port}/api/wishes',
                                         data=json.dumps(payload).encode(),
                                         headers={'Origin': origin, 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            return error.code, json.load(error)

    def connect_author(self):
        with self.app.database() as db:
            db.execute('INSERT INTO authors VALUES (?, ?)', (self.app.WORKS['pulse']['author'], 123))

    def test_unknown_work_and_invalid_body_are_rejected(self):
        for body in [[], {'workId': [], 'message': 'hello'}, {'workId': 'fake', 'message': 'hello'},
                     {'workId': 'pulse', 'message': '  '}, {'workId': 'pulse', 'message': 'x' * 1001}]:
            self.assertEqual(self.post(body)[0], 400)

    def test_unconnected_author_and_wrong_origin(self):
        self.assertEqual(self.post({'workId': 'pulse', 'message': 'hello'})[0], 409)
        self.assertEqual(self.post({'workId': 'pulse', 'message': 'hello'}, 'https://other.test')[0], 403)

    def test_delivery_uses_server_catalog_and_confirms_success(self):
        self.connect_author()
        with patch.object(self.app, 'telegram', return_value={}) as send:
            status, body = self.post({'workId': 'pulse', 'message': '  Красивый свет!  ', 'authorId': 'attacker'})
        self.assertEqual((status, body), (200, {'ok': True}))
        delivered = send.call_args.args[1]
        self.assertEqual(delivered['chat_id'], 123)
        self.assertIn('Пульс большого города', delivered['text'])
        self.assertTrue(delivered['text'].endswith('Красивый свет!'))

    def test_delivery_failure_is_not_reported_as_success(self):
        self.connect_author()
        with patch.object(self.app, 'telegram', side_effect=TimeoutError()):
            self.assertEqual(self.post({'workId': 'pulse', 'message': 'hello'})[0], 502)

    def test_author_rate_limit(self):
        self.connect_author()
        with patch.object(self.app, 'telegram', return_value={}):
            for _ in range(5):
                self.assertEqual(self.post({'workId': 'pulse', 'message': 'hello'})[0], 200)
            self.assertEqual(self.post({'workId': 'pulse', 'message': 'hello'})[0], 429)


if __name__ == '__main__':
    unittest.main()
