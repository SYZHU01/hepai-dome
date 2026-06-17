import { toPng } from 'html-to-image';

const waitForImages = (root: HTMLElement) => {
  const images = Array.from(root.querySelectorAll('img'));
  return Promise.all(
    images.map(
      (image) =>
        new Promise<void>((resolve) => {
          if (image.complete) {
            resolve();
            return;
          }
          image.onload = () => resolve();
          image.onerror = () => resolve();
        }),
    ),
  );
};

export async function exportMemoirScrollImage(node: HTMLElement): Promise<string> {
  await waitForImages(node);
  await new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => resolve());
    });
  });

  return toPng(node, {
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: '#F7F2EA',
  });
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}
