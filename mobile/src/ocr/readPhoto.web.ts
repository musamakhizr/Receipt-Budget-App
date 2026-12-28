import type { Worker } from 'tesseract.js';

import type { Word } from '../domain/receipt';

export const canReadPhotos = true;

export const readerNote = 'Photos are read in this browser and never sent.';

/** Reads the words inside the browser. The files of the reader come from this app (scripts/copy-ocr-files.js). */
export async function readPhoto(uri: string): Promise<Word[]> {
  const worker = await startReader();
  try {
    const { data } = await worker.recognize(uri, {}, { blocks: true });
    const lines = (data.blocks ?? []).flatMap((block) => block.paragraphs.flatMap((paragraph) => paragraph.lines));
    return lines
      .flatMap((line) => line.words)
      .map(({ text, bbox }) => ({ text, x: bbox.x0, y: bbox.y0, width: bbox.x1 - bbox.x0, height: bbox.y1 - bbox.y0 }));
  } finally {
    await worker.terminate();
  }
}

async function startReader(): Promise<Worker> {
  const { createWorker } = await import('tesseract.js');
  const files = `${window.location.origin}/ocr`;
  // Some errors at the start reach only the errorHandler, and createWorker would wait for ever.
  return new Promise((resolve, reject) => {
    createWorker('eng', 1, { workerPath: `${files}/worker.min.js`, corePath: files, langPath: files, gzip: false, errorHandler: reject }).then(
      resolve,
      reject,
    );
  });
}
