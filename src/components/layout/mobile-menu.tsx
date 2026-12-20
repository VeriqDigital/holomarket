"use client";
import Link from "next/link";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { navigation } from "@/lib/site-config";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const menu = dialog.current;
    if (open) {
      menu?.showModal();
      firstLink.current?.focus();
    } else if (menu?.open) {
      menu.close();
      trigger.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onResize = () => {
      if (window.matchMedia("(min-width: 768px)").matches) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  function followSection(href: string) {
    setOpen(false);
    // Move focus with the anchor so keyboard users continue at their destination.
    if (href.startsWith("/#") && window.location.pathname === "/")
      requestAnimationFrame(() => {
        document.getElementById(href.slice(2))?.focus({ preventScroll: true });
      });
  }

  function containFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const controls =
      dialog.current?.querySelectorAll<HTMLElement>("button, a[href]");
    if (!controls?.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div className="mobile-menu">
      <button
        className="menu-trigger"
        type="button"
        aria-label="Menu"
        ref={trigger}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <span>Menu</span>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
          <path
            d="M3 7h18M3 16h18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </button>
      <dialog
        id="mobile-navigation"
        ref={dialog}
        className="menu-dialog"
        aria-labelledby="menu-title"
        onKeyDown={containFocus}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
      >
        <div className="menu-content">
          <div className="menu-top">
            <p id="menu-title" className="eyebrow">
              Explore Holo Market
            </p>
            <button
              type="button"
              className="menu-close"
              onClick={() => setOpen(false)}
            >
              Close <span aria-hidden="true">×</span>
            </button>
          </div>
          <nav aria-label="Mobile navigation">
            {navigation.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                ref={index === 0 ? firstLink : undefined}
                onClick={() => followSection(item.href)}
              >
                {item.label}
                <span aria-hidden="true">↗</span>
              </Link>
            ))}
          </nav>
          <p className="menu-note">Cards & collectibles · Lisle, Illinois</p>
        </div>
      </dialog>
    </div>
  );
}
