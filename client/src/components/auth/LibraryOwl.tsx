import { useEffect, useRef } from "react";

export default function LibraryOwl() {
    const scene = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const element = scene.current;
        if (!element) return;
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        function track(event: PointerEvent) {
            if (motion.matches || event.pointerType === "touch" || !element) return;
            const box = element.getBoundingClientRect();
            const dx = event.clientX - box.left - box.width / 2;
            const dy = event.clientY - box.top - box.height / 2;
            const distance = Math.max(100, Math.hypot(dx, dy));
            element.style.setProperty("--look-x", (5 * dx / distance) + "px");
            element.style.setProperty("--look-y", (5 * dy / distance) + "px");
        }
        window.addEventListener("pointermove", track, { passive: true });
        return () => window.removeEventListener("pointermove", track);
    }, []);
    return <div className="owl-scene" ref={scene} aria-hidden="true">
        <div className="owl-moon" />
        <div className="owl-body">
            <div className="owl-face">
                <i className="owl-eye" /><i className="owl-eye" />
            </div>
            <i className="owl-beak" /><i className="owl-wing" />
        </div>
        <div className="owl-volume volume-top" /><div className="owl-volume volume-bottom" />
    </div>;
}
