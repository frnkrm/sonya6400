"""Lokaler statischer Server und Chromium für die Browserprüfungen."""

import os
import shutil
import unittest
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def choose(page, control_id, value):
    """Use the control a visitor can see, including groups that depend on the bag."""
    select = page.locator(f"select#{control_id}")
    if select.is_visible():
        select.select_option(value)
    else:
        page.locator(f'input[type="radio"][name="{control_id}"][value="{value}"]').check()


class BrowserCase(unittest.TestCase):
    def navigate(self, tab):
        self.page.locator(f'nav [role="tab"][data-t="{tab}"]').click()

    @classmethod
    def setUpClass(cls):
        root = Path(__file__).resolve().parents[1]
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=root))
        Thread(target=server.serve_forever, daemon=True).start()
        cls.addClassCleanup(server.server_close)
        cls.addClassCleanup(server.shutdown)
        cls.url = f"http://127.0.0.1:{server.server_port}/"

        playwright = sync_playwright().start()
        cls.addClassCleanup(playwright.stop)
        cls.browser = playwright.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_PATH") or shutil.which("chromium")
        )
        cls.addClassCleanup(cls.browser.close)
