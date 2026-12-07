import argparse
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument("url", nargs="?", default="http://127.0.0.1:4288/")
parser.add_argument("--chromium", help="Optional path to an installed Chromium executable")
parser.add_argument("--screenshots", default="")
parser.add_argument("--production", action="store_true")
parser.add_argument("--canonical", default="https://ahmedfaizan931star-dev.github.io/ahmedfaizan931star-dev/")
args=parser.parse_args()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=args.chromium, args=["--disable-dev-shm-usage"])
    errors=[]
    for w,h in [(320,780),(390,844),(768,900),(1440,1020)]:
        page=browser.new_page(viewport={"width":w,"height":h},has_touch=w<600,is_mobile=w<600)
        page.on("pageerror",lambda e:errors.append(str(e)))
        assert page.goto(args.url,wait_until="networkidle").status==200
        assert page.locator("h1").count()==1
        assert page.locator("h1").is_visible()
        page.wait_for_selector(".scene-live")
        canvas=page.locator("#object")
        assert canvas.evaluate("""c=>{const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data; return a.some((v,i)=>i%4===3&&v>30)}""")
        assert page.evaluate("document.documentElement.scrollWidth===innerWidth"),w
        portrait=page.get_by_alt_text("Portrait of Faizan Ahmed")
        portrait.scroll_into_view_if_needed()
        page.wait_for_function("img=>img.complete&&img.naturalWidth===960&&img.naturalHeight===720",arg=portrait.element_handle())
        assert portrait.evaluate("img=>Math.abs(img.clientWidth/img.clientHeight-4/3)<.015")
        page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
        if w>=1024:
            before=canvas.evaluate("c=>c.toDataURL()")
            page.locator(".scene-inner").hover(position={"x":100,"y":130})
            assert "--ry" in page.locator(".scene").get_attribute("style")
            page.wait_for_timeout(240)
            assert canvas.evaluate("c=>c.toDataURL()")!=before
            pause=page.get_by_role("button",name="Pause rotation")
            pause.focus()
            page.keyboard.press("Enter")
            resume=page.get_by_role("button",name="Resume rotation")
            assert resume.get_attribute("aria-pressed")=="true"
            frozen=canvas.evaluate("c=>c.toDataURL()")
            page.wait_for_timeout(180)
            assert canvas.evaluate("c=>c.toDataURL()")==frozen
            resume.click()
            assert page.get_by_role("button",name="Pause rotation").get_attribute("aria-pressed")=="false"
        if args.screenshots and w in (390,1440):
            name=Path(args.screenshots)/f"portfolio-{w}.png"
            name.parent.mkdir(exist_ok=True,parents=True)
            page.screenshot(path=name,full_page=True,animations="disabled")
            page.locator(".about").screenshot(path=name.with_name(f"about-{w}.png"),animations="disabled")
        page.get_by_role("link",name="See selected work").click()
        assert page.evaluate("location.hash")=="#work"
        faq=page.get_by_text("Can I start with a small project?",exact=True)
        faq.focus()
        page.keyboard.press("Enter")
        assert faq.locator("..").get_attribute("open") is not None
        assert page.get_by_role("link",name="Enquire on Fiverr").get_attribute("href")=="https://www.fiverr.com/s/qbbxeDg"
        assert page.get_by_role("link",name="Try the booking concept").get_attribute("href").endswith("/Coding-agent/dental/")
        assert ("noindex" not in page.locator("meta[name=robots]").get_attribute("content")) == args.production
        if args.production:
            canonical=page.locator("link[rel=canonical]").get_attribute("href")
            assert canonical == args.canonical
            assert canonical in page.request.get(urljoin(args.url,"sitemap.xml")).text()
        assert page.request.get(urljoin(args.url,"assets/social.png")).ok
        motion=page.get_by_label("Afterlight, a six-second silent motion study")
        assert motion.get_attribute("preload")=="none"
        assert motion.get_attribute("poster")==urljoin(args.url,"assets/afterlight-poster.webp").replace(page.evaluate("location.origin"),"")
        clip=page.get_by_role("link",name="Download the clip")
        assert clip.get_attribute("href")==urljoin(args.url,"assets/afterlight.mp4").replace(page.evaluate("location.origin"),"")
        if w==390:
            assert page.evaluate("performance.getEntriesByType('resource').every(r=>!r.name.endsWith('afterlight.mp4'))")
            motion.scroll_into_view_if_needed()
            motion.evaluate("v=>v.play()")
            page.wait_for_function("v=>v.currentTime>.15",arg=motion.element_handle())
            assert 5.8<motion.evaluate("v=>v.duration")<6.2
            motion.evaluate("v=>v.pause()")
        page.close()
        print(f"{w}px: navigation, overflow, canvas, keyboard FAQ, SEO and destinations OK")
    for opts in [{"reduced_motion":"reduce"},{"java_script_enabled":False}]:
        page=browser.new_page(viewport={"width":390,"height":844},**opts)
        page.goto(args.url)
        assert page.locator(".scene-fallback").is_visible()
        assert page.locator(".scene-fallback").evaluate("img=>img.complete&&img.naturalWidth>0")
        assert page.get_by_text("Websites & landing pages",exact=True).is_visible()
        assert page.locator(".scene-live").count()==0
        assert page.locator("#motion-toggle").is_hidden()
        page.close()
        print(f"{opts}: static artwork and content OK")
    assert not errors,errors
    browser.close()
