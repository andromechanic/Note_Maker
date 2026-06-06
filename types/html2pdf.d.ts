declare module "html2pdf.js" {
  type Html2PdfOptions = {
    margin?: number | number[];
    filename?: string;
    image?: {
      type?: "jpeg" | "png" | "webp";
      quality?: number;
    };
    html2canvas?: {
      backgroundColor?: string | null;
      scale?: number;
      useCORS?: boolean;
      scrollX?: number;
      scrollY?: number;
      windowWidth?: number;
    };
    jsPDF?: {
      unit?: string;
      format?: string;
      orientation?: "portrait" | "landscape";
      compress?: boolean;
    };
    pagebreak?: {
      mode?: string | string[];
      avoid?: string | string[];
    };
  };

  type Html2PdfWorker = {
    set(options: Html2PdfOptions): Html2PdfWorker;
    from(element: HTMLElement): Html2PdfWorker;
    save(filename?: string): Promise<void>;
  };

  function html2pdf(): Html2PdfWorker;

  export default html2pdf;
}
