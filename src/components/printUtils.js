// Utility to set print size dynamically
export function setPrintSize(size) {
  let style = document.getElementById("print-size-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "print-size-style";
    document.head.appendChild(style);
  }
  style.innerHTML = `
    @media print {
      @page {
        size: ${size};
      }
    }
  `;
}
