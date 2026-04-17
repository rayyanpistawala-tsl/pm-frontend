import { useState } from "react";
import { cn } from "@/lib/utils";
import { useDashboard } from "@/context/DashboardContext";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Tag,
  Settings,
  BarChart2,
  Users,
  Database,
  BrainCircuit,
  ChevronDown,
  ChevronRight,
  X,
} from "lucide-react";

const NAV = [
  {
    group: "Overview",
    items: [
      { label: "Dashboard", target: "dashboard", icon: LayoutDashboard },
    ],
  },
  {
    group: "Brands",
    items: [
      {
        label: "Brands",
        icon: Tag,
        children: [
          { label: "Brand Settings", target: "brands", adminOnly: true },
          { label: "Campaigns & Ads", target: "campaigns" },
        ],
      },
    ],
  },
  {
    group: "Admin",
    adminOnly: true,
    items: [
      { label: "Admin Users", target: "adminUsers", icon: Users },
      { label: "DB Sync Stats", target: "dbStats", icon: Database },
    ],
  },
  {
    group: "Intelligence",
    items: [
      { label: "Analysis & Copilot", target: "analysis", icon: BrainCircuit },
    ],
  },
];

function NavItem({ item, activeSection, onNav, depth = 0 }) {
  const { isBrandAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const Icon = item.icon;

  if (item.adminOnly && !isBrandAdmin()) return null;

  // Parent with children
  if (item.children) {
    const hasActiveChild = item.children.some((c) => c.target === activeSection);
    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors",
            hasActiveChild
              ? "bg-cyan-50 text-cyan-900 font-medium"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          )}
        >
          {Icon && <Icon size={16} className="shrink-0" />}
          <span className="flex-1 text-left">{item.label}</span>
          {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        {open && (
          <div className="ml-4 mt-0.5 border-l border-border pl-3 flex flex-col gap-0.5">
            {item.children.map((child) => (
              <NavItem key={child.target} item={child} activeSection={activeSection} onNav={onNav} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Leaf item
  const active = activeSection === item.target;
  return (
    <button
      onClick={() => onNav(item.target)}
      className={cn(
        "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors",
        active
          ? "bg-cyan-500 text-white font-medium shadow-sm"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      )}
    >
      {Icon && <Icon size={16} className="shrink-0" />}
      <span>{item.label}</span>
    </button>
  );
}

export function Sidebar({ open, onClose }) {
  const { activeSection, setActiveSection } = useDashboard();
  const { isBrandAdmin } = useAuth();

  function nav(target) {
    setActiveSection(target);
    onClose?.(); // close on mobile after nav
  }

  const content = (
    <div className="flex flex-col h-full">
      {/* Sidebar header */}
      <div className="flex items-center justify-between px-4 h-14 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-cyan-500 flex items-center justify-center">
            <span className="text-white text-xs font-bold">AI</span>
          </div>
          <span className="font-bold text-sm">Ads Intelligence</span>
        </div>
        {/* Close button — mobile only */}
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-4">
        {NAV.map((group) => {
          if (group.adminOnly && !isBrandAdmin()) return null;
          return (
            <div key={group.group}>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-3 mb-1.5">
                {group.group}
              </div>
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => (
                  <NavItem
                    key={item.target || item.label}
                    item={item}
                    activeSection={activeSection}
                    onNav={nav}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border shrink-0">
        <div className="text-[10px] text-muted-foreground text-center">
          Ads Intelligence v1.0
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar — always visible */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-border h-screen sticky top-0 shrink-0">
        {content}
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          {/* Drawer */}
          <aside className="relative w-64 bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
