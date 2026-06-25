import { CONVERSION_FORMATS } from "../constants";

// --- OCR Worker (lazy singleton) ---
let ocrWorker: any | null = null;
const initializeOcr = async (onProgress: (p: number) => void) => {
    if (ocrWorker) return ocrWorker;
    
    const Tesseract = (await import('tesseract.js')).default;
    
    const worker = await Tesseract.createWorker('eng', 1, {
        logger: (m: any) => {
            if (m.status === 'recognizing text') {
                onProgress(m.progress);
            }
        },
    });
    ocrWorker = worker;
    return worker;
};


// --- Image Converters ---

export const convertImage = (file: File, toFormat: 'png' | 'jpeg' | 'webp'): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Could not get canvas context'));
        
        // For JPEG, fill white background first (no transparency support)
        if (toFormat === 'jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        ctx.drawImage(img, 0, 0);
        
        const mimeType = CONVERSION_FORMATS.image.options.find(opt => opt.value === toFormat)?.mime || 'image/png';
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Canvas toBlob failed'));
          }
        }, mimeType, 0.92);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

export const compressImage = (file: File, quality: number): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
        return reject(new Error('File is not an image.'));
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Could not get canvas context'));
        
        // Determine output format: preserve PNG for transparency, otherwise use JPEG
        const isPng = file.type === 'image/png';
        const isWebp = file.type === 'image/webp';
        
        let mimeType: string;
        
        if (isPng) {
          // PNG doesn't really support quality parameter in toBlob,
          // but we can still reduce size by converting to webp with quality
          mimeType = 'image/webp';
        } else if (isWebp) {
          mimeType = 'image/webp';
        } else {
          mimeType = 'image/jpeg';
        }
        
        // For JPEG, fill white background
        if (mimeType === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        ctx.drawImage(img, 0, 0);
        
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Canvas toBlob failed during compression'));
          }
        }, mimeType, quality);
      };
      img.onerror = () => reject(new Error('Failed to load image for compression'));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file for compression'));
    reader.readAsDataURL(file);
  });
};

export const resizeImage = (file: File, newWidth: number, newHeight: number): Promise<Blob> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = newWidth;
                canvas.height = newHeight;
                const ctx = canvas.getContext('2d');
                if (!ctx) return reject(new Error('Could not get canvas context'));
                
                const mimeType = (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp') ? file.type : 'image/png';

                // For JPEG, fill white background
                if (mimeType === 'image/jpeg') {
                  ctx.fillStyle = '#FFFFFF';
                  ctx.fillRect(0, 0, newWidth, newHeight);
                }
                
                ctx.drawImage(img, 0, 0, newWidth, newHeight);

                canvas.toBlob((blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error('Canvas toBlob failed during resize'));
                    }
                }, mimeType, 0.95);
            };
            img.onerror = () => reject(new Error('Failed to load image for resizing'));
            img.src = event.target?.result as string;
        };
        reader.onerror = () => reject(new Error('Failed to read file for resizing'));
        reader.readAsDataURL(file);
    });
};


// --- OCR Converters ---

export const convertImageToTxt = async (file: File, onProgress: (p: number) => void): Promise<Blob> => {
    try {
        const worker = await initializeOcr(onProgress);
        const { data: { text } } = await worker.recognize(file);
        return new Blob([text], { type: 'text/plain' });
    } catch (error) {
        console.error("OCR failed", error);
        throw new Error("Failed to extract text from image.");
    }
};

export const convertPdfToTxt = async (file: File, onProgress: (p: number) => void): Promise<Blob> => {
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    let fullText = '';
    const numPages = pdf.numPages;

    for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        if (textContent.items.length > 0) {
            const pageText = textContent.items.map((item: any) => 'str' in item ? item.str : '').join(' ');
            fullText += pageText + '\n\n';
        } else {
            // Scanned page — use OCR
            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const context = canvas.getContext('2d');
            if (!context) continue;

            await page.render({ canvasContext: context, viewport: viewport }).promise;
            const worker = await initializeOcr(progress => {
                const overallProgress = (i - 1 + progress) / numPages;
                onProgress(overallProgress);
            });
            const { data: { text } } = await worker.recognize(canvas);
            fullText += text + '\n\n';
        }
        onProgress(i / numPages);
    }
  
    return new Blob([fullText], { type: 'text/plain' });
};


// --- Document Converters ---

export const convertImagesToPdf = (files: File[]): Promise<Blob> => {
  return new Promise(async (resolve, reject) => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const img = await new Promise<HTMLImageElement>((res, rej) => {
          const reader = new FileReader();
          reader.onload = e => {
            const image = new Image();
            image.onload = () => res(image);
            image.onerror = rej;
            image.src = e.target?.result as string;
          };
          reader.onerror = rej;
          reader.readAsDataURL(file);
        });
        
        const imgWidth = img.width;
        const imgHeight = img.height;
        const pdfWidth = doc.internal.pageSize.getWidth();
        const pdfHeight = doc.internal.pageSize.getHeight();
        const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
        
        const newWidth = imgWidth * ratio;
        const newHeight = imgHeight * ratio;
        const x = (pdfWidth - newWidth) / 2;
        const y = (pdfHeight - newHeight) / 2;

        if (i > 0) doc.addPage();
        doc.addImage(img, 'JPEG', x, y, newWidth, newHeight);
      }
      resolve(doc.output('blob'));
    } catch (error) {
      reject(error);
    }
  });
};


export const convertPdfToImages = async (file: File, toFormat: 'png' | 'jpeg'): Promise<Blob> => {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

  const JSZip = (await import('jszip')).default;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
  const zip = new JSZip();
  const mimeType = toFormat === 'png' ? 'image/png' : 'image/jpeg';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 2.0 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const context = canvas.getContext('2d');
    if(!context) throw new Error('Could not create canvas context');

    await page.render({ canvasContext: context, viewport: viewport }).promise;
    
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, mimeType));
    if(blob) {
      zip.file(`page_${i}.${toFormat}`, blob);
    }
  }

  return zip.generateAsync({ type: 'blob' });
};


export const convertTxtToPdf = (file: File): Promise<Blob> => {
    return new Promise(async (resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const { jsPDF } = await import('jspdf');
                const doc = new jsPDF();
                const textContent = event.target?.result as string;
                const lines = doc.splitTextToSize(textContent, 180);
                doc.text(lines, 10, 10);
                resolve(doc.output('blob'));
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = reject;
        reader.readAsText(file);
    });
};

export const convertCsvToJson = (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const csvText = event.target?.result as string;
                const lines = csvText.split(/\r\n|\n/).filter(line => line.trim() !== '');
                if (lines.length < 1) {
                    return reject(new Error('CSV file is empty or invalid.'));
                }
                
                const headers = lines[0].split(',').map(h => h.trim());
                const jsonData = [];

                for (let i = 1; i < lines.length; i++) {
                    const values = lines[i].split(',');
                    const entry: { [key: string]: string } = {};
                    for (let j = 0; j < headers.length; j++) {
                        entry[headers[j]] = values[j] ? values[j].trim() : '';
                    }
                    jsonData.push(entry);
                }

                const jsonString = JSON.stringify(jsonData, null, 2);
                resolve(new Blob([jsonString], { type: 'application/json' }));
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = reject;
        reader.readAsText(file);
    });
};
