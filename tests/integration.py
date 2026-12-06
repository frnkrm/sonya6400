"""Integrierte Abläufe vom Kompass über Speicherplätze bis zur Offline-PNG."""
from pathlib import Path
import json
import struct
import unittest
from playwright.sync_api import expect
from browser_case import BrowserCase, choose


class CompassFlow(BrowserCase):
    def setUp(self):
        self.context = self.browser.new_context(viewport={"width": 360, "height": 740})
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        # Observe the actual canvas draw commands, including their geometry.
        self.page.add_init_script("""{
          const fillText = CanvasRenderingContext2D.prototype.fillText;
          window.cardText = [];
          window.clippedText = [];
          CanvasRenderingContext2D.prototype.fillText = function(text, x, y, ...rest) {
            const metrics = this.measureText(text);
            window.cardText.push(String(text));
            if (x + metrics.width > this.canvas.width || y + metrics.actualBoundingBoxDescent > this.canvas.height) {
              window.clippedText.push(String(text));
            }
            return fillText.call(this, text, x, y, ...rest);
          };
        }""")
        self.errors = []
        self.page.on("pageerror", lambda err: self.errors.append(str(err)))

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def test_three_physical_slots_fit_a_small_screen_and_work_offline(self):
        page = self.page
        page.set_viewport_size({"width": 320, "height": 640})
        page.goto(self.url)
        picker = page.locator("#slot-picker")
        expect(picker).to_be_visible()
        choices = picker.locator("[data-slot]")
        self.assertEqual(choices.evaluate_all("nodes => nodes.map(n => n.dataset.slot)"),
                         ["1", "2", "3"])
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
                variants = page.locator('#slot-fields input[name="variant"]:not([value="base"])')
                self.assertIn(variants.count(), (2, 3))
                self.assertTrue(page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
                back = page.locator("#slot-back")
                back.focus()
                back.press("Enter")
                expect(choice).to_be_focused()

    def open_slot(self, number):
        self.page.goto(self.url)
        self.page.locator(f'#slot-picker [data-slot="{number}"]').click()

    def confirm_base(self):
        page = self.page
        confirm = page.locator("#slot-confirm")
        if not confirm.is_visible():
            page.locator("#slot-setup > summary").click()
        confirm.click()
        expect(page.locator("#slot-status")).to_be_focused()
        expect(page.locator("#slot-status")).to_have_text("Nach dem Abruf bereit")
        expect(page.locator("#slot-steps li")).to_have_count(0)
        expect(page.locator("#slot-checks li")).to_have_count(0)

    def variant(self, value):
        self.page.locator(f'#slot-fields input[name="variant"][value="{value}"]').check()

    def test_people_base_and_rows_do_not_reprogram_camera(self):
        self.open_slot("1")
        page = self.page
        expect(page.locator("#slot-status")).to_have_text("Einmal einrichten")
        page.locator("#slot-optics > summary").click()
        mm = page.locator("#slot-mm")
        mm.fill("50")
        mm.press("Tab")
        page.locator("#slot-setup > summary").click()
        settings = page.locator("#slot-settings")
        for value in ("f/2,8", "1/250", "6400", "Tracking"):
            expect(settings).to_contain_text(value)
        self.confirm_base()
        self.variant("rows")
        expect(page.locator("#slot-status")).to_contain_text("Wert ändern")
        steps = page.locator("#slot-steps li")
        expect(steps).to_have_count(1)
        expect(steps).to_contain_text("Blende")
        expect(steps).to_contain_text("f/5,6")
        expect(page.locator("#slot-confirm")).to_be_hidden()
        page.locator("#slot-share").click()
        picture = " ".join(page.evaluate("window.cardText"))
        for value in ("Menschen & Alltag", "f/5,6", "Min. VS", "1/250", "50 mm", "6400", "Kameramessung"):
            self.assertIn(value, picture)
        self.assertEqual(page.evaluate("window.clippedText"), [])
        page.keyboard.press("Escape")
        fresh = self.context.new_page()
        fresh.goto(self.url)
        fresh.locator('#slot-picker [data-slot="1"]').click()
        expect(fresh.locator('[name="variant"][value="base"]')).to_be_checked()
        expect(fresh.locator("#slot-status")).to_have_text("Nach dem Abruf bereit")
        self.variant("open")
        # Tamron at 50 mm is already fully open at f/2.8.
        expect(page.locator("#slot-steps li")).to_have_count(0)

    def test_sport_hall_and_white_clothing_change_one_setting_each(self):
        self.open_slot("2")
        self.confirm_base()
        self.variant("indoor")
        steps = self.page.locator("#slot-steps li")
        expect(steps).to_have_count(1)
        expect(steps).to_contain_text("f/2,8")
        self.page.locator("#slot-keep-depth").check()
        expect(steps).to_have_count(1)
        expect(steps).to_contain_text("1/500")
        self.variant("highlights")
        expect(steps).to_have_count(1)
        expect(steps).to_contain_text("f/5,6")

    def test_action_link_png_and_export_use_same_target(self):
        page = self.page
        page.add_init_script("""
          Object.defineProperty(navigator, "clipboard", {value: {
            async writeText(text) { window.copiedLink = text; }
          }});
        """)
        self.open_slot("2")
        self.confirm_base()
        self.variant("faster")
        expect(page.locator("#slot-steps li")).to_have_count(1)
        expect(page.locator("#slot-steps")).to_contain_text("1/2000")
        page.locator("#slot-share").click()
        page.get_by_role("button", name="Link kopieren").click()
        expect(page.locator("#shm")).to_contain_text("Link kopiert")
        link = page.evaluate("window.copiedLink")
        picture = " ".join(page.evaluate("window.cardText"))
        for value in ("1/2000", "f/4", "12800", "Multi", "AF-C"):
            self.assertIn(value.lower(), picture.lower(), picture)
        for word in ("fest", "ev", "mm", "mid"):
            self.assertIn(word, picture.lower(), picture)
        self.assertNotIn("bereit", picture.lower())
        self.assertEqual(page.evaluate("window.clippedText"), [])
        with page.expect_download() as image:
            page.get_by_role("button", name="PNG-Karte speichern").click()
        self.assertRegex(image.value.suggested_filename, r"^sonya6400-[a-z0-9-]+\.png$")
        png = Path(image.value.path()).read_bytes()
        self.assertEqual(png[:8], b"\x89PNG\r\n\x1a\n")
        self.assertEqual(struct.unpack(">I", png[16:20])[0], 1080)
        receiver = self.browser.new_context(service_workers="block")
        self.addCleanup(receiver.close)
        other = receiver.new_page()
        other.add_init_script("""
          localStorage.setItem("bag",'["s50"]');
          localStorage.setItem("optics",'{"lens":"s50","mm":50}');
        """)
        other.goto(link)
        expect(other.locator("#slot-title")).to_contain_text("Schnelle Bewegung")
        expect(other.locator('[name="variant"][value="faster"]')).to_be_checked()
        expect(other.locator("#slot-status")).not_to_have_text("Nach dem Abruf bereit")
        self.assertEqual(other.evaluate("JSON.parse(localStorage.bag)"), ["s50"])
        self.assertEqual(other.evaluate("JSON.parse(localStorage.optics).lens"), "s50")
        expect(other.locator('input[name="slot-lens"][value="tam"]')).to_be_checked()
        page.keyboard.press("Escape")
        expect(page.locator("#slot-share")).to_be_focused()
        page.locator("#slot-expert").click()
        expect(page.locator("#hud")).to_contain_text("1/2000")
        page.locator("#transfer-panel > summary").click()
        with page.expect_download() as download:
            page.locator("#transfer-export").click()
        profile = json.loads(Path(download.value.path()).read_text())
        self.assertEqual(profile["mode"], "M")
        self.assertEqual(profile["shutter"], {"kind":"fixed", "seconds":1/2000})
        self.assertEqual(profile["iso"], {"kind":"auto", "min":100, "max":12800})

    def test_still_standard_and_tripod_with_and_without_stabilizer(self):
        for lens in ("tam", "sg16"):
            with self.subTest(lens=lens):
                page = self.page
                page.goto(self.url)
                page.evaluate("localStorage.clear()")
                page.evaluate("localStorage.setItem('bag', JSON.stringify(['tam','sg16']))")
                page.reload()
                self.navigate("t2")
                page.locator('#slot-picker [data-slot="3"]').click()
                page.locator("#slot-optics > summary").click()
                choose(page, "slot-lens", lens)
                self.confirm_base()
                self.variant("tripod")
                steps = page.locator("#slot-steps")
                expect(steps).to_contain_text("100")
                expect(steps).to_contain_text("2 s")
                if lens == "tam":
                    expect(steps).to_contain_text("SteadyShot")
                else:
                    expect(steps).not_to_contain_text("SteadyShot")
                expect(steps).not_to_contain_text("Min. VS")
                self.variant("base")
                expect(page.locator("#slot-steps li")).to_have_count(0)
                expect(page.locator("#slot-recall")).to_contain_text("Wahlrad MR → 3 → Mitte")
                page.locator("#slot-expert").click()
                page.locator("#transfer-panel > summary").click()
                expect(page.locator("#transfer-panel")).to_contain_text("Standard")
                with page.expect_download() as file:
                    page.locator("#transfer-export").click()
                profile = json.loads(Path(file.value.path()).read_text())
                self.assertEqual(profile["mode"], "A")
                self.assertEqual(profile["shutter"], {"kind":"metered"})
                self.assertEqual(profile["iso"], {"kind":"auto", "min":100, "max":6400})

    def test_lens_change_separates_uncertain_values_from_required_adjustments(self):
        self.open_slot("1")
        page = self.page
        page.locator("#slot-optics > summary").click()
        page.locator("#slot-bag").click()
        bag = page.locator("#bag-lenses")
        selected = bag.evaluate("s => Array.from(s.selectedOptions, o => o.value)")
        bag.select_option([*selected, "sg16"])
        page.locator("#bag-save").click()
        choose(page, "slot-lens", "sg16")
        self.confirm_base()
        choose(page, "slot-lens", "t210")
        mm = page.locator("#slot-mm")
        mm.fill("100")
        mm.press("Tab")
        self.variant("open")
        expect(page.locator("#slot-status")).not_to_have_text("Nach dem Abruf bereit")
        expect(page.locator("#slot-checks")).to_contain_text("Blende")
        page.locator("#slot-expert").click()
        page.locator("#transfer-panel > summary").click()
        expect(page.locator("#transfer-export")).to_be_disabled()
        expect(page.locator("#transfer-note")).to_contain_text("Display")
        page.go_back()
        expect(page.locator('#slot-fields [name="variant"][value="open"]')).to_be_checked()
        if not mm.is_visible():
            page.locator("#slot-optics > summary").click()
        mm.fill("210")
        mm.press("Tab")
        expect(page.locator("#slot-detail")).to_contain_text("f/6,3")
        expect(page.locator("#slot-steps")).not_to_contain_text("f/2,8")
        expect(page.locator("#slot-steps")).not_to_contain_text("f/5,6")
        self.variant("base")
        choose(page, "slot-lens", "sg16")
        expect(page.locator("#slot-feedback")).to_have_attribute("data-state", "ready")
        fresh = self.context.new_page()
        fresh.goto(self.url)
        fresh.locator('#slot-picker [data-slot="1"]').click()
        expect(fresh.locator('input[name="slot-lens"][value="sg16"]')).to_be_checked()

    def test_old_slot_link_preserves_portrait_or_sport(self):
        for fragment, expected in (
            ("#s=portrait.tag.steh.bokeh.s50&slot=2", "Porträt"),
            ("#s=street.daemm.act.bokeh.tam&slot=M4", "Sport")
        ):
            with self.subTest(fragment=fragment):
                self.page.goto(self.url + fragment)
                expect(self.page.locator("#slot-title")).to_contain_text(expected)
                expect(self.page.locator("#slot-status")).not_to_have_text("Nach dem Abruf bereit")
                fresh = self.context.new_page()
                fresh.goto(self.url)
                fresh.locator('#slot-picker [data-slot="2"]').click()
                expect(fresh.locator("#slot-title")).to_contain_text("Schnelle Bewegung")
                expect(fresh.locator("#slot-status")).not_to_have_text("Nach dem Abruf bereit")
                fresh.close()
        for fragment, subject in (
            ("#s=landscape.tag.steh.sweet.tam&slot=2", "landscape"),
            ("#s=street.tag.act.sweet.tam&schema=2&slot=2&intent=action&variant=unknown", "street"),
        ):
            with self.subTest(fragment=fragment):
                self.page.goto(self.url + fragment)
                expect(self.page.locator("#t1")).to_be_visible()
                expect(self.page.locator("#slot-detail")).to_be_hidden()
                expect(self.page.locator("#compass-motiv")).to_have_value(subject)

    def test_compass_details_navigation_and_bag_dialog(self):
        page = self.page
        page.goto(self.url + "#s=gruppe.nacht.geh.bokeh.t210&mm=210")
        hud = page.locator("#hud")
        hud.get_by_text("Alle Einstellungen und Hinweise", exact=True).click()
        values = hud.locator("#shooting-settings dt").evaluate_all("""labels => Object.fromEntries(
            labels.map(label => [label.textContent, label.nextElementSibling.firstChild.textContent]))""")
        statuses = hud.locator("#shooting-settings dd > small")
        expect(statuses).to_have_count(len(values))
        self.assertTrue(all(status.strip() for status in statuses.all_text_contents()))
        self.assertEqual(values["Blende"], "f/6,3")
        self.assertEqual(values["Brennweite"], "210 mm")
        for tab in ("t3", "t4"):
            button = page.locator(f'nav [data-t="{tab}"]')
            self.navigate(tab)
            expect(page.locator("#" + tab)).to_be_visible()
            expect(button).to_have_attribute("aria-selected", "true")
        self.navigate("t1")
        page.locator("#bagb").click()
        page.locator("#mdx").focus()
        page.keyboard.press("Tab")
        expect(page.locator("#bag-lenses")).to_be_focused()
        page.keyboard.press("Escape")
        expect(page.locator("#bagb")).to_be_focused()
        self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), 360)

    def test_offline_landscape_export_matches_display(self):
        page = self.page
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
            page.get_by_role("button", name="PNG-Karte speichern").click()
        download = pending.value
        png = Path(download.path()).read_bytes()
        self.assertEqual(png[:8], b"\x89PNG\r\n\x1a\n")
        self.assertEqual(struct.unpack(">I", png[16:20])[0], 1080)
        self.assertGreater(struct.unpack(">I", png[20:24])[0], 700)
        self.assertGreater(len(png), 30_000)
        page.keyboard.press("Escape")
        expect(page.locator("#shb")).to_be_focused()
        page.set_viewport_size({"width": 740, "height": 360})
        choose(page, "guide-scene", "stars")
        expect(page.locator("#steps")).to_contain_text("Fokuslupe")
        self.assertTrue(page.evaluate("document.documentElement.scrollWidth <= innerWidth"))


if __name__ == "__main__":
    unittest.main()
