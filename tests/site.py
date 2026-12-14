"""Exercise the exported product page with production script restrictions and no network."""

import os
import re
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
site = "https://cells.bitop.dev"
out = root / "out"
policy = re.search(
    r'Content-Security-Policy "([^"]+)"',
    (root / "build/security-headers.conf").read_text(),
)[1]
errors = []


def serve(route):
    url = urlsplit(route.request.url)
    file = (out / (url.path.strip("/") or "index.html")).resolve()
    if url.netloc != "cells.bitop.dev" or out not in file.parents or not file.is_file():
        errors.append(route.request.url)
        route.abort()
        return
    route.fulfill(path=file, headers={"Content-Security-Policy": policy})


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chrome"))
    for width in [1440, 1024, 834, 768, 390, 320]:
        page = browser.new_page(
            viewport={"width": width, "height": 900}, reduced_motion="reduce"
        )
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on(
            "console",
            lambda msg: errors.append(msg.text) if msg.type == "error" else None,
        )
        page.route("**/*", serve)
        page.goto(site, wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (
            width
        )
        expect(page.locator("h1")).to_have_count(1)
        expect(page.locator("h1")).to_contain_text("Give your agent")
        expect(page.get_by_role("link", name="Get started")).to_have_attribute(
            "href", "https://docs.cells.bitop.dev/docs/first-cell"
        )
        for label, path in [
            ("Run an app", "agents/apps"),
            ("Deployment", "operators/deployment"),
            ("Fleet management", "operators/management"),
        ]:
            expect(page.get_by_role("link", name=label, exact=True)).to_have_attribute(
                "href", "https://docs.cells.bitop.dev/docs/" + path
            )
        expect(page.locator('a[href*="platform.cells.bitop.dev"]')).to_have_count(0)
        expect(page.get_by_role("link", name="Sign in")).to_have_count(0)
        expect(page.get_by_role("link", name="Read the My work guide")).to_have_attribute(
            "href", "https://docs.cells.bitop.dev/docs/my-work"
        )
        expect(
            page.get_by_role("link", name="Read the networking guide")
        ).to_have_attribute("href", "https://docs.cells.bitop.dev/docs/networking")
        expect(
            page.get_by_role("link", name="Read the agent compute guide")
        ).to_have_attribute(
            "href", "https://docs.cells.bitop.dev/docs/agents/compute"
        )
        compute = page.locator("#compute")
        for text in ["opt-in pilot", "compatible controller and launcher", "1 vCPU", "isolated by default", "public HTTPS", "Dedicated, trusted runner", "quota of 1 to 8", "group Cells by project", "Grouping leaves network access unchanged", "scoped pilot", "link across two workers", "Keep a shell open", "8 MiB"]:
            expect(compute).to_contain_text(re.compile(re.escape(text), re.I))
        expect(compute).to_contain_text("local sync helper")
        expect(compute.locator(".card")).to_have_count(3)
        expect(page.locator("#workflow")).to_be_attached()  # supported tasks stay
        if os.getenv("CAPTURES"):
            captures = Path(os.environ["CAPTURES"])
            captures.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=captures / f"home-{width}.png", full_page=True)
            compute.screenshot(path=captures / f"compute-{width}.png")
            page.evaluate("window.scrollTo(0, 0)")
        if width <= 830:
            page.get_by_role("button", name="Open menu").click()
            expect(page.locator("#navigation")).to_be_visible()
            page.keyboard.press("Escape")
            expect(page.locator("#navigation")).to_be_hidden()
            expect(page.get_by_role("button", name="Open menu")).to_be_focused()
        page.get_by_role("button", name="Play example").click()
        page.get_by_role("button", name="Stop example").click()
        for i in [1, 2, 3]:
            page.locator(".steps button").nth(i).click()
        expect(page.locator(".state")).to_have_text("Cleanup verified")
        page.get_by_role("button", name="Replay example").click()
        expect(page.locator(".state")).to_have_text("Task queued")
        page.get_by_role("button", name="Stop example").click()
        page.get_by_role("button", name="One-use service").click()
        expect(page.locator(".state")).to_have_text("Task queued")
        page.locator(".steps button").nth(1).click()
        expect(page.locator(".state")).to_have_text("Service active")
        expect(page.locator("#networking")).to_contain_text("configured port")
        expect(page.locator("body")).not_to_contain_text("8080")
        page.locator(".steps button").nth(3).click()
        expect(page.locator(".state")).to_have_text("Cleanup verified")
        page.get_by_role("button", name="Offline check").click()
        expect(page.locator(".state")).to_have_text("Task queued")
        expect(page.locator("figure img")).to_have_attribute("src", "/work-overview.png")
        expect(page.locator("#workspace")).to_contain_text("assigned Cells and quota")
        page.get_by_role("button", name="Task report").click()
        expect(page.locator("figure img")).to_have_attribute("src", "/work-detail.png")
        page.locator("summary").first.click()
        expect(page.locator("details p").first).to_be_visible()
        for title, limit in [
            ("Can my agent launch its own machine?", "isolated by default"),
            ("Can I run a Cell as a container?", "Firecracker microVM"),
            ("Can I run a Cell as a container?", "share the host kernel"),
            ("Can I run a Cell as a container?", "between a container and a microVM"),
            ("Can my agent use an interactive terminal?", "persistent Bash shell"),
            ("Can my agent use an interactive terminal?", "awaiting verification on a microVM"),
            ("Who can see my results?", "Unknown means a current count was unavailable"),
            ("Can I sync local edits to a Cell?", "fresh directory"),
            ("Can I sync local edits to a Cell?", "no access to your local folders"),
            ("Can my agent’s Cell reach the internet?", "vetted public IPv4 addresses on port 443"),
            ("Can my agent’s Cells talk to each other?", "not enabled on the standing pilot runner"),
            ("Can my agent’s Cells talk to each other?", "A project stays on one worker by default"),
            ("Can my agent’s Cells talk to each other?", "use TLS in the application"),
            ("Can my agent’s Cells talk to each other?", "Two live VMs on separate workers"),
            ("How do I find a run from an older revision?", "Search history"),
            ("What happens if the agent disconnects?", "Reconnect by Cell ID"),
            ("What can my agent run?", "test an API against a database"),
            ("Can a task use networking?", "one private port from 1,024 to 65,535"),
            ("Can I open a running app in my browser?", "cells-ctl preview-app"),
            ("Can an agent leave a test server running overnight?", "up to two hours for an offline project"),
        ]:
            question = page.locator("details").filter(has_text=title)
            if not question.evaluate("details => details.open"):
                question.locator("summary").click()
            expect(question.locator("p")).to_be_visible()
            expect(question.locator("p")).to_contain_text(limit)
            if limit == "cells-ctl preview-app":
                expect(question.locator("p")).to_contain_text("64 KiB")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors, errors[:4]
        print(f"PASS {width}px layout, navigation, task demo, report and FAQ")
        page.close()
    browser.close()
