"use client";

import { usePathname } from "next/navigation";
import { findStatue, interestLink } from "@/content/statues";
import { site, whatsappLink } from "@/lib/site";

/** Chat button on every page. On a statue page the message already names that statue. */
export default function WhatsAppButton() {
  const statue = findStatue(usePathname().split("/")[2] ?? "");
  const href = statue ? interestLink(statue) : whatsappLink(`Namaste, I have a question for ${site.name}.`);
  return (
    <a className="chat" href={href} target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3a9 9 0 0 0-7.75 13.57L3 21l4.55-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9.1 7.6c-.2-.45-.4-.46-.6-.47h-.5c-.2 0-.5.07-.75.35-.26.28-.98.96-.98 2.33s1 2.7 1.14 2.89c.14.18 1.94 3.1 4.8 4.22 2.37.93 2.85.75 3.37.7.51-.05 1.66-.68 1.9-1.33.23-.66.23-1.22.16-1.34-.07-.11-.26-.18-.54-.32s-1.66-.82-1.92-.91c-.25-.1-.44-.14-.63.14-.18.28-.72.91-.89 1.1-.16.18-.32.2-.6.06s-1.19-.44-2.26-1.4c-.84-.74-1.4-1.66-1.56-1.94-.17-.28-.02-.43.12-.57.13-.13.28-.33.42-.49.14-.16.19-.28.28-.47.1-.18.05-.35-.02-.49-.07-.14-.62-1.52-.86-2.06Z" fill="currentColor" transform="translate(1.6 1.5) scale(.87)" />
      </svg>
      <span>Chat on WhatsApp</span>
    </a>
  );
}
