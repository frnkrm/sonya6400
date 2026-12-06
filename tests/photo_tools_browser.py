"""Bedienung der Aufnahmehilfen in der integrierten App mit Chromium."""

import unittest

from playwright.sync_api import expect

from browser_case import BrowserCase, choose


class PhotoToolsTests(BrowserCase):
    def setUp(self):
        self.context = self.browser.new_context(viewport={"width": 360, "height": 800}, service_workers="block")
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.goto(self.url + "#s=landscape.tag.steh.sweet.tam")
        summary = self.page.locator(".photo-workbench > summary")
        summary.focus()
        summary.press("Enter")
        expect(self.field("tool")).to_be_visible()

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def field(self, name):
        return self.page.locator("#pt-" + name)

    def test_format_hdr_and_brackets(self):
        expect(self.field("contrast").locator('[value="hdr"]')).to_have_js_property("disabled", True)
        choose(self.page, "pt-format", "jpeg")
        expect(self.page.locator("#hud .bd")).to_contain_text("JPEG")
        expect(self.page.locator("#steps")).to_contain_text("JPEG")
        choose(self.page, "pt-contrast", "hdr")
        self.field("moving").check()
        expect(self.field("hdr-result")).to_contain_text("Doppelkonturen")
        choose(self.page, "pt-format", "rawjpeg")
        expect(self.field("contrast")).to_have_value("bracket")
        expect(self.field("hdr-hint")).to_contain_text("jetzt die Belichtungsreihe ausgewählt")
        expect(self.field("contrast").locator('[value="hdr"]')).to_have_js_property("disabled", True)
        choose(self.page, "pt-iso", "auto")
        expect(self.field("hdr-result")).to_contain_text("variiert die ISO")
        expect(self.page.locator(".photo-workbench details")).to_have_count(0)
        expect(self.field("bits")).to_be_visible()
        expect(self.field("bits")).to_contain_text("12 Bit")

    def test_shutter_and_bulb_phases(self):
        choose(self.page, "pt-tool", "shutter")
        for value, phrase in (("bands", "lautlose Aufnahme aus"), ("rolling", "bewegte Formen"),
                              ("bokeh", "ersten Verschlussvorhang")):
            choose(self.page, "pt-effect", value)
            expect(self.field("shutter-result")).to_contain_text(phrase)
        self.field("silent").check()
        expect(self.field("silent-state")).to_have_text("Ein")
        expect(self.field("start")).to_be_disabled()
        self.field("silent").uncheck()
        expect(self.field("silent-state")).to_have_text("Aus")
        choose(self.page, "pt-drive", "hdr")
        expect(self.field("start")).to_be_disabled()
        choose(self.page, "pt-drive", "single")
        self.field("bulb").fill("10")
        self.field("noise").check()
        self.page.clock.install()
        self.field("start").click()
        expect(self.field("clock")).to_contain_text("Belichtung")
        self.page.clock.fast_forward(10000)
        expect(self.field("clock")).to_contain_text("Rauschminderung")
        self.page.clock.fast_forward(10000)
        expect(self.field("clock")).to_contain_text("beendet")

    def test_filter_and_interval(self):
        choose(self.page, "pt-tool", "filter")
        expect(self.field("nd-result")).to_contain_text("0,512 s")
        expect(self.field("thread")).to_contain_text("67 mm")
        choose(self.page, "compass-lens", "s50")
        expect(self.field("thread")).to_contain_text("49 mm")
        choose(self.page, "pt-direction", "reverse")
        self.field("target").fill("0,512")
        expect(self.field("nd-result")).to_contain_text("6 ND-Stufen")
        self.field("base").fill("0")
        expect(self.field("base-error")).to_contain_text("Größer als 0 s")
        expect(self.field("base")).to_have_attribute("aria-invalid", "true")
        self.field("base").fill("1/125")
        expect(self.field("base-error")).to_be_empty()
        self.field("target").fill("1/250")
        expect(self.field("target-error")).to_contain_text("mindestens der Ausgangszeit")
        choose(self.page, "pt-tool", "interval")
        expect(self.field("interval-result")).to_contain_text("4,8 s")
        expect(self.field("interval-result")).to_contain_text("595,008 s")
        self.field("gap").fill("61")
        expect(self.field("gap-error")).to_contain_text("1–60 s")
        self.field("gap").fill("5")
        expect(self.field("gap-error")).to_be_empty()
        self.field("delay").fill("3")
        expect(self.field("interval-result")).to_contain_text("598,008 s")
        self.field("exposure").fill("6")
        expect(self.field("interval-result")).to_contain_text("Verlängere das Intervall")

    def test_depth_and_offline_help_link(self):
        choose(self.page, "pt-tool", "depth")
        expect(self.field("depth-result")).to_contain_text("17 mm")
        self.field("circle").fill("")
        self.field("circle").press_sequentially("0,025")
        expect(self.field("depth-result")).to_contain_text("0,025 mm Toleranz")
        link = self.page.locator('.photo-workbench a[href="#tipps"]')
        expect(link).to_be_visible()
        expect(link).to_have_text("Fehler am Probebild prüfen")
        self.assertTrue(self.page.evaluate("document.documentElement.scrollWidth <= innerWidth"))


if __name__ == "__main__":
    unittest.main()
