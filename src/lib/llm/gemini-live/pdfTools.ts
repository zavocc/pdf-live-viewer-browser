"use client";

type PdfToolContext = {
  currentPage: number;
  file: File | null;
};

type PdfToolResult = {
  fileName?: string;
  page: number;
  pageCount: number;
  text: string;
};

type PdfTextCacheEntry = {
  documentPromise?: Promise<any>;
  pageCountPromise?: Promise<number>;
  pageTextByNumber: Map<number, Promise<string>>;
};

const pdfTextCache = new WeakMap<File, PdfTextCacheEntry>();

function getCacheEntry(file: File) {
  let cacheEntry = pdfTextCache.get(file);

  if (!cacheEntry) {
    cacheEntry = {
      pageTextByNumber: new Map(),
    };
    pdfTextCache.set(file, cacheEntry);
  }

  return cacheEntry;
}

async function loadPdfDocument(file: File) {
  const cacheEntry = getCacheEntry(file);

  if (!cacheEntry.documentPromise) {
    cacheEntry.documentPromise = file.arrayBuffer().then((buffer) => {
      return import("@/lib/pdf/pdfjs").then(({ pdfjs }) => {
        const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
        return loadingTask.promise;
      });
    });
  }

  return cacheEntry.documentPromise;
}

async function getPdfPageCount(file: File) {
  const cacheEntry = getCacheEntry(file);

  if (!cacheEntry.pageCountPromise) {
    cacheEntry.pageCountPromise = loadPdfDocument(file).then(
      (documentProxy) => documentProxy.numPages,
    );
  }

  return cacheEntry.pageCountPromise;
}

async function extractPageText(file: File, pageNumber: number) {
  const cacheEntry = getCacheEntry(file);
  const existingPagePromise = cacheEntry.pageTextByNumber.get(pageNumber);

  if (existingPagePromise) {
    return existingPagePromise;
  }

  const pagePromise = loadPdfDocument(file).then(async (documentProxy) => {
    const page = await documentProxy.getPage(pageNumber);
    const textContent = await page.getTextContent();

    return textContent.items
      .map((item: { str?: string }) => item.str ?? "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  });

  cacheEntry.pageTextByNumber.set(pageNumber, pagePromise);

  return pagePromise;
}

export async function fetchCurrentPdfText({
  currentPage,
  file,
}: PdfToolContext): Promise<PdfToolResult> {
  if (!file) {
    return {
      page: 1,
      pageCount: 0,
      text: "",
    };
  }

  const pageCount = await getPdfPageCount(file);
  const targetPage = Math.min(Math.max(currentPage, 1), pageCount);
  const text = await extractPageText(file, targetPage);

  return {
    fileName: file.name,
    page: targetPage,
    pageCount,
    text,
  };
}

export async function fetchPdfTextForPage(
  file: File,
  requestedPage: number,
): Promise<PdfToolResult> {
  const pageCount = await getPdfPageCount(file);
  const targetPage = Math.min(Math.max(requestedPage, 1), pageCount);
  const text = await extractPageText(file, targetPage);

  return {
    fileName: file.name,
    page: targetPage,
    pageCount,
    text,
  };
}
