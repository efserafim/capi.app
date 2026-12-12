"use client";

import { useEffect } from "react";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function animateCount(el: HTMLElement) {
  const raw = el.dataset.lpCount;
  if (!raw) return;
  const target = Number(raw);
  if (!Number.isFinite(target)) return;

  const prefix = el.dataset.lpPrefix ?? "";
  const suffix = el.dataset.lpSuffix ?? "";
  const format = el.dataset.lpFormat;

  const duration = 900;
  const start = performance.now();

  const frame = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - (1 - t) ** 3;
    const value = Math.round(target * eased);
    if (format === "currency") {
      el.textContent = `${prefix}${value.toLocaleString("pt-BR")}${suffix}`;
    } else {
      el.textContent = `${prefix}${value}${suffix}`;
    }
    if (t < 1) requestAnimationFrame(frame);
  };

  requestAnimationFrame(frame);
}

export function LandingMotion() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    document.documentElement.classList.add("js-motion");

    // Com motion ativo, números partem de zero até o reveal (sem JS ficam no valor final SSR).
    document.querySelectorAll<HTMLElement>("[data-lp-count]").forEach((el) => {
      const prefix = el.dataset.lpPrefix ?? "";
      const suffix = el.dataset.lpSuffix ?? "";
      el.textContent = `${prefix}0${suffix}`;
    });

    const reveal = (el: Element) => {
      el.classList.add("is-visible");
      el.querySelectorAll<HTMLElement>("[data-lp-count]").forEach((node) => {
        if (node.dataset.lpCounted === "1") return;
        node.dataset.lpCounted = "1";
        animateCount(node);
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal(entry.target);
          const children = entry.target.querySelectorAll(".lp-reveal-child");
          children.forEach((child, index) => {
            window.setTimeout(() => {
              child.classList.add("is-visible");
            }, index * 80);
          });
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );

    document.querySelectorAll(".lp-reveal, .lp-chart, .lp-float-chip").forEach((el) => {
      io.observe(el);
    });

    const header = document.querySelector(".lp-header");
    const onScroll = () => {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.documentElement.classList.remove("js-motion");
    };
  }, []);

  return null;
}
