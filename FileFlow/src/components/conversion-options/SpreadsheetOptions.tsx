import type { ConversionOptions } from '../../types/conversion';
import type { FileFormat } from '../../types/file';
import { Sliders, Layout, FileSpreadsheet } from 'lucide-react';

interface SpreadsheetOptionsProps {
  targetFormat: FileFormat;
  options: ConversionOptions;
  onChange: (options: ConversionOptions) => void;
}

export function SpreadsheetOptions({ targetFormat, options, onChange }: SpreadsheetOptionsProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
        <Sliders className="w-3.5 h-3.5" />
        <span>Spreadsheet Options</span>
      </div>

      {targetFormat === 'csv' && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#0E1524] border border-[#1A2338] space-y-2.5">
          <label className="text-xs font-medium text-slate-300 block">CSV Field Delimiter</label>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Comma (,)', value: ',' },
              { label: 'Semicolon (;)', value: ';' },
              { label: 'Tab (\\t)', value: '\t' },
            ].map((del) => {
              const isSelected = (options.delimiter || ',') === del.value;
              return (
                <button
                  key={del.value}
                  type="button"
                  onClick={() => onChange({ ...options, delimiter: del.value })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-500 font-semibold shadow-sm'
                      : 'bg-[#141C2E] text-slate-300 border-[#1E293B] hover:text-white'
                  }`}
                >
                  {del.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {targetFormat === 'pdf' && (
        <div className="space-y-3.5 p-3.5 sm:p-4 rounded-2xl bg-[#0E1524] border border-[#1A2338]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layout className="w-4 h-4 text-indigo-400 shrink-0" />
              <label className="text-xs font-medium text-slate-300">Page Orientation</label>
            </div>
            <select
              value={options.orientation ?? 'auto'}
              onChange={(e) =>
                onChange({
                  ...options,
                  orientation: e.target.value as 'auto' | 'portrait' | 'landscape',
                })
              }
              className="text-xs bg-[#141C2E] border border-[#243048] rounded-xl px-3 py-1.5 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="auto">Auto (Adaptive by Column Count)</option>
              <option value="landscape">Landscape (Best for Wide Tables)</option>
              <option value="portrait">Portrait</option>
            </select>
          </div>

          <div className="pt-2 border-t border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-indigo-400 shrink-0" />
              <label className="text-xs font-medium text-slate-300">Sheets to Include</label>
            </div>
            <select
              value={options.worksheet ?? 'all'}
              onChange={(e) =>
                onChange({
                  ...options,
                  worksheet: e.target.value === 'all' ? 'all' : e.target.value,
                })
              }
              className="text-xs bg-[#141C2E] border border-[#243048] rounded-xl px-3 py-1.5 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All Sheets with Data</option>
              <option value="0">First Sheet Only</option>
            </select>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
            Currency, percentages, formulas, and dates are formatted cleanly into auto-paginated table grids.
          </p>
        </div>
      )}

      {targetFormat === 'xlsx' && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#0E1524] border border-[#1A2338] text-xs text-slate-300 leading-relaxed">
          The delimited CSV will be converted into a structured Excel workbook with automatic data type detection.
        </div>
      )}
    </div>
  );
}
