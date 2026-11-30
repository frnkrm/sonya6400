"""Integrierte Abläufe vom Kompass über Speicherplätze bis zur Offline-PNG."""
from pathlib import Path
import json
import struct
import unittest
from playwright.sync_api import expect
from browser_case import BrowserCase


class CompassFlow(BrowserCase):
    def setUp(self):
        self.context = self.browser.new_context(viewport={"width": 360, "height": 740})
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda err: self.errors.append(str(err)))

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def test_all_seven_slots_fit_a_small_screen_and_work_offline(self):
        page = self.page
        page.set_viewport_size({"width": 320, "height": 640})
        page.goto(self.url)
        picker = page.locator("#slot-picker")
        expect(picker).to_be_visible()
        choices = picker.locator("[data-slot]")
        self.assertEqual(choices.evaluate_all("nodes => nodes.map(n => n.dataset.slot)"),
                         ["1", "2", "3", "M1", "M2", "M3", "M4"])
        expect(page.locator("#slot-detail")).to_be_hidden()
        page.wait_for_function("!!navigator.serviceWorker.controller")
        self.context.set_offline(True)
        self.assertTrue(page.reload().from_service_worker)
        for choice in choices.all():
            with self.subTest(slot=choice.get_attribute("data-slot")):
                bounds = choice.bounding_box()
                self.assertGreaterEqual(bounds["width"], 44)
                self.assertGreaterEqual(bounds["height"], 44)
                choice.focus()
                choice.press("Enter")
                expect(page.locator("#slot-detail")).to_be_visible()
                expect(page.locator("#slot-status")).not_to_be_empty()
                self.assertLessEqual(page.locator("#slot-fields select:visible").count(), 3)
                self.assertTrue(page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
                back = page.locator("#slot-back")
                back.focus()
                back.press("Enter")
                expect(choice).to_be_focused()

    def test_confirmed_landscape_only_shows_the_changed_aperture(self):
        page = self.page
        page.goto(self.url)
        page.locator('#slot-picker [data-slot="M3"]').click()
        confirmation = page.locator("#slot-confirm")
        status = page.locator("#slot-status")
        unknown = status.inner_text()
        if not confirmation.is_visible():
            page.locator("#slot-setup > summary").click()
        expect(page.locator("#slot-settings")).to_contain_text("f/8")
        confirmation.click()
        expect(status).to_be_focused()
        expect(status).not_to_have_text(unknown)
        ready = status.inner_text()
        steps = page.locator("#slot-steps li")
        expect(steps).to_have_count(0)
        depth = page.locator('#slot-fields [name="depth"]')
        original_depth = depth.input_value()
        depth.select_option("near")
        expect(steps).to_have_count(1)
        expect(steps).to_contain_text("f/11")
        expect(status).not_to_have_text(ready)
        page.locator("#slot-expert").click()
        expect(page.locator("#t1")).to_be_visible()
        expect(page.locator("#steps")).to_contain_text("f/11")
        expect(page.locator("#guide-depth")).to_have_value("near")
        page.locator('nav [data-t="t2"]').click()
        if not depth.is_visible():
            page.locator('#slot-picker [data-slot="M3"]').click()
        depth.select_option(original_depth)
        expect(steps).to_have_count(0)
        expect(status).to_have_text(ready)
        page.wait_for_function("!!navigator.serviceWorker.controller")
        self.context.set_offline(True)
        self.assertTrue(page.reload().from_service_worker)
        if not depth.is_visible():
            page.locator('#slot-picker [data-slot="M3"]').click()
        expect(status).to_have_text(ready)
        expect(steps).to_have_count(0)

    def test_action_slot_shares_and_exports_its_own_shutter_speed(self):
        page = self.page
        page.add_init_script("""
          Object.defineProperty(navigator, "clipboard", {value: {
            async writeText(text) { window.copiedLink = text; }
          }});
        """)
        page.goto(self.url)
        page.locator('#slot-picker [data-slot="M4"]').click()
        page.locator('#slot-fields [name="licht"]').select_option("daemm")
        page.locator("#slot-setup > summary").click()
        expect(page.locator("#slot-settings")).to_contain_text("1/500 s")
        page.locator("#slot-share").click()
        page.get_by_role("button", name="Link kopieren").click()
        expect(page.locator("#shm")).to_contain_text("Link kopiert")
        link = page.evaluate("window.copiedLink")
        receiver = self.browser.new_context(service_workers="block")
        self.addCleanup(receiver.close)
        shared = receiver.new_page()
        shared.goto(link)
        expect(shared.locator("#slot-badge")).to_have_text("M4")
        expect(shared.locator('#slot-fields [name="licht"]')).to_have_value("daemm")
        expect(shared.locator("#slot-status")).to_have_text("Profil einmal abgleichen")
        shared.locator("#slot-setup > summary").click()
        expect(shared.locator("#slot-settings")).to_contain_text("1/500 s")
        page.keyboard.press("Escape")
        expect(page.locator("#slot-share")).to_be_focused()
        page.locator("#slot-expert").click()
        page.locator('#f-lens [data-value="s50"]').click()
        page.locator("#transfer-panel > summary").click()
        for light, denominator, iso_max in [("daemm", 500, 12800), ("tag", 1000, 6400)]:
            page.locator(f'#f-licht [data-value="{light}"]').click()
            expect(page.locator("#hud")).to_contain_text("MR M4")
            expect(page.locator("#hud")).to_contain_text(f"1/{denominator} s")
            with page.expect_download() as download:
                page.locator("#transfer-export").click()
            profile = json.loads(Path(download.value.path()).read_text())
            self.assertEqual(profile["lens"], "s50")
            self.assertEqual(profile["mode"], "M")
            self.assertEqual(profile["shutter"], {"kind": "fixed", "seconds": 1 / denominator})
            self.assertEqual(profile["iso"], {"kind": "auto", "min": 100, "max": iso_max})

    def test_lens_change_separates_uncertain_values_from_required_adjustments(self):
        page = self.page
        page.goto(self.url)
        page.locator('#slot-picker [data-slot="2"]').click()
        page.locator("#slot-optics > summary").click()
        page.locator("#slot-bag").click()
        page.locator('[data-l="sg16"]').check()
        page.locator("#mdx").click()
        lens = page.locator("#slot-lens")
        lens.select_option("sg16")
        page.locator("#slot-setup > summary").click()
        page.locator("#slot-confirm").click()
        expect(page.locator("#slot-feedback")).to_have_attribute("data-state", "ready")
        lens.select_option("t210")
        mm = page.locator("#slot-mm")
        mm.fill("210")
        mm.press("Tab")
        checks = page.locator("#slot-checks")
        expect(checks).to_contain_text("Blende")
        expect(checks).to_contain_text("f/6,3")
        expect(checks).to_contain_text("SteadyShot")
        expect(page.locator("#slot-steps")).not_to_contain_text("Blende")
        expect(page.locator("#slot-feedback")).not_to_have_attribute("data-state", "ready")
        lens.select_option("sg16")
        expect(page.locator("#slot-check-block")).to_be_hidden()
        expect(page.locator("#slot-steps")).to_be_hidden()
        expect(page.locator("#slot-feedback")).to_have_attribute("data-state", "ready")
        # A fresh visit shares stored data but has no prior tab's history or RAM.
        fresh = self.context.new_page()
        fresh.goto(self.url)
        fresh.locator('#slot-picker [data-slot="2"]').click()
        expect(fresh.locator("#slot-lens")).to_have_value("sg16")
        expect(fresh.locator("#slot-feedback")).to_have_attribute("data-state", "ready")

    def test_compass_details_navigation_and_bag_dialog(self):
        page = self.page
        page.goto(self.url + "#s=gruppe.nacht.geh.bokeh.t210&mm=210")
        hud = page.locator("#hud")
        hud.get_by_text("Alle Einstellungen und Hinweise", exact=True).click()
        values = hud.locator("table tr").evaluate_all(
            "(rows) => Object.fromEntries(rows.map(row => [...row.cells].map(td => td.textContent)))"
        )
        self.assertEqual(values["Blende"], "f/6.3")
        self.assertEqual(values["Brennweite"], "210 mm")
        for tab in ("t3", "t4", "t5"):
            button = page.locator(f'nav [data-t="{tab}"]')
            if not button.is_visible():
                page.get_by_text("Nachschlagen", exact=True).click()
            button.click()
            expect(page.locator("#" + tab)).to_be_visible()
            expect(button).to_have_attribute("aria-current", "page")
        page.get_by_role("button", name="Kompass", exact=True).click()
        page.locator("#bagb").click()
        page.locator("#mdx").focus()
        page.keyboard.press("Tab")
        expect(page.locator("#mdb input").first).to_be_focused()
        page.keyboard.press("Escape")
        expect(page.locator("#bagb")).to_be_focused()
        self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), 360)

    def test_offline_landscape_export_matches_display(self):
        page = self.page
        page.add_init_script("""{
          const draw = CanvasRenderingContext2D.prototype.fillText;
          window.cardText = [];
          CanvasRenderingContext2D.prototype.fillText = function(...args) {
            window.cardText.push(String(args[0]));
            return draw.apply(this, args);
          };
        }""")
        page.goto(self.url + "#s=landscape.tag.steh.sweet.tam&mm=70&scene=water&wind=strong&priority=leaves&format=jpeg")
        page.wait_for_function("navigator.serviceWorker.controller !== null")
        self.context.set_offline(True)
        response = page.reload()
        self.assertTrue(response.ok and response.from_service_worker)
        expect(page.locator("#hud")).to_contain_text("1/500 s")
        expect(page.locator("#steps")).to_contain_text("JPEG")
        page.get_by_role("button", name="Einstellung teilen").click()
        expect(page.get_by_role("dialog")).to_be_visible()
        expected = ["1/500 s", "f/8", "70 mm", "JPEG", "M"]
        labels = page.evaluate("window.cardText")
        for label in expected:
            self.assertIn(label, labels)
        self.assertIn("Vorrang: Scharfe Blätter", " ".join(labels))
        with page.expect_download() as pending:
            page.get_by_role("button", name="Bild speichern").click()
        download = pending.value
        png = Path(download.path()).read_bytes()
        self.assertEqual(png[:8], b"\x89PNG\r\n\x1a\n")
        self.assertEqual(struct.unpack(">II", png[16:24]), (1080, 1350))
        self.assertGreater(len(png), 30_000)
        page.keyboard.press("Escape")
        expect(page.locator("#shb")).to_be_focused()
        page.set_viewport_size({"width": 740, "height": 360})
        page.locator("#guide-scene").select_option("stars")
        expect(page.locator("#steps")).to_contain_text("Fokuslupe")
        self.assertTrue(page.evaluate("document.documentElement.scrollWidth <= innerWidth"))


if __name__ == "__main__":
    unittest.main()
