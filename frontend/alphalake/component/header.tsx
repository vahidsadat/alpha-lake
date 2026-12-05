"use client";

import { useState } from "react";
import { Bell, Menu } from "lucide-react";
import SearchBar from "./searchbar";

export default function Header({ onMenu }: { onMenu: () => void }) {
  const [searchTerm, setSearchTerm] = useState("");
  return (
    <header className="grid h-16 shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-3 md:px-5">
      <div className="flex w-10 items-center md:w-[92px]">
        <button
          type="button"
          onClick={onMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-card md:hidden"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
      </div>
      <div className="mx-auto w-full max-w-xl min-w-0">
        <SearchBar searchTerm={searchTerm} onSearchTermChange={setSearchTerm} />
      </div>
      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-card"
          aria-label="Notifications"
        >
          <Bell size={18} />
        </button>
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
          N
        </span>
      </div>
    </header>
  );
}
