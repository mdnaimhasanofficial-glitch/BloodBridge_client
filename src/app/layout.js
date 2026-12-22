import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import { SITE_URL } from "@/lib/site";

const extensionAttributeCleanupScript = `
(function () {
  var attributes = ["bis_skin_checked", "bis_register"];
  var selector = attributes.map(function (name) { return "[" + name + "]"; }).join(",");
  function strip(element) {
    if (!element || typeof element.hasAttribute !== "function") return;
    for (var i = 0; i < attributes.length; i++) {
      if (element.hasAttribute(attributes[i])) element.removeAttribute(attributes[i]);
    }
  }
  function stripTree(root) {
    strip(root);
    if (!root || typeof root.querySelectorAll !== "function") return;
    var nodes = root.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) strip(nodes[i]);
  }
  stripTree(document.documentElement);
  var observer = new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i++) {
      var mutation = mutations[i];
      if (mutation.type === "attributes") strip(mutation.target);
      else if (mutation.type === "childList") {
        for (var j = 0; j < mutation.addedNodes.length; j++) stripTree(mutation.addedNodes[j]);
      }
    }
  });
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: attributes,
  });
  function stop() {
    stripTree(document.documentElement);
    observer.disconnect();
  }
  if (document.readyState === "complete") setTimeout(stop, 1500);
  else window.addEventListener("load", function () { setTimeout(stop, 1500); }, { once: true });
})();
`;

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "BloodBridge — Connecting Lives Through Every Drop",
    template: "%s | BloodBridge",
  },
  description:
    "BloodBridge connects blood donors with people in urgent need. Find donors, respond to blood requests, and help save lives.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    siteName: "BloodBridge",
    type: "website",
  },
  // Stop iOS Safari from auto-linking the phone number / email on the contact
  // section before hydration, which would change the SSR markup.
  other: {
    "format-detection": "telephone=no, date=no, email=no, address=no",
  },
};

export default function RootLayout({ children }) {
  return (
    // Browser extensions, translators and iOS data detectors may add
    // attributes to <html>/<body> before React hydrates. Suppression here is
    // one level deep only — real mismatches inside the app still surface.
    <html
      lang="en"
      className={`${inter.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        {/* Bitdefender TrafficLight adds bis_skin_checked/bis_register to DOM
            nodes before React hydrates (including Next's hidden metadata
            boundary). Remove only those known extension attributes early so
            real app mismatches still surface. */}
        <script dangerouslySetInnerHTML={{ __html: extensionAttributeCleanupScript }} />
        {/* Material Symbols Outlined — the icon set used by the design export.
            React 19 hoists this <link> into <head> automatically. */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0"
          rel="stylesheet"
        />
        <AuthProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
