"""PWA-Regressionsprüfung mit echtem Chromium und einem wechselnden lokalen Deploy."""
import functools
import os
import re
import shutil
import socket
import subprocess
import tempfile
import threading
import unittest
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

from browser_case import choose

ROOT = Path(__file__).resolve().parents[1]
RELEASE = re.search(r'const VERSION = "([^"]+)"', (ROOT / "sw.js").read_text())[1]
# Diese Revision enthält den tatsächlich veröffentlichten v3-Client.
V3 = "678e440489266b9fb514d9688f4d0f66c5a5543e"
V4 = "1aa7cd744d18c9460127836e7d678ce6670a92ee"
V5 = "3449a1f2819b8b1b97279861746efd06050038bf"
V6 = "5dc338e8f7a0cafb90ef61425ff5d0590369dece"
V7 = "ca5aac4c0656b24458b711f2613e612b7e9165e3"
V8 = "fa280c7b26e106c0f5b77591ac4a32f694f13316"
V10 = "3d89c7285e766d092539a01ed93ab20ba4ddf41a"
V11 = "8695e2230b308ee57f7568964eb1b64aa8646630"
V12 = "66724917d205f1fb9574835feed96cf32b3ae6f3"
V13 = "f9b43efed486e8b576c8db4819d9255ccae90830"
V14 = "25a5594e375894191ae4f7c69388ac293b643008"
V15 = "a009bc444d983ce5e47d927804f0ac6f24a821b1"
V16 = "14bc1cef00ef96e9a4ddd1ffbf8b6018f9a34a78"


class Deploy(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path).path
        asset = path.lstrip("/") or "index.html"
        if self.server.offline:
            self.connection.shutdown(socket.SHUT_RDWR)
            return
        if path == self.server.failure:
            self.send_error(500)
            return
        if path == self.server.wrong_html:
            data = b"<html><title>Andere Seite</title></html>"
        elif self.server.legacy:
            if asset not in self.server.old_files:
                self.send_error(404)
                return
            data = self.server.old_files[asset]
        else:
            return super().do_GET()
        self.send_response(200)
        self.send_header("Content-Type", "text/html" if path == self.server.wrong_html else self.guess_type(asset))
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError):
            pass  # Chromium bricht weitere Transfers nach einem Installationsfehler ab.

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *_args):
        pass


class OfflineAndUpdate(unittest.TestCase):
    def setUp(self):
        self.profile = tempfile.TemporaryDirectory()
        self.addCleanup(self.profile.cleanup)
        handler = functools.partial(Deploy, directory=ROOT)
        self.http = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.http.offline = self.http.legacy = False
        self.http.failure = self.http.wrong_html = None
        thread = threading.Thread(target=self.http.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(self.http.server_close)
        self.addCleanup(self.http.shutdown)
        self.url = f"http://127.0.0.1:{self.http.server_port}/"
        self.playwright = sync_playwright().start()
        self.addCleanup(self.playwright.stop)
        self.context = self.playwright.chromium.launch_persistent_context(
            self.profile.name,
            executable_path=os.environ.get("CHROMIUM_PATH") or shutil.which("chromium"),
        )
        self.addCleanup(self.context.close)
        self.tab = self.context.pages[0]

    def open_app(self):
        self.tab.goto(self.url + "#s=portrait.tag.steh.bokeh.tam")
        self.tab.wait_for_function("!!navigator.serviceWorker.controller")
        expect(self.tab.locator("#hud")).not_to_be_empty()

    def test_app_entry_survives_other_pages_and_http_errors(self):
        self.open_app()
        other = self.context.new_page()
        self.assertEqual(other.goto(self.url + "gibt-es-nicht").status, 404)
        self.assertTrue(other.goto(self.url + "robots.txt").ok)
        self.http.failure = "/index.html"
        self.assertEqual(other.goto(self.url + "index.html").status, 500)
        self.http.failure = None
        self.http.wrong_html = "/"
        self.assertTrue(other.goto(self.url).ok)
        expect(other.locator("#hud")).not_to_be_empty()
        self.http.offline = True
        response = self.tab.reload()
        self.assertTrue(response.ok and response.from_service_worker)
        expect(self.tab.locator("#steps li").first).to_be_visible()
        cached = self.tab.evaluate("""async () => {
            const cache = await caches.open((await caches.keys()).find(k => k.startsWith('a6400:')));
            return (await cache.keys()).map(r => new URL(r.url).pathname);
        }""")
        for src in self.tab.locator('script[src], link[rel=stylesheet]').evaluate_all(
            "els => els.map(el => new URL(el.src || el.href).pathname)"
        ):
            self.assertIn(src, cached)
        self.tab.evaluate("async () => Promise.all((await caches.keys()).map(k => caches.delete(k)))")
        self.assertEqual(self.tab.reload().status, 503)

    def serve_previous_app(self, commit):
        names = subprocess.check_output(
            ["git", "ls-tree", "--name-only", commit], cwd=ROOT, text=True
        ).splitlines()
        self.http.old_files = {
            name: subprocess.check_output(["git", "show", f"{commit}:{name}"], cwd=ROOT)
            for name in names if name.endswith((".html", ".js", ".mjs", ".css", ".webmanifest", ".png", ".txt", ".xml"))
        }
        self.http.legacy = True

    def wait_for_failed_update(self):
        self.tab.evaluate("""async () => {
            const reg = await navigator.serviceWorker.ready;
            const outcome = new Promise((resolve, reject) => {
                const timeout = setTimeout(() => reject(new Error('Fehlerhafter Worker blieb aktiv')), 15000);
                reg.addEventListener('updatefound', () => {
                    const candidate = reg.installing;
                    candidate.addEventListener('statechange', () => {
                        if (candidate.state === 'redundant') {
                            clearTimeout(timeout);
                            resolve();
                        }
                    });
                }, {once:true});
            });
            await reg.update();
            await outcome;
        }""")

    def wait_for_controller_change(self):
        self.tab.evaluate("""async () => {
            const reg = await navigator.serviceWorker.ready;
            const switched = new Promise((resolve, reject) => {
                const timeout = setTimeout(() => reject(new Error("Workerwechsel ausgeblieben")), 15000);
                navigator.serviceWorker.addEventListener("controllerchange", () => {
                    clearTimeout(timeout);
                    resolve();
                }, {once: true});
            });
            await reg.update();
            await switched;
        }""")

    def check_offline_slot_upgrade(self, commit, version, previous_tab):
        self.serve_previous_app(commit)
        self.tab.goto(self.url)
        self.tab.wait_for_function("!!navigator.serviceWorker.controller")
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", version)
        self.tab.locator('nav [data-t="t2"]').click()
        self.tab.locator('[data-k="ck0_0"]').check()
        self.tab.locator(f'nav [data-t="{previous_tab}"]').click()
        self.http.legacy = False
        self.tab.evaluate("navigator.serviceWorker.ready.then(reg => reg.update()).then(() => true)")
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", RELEASE)
        self.http.offline = True
        self.assertTrue(self.tab.reload().from_service_worker)
        expect(self.tab.locator("#slot-picker")).to_be_visible()
        expect(self.tab.locator("#slot-picker [data-slot]")).to_have_count(3)
        self.assertEqual(self.tab.evaluate("localStorage.getItem('ck0_0')"), "1")
        self.tab.locator('#slot-picker [data-slot="1"]').click()
        expect(self.tab.locator("#slot-detail")).to_be_visible()
        expect(self.tab.locator("#slot-status")).to_have_text("Einmal einrichten")

    def test_v12_checklist_migrates_to_offline_slot_selection(self):
        self.check_offline_slot_upgrade(V12, "v12", "t2")

    def test_v13_schnellfoto_migrates_to_offline_slot_selection(self):
        self.check_offline_slot_upgrade(V13, "v13", "t6")

    def test_v14_schnellfoto_migrates_to_offline_slot_selection(self):
        self.check_offline_slot_upgrade(V14, "v14", "t6")

    def test_v15_partial_update_preserves_active_portrait_and_installed_snapshot(self):
        self.serve_previous_app(V15)
        page = self.tab
        page.goto(self.url)
        page.wait_for_function("!!navigator.serviceWorker.controller")
        page.locator('#slot-picker [data-slot="M4"]').click()
        page.locator("#slot-setup > summary").click()
        page.locator("#slot-confirm").click()
        card_profile = page.evaluate("localStorage.getItem('slot.baseline.M4')")
        page.locator("#slot-back").click()
        page.locator('#slot-picker [data-slot="2"]').click()
        expect(page.locator("#slot-title")).to_contain_text("Porträt")
        page.locator("#slot-setup > summary").click()
        page.locator("#slot-confirm").click()
        snapshot = page.evaluate("localStorage.getItem('slot.baseline.2')")
        self.assertTrue(snapshot)
        self.assertEqual(page.evaluate("location.hash"), "")
        self.assertEqual(page.evaluate("history.state.slotView.id"), "2")
        self.http.legacy = False
        self.http.failure = "/slot-ui.js"
        self.wait_for_failed_update()
        expect(page.locator('meta[name=app-release]')).to_have_attribute("content", "v15")
        self.http.offline = True
        self.assertTrue(page.reload().from_service_worker)
        expect(page.locator("#slot-title")).to_contain_text("Porträt")
        expect(page.locator("#slot-status")).to_have_text("Bereit zum Fotografieren")
        self.assertEqual(page.evaluate("localStorage.getItem('slot.baseline.2')"), snapshot)

        self.http.offline = False
        self.http.failure = None
        self.wait_for_controller_change()
        self.http.offline = True
        self.assertTrue(page.reload().from_service_worker)
        expect(page.locator('meta[name=app-release]')).to_have_attribute("content", RELEASE)
        expect(page.locator("#slot-title")).to_contain_text("Porträt")
        self.assertEqual(page.evaluate("localStorage.getItem('slot.baseline.2')"), snapshot)
        page.locator("#slot-back").click()
        page.locator('#slot-picker [data-slot="2"]').click()
        expect(page.locator("#slot-title")).to_contain_text("Schnelle Bewegung")
        expect(page.locator("#slot-status")).not_to_have_text("Nach dem Abruf bereit")
        page.locator("#slot-setup > summary").click()
        comparison = page.locator("#slot-settings")
        for label in ("Früher gleich", "Abweichend", "Offen"):
            expect(comparison).to_contain_text(label)
        page.locator("#slot-back").click()
        page.locator("#slot-archive > summary").click()
        page.locator('[data-archive-slot="M4"]').click()
        expect(page.locator("#slot-title")).to_contain_text("Sport")
        expect(page.locator("#slot-status")).to_have_text("Am Display prüfen")
        page.locator("#slot-setup > summary").click()
        page.locator("#slot-card-confirm").click()
        expect(page.locator("#slot-status")).to_have_text("Nach dem Abruf bereit")
        page.locator("#slot-back").click()
        if not page.locator("#slot-card-switch").is_visible():
            page.locator("#slot-archive > summary").click()
        page.locator("#slot-card-switch").click()
        page.locator('[data-archive-slot="M4"]').click()
        expect(page.locator("#slot-status")).to_have_text("Am Display prüfen")
        self.assertEqual(page.evaluate("localStorage.getItem('slot.baseline.M4')"), card_profile)
        direct = self.context.new_page()
        self.assertTrue(direct.goto(self.url + "#tipps/nebel-schnee").from_service_worker)
        expect(direct.locator("#t4")).to_be_visible()
        expect(direct.locator("#t4")).to_contain_text("Nebel")

    def test_v16_upgrade_recovers_from_missing_module_and_retains_open_variant(self):
        self.serve_previous_app(V16)
        page = self.tab
        page.goto(self.url)
        page.wait_for_function("!!navigator.serviceWorker.controller")
        expect(page.locator('meta[name=app-release]')).to_have_attribute("content", "v16")
        page.locator('#slot-picker [data-slot="2"]').click()
        page.locator("#slot-setup > summary").click()
        page.locator("#slot-confirm").click()
        page.locator('input[name="variant"][value="faster"]').check()
        expect(page.locator("#slot-steps li")).to_have_count(1)
        snapshot = page.evaluate("localStorage.getItem('slot.v2.baseline.action')")
        self.assertTrue(snapshot)
        self.assertEqual(page.evaluate("location.hash"), "")

        self.http.legacy = False
        self.http.failure = "/ui-controls.js"
        self.wait_for_failed_update()
        self.http.offline = True
        self.assertTrue(page.reload().from_service_worker)
        expect(page.locator('meta[name=app-release]')).to_have_attribute("content", "v16")
        expect(page.locator('input[name="variant"][value="faster"]')).to_be_checked()
        expect(page.locator("#slot-steps")).to_contain_text("1/2000")

        self.http.offline = False
        self.http.failure = None
        self.wait_for_controller_change()
        self.http.offline = True
        self.assertTrue(page.reload().from_service_worker)
        expect(page.locator('meta[name=app-release]')).to_have_attribute("content", RELEASE)
        expect(page.get_by_role("tab", selected=True)).to_have_attribute("data-t", "t2")
        expect(page.locator('input[name="variant"][value="faster"]')).to_be_checked()
        expect(page.locator("#slot-steps")).to_contain_text("1/2000")
        self.assertEqual(page.evaluate("localStorage.getItem('slot.v2.baseline.action')"), snapshot)
        page.locator('input[name="variant"][value="base"]').check()
        expect(page.locator("#slot-status")).to_have_text("Nach dem Abruf bereit")
        direct = self.context.new_page()
        self.assertTrue(direct.goto(self.url + "#kompass").from_service_worker)
        expect(direct.get_by_role("tab", selected=True)).to_have_attribute("data-t", "t1")

    def test_v4_client_upgrades_to_offline_transfer_view(self):
        self.serve_previous_app(V4)
        self.open_app()
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", "v4")
        self.assertEqual(self.tab.locator("#transfer-panel").count(), 0)
        self.http.legacy = False
        self.tab.evaluate("navigator.serviceWorker.ready.then(reg => reg.update()).then(() => true)")
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", RELEASE)
        self.http.offline = True
        self.assertTrue(self.tab.reload().from_service_worker)
        self.tab.locator("#transfer-panel > summary").click()
        self.tab.locator("#transfer-read").click()
        expect(self.tab.locator("#transfer-status")).to_contain_text("Simulation")

    def test_v5_client_upgrades_to_offline_iso_test(self):
        self.serve_previous_app(V5)
        self.open_app()
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", "v5")
        self.assertEqual(self.tab.locator("#transfer-iso").count(), 0)
        self.http.legacy = False
        self.tab.evaluate("navigator.serviceWorker.ready.then(reg => reg.update()).then(() => true)")
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", RELEASE)
        self.http.offline = True
        self.assertTrue(self.tab.reload().from_service_worker)
        self.tab.locator("#transfer-panel > summary").click()
        self.tab.locator("#transfer-read").click()
        self.tab.get_by_role("button", name="Nur ISO übertragen").click()
        expect(self.tab.locator("#transfer-status")).to_contain_text("Simulation · ISO-Einzeltest · Bestätigt")

    def test_v6_client_updates_with_local_windows_action(self):
        self.serve_previous_app(V6)
        self.open_app()
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", "v6")
        self.assertEqual(self.tab.locator("#transfer-windows").count(), 0)
        self.http.legacy = False
        self.tab.evaluate("navigator.serviceWorker.ready.then(reg => reg.update()).then(() => true)")
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", RELEASE)
        self.http.offline = True
        self.assertTrue(self.tab.reload().from_service_worker)
        self.tab.locator("#transfer-panel > summary").click()
        expect(self.tab.locator("#transfer-windows")).to_have_count(1)
        expect(self.tab.locator("#transfer-windows")).to_be_hidden()
        self.tab.locator("#transfer-read").click()
        expect(self.tab.locator("#transfer-status")).to_contain_text("Simulation")

    def test_v7_client_updates_windows_iso_display(self):
        self.serve_previous_app(V7)
        self.open_app()
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", "v7")
        self.http.legacy = False
        self.tab.evaluate("navigator.serviceWorker.ready.then(reg => reg.update()).then(() => true)")
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", RELEASE)
        self.tab.route("**/api/session", lambda route: route.fulfill(json={"token": "fixture", "windowsIso": True}))
        self.tab.route("**/api/windows-iso", lambda route: route.fulfill(
            json={"model": "ILCE-6400", "iso": None, "rawIso": "0xCAFE1234"}
        ))
        self.tab.locator("#transfer-panel > summary").click()
        choose(self.tab, "transfer-source", "usb")
        self.tab.locator("#transfer-windows").click()
        expect(self.tab.locator("#transfer-status")).to_contain_text("Kamera hat geantwortet")
        expect(self.tab.locator("#transfer-status")).to_contain_text("0xCAFE1234")
        expect(self.tab.locator("#transfer-apply")).to_be_disabled()

    def test_v8_client_updates_to_explicit_windows_step(self):
        self.serve_previous_app(V8)
        self.open_app()
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", "v8")
        self.assertEqual(self.tab.locator("#transfer-windows-step").count(), 0)
        self.http.legacy = False
        self.tab.evaluate("navigator.serviceWorker.ready.then(reg => reg.update()).then(() => true)")
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", RELEASE)
        self.tab.route("**/api/session", lambda route: route.fulfill(json={"token": "fixture", "windowsIso": True}))
        self.tab.route("**/api/windows-iso", lambda route: route.fulfill(
            json={"model": "ILCE-6400", "iso": 400}
        ))
        self.tab.locator("#transfer-panel > summary").click()
        choose(self.tab, "transfer-source", "usb")
        self.tab.locator("#transfer-windows").click()
        expect(self.tab.locator("#transfer-status")).to_contain_text("ILCE-6400 · ISO 400")
        expect(self.tab.locator("#transfer-native-help")).to_contain_text("M und feste ISO 400")
        expect(self.tab.locator("#transfer-windows-step")).to_be_visible()
        expect(self.tab.locator("#transfer-windows-step")).to_be_disabled()

    def test_v10_client_updates_to_windows_exposure_selector(self):
        self.serve_previous_app(V10)
        self.open_app()
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", "v10")
        self.assertEqual(self.tab.locator("#transfer-test").count(), 0)
        self.http.legacy = False
        self.tab.evaluate("navigator.serviceWorker.ready.then(reg => reg.update()).then(() => true)")
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", RELEASE)
        self.tab.route("**/api/session", lambda route: route.fulfill(
            json={"token": "fixture", "windowsIso": True, "windowsExposure": True}
        ))
        self.tab.route("**/api/windows-aperture", lambda route: route.fulfill(
            json={"model": "ILCE-6400", "field": "aperture", "value": 800, "stepBlock": "access"}
        ))
        self.tab.locator("#transfer-panel > summary").click()
        choose(self.tab, "transfer-source", "usb")
        choose(self.tab, "transfer-test", "aperture")
        self.tab.get_by_role("button", name="Blende über Windows lesen").click()
        expect(self.tab.locator("#transfer-status")).to_contain_text("Blende f/8")
        expect(self.tab.locator("#transfer-windows-step")).to_be_disabled()

    def test_v11_client_updates_to_native_windows_profile(self):
        self.serve_previous_app(V11)
        self.open_app()
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", "v11")
        self.http.legacy = False
        self.tab.evaluate("navigator.serviceWorker.ready.then(reg => reg.update()).then(() => true)")
        expect(self.tab.locator("meta[name=app-release]")).to_have_attribute("content", RELEASE)
        self.tab.route("**/api/session", lambda route: route.fulfill(
            json={"token": "fixture", "windowsProfile": True, "windowsIso": True, "windowsExposure": True}
        ))
        self.tab.locator("#transfer-panel > summary").click()
        choose(self.tab, "transfer-source", "usb")
        expect(self.tab.get_by_role("button", name="Windows-Istwerte lesen")).to_be_visible()
        expect(self.tab.get_by_role("button", name="Einstellungen übertragen")).to_be_disabled()

    def test_failed_update_and_upgrade_of_existing_tab_and_installed_app(self):
        self.serve_previous_app(V3)
        self.open_app()
        self.tab.evaluate("localStorage.setItem('ck0_0','1')")
        self.tab.evaluate("""async () => {
            await caches.open('andere-app');
            const shared = await caches.open('a6400-v2');
            await shared.put('index.html', new Response('alt'));
            await shared.put('/andere/index.html', new Response('separater Scope'));
        }""")
        cdp = self.context.new_cdp_session(self.tab)
        cdp.send("PWA.install", {"manifestId": self.url, "installUrlOrBundleUrl": self.url})
        with self.context.expect_page() as new_page:
            cdp.send("PWA.launch", {"manifestId": self.url})
        installed = new_page.value
        installed.wait_for_function("!!navigator.serviceWorker.controller")
        self.assertIsNone(installed.query_selector('meta[name=app-release]'))

        # Ein fehlendes Modul muss die Installation verwerfen. v3 bleibt aktiv.
        self.http.legacy = False
        self.http.failure = "/guide.css"
        self.wait_for_failed_update()
        self.assertIsNone(self.tab.query_selector('meta[name=app-release]'))
        caches = self.tab.evaluate("caches.keys()")
        self.assertIn("a6400-v3", caches)
        self.tab.wait_for_function("""async () =>
            !(await caches.keys()).some(name => name.startsWith('a6400:'))
        """)

        self.http.failure = None
        self.tab.evaluate("navigator.serviceWorker.ready.then(r => r.update()).then(() => true)")
        for client in (self.tab, installed):
            expect(client.locator('meta[name=app-release]')).to_have_attribute("content", RELEASE)
            expect(client.locator("#hud")).not_to_be_empty()
            self.assertEqual(client.evaluate("localStorage.getItem('ck0_0')"), "1")
        self.assertTrue(self.tab.url.endswith("#s=portrait.tag.steh.bokeh.tam"), self.tab.url)
        caches = self.tab.evaluate("caches.keys()")
        self.assertIn("andere-app", caches)
        self.assertNotIn("a6400-v3", caches)
        self.assertEqual(self.tab.evaluate("""async () =>
            (await (await caches.open('a6400-v2')).keys()).map(r => new URL(r.url).pathname)
        """), ["/andere/index.html"])
        self.http.offline = True
        installed.locator('nav [data-t="t2"]').click()
        self.assertTrue(installed.reload().from_service_worker)
        installed.locator('#slot-picker [data-slot="3"]').click()
        expect(installed.locator("#slot-status")).to_have_text("Einmal einrichten")


if __name__ == "__main__":
    unittest.main(verbosity=2)
