const LAYER_DATA = {
  app: {
    title: "Application Layer — DNS & HTTPS (HTTP/2 over TLS)",
    summary:
      "Before fetching HTML/CSS/JS assets, the client queries DNS (UDP/53) to resolve bluesblue320-hue.github.io into GitHub Pages Fastly CDN anycast IPv4/IPv6 addresses, then exchanges encrypted HTTP requests over port 443.",
    filter: "Wireshark Display Filter: dns || tls || http"
  },
  transport: {
    title: "Transport Layer — TCP Three-Way Handshake & TLS 1.3",
    summary:
      "TCP establishes a reliable byte stream via SYN -> SYN-ACK -> ACK on port 443, manages sliding-window flow control and acknowledgments, and encapsulates the TLS 1.3 handshake (ClientHello, ServerHello, EncryptedExtensions).",
    filter: "Wireshark Display Filter: tcp.port == 443"
  },
  network: {
    title: "Internet Layer — IPv4/IPv6 Routing & ICMP Diagnostics",
    summary:
      "IP packets carry source and destination addresses across autonomous systems toward GitHub's Fastly edge nodes (185.199.108.153/109.153/110.153/111.153). Diagnostic tools ping and tracert rely on ICMP Echo Request/Reply and TTL expiration.",
    filter: "Wireshark Display Filter: ip.addr == 185.199.108.153 || icmp"
  },
  link: {
    title: "Network Access Layer — Local Frame Delivery & ARP",
    summary:
      "Ethernet or IEEE 802.11 Wi-Fi frames encapsulate IP packets between the local host interface and the default gateway router using MAC addressing resolved via ARP.",
    filter: "Wireshark Display Filter: eth || arp"
  }
};

function renderLayer(key) {
  const info = LAYER_DATA[key];
  const container = document.getElementById("layerDetail");
  if (!info || !container) return;
  container.innerHTML = `
    <h3>${info.title}</h3>
    <p>${info.summary}</p>
    <code>${info.filter}</code>
  `;
}

document.querySelectorAll(".layer-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".layer-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderLayer(btn.dataset.layer);
  });
});

document.getElementById("themeToggle")?.addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
});

window.addEventListener("load", () => {
  renderLayer("app");

  document.getElementById("telHost").textContent = window.location.hostname || "local-file";
  const navEntries = performance.getEntriesByType("navigation");
  if (navEntries && navEntries.length > 0) {
    const nav = navEntries[0];
    const dns = Math.max(0, nav.domainLookupEnd - nav.domainLookupStart).toFixed(2);
    const tcp = Math.max(0, nav.connectEnd - nav.connectStart).toFixed(2);
    const ttfb = Math.max(0, nav.responseStart - nav.requestStart).toFixed(2);
    const load = Math.max(0, nav.domComplete - nav.startTime).toFixed(2);

    document.getElementById("telProto").textContent = nav.nextHopProtocol || window.location.protocol.replace(":", "");
    document.getElementById("telDns").textContent = `${dns} ms`;
    document.getElementById("telTcp").textContent = `${tcp} ms`;
    document.getElementById("telTtfb").textContent = `${ttfb} ms`;
    document.getElementById("telLoad").textContent = `${load} ms`;
  }
});
