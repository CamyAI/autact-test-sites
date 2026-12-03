/* AUTACT test app, GitHub Pages build: PDFs are published as real .pdf files and linked directly.
   This shim keeps the PdfOpen API for callers: open(pdfUrl, opts) saves (opts.download = file name) or opens the plain .pdf.
   No base64 text files are used on this host. */
(function () {
  "use strict";
  function fetchBlob(pdfUrl) {
    return fetch(pdfUrl, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("status " + r.status);
      return r.blob();
    });
  }
  function open(pdfUrl, opts) {
    opts = opts || {};
    if (opts.download) {
      var a = document.createElement("a");
      a.href = pdfUrl;
      a.download = opts.download;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else {
      window.open(pdfUrl, "_blank");
    }
    return Promise.resolve();
  }
  function click() { return true; } /* plain links: let the browser follow the href */
  window.PdfOpen = { fetchBlob: fetchBlob, open: open, click: click };
})();
