import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "@iconify/react";

const BASE_TRIGGER =
  "flex w-full cursor-pointer items-center justify-between gap-2 text-left outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const DEFAULT_TRIGGER =
  "rounded-lg border border-black/15 bg-white px-3 py-2 text-sm font-medium text-black focus:border-primary focus:ring-2 focus:ring-primary/20";

const MENU_MAX_HEIGHT = 280;
const EXIT_DURATION = 150;

function opsiDari(children) {
  return Children.toArray(children)
    .filter(isValidElement)
    .map((child) => ({
      value: String(child.props.value ?? ""),
      label: child.props.children,
      disabled: Boolean(child.props.disabled),
    }));
}

function cariIndexAktif(daftar, mulai, arah) {
  if (!daftar.length) return -1;
  let next = mulai;
  for (let langkah = 0; langkah < daftar.length; langkah += 1) {
    next = (next + arah + daftar.length) % daftar.length;
    if (!daftar[next].disabled) return next;
  }
  return mulai;
}

export default function DropdownSelect({
  id,
  value,
  onChange,
  label,
  placeholder = "Pilih...",
  children,
  className = "",
  triggerClassName = "",
  disabled = false,
  searchable,
}) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState(null);
  const [placement, setPlacement] = useState("bottom");
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchRef = useRef(null);
  const exitTimerRef = useRef(null);

  const options = useMemo(() => opsiDari(children), [children]);
  const showSearch = searchable ?? options.length > 6;
  const valueString = String(value ?? "");
  const selected = options.find((option) => option.value === valueString);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!showSearch || !keyword) return options;
    return options.filter((option) =>
      String(option.label).toLowerCase().includes(keyword),
    );
  }, [options, query, showSearch]);

  const updatePosition = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp =
      spaceBelow < Math.min(MENU_MAX_HEIGHT, 200) && rect.top > spaceBelow;

    setPlacement(openUp ? "top" : "bottom");
    setPosition({
      left: rect.left,
      width: rect.width,
      ...(openUp
        ? {
            bottom: window.innerHeight - rect.top + 6,
            maxHeight: Math.max(
              140,
              Math.min(MENU_MAX_HEIGHT, rect.top - 12),
            ),
          }
        : {
            top: rect.bottom + 6,
            maxHeight: Math.max(
              140,
              Math.min(MENU_MAX_HEIGHT, spaceBelow - 12),
            ),
          }),
    });
  }, []);

  const openPanel = useCallback(() => {
    if (disabled) return;
    const indexTerpilih = filtered.findIndex(
      (option) => option.value === valueString,
    );
    clearTimeout(exitTimerRef.current);
    exitTimerRef.current = null;
    setClosing(false);
    setQuery("");
    setActiveIndex(indexTerpilih >= 0 ? indexTerpilih : 0);
    setOpen(true);
  }, [disabled, filtered, valueString]);

  const closePanel = useCallback(() => {
    setOpen(false);
    setClosing(true);
    setQuery("");
    setActiveIndex(-1);
    clearTimeout(exitTimerRef.current);
    exitTimerRef.current = setTimeout(() => setClosing(false), EXIT_DURATION);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(exitTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!open) return undefined;

    updatePosition();
    const handleMove = (event) => {
      if (
        event?.type === "scroll" &&
        panelRef.current?.contains(event.target)
      ) {
        return;
      }
      updatePosition();
    };
    window.addEventListener("scroll", handleMove, true);
    window.addEventListener("resize", handleMove);
    return () => {
      window.removeEventListener("scroll", handleMove, true);
      window.removeEventListener("resize", handleMove);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return undefined;

    const handleOutside = (event) => {
      if (
        triggerRef.current?.contains(event.target) ||
        panelRef.current?.contains(event.target)
      ) {
        return;
      }
      closePanel();
    };

    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open, closePanel]);

  const panelReady = (open || closing) && Boolean(position);

  useEffect(() => {
    if (!open || !panelReady) return;
    if (showSearch) searchRef.current?.focus();
    else panelRef.current?.focus();
  }, [open, panelReady, showSearch]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    panelRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const pilihOpsi = (option) => {
    if (!option || option.disabled) return;
    onChange?.(option.value);
    closePanel();
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openPanel();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPanel();
    }
  };

  const handlePanelKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closePanel();
      triggerRef.current?.focus();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => cariIndexAktif(filtered, current, 1));
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => cariIndexAktif(filtered, current, -1));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      pilihOpsi(filtered[activeIndex]);
      return;
    }

    if (event.key === "Tab") {
      closePanel();
    }
  };

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => (open ? closePanel() : openPanel())}
        onKeyDown={handleTriggerKeyDown}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`${BASE_TRIGGER} ${
          triggerClassName || DEFAULT_TRIGGER
        }`}
      >
        <span
          className={`min-w-0 flex-1 truncate ${
            selected ? "" : "text-black/40"
          }`}
        >
          {selected ? selected.label : placeholder}
        </span>
        <Icon
          icon="lucide:chevron-down"
          aria-hidden="true"
          className={`ml-auto h-4 w-4 shrink-0 text-black/40 transition-transform duration-300 ease-in-out ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {panelReady &&
        position &&
        createPortal(
          <div
            ref={panelRef}
            tabIndex={-1}
            role="listbox"
            aria-label={label}
            onKeyDown={handlePanelKeyDown}
            style={{
              position: "fixed",
              left: position.left,
              width: position.width,
              top: position.top,
              bottom: position.bottom,
              maxHeight: position.maxHeight,
              zIndex: 1000,
              transformOrigin: placement === "top" ? "bottom" : "top",
              "--dropdown-shift": placement === "top" ? "4px" : "-4px",
            }}
            className={`flex transform-gpu flex-col overflow-hidden rounded-lg border border-black/10 bg-white shadow-lg outline-none ${
              open
                ? "dropdown-panel-in"
                : "dropdown-panel-out pointer-events-none"
            }`}
          >
            {showSearch && (
              <div className="border-b border-black/10 p-1.5">
                <div className="relative">
                  <Icon
                    icon="lucide:search"
                    aria-hidden="true"
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-black/30"
                  />
                  <input
                    ref={searchRef}
                    type="text"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setActiveIndex(0);
                    }}
                    placeholder="Cari..."
                    aria-label={`Cari ${label ?? "opsi"}`}
                    className="w-full rounded-md border border-black/10 bg-white py-1.5 pl-8 pr-2 text-[13px] font-medium text-black outline-none placeholder:text-black/30 focus:border-primary"
                  />
                </div>
              </div>
            )}

            <div className="min-h-0 flex-1 overflow-y-auto p-2 text-sm font-medium">
              {filtered.length === 0 ? (
                <p className="px-2 py-2 text-[13px] font-medium text-black/40">
                  Tidak ada opsi.
                </p>
              ) : (
                filtered.map((option, index) => {
                  const terpilih = option.value === valueString;
                  const aktif = index === activeIndex;
                  return (
                    <button
                      key={`${option.value}-${index}`}
                      type="button"
                      role="option"
                      aria-selected={terpilih}
                      disabled={option.disabled}
                      data-index={index}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => pilihOpsi(option)}
                      className={`flex w-full items-center rounded p-2 text-left transition-colors ${
                        aktif ? "bg-primary/5" : ""
                      } hover:bg-primary/5 ${
                        terpilih
                          ? "font-semibold text-primary"
                          : "font-medium text-black"
                      } disabled:cursor-not-allowed disabled:opacity-40`}
                    >
                      <span className="min-w-0 truncate">{option.label}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
