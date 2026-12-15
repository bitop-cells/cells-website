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
        expect(page.locator("h1")).to_contain_text("Your cloud for")
        expect(page.get_by_role("link", name="Install Cells")).to_have_attribute(
            "href", "https://docs.cells.bitop.dev/docs/operators/installation"
        )
        for label, path in [
            ("Run an app", "agents/apps"),
            ("Install the controller", "operators/installation"),
            ("Register a worker", "operators/hosts"),
            ("Launch your first Cell", "first-cell"),
            ("Deployment", "operators/deployment"),
            ("Fleet management", "operators/management"),
        ]:
            expect(page.get_by_role("link", name=re.compile("^" + label + r"(?:\s|$)"))).to_have_attribute(
                "href", "https://docs.cells.bitop.dev/docs/" + path
            )
        expect(page.locator('nav a[href="https://github.com/bitop-cells/cells-docs"]')).to_have_text("GitHub")
        expect(page.locator(".kicker")).to_contain_text("Self-hosted")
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
        for text in ("1 vCPU", "Firecracker microVM", "lease of up to an hour",
                     "local sync helper", "8 MiB", "keep a shell open", "boot generation"):
            expect(compute).to_contain_text(re.compile(re.escape(text), re.I))
        expect(compute.locator(".card")).to_have_count(3)
        network = page.locator("#networking")
        for text in ("loopback", "Public HTTPS", "separate approval", "five minutes"):
            expect(network).to_contain_text(text)
        expect(page.get_by_role("link", name="One-shot tasks")).to_have_attribute(
            "href", "https://docs.cells.bitop.dev/docs/quickstart"
        )
        expect(page.get_by_role("link", name="Watch the flow")).to_have_attribute("href", "#workflow")
        assert page.locator("#workflow").bounding_box()["y"] < compute.bounding_box()["y"]
        flow = page.locator(".flow")
        steps = flow.locator(".chapters button")
        expect(steps).to_have_count(5)
        assert flow.locator(".chapter-name").evaluate_all(
            "tags => tags.length === 5 && tags.every(t => t.scrollWidth <= t.clientWidth)"
        ), f"Clipped chapter name at {width}px"
        expect(flow).to_have_attribute("data-motion", "false")
        expect(flow).to_have_attribute("data-running", "false")
        expect(flow.locator(".flow-clock")).to_have_count(0)
        if os.getenv("CAPTURES"):
            captures = Path(os.environ["CAPTURES"])
            captures.mkdir(parents=True, exist_ok=True)
            page.evaluate("""() => Promise.all([...document.images].map(img => {
                img.loading = 'eager';
                return img.decode();
            }))""")
            page.screenshot(path=captures / f"home-{width}.png", full_page=True)
            compute.screenshot(path=captures / f"compute-{width}.png")
            page.evaluate("window.scrollTo(0, 0)")
        if width <= 830:
            page.get_by_role("button", name="Open menu").click()
            expect(page.locator("#navigation")).to_be_visible()
            page.keyboard.press("Escape")
            expect(page.locator("#navigation")).to_be_hidden()
            expect(page.get_by_role("button", name="Open menu")).to_be_focused()
        page.get_by_role("link", name="Watch the flow").click()
        expect(page).to_have_url(site + "/#workflow")
        flow.get_by_role("button", name="Play walkthrough").click()
        expect(flow).to_have_attribute("data-running", "true")
        expect(flow).to_have_attribute("data-motion", "false")
        flow.get_by_role("button", name="Pause walkthrough").click()
        for i, (tool, result) in enumerate([
            ("create_cell", "2 Cells running"),
            ("start_process", "Web and API ready"),
            ("connect_project", "web → api · TCP 8000"),
            ("list_cells", "2 existing Cells found"),
            ("delete_cell", "2 slots released"),
        ]):
            steps.nth(i).focus()
            page.keyboard.press("Enter")
            expect(steps.nth(i)).to_have_attribute("aria-pressed", "true")
            expect(flow.locator(".flow-tools")).to_contain_text(tool)
            expect(flow.locator(".flow-result")).to_have_text(result)
            expect(flow.locator(".tcp")).to_have_count(int(i in (2, 3)))
            expect(flow.locator(".verified")).to_have_count(2 if i == 4 else 0)
            expect(flow.locator(".flow-caption")).to_contain_text("Step " + str(i + 1) + " of 5")
            expect(flow.locator(".flow-why")).to_contain_text("Why it matters")
            expect(flow.locator(".flow-scene .pkt")).to_have_count(0)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert flow.locator(".flow-frame").evaluate("e => e.scrollWidth <= e.clientWidth")
            assert flow.locator(".flow-scene").evaluate("e => e.animationsPaused()")
            assert flow.locator(".flow-scene").evaluate(
                "e => e.getAnimations({subtree: true}).length"
            ) == 0
            if os.getenv("CAPTURES"):
                flow.screenshot(path=Path(os.environ["CAPTURES"]) / f"flow-{width}-{i + 1}.png")
        expect(flow.get_by_role("button", name="Next step")).to_be_disabled()
        flow.get_by_role("button", name="Previous step").click()
        expect(flow).to_have_attribute("data-step", "3")
        expect(flow.locator(".flow-result")).to_have_text("2 existing Cells found")
        flow.get_by_role("button", name="Next step").click()
        expect(flow).to_have_attribute("data-step", "4")
        flow.get_by_role("button", name="Replay walkthrough").click()
        expect(flow).to_have_attribute("data-step", "0")
        flow.get_by_role("button", name="Pause walkthrough").click()
        expect(page.locator("#workspace")).to_contain_text("assigned Cells and quota")
        for label, name in [("Map", "overview"), ("Cells", "cells"), ("Agents", "agents")]:
            button = page.locator(".showcase").get_by_role("button", name=label, exact=True)
            button.click()
            expect(button).to_have_attribute("aria-pressed", "true")
            photo = page.locator("figure img")
            expect(photo).to_have_attribute("src", "/work-" + name + ".png")
            photo.scroll_into_view_if_needed()
            photo.evaluate("image => image.decode()")
            assert photo.evaluate("e => e.currentSrc").endswith(
                "/work-" + name + ("-mobile" if width <= 550 else "") + ".png"
            )
            assert photo.evaluate("""e => {
                const element = matchMedia('(max-width:550px)').matches
                    ? e.parentElement.querySelector('source') : e;
                return e.naturalWidth == element.getAttribute('width')
                    && e.naturalHeight == element.getAttribute('height')
            }""")
        page.locator("summary").first.click()
        expect(page.locator("details p").first).to_be_visible()
        for title, limit in [
            ("Can my agent launch its own machine?", "isolated by default"),
            ("Can my agent launch its own machine?", "quota of 1 to 8"),
            ("Where does Bitop Cells run?", "without Kubernetes or an account with Bitop"),
            ("Can my agent launch its own machine?", "compatible controller and launcher"),
            ("How do I limit how many Cells an agent can use?", "Stopped Cells still count"),
            ("How do I limit how many Cells an agent can use?", "Editing quotas in the browser is experimental"),
            ("Can I run a Cell as a container?", "Firecracker microVM"),
            ("Can I run a Cell as a container?", "share the host kernel"),
            ("Can I run a Cell as a container?", "between a container and a microVM"),
            ("Can I run a Cell as a container?", "Managed container launches are still in development"),
            ("Can my agent use an interactive terminal?", "persistent Bash shell"),
            ("Can my agent use an interactive terminal?", "Interactive terminals are still experimental"),
            ("Can my agent use an interactive terminal?", "isolated Firecracker microVM"),
            ("Can I open my agent’s Cell in a browser?", "read-only files or a terminal"),
            ("Can I open my agent’s Cell in a browser?", "Only the linked member"),
            ("Can I open my agent’s Cell in a browser?", "These controls are still experimental"),
            ("Who can see my Cells?", "Unknown means a current count was unavailable"),
            ("Can I sync local edits to a Cell?", "fresh directory"),
            ("Can I sync local edits to a Cell?", "no access to your local folders"),
            ("Can my agent’s Cell reach the internet?", "vetted public IPv4 addresses on port 443"),
            ("Can my agent’s Cells talk to each other?", "separate approval for project networking"),
            ("Can my agent’s Cells talk to each other?", "A project stays on one worker by default"),
            ("Can my agent’s Cells talk to each other?", "use TLS in the application"),
            ("Can my agent’s Cells talk to each other?", "Two live VMs on separate workers"),
            ("What happens if the agent disconnects?", "Reconnect by Cell ID"),
            ("What can my agent run?", "test an API against a database"),
            ("Can my agent reuse the same setup?", "A fresh Cell gets a clean disk"),
            ("Can my agent reuse the same setup?", "named launch templates in a private lab"),
            ("Can my agent start with a compiler installed?", "Ubuntu or BusyBox"),
            ("Can my agent start with a compiler installed?", "compiled and tested a program offline"),
            ("Can my agent start with a compiler installed?", "still experimental"),
            ("Can I open a running app in my browser?", "cells-ctl preview-app"),
            ("Can I open a running app in my browser?", "eight authenticated reads"),
            ("Can I open a running app in my browser?", "a restarted Cell needs a fresh link"),
            ("Can I open a running app in my browser?", "signed-in member linked to the agent"),
            ("Can I open a running app in my browser?", "Snapshots are still in testing."),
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
        print(f"PASS {width}px layout, navigation, reduced motion, five agent steps, workspace views and FAQ")
        page.close()
    # Exercise native animation events, SVG packets and visibility handling.
    page = browser.new_page(viewport={"width": 1280, "height": 800}, reduced_motion="no-preference")
    page.route("**/*", serve)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(site, wait_until="networkidle")
    page.get_by_role("link", name="Watch the flow").click()
    flow = page.locator(".flow")
    expect(flow).to_have_attribute("data-running", "true")
    expect(flow).to_have_attribute("data-motion", "true")
    scene = flow.locator(".flow-scene")
    running_packet = """() => {
        return [...document.querySelectorAll('.flow-scene .pkt')].some(e =>
            getComputedStyle(e).visibility === 'visible' && e.getCTM().e > 200);
    }"""
    page.wait_for_function(running_packet)
    flow.get_by_role("button", name="Pause walkthrough").click()
    expect(flow).to_have_attribute("data-running", "false")
    page.wait_for_function("() => document.querySelector('.flow-scene').animationsPaused()")
    clock = flow.locator(".flow-clock")
    assert clock.evaluate("e => e.getAnimations()[0].playState") == "paused"
    flow.get_by_role("button", name="Play walkthrough").click()
    expect(flow).to_have_attribute("data-running", "true")
    page.evaluate("window.scrollTo({top: document.body.scrollHeight, behavior:'instant'})")
    expect(flow).to_have_attribute("data-running", "false")
    scene.scroll_into_view_if_needed()
    expect(flow).to_have_attribute("data-running", "true")
    for i in range(5):
        expect(flow).to_have_attribute("data-step", str(i))
        clock.evaluate("e => e.getAnimations()[0].finish()")
    expect(flow.get_by_role("button", name="Replay walkthrough")).to_be_visible()
    expect(flow.locator('.chapter-track[data-complete="true"]')).to_have_count(5)
    expect(flow.locator(".verified")).to_have_count(2)
    expect(flow.locator(".flow-clock")).to_have_count(0)
    # Choosing a step plays it once, then rests on its finished picture.
    flow.get_by_role("button", name="Connect the services").click()
    expect(flow).to_have_attribute("data-step", "2")
    expect(flow).to_have_attribute("data-running", "true")
    expect(flow).to_have_attribute("data-motion", "true")
    clock.evaluate("e => e.getAnimations()[0].finish()")
    expect(flow).to_have_attribute("data-step", "2")
    expect(flow).to_have_attribute("data-motion", "false")
    expect(flow.locator(".tcp")).to_have_count(1)
    expect(flow.get_by_role("button", name="Play walkthrough")).to_be_visible()
    page.get_by_role("link", name="Watch the flow").click()
    expect(flow).to_have_attribute("data-step", "0")
    expect(flow).to_have_attribute("data-running", "true")
    page.emulate_media(reduced_motion="reduce")
    expect(flow).to_have_attribute("data-running", "false")
    expect(flow.locator(".flow-scene .pkt")).to_have_count(0)
    print("PASS autoplay, moving packet, pause, visibility, completion, replay and reduced motion")
    browser.close()
