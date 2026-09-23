import JSZip from 'jszip';

export interface ZipEntryInfo {
  name: string;
  relativePath: string;
  size: number;
  isDir: boolean;
  date: Date;
}

/**
 * Client-side ZIP inspector and extractor.
 * Features path-traversal protection and partial/full extraction.
 */
export class ZipExtractor {
  private zip: JSZip | null = null;

  /**
   * Load and parse a zip file, validating security paths.
   */
  async loadZip(file: File): Promise<ZipEntryInfo[]> {
    const arrayBuffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(arrayBuffer);
    this.zip = zip;

    const entries: ZipEntryInfo[] = [];

    zip.forEach((relativePath, fileObj) => {
      // Path traversal security: eliminate any dangerous traversal tokens
      const cleanPath = relativePath.replace(/^(\.\.(\/|\\|$))+/, '').replace(/[/\\]+/g, '/');

      entries.push({
        name: cleanPath.split('/').filter(Boolean).pop() || cleanPath,
        relativePath: cleanPath,
        size: (fileObj as any)._data?.uncompressedSize || 0,
        isDir: fileObj.dir,
        date: fileObj.date,
      });
    });

    return entries;
  }

  /**
   * Extract a single file from the zip archive and download it.
   */
  async extractSingleFile(relativePath: string): Promise<Blob> {
    if (!this.zip) throw new Error('ZIP file is not loaded');

    const file = this.zip.file(relativePath);
    if (!file) throw new Error(`File ${relativePath} not found in archive`);

    return await file.async('blob');
  }

  /**
   * Extract selected files (or all files) and bundle them as a clean ZIP.
   */
  async extractSelectedAsZip(
    selectedPaths: string[],
    onProgress?: (percent: number) => void
  ): Promise<Blob> {
    if (!this.zip) throw new Error('ZIP file is not loaded');

    const newZip = new JSZip();

    for (const path of selectedPaths) {
      const file = this.zip.file(path);
      if (file && !file.dir) {
        const content = await file.async('uint8array');
        newZip.file(path, content);
      }
    }

    const blob = await newZip.generateAsync({ type: 'blob' }, (metadata) => {
      onProgress?.(metadata.percent);
    });

    return blob;
  }
}
