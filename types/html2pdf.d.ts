declare module "html2pdf.js" {
  type Html2PdfWorker = {
    from(element: HTMLElement): Html2PdfWorker;
    save(filename?: string): void;
  };

  function html2pdf(): Html2PdfWorker;

  export default html2pdf;
}
