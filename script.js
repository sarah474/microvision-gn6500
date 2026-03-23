// 1. 載入動畫 (幾何位置修正)
const loaderPercent = document.getElementById('loaderPercent');
const waferOutline = document.querySelector('.wafer-outline');
let progress = 0;
const loaderInterval = setInterval(() => {
    progress += Math.floor(Math.random() * 4) + 1;
    if (progress >= 100) {
        progress = 100;
        clearInterval(loaderInterval);
        finishLoading();
    }
    loaderPercent.innerText = `${progress.toString().padStart(2, '0')}%`;
    waferOutline.style.strokeDashoffset = 300 - (progress * 3);
}, 50);

function finishLoading() {
    gsap.timeline()
        .to("#loader", { y: "-100%", duration: 1.5, ease: "expo.inOut", delay: 0.5 })
        .to(".main-header", { opacity: 1, duration: 1 }, "-=0.8")
        .call(startHeroAnimation);
}

// 2. 初始化平滑捲動 (Lenis)
const lenis = new Lenis({ 
    duration: 1.8, 
    smoothWheel: true, 
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) 
});
function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
requestAnimationFrame(raf);

// 3. GSAP 核心註冊
gsap.registerPlugin(ScrollTrigger);

// 自定義游標
const cursor = document.getElementById('cursor');
const follower = document.getElementById('follower');
document.addEventListener('mousemove', (e) => {
    gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0 });
    gsap.to(follower, { x: e.clientX - 17, y: e.clientY - 17, duration: 0.4, ease: "power2.out" });
});

// Hero 動畫
function startHeroAnimation() {
    const heroTl = gsap.timeline({ defaults: { ease: "expo.out" } });
    heroTl.to("#heroBg", { scale: 1, duration: 3 })
          .to("#heroTitle span i", { y: 0, duration: 2, stagger: 0.3 }, "-=2.5")
          .fromTo(".scan-pulse", { left: "-100%" }, { left: "200%", duration: 4, repeat: -1, ease: "power1.inOut" });
}

// --- 進化敘事掃描線 ---
gsap.to("#evoScanner", {
    top: "100%",
    scrollTrigger: {
        trigger: ".evo-comparison-flow",
        start: "top 70%",
        end: "bottom 70%",
        scrub: true
    }
});

// --- 橫向捲動核心 ---
const horizontalWrapper = document.querySelector(".horizontal-wrapper");
const scrollTween = gsap.to(horizontalWrapper, {
    x: () => -(horizontalWrapper.scrollWidth - window.innerWidth),
    ease: "none",
    scrollTrigger: {
        trigger: "#horizontal",
        pin: true,
        scrub: 1.5,
        end: () => "+=" + horizontalWrapper.scrollWidth,
        invalidateOnRefresh: true
    }
});

gsap.utils.toArray(".page").forEach((slide) => {
    const bgText = slide.querySelector(".bg-text");
    const text = slide.querySelector(".page-text");
    const img = slide.querySelector("img");
    gsap.to(bgText, { x: -250, scrollTrigger: { trigger: slide, containerAnimation: scrollTween, scrub: true } });
    gsap.from(text, { y: 100, opacity: 0, duration: 1.4, scrollTrigger: { trigger: slide, containerAnimation: scrollTween, start: "left 85%", toggleActions: "play none none reverse" } });
    gsap.from(img, { scale: 0.9, opacity: 0, duration: 1.8, scrollTrigger: { trigger: slide, containerAnimation: scrollTween, start: "left 70%" } });
});

// --- 元素淡入 (Reveal) ---
gsap.utils.toArray(".reveal").forEach((el) => {
    gsap.from(el, {
        y: 100, opacity: 0, duration: 2, ease: "power4.out",
        scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" }
    });
});

// --- Gallery 揭露動畫 ---
gsap.utils.toArray(".cap-gallery-item").forEach((item) => {
    ScrollTrigger.create({
        trigger: item,
        start: "top 65%",
        onEnter: () => item.classList.add("visible"),
        onLeaveBack: () => item.classList.remove("visible")
    });
});

// Navbar 捲動效果
ScrollTrigger.create({
    start: "top -60",
    onUpdate: (self) => {
        const navbar = document.getElementById('navbar');
        if (self.direction === 1) navbar.classList.add('scrolled');
        else if (window.scrollY < 60) navbar.classList.remove('scrolled');
    }
});

// 同步 Lenis 與 ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);
window.addEventListener('load', () => { ScrollTrigger.refresh(); });

// 錨點平滑捲動
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const target = document.querySelector(targetId);
        if (target) lenis.scrollTo(target, { offset: -70 });
    });
});