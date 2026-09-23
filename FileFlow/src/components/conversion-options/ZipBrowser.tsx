import { useEffect, useState } from 'react';
import { Archive, Download, File, Folder, Search, Loader2 } from 'lucide-react';
import { ZipExtractor, type ZipEntryInfo } from '../../converters/zip/zip-extractor';
import { formatFileSize } from '../../utils/file-size';
import { downloadBlob } from '../../utils/download';

interface ZipBrowserProps {
  file: File;
  onReset: () => void;
}

export function ZipBrowser({ file, onReset }: ZipBrowserProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [entries, setEntries] = useState<ZipEntryInfo[]>([]);
  const [search, setSearch] = useState('');
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
  const [extractor] = useState(() => new ZipExtractor());
  const [extracting, setExtracting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    extractor
      .loadZip(file)
      .then((loadedEntries) => {
        if (active) {
          setEntries(loadedEntries);
          // Default all non-dir files selected
          const nonDirs = loadedEntries.filter((e) => !e.isDir).map((e) => e.relativePath);
          setSelectedPaths(new Set(nonDirs));
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err?.message || 'Failed to inspect ZIP file.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [file, extractor]);

  const toggleSelect = (path: string) => {
    const next = new Set(selectedPaths);
    if (next.has(path)) {
      next.delete(path);
    } else {
      next.add(path);
    }
    setSelectedPaths(next);
  };

  const toggleSelectAll = () => {
    const nonDirs = entries.filter((e) => !e.isDir);
    if (selectedPaths.size === nonDirs.length) {
      setSelectedPaths(new Set());
    } else {
      setSelectedPaths(new Set(nonDirs.map((e) => e.relativePath)));
    }
  };

  const handleDownloadSingle = async (path: string, filename: string) => {
    try {
      const blob = await extractor.extractSingleFile(path);
      downloadBlob(blob, filename);
    } catch (err: any) {
      alert(`Error extracting file: ${err?.message || err}`);
    }
  };

  const handleDownloadSelected = async () => {
    if (selectedPaths.size === 0) return;
    setExtracting(true);
    try {
      const paths = Array.from(selectedPaths);
      const zipBlob = await extractor.extractSelectedAsZip(paths);
      downloadBlob(zipBlob, `extracted-${file.name}`);
    } catch (err: any) {
      alert(`Error extracting ZIP: ${err?.message || err}`);
    } finally {
      setExtracting(false);
    }
  };

  const filteredEntries = entries.filter((e) =>
    e.relativePath.toLowerCase().includes(search.toLowerCase())
  );

  const nonDirCount = entries.filter((e) => !e.isDir).length;

  if (loading) {
    return (
      <div className="p-10 sm:p-12 text-center space-y-3 bg-[#141C2E] rounded-2xl sm:rounded-3xl border border-[#1E293B]">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-400 mx-auto" />
        <p className="text-xs text-slate-400">Inspecting archive structure locally...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl sm:rounded-3xl text-center space-y-3">
        <p className="text-sm font-medium text-red-400">{error}</p>
        <button
          type="button"
          onClick={onReset}
          className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
        >
          Choose a different file
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl sm:rounded-3xl border border-[#1E293B] bg-[#141C2E] p-4 sm:p-6 shadow-xl shadow-black/40">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1E293B]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
            <Archive className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Archive Contents</h3>
            <p className="text-[11px] text-slate-400">
              {nonDirCount} files • {selectedPaths.size} selected
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="text-xs text-slate-400 hover:text-white px-3 py-2 rounded-xl bg-[#0E1524] border border-[#1E293B] hover:bg-[#18233A] transition-colors text-center cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={selectedPaths.size === 0 || extracting}
            onClick={handleDownloadSelected}
            className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-md shadow-indigo-600/25 transition-all cursor-pointer"
          >
            {extracting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>Download Selected ({selectedPaths.size})</span>
          </button>
        </div>
      </div>

      {/* Filter and Select All */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Filter files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#0E1524] border border-[#1E293B] rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <button
          type="button"
          onClick={toggleSelectAll}
          className="text-xs text-indigo-400 hover:underline self-end sm:self-center cursor-pointer"
        >
          {selectedPaths.size === nonDirCount ? 'Deselect all' : 'Select all'}
        </button>
      </div>

      {/* Files list */}
      <div className="max-h-72 overflow-y-auto border border-[#1A2338] rounded-2xl divide-y divide-[#1A2338] bg-[#0E1524]">
        {filteredEntries.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">No files match your search</div>
        ) : (
          filteredEntries.map((entry) => {
            const isSelected = selectedPaths.has(entry.relativePath);
            return (
              <div
                key={entry.relativePath}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#141C2E] text-xs transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {!entry.isDir && (
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(entry.relativePath)}
                      className="w-3.5 h-3.5 rounded border-[#1E293B] text-indigo-600 accent-indigo-500 shrink-0 cursor-pointer"
                    />
                  )}
                  {entry.isDir ? (
                    <Folder className="w-4 h-4 text-amber-400 shrink-0" />
                  ) : (
                    <File className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <span className="font-mono text-slate-200 truncate" title={entry.relativePath}>
                    {entry.relativePath}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {!entry.isDir && (
                    <>
                      <span className="font-mono text-[11px] text-slate-400">
                        {formatFileSize(entry.size)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDownloadSingle(entry.relativePath, entry.name)}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer"
                        title="Extract this file"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
