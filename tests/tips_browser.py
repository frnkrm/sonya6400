"""Direktlinks, Kamerakontext und Bedienbarkeit der Offline-Fotohilfe."""
import re
import unittest

from playwright.sync_api import expect

from browser_case import BrowserCase


class TipsTests(BrowserCase):
    def setUp(self):
        self.context = self.browser.new_context(
            viewport={"width": 390, "height": 780}, reduced_motion="reduce"
        )
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def test_all_symptoms_are_addressable_and_readable_offline(self):
        page = self.page
        page.goto(self.url + "#tipps")
        expect(page.locator("#t4")).to_be_visible()
        links = page.locator('#t4 a[href^="#tipps/"]')
        slugs = {link.get_attribute("href") for link in links.all()}
        categories = {
            "zu-hell", "nebel-schnee", "weisser-himmel", "gesicht-zu-dunkel", "zu-dunkel",
            "verwackelt", "person-verwischt", "gesicht-unscharf", "hintere-reihe", "vordergrund-unscharf",
            "koernig", "streifen", "farbstich", "leuchtreklame",
        }
        self.assertTrue({"#tipps/" + key for key in categories} <= slugs, slugs)
        page.wait_for_function("!!navigator.serviceWorker.controller")
        self.context.set_offline(True)
        for slug in sorted(categories):
            with self.subTest(slug=slug):
                direct = self.context.new_page()
                response = direct.goto(self.url + "#tipps/" + slug)
                self.assertTrue(response.ok and response.from_service_worker)
                expect(direct.locator("#t4")).to_be_visible()
                expect(direct.locator("#tips-title")).not_to_be_empty()
                expect(direct.locator("#tips-back-index")).to_be_visible()
                expect(direct.get_by_role("heading", name="Erster Versuch")).to_be_visible()
                expect(direct.get_by_role("heading", name="Am neuen Foto prüfen")).to_be_visible()
                more = direct.locator("#tips-content details").filter(has=direct.locator("summary").filter(has_text=re.compile(r"^Mehr erfahren")))
                more.locator("summary").first.click()
                expect(more.locator('a[href^="https://"]').first).to_be_visible()
                direct.close()

        for target, label, direction in (("zu-hell", "Helle Details fehlen", "Minus"),
                                         ("zu-dunkel", "Weißer Schnee wirkt grau", "Plus")):
            with self.subTest(fog_target=target):
                direct = self.context.new_page()
                response = direct.goto(self.url + "#tipps/nebel-schnee")
                self.assertTrue(response.from_service_worker)
                expect(direct.locator(".tips-action")).to_contain_text("lass die Einstellung so")
                link = direct.get_by_role("link", name=re.compile(label))
                expect(link).to_be_visible()
                expect(link).to_have_attribute("href", "#tipps/" + target)
                link.click()
                expect(direct).to_have_url(self.url + "#tipps/" + target)
                direct.get_by_role("combobox", name="Kameramodus", exact=True).select_option("A-auto")
                expect(direct.locator("#tips-mode-instruction")).to_contain_text("Richtung " + direction)
                direct.close()

    def test_photo_check_and_browser_history_restore_personal_variant(self):
        page = self.page
        page.goto(self.url)
        page.locator('#slot-picker [data-slot="2"]').click()
        faster = page.locator('[name="variant"][value="faster"]')
        faster.check()
        page.locator("#slot-photo-check").click()
        expect(page.locator("#t4")).to_be_visible()
        page.locator('a[href="#tipps/person-verwischt"]:visible').first.click()
        expect(page).to_have_url(self.url + "#tipps/person-verwischt")
        expect(page.locator("#tips-title")).to_be_focused()
        expect(page.locator("#tips-mode")).to_have_value("M-auto")
        # MR 2 has a fixed 1/2000 s here; a faster attempt uses 1/4000 s.
        expect(page.locator("#tips-mode-instruction")).to_contain_text("1/4000")
        page.locator("#tips-mode").select_option("A-auto")
        expect(page.locator("#tips-mode-instruction")).to_contain_text("Schwelle")
        expect(page.locator("#tips-mode-instruction")).to_contain_text("tatsächliche Zeit")
        page.go_back()
        expect(page.locator("#t4")).to_be_visible()
        page.go_forward()
        expect(page).to_have_url(self.url + "#tipps/person-verwischt")
        page.reload()
        expect(page.locator("#t4")).to_be_visible()
        page.locator("#tips-back-slot").click()
        expect(page.locator("#t2")).to_be_visible()
        expect(faster).to_be_checked()
        expect(page.locator("#slot-title")).to_contain_text("Schnelle Bewegung")

    def test_reflow_large_font_and_keyboard_navigation(self):
        page = self.page
        for width in (320, 360, 390):
            with self.subTest(width=width):
                page.set_viewport_size({"width":width, "height":740})
                page.goto(self.url)
                self.navigate("t2")
                page.add_style_tag(content="html { font-size: 200% !important; }")
                picker = page.locator('#slot-picker [data-slot="1"]')
                picker.focus()
                picker.press("Enter")
                expect(page.locator("#slot-title")).to_be_focused()
                self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), width)
                page.locator("#slot-photo-check").focus()
                page.keyboard.press("Enter")
                expect(page.locator("#t4")).to_be_visible()
                self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), width)
                first = page.locator('a[href="#tipps/zu-hell"]:visible').first
                first.focus()
                first.press("Enter")
                expect(page.locator("#tips-title")).to_be_focused()
                self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), width)
                page.locator("#tips-back-slot").press("Enter")
                expect(page.locator("#slot-detail")).to_be_visible()
                page.locator("#slot-back").press("Enter")
                expect(picker).to_be_focused()


if __name__ == "__main__":
    unittest.main()
