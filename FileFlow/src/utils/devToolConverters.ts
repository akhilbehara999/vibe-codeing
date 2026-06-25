/**
 * Developer Tool Converters
 * JS minification via Terser, CSS/HTML minification via custom logic,
 * Code formatting via Prettier (loaded dynamically).
 */

// --- JavaScript Minification (Terser) ---
export const minifyJavaScript = async (file: File): Promise<Blob> => {
  const code = await file.text();
  const { minify } = await import('terser');
  const result = await minify(code, {
    compress: { dead_code: true, drop_console: false },
    mangle: true,
  });
  if (!result.code) throw new Error('Minification produced no output.');
  return new Blob([result.code], { type: 'text/javascript' });
};


// --- CSS Minification (custom, lightweight) ---
export const minifyCss = async (file: File): Promise<Blob> => {
  const code = await file.text();
  const minified = code
    .replace(/\/\*[\s\S]*?\*\//g, '')        // Remove block comments
    .replace(/\/\/.*$/gm, '')                // Remove line comments
    .replace(/\s+/g, ' ')                    // Collapse whitespace
    .replace(/\s*([{}:;,>~+])\s*/g, '$1')   // Remove spaces around punctuation
    .replace(/;\}/g, '}')                    // Remove trailing semicolons
    .replace(/^\s+|\s+$/g, '')               // Trim
    .trim();
  return new Blob([minified], { type: 'text/css' });
};


// --- HTML Minification (custom, lightweight) ---
export const minifyHtml = async (file: File): Promise<Blob> => {
  const code = await file.text();
  const minified = code
    .replace(/<!--[\s\S]*?-->/g, '')         // Remove HTML comments
    .replace(/\s+/g, ' ')                    // Collapse whitespace
    .replace(/>\s+</g, '><')                // Remove whitespace between tags
    .replace(/\s+>/g, '>')                   // Clean up tag endings
    .replace(/^\s+|\s+$/g, '')               // Trim
    .trim();
  return new Blob([minified], { type: 'text/html' });
};


// --- Code Formatting (Prettier) ---
export const formatCode = async (file: File, language: string): Promise<Blob> => {
  const code = await file.text();
  const prettier = await import('prettier/standalone');
  const plugins: any[] = [];
  let parser: string;

  switch (language) {
    case 'js': {
      const babel = await import('prettier/plugins/babel');
      const estree = await import('prettier/plugins/estree');
      plugins.push(babel.default ?? babel, estree.default ?? estree);
      parser = 'babel';
      break;
    }
    case 'css': {
      const postcss = await import('prettier/plugins/postcss');
      plugins.push(postcss.default ?? postcss);
      parser = 'css';
      break;
    }
    case 'html': {
      const htmlPlugin = await import('prettier/plugins/html');
      plugins.push(htmlPlugin.default ?? htmlPlugin);
      parser = 'html';
      break;
    }
    case 'json': {
      const babel = await import('prettier/plugins/babel');
      const estree = await import('prettier/plugins/estree');
      plugins.push(babel.default ?? babel, estree.default ?? estree);
      parser = 'json';
      break;
    }
    default:
      throw new Error(`Unsupported language for formatting: ${language}`);
  }

  const format = prettier.format ?? (prettier as any).default?.format;
  const formatted = await format(code, {
    parser,
    plugins,
    tabWidth: 2,
    singleQuote: true,
    trailingComma: 'all',
    printWidth: 100,
  });

  const mimeMap: Record<string, string> = {
    js: 'text/javascript',
    css: 'text/css',
    html: 'text/html',
    json: 'application/json',
  };

  return new Blob([formatted], { type: mimeMap[language] || 'text/plain' });
};
