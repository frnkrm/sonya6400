"""Bedienverträge für Reiter, Auswahlfelder, Fehler und Dateifreigabe."""
import re
import unittest

from playwright.sync_api import expect

from browser_case import BrowserCase


class InterfaceRules(BrowserCase):
    def setUp(self):
        self.context = self.browser.new_context(
            viewport={"width": 320, "height": 700}, reduced_motion="reduce", service_workers="block"
        )
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def assert_touch_target(self, target):
        box = target.bounding_box()
        self.assertIsNotNone(box)
        self.assertGreaterEqual(box["height"], 44, target)
        self.assertGreaterEqual(box["width"], 44, target)

    def test_tablist_keyboard_deep_links_skip_link_and_large_type(self):
        page = self.page
        page.goto(self.url)
        page.keyboard.press("Tab")
        skip = page.locator("a.skip")
        expect(skip).to_be_focused()
        self.assertGreaterEqual(skip.bounding_box()["y"], 0)
        page.keyboard.press("Enter")
        expect(page.locator("main")).to_be_focused()

        page.add_style_tag(content="html { font-size: 200% !important; }")
        tabs = page.get_by_role("tablist")
        selected = tabs.get_by_role("tab", selected=True)
        expect(tabs.get_by_role("tab")).to_have_count(4)
        selected.focus()
        for key, tab_id in (("ArrowRight", "t4"), ("ArrowRight", "t1"), ("End", "t3"),
                            ("ArrowRight", "t2"), ("ArrowLeft", "t3"), ("Home", "t2")):
            with self.subTest(key=key, target=tab_id):
                selected.press(key)
                expect(selected).to_be_focused()
                expect(selected).to_have_attribute("tabindex", "0")
                expect(selected).to_have_attribute("aria-controls", tab_id)
                expect(tabs.locator('[tabindex="0"]')).to_have_count(1)
                expect(page.get_by_role("tabpanel")).to_have_attribute("id", tab_id)
                self.assertEqual(page.evaluate("localStorage.getItem('tab')"), tab_id)
                self.assertNotEqual(selected.evaluate("e => getComputedStyle(e).outlineStyle"), "none")
                self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), 320)
                self.assert_touch_target(selected)

        for tab in tabs.get_by_role("tab").all():
            with self.subTest(fragment=tab.get_attribute("href")):
                direct = self.context.new_page()
                direct.goto(self.url + tab.get_attribute("href"))
                expect(direct.get_by_role("tab", selected=True)).to_have_id(tab.get_attribute("id"))
                expect(direct.get_by_role("tabpanel")).to_have_id(tab.get_attribute("aria-controls"))
                direct.close()

    def test_radio_keyboard_and_source_targets(self):
        page = self.page
        page.goto(self.url + "#kompass")
        motive = page.get_by_role("combobox", name="Motiv")
        self.assertGreaterEqual(motive.locator("option").count(), 5)
        light = page.get_by_role("radiogroup", name="Licht")
        radios = light.get_by_role("radio")
        expect(radios).to_have_count(4)
        current = light.get_by_role("radio", checked=True)
        current.focus()
        first = current.input_value()
        current.press("ArrowRight")
        self.assertNotEqual(current.input_value(), first)
        expect(current).to_be_focused()
        expect(page.locator("#compass-licht")).to_have_value(current.input_value())
        for radio in radios.all():
            self.assert_touch_target(radio.locator(".."))
        self.assertGreaterEqual(motive.evaluate("e => parseFloat(getComputedStyle(e).fontSize)"), 16)
        motive.select_option("landscape")
        page.get_by_text("Warum diese Startwerte?", exact=True).click()
        for link in page.locator("#guide-sources a").all():
            self.assert_touch_target(link)
            expect(link).to_have_attribute("rel", re.compile(r"\bnoopener\b"))
            expect(link).to_contain_text(re.compile("extern", re.I))

    def test_slot_range_is_visible_and_incorrect_value_can_be_repaired(self):
        page = self.page
        page.goto(self.url)
        card = page.locator('#slot-picker [data-slot="1"]')
        expect(card.locator(".slot-card-status")).not_to_be_empty()
        card.click()
        page.locator("#slot-optics > summary").click()
        focal = page.locator("#slot-mm")
        expect(focal).to_have_attribute("inputmode", "numeric")
        expect(focal).to_have_attribute("min", "17")
        expect(focal).to_have_attribute("max", "70")
        expect(focal).to_have_attribute("step", "1")
        expect(focal).to_have_accessible_name(re.compile(r"Brennweite.*Pflicht", re.I))
        self.assertGreaterEqual(focal.evaluate("e => parseFloat(getComputedStyle(e).fontSize)"), 16)
        for text in ("17", "70", "mm"):
            expect(page.locator("#slot-mm-range")).to_contain_text(text)
        focal.fill("71")
        focal.press("Tab")
        expect(focal).to_have_value("71")
        expect(focal).to_have_attribute("aria-invalid", "true")
        expect(focal).to_have_attribute("aria-describedby", re.compile(r"\bslot-optics-error\b"))
        error = page.locator("#slot-optics-error")
        for text in ("17", "70", "mm"):
            expect(error).to_contain_text(text)
        focal.fill("")
        focal.press_sequentially("17,5")
        focal.press("Tab")
        expect(focal).to_have_value("17,5")
        expect(focal).to_have_attribute("aria-invalid", "true")
        expect(error).to_contain_text("ganze Zahl")
        for value in ("17", "55"):
            focal.fill(value)
            focal.press("Tab")
            expect(focal).not_to_have_attribute("aria-invalid", "true")
            expect(error).to_be_empty()
            expect(page.locator("#slot-optics-title")).to_contain_text(value + " mm")

    def test_bag_confirmation_feedback_and_cancel_preserve_selection(self):
        page = self.page
        page.goto(self.url + "#kompass")
        opener = page.locator("#bagb")
        opener.click()
        dialog = page.get_by_role("dialog")
        expect(dialog).to_have_attribute("aria-modal", "true")
        bag = dialog.get_by_role("listbox")
        self.assertEqual(bag.locator("option").count(), 9)
        current = bag.evaluate("s => Array.from(s.selectedOptions, o => o.value)")
        original = page.evaluate("localStorage.getItem('bag')")
        bag.select_option([])
        note = page.locator("#bag-note")
        expect(note).to_be_visible()
        expect(note).to_contain_text(re.compile("mindestens|ein Objektiv", re.I))
        expect(page.locator("#bag-save")).to_be_disabled()
        bag.select_option(["sg16"])
        expect(page.locator("#bag-save")).to_be_enabled()
        page.keyboard.press("Escape")
        expect(opener).to_be_focused()
        self.assertEqual(page.evaluate("localStorage.getItem('bag')"), original)
        opener.click()
        self.assertEqual(bag.evaluate("s => Array.from(s.selectedOptions, o => o.value)"), current)
        bag.select_option(["sg16"])
        page.locator("#bag-save").click()
        expect(dialog).to_be_hidden()
        self.assertEqual(page.evaluate("JSON.parse(localStorage.bag)"), ["sg16"])
        expect(page.locator("#compass-lens")).to_have_value("sg16")

    def test_copy_failure_provides_selectable_link_and_recovery(self):
        page = self.page
        page.add_init_script("""Object.defineProperty(navigator, "clipboard", {value: {
          writeText(u) {return window.clipboardAllowed ? Promise.resolve() : Promise.reject(new Error("gesperrt"));}
        }});""")
        page.goto(self.url + "#s=landscape.tag.steh.sweet.tam")
        page.locator("#shb").click()
        copy = page.get_by_role("button", name="Link kopieren")
        copy.click()
        fallback = page.locator("#share-link-fallback")
        expect(fallback).to_be_visible()
        expect(fallback).to_have_attribute("readonly", "")
        self.assertIn("#s=landscape.tag.steh.sweet.tam", fallback.input_value())
        status = page.locator("#shm")
        expect(status).to_have_attribute("role", "status")
        expect(status).to_contain_text(re.compile("markier|manuell|selbst|kopieren", re.I))
        page.evaluate("window.clipboardAllowed = true")
        copy.click()
        expect(status).to_contain_text("Link kopiert")
        expect(fallback).to_be_hidden()
        page.keyboard.press("Escape")
        expect(page.locator("#shb")).to_be_focused()

    def test_png_encoding_failure_keeps_retry_and_creates_no_spurious_file(self):
        page = self.page
        page.add_init_script("""Object.defineProperty(navigator, "share", {value: undefined});
          const toBlob = HTMLCanvasElement.prototype.toBlob;
          HTMLCanvasElement.prototype.toBlob = function(cb, ...args) {
            if (window.simulateEncoderFailure) cb(null);
            else toBlob.call(this, cb, ...args);
          };""")
        downloads = []
        page.on("download", lambda file: downloads.append(file.suggested_filename))
        page.goto(self.url + "#kompass")
        page.locator("#shb").click()
        expect(page.locator("#shs")).to_be_hidden()
        preview = page.get_by_text("PNG-Karte ansehen", exact=True)
        card = page.locator("#cv")
        expect(card).to_be_hidden()
        for action in ("Link kopieren", "PNG-Karte speichern"):
            button = page.get_by_role("button", name=action)
            self.assert_touch_target(button)
            self.assertLess(button.bounding_box()["y"], preview.bounding_box()["y"])
            expect(button).to_be_in_viewport(ratio=1)
        preview.focus()
        preview.press("Enter")
        expect(card).to_be_visible()
        self.assertLessEqual(card.bounding_box()["width"], 320)
        preview.press("Enter")
        expect(card).to_be_hidden()
        page.evaluate("window.simulateEncoderFailure = true")
        button = page.get_by_role("button", name="PNG-Karte speichern")
        button.click()
        expect(page.locator("#shm")).to_contain_text(re.compile("erneut|noch einmal", re.I))
        self.assertEqual(downloads, [])
        page.evaluate("window.simulateEncoderFailure = false")
        with page.expect_download() as ready:
            button.click()
        self.assertRegex(ready.value.suggested_filename, r"^sonya6400-[a-z0-9-]+\.png$")
        expect(page.locator("#shm")).to_contain_text("Download")
        self.assertEqual(downloads, [ready.value.suggested_filename])

    def test_system_share_failure_or_cancel_never_triggers_a_download(self):
        page = self.page
        page.add_init_script("""Object.defineProperty(navigator, "share", {value() {
          return Promise.reject(new DOMException("Test", window.shareFailure || "AbortError"));
        }});""")
        downloads = []
        page.on("download", lambda file: downloads.append(file.suggested_filename))
        page.goto(self.url + "#kompass")
        page.locator("#shb").click()
        for failure, message in (("AbortError", "abgebrochen"), ("NotAllowedError", "Link.*PNG-Karte")):
            with self.subTest(failure=failure):
                page.evaluate("name => window.shareFailure = name", failure)
                page.locator("#shs").click()
                expect(page.locator("#shm")).to_contain_text(re.compile(message, re.I))
                self.assertEqual(downloads, [])
        expect(page.get_by_role("button", name="PNG-Karte speichern")).to_be_visible()


if __name__ == "__main__":
    unittest.main()
