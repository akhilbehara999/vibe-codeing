import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trash2, Search, CheckSquare, Square,
  ChevronRight, Copy, Star, LayoutGrid, List,
  ArrowLeft, Edit3, X, Check, QrCode as QrIcon
} from 'lucide-react';
import {
  getScannedHistory, getCreatedHistory,
  deleteScannedQR, deleteCreatedQR, saveCreatedQR,
  updateScannedQR, saveScannedQR
} from '../utils/storage';
import { COLLECTIONS } from '../utils/categorization';
import type { ScannedQR, CreatedQR } from '../types';
import { parseVCard } from '../utils/qrParser';

const Library: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'collections' | 'history'>('collections');
  const [activeHistoryTab, setActiveHistoryTab] = useState<'scanned' | 'created'>('scanned');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);

  const [scanned, setScanned] = useState<ScannedQR[]>([]);
  const [created, setCreated] = useState<CreatedQR[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const s = await getScannedHistory();
    const c = await getCreatedHistory();
    setScanned(s);
    setCreated(c);
  };

  const collectionsData = useMemo(() => {
    const grouped: Record<string, ScannedQR[]> = {};
    Object.keys(COLLECTIONS).forEach(key => {
      grouped[key] = scanned.filter(item => item.collection === key);
    });
    return grouped;
  }, [scanned]);

  const filteredItems = useMemo(() => {
    const items = activeHistoryTab === 'scanned' ? scanned : created;
    return items.filter(item =>
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [activeHistoryTab, scanned, created, searchQuery]);

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) newSelected.delete(id);
    else newSelected.add(id);
    setSelectedIds(newSelected);
  };

  const selectAll = () => {
    if (selectedIds.size === filteredItems.length && filteredItems.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredItems.map(i => i.id)));
    }
  };

  const handleDelete = async (id?: string) => {
    if (id) {
        if (!confirm('Delete this item?')) return;
        if (activeHistoryTab === 'scanned' || selectedCollectionId) await deleteScannedQR(id);
        else await deleteCreatedQR(id);
    } else {
        if (selectedIds.size === 0) return;
        if (!confirm(`Delete ${selectedIds.size} items?`)) return;
        for (const sid of selectedIds) {
            if (activeHistoryTab === 'scanned' || selectedCollectionId) await deleteScannedQR(sid);
            else await deleteCreatedQR(sid);
        }
        setSelectedIds(new Set());
        setIsBulkMode(false);
    }
    loadHistory();
  };

  const handleDuplicate = async (e: React.MouseEvent, item: CreatedQR) => {
    e.stopPropagation();
    const newItem = {
      ...item,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    await saveCreatedQR(newItem);
    loadHistory();
  };

  const toggleFavorite = async (e: React.MouseEvent, item: ScannedQR) => {
    e.stopPropagation();
    await updateScannedQR(item.id, { isFavorite: !item.isFavorite });
    loadHistory();
  };

  if (selectedCollectionId) {
    const collection = (COLLECTIONS as any)[selectedCollectionId];
    const items = collectionsData[selectedCollectionId] || [];

    return (
      <div className="space-y-6 animate-in slide-in-from-right-4 duration-500 pb-10">
        <header className="flex items-center space-x-4">
          <button onClick={() => setSelectedCollectionId(null)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <ArrowLeft size={24} />
          </button>
          <div className="flex items-center space-x-3">
             <div style={{ color: collection.color }}>
                <collection.icon size={24} />
             </div>
             <h1 className="text-2xl font-bold">{collection.name}</h1>
          </div>
        </header>

        <div className="space-y-3">
          {items.length > 0 ? (
            items.map(item => (
              <CollectionItemCard
                key={item.id}
                item={item}
                onDelete={() => handleDelete(item.id)}
                onUpdate={loadHistory}
                onClick={() => navigate('/result', { state: { scan: item } })}
              />
            ))
          ) : (
            <div className="text-center py-20 opacity-50">
               <p>No items in this collection yet.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Library</h1>
        {!isBulkMode && activeTab === 'history' && (
          <button onClick={() => setIsBulkMode(true)} className="p-2 hover:bg-white/5 rounded-full text-text-secondary">
            <CheckSquare size={24} />
          </button>
        )}
        {isBulkMode && (
          <button onClick={() => { setIsBulkMode(false); setSelectedIds(new Set()); }} className="text-sm font-bold text-text-primary px-4 py-2 hover:bg-white/5 rounded-full">
            Cancel
          </button>
        )}
      </header>

      {/* Tabs */}
      <div className="flex bg-white/5 p-1 rounded-2xl">
        <button
          onClick={() => { setActiveTab('collections'); setIsBulkMode(false); }}
          className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center space-x-2 ${activeTab === 'collections' ? 'bg-text-primary text-bg-base shadow-lg' : 'text-text-secondary'}`}
        >
          <LayoutGrid size={18} />
          <span>Collections</span>
        </button>
        <button
          onClick={() => { setActiveTab('history'); }}
          className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center space-x-2 ${activeTab === 'history' ? 'bg-text-primary text-bg-base shadow-lg' : 'text-text-secondary'}`}
        >
          <List size={18} />
          <span>All History</span>
        </button>
      </div>

      {activeTab === 'collections' ? (
        <div className="grid grid-cols-2 gap-4 animate-in fade-in zoom-in-95 duration-300">
          {Object.entries(COLLECTIONS).map(([id, col]: [string, any]) => {
            const count = collectionsData[id]?.length || 0;
            if (count === 0 && id !== 'other') return null;
            return (
              <button
                key={id}
                onClick={() => setSelectedCollectionId(id)}
                className="bg-white/5 hover:bg-white/10 transition-all p-6 rounded-[32px] flex flex-col items-center text-center space-y-3 group border border-transparent hover:border-white/10 active:scale-95"
              >
                <div
                  className="w-16 h-16 rounded-3xl flex items-center justify-center mb-1 group-hover:scale-110 transition-transform shadow-lg"
                  style={{ backgroundColor: `${col.color}20`, color: col.color }}
                >
                  <col.icon size={32} />
                </div>
                <div>
                  <h3 className="font-bold text-text-primary">{col.name}</h3>
                  <p className="text-[10px] font-black uppercase tracking-widest text-text-secondary opacity-60">{count} Items</p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6">
          {/* History Sub-tabs */}
          <div className="flex space-x-4 border-b border-white/10 px-2">
            <button
                onClick={() => setActiveHistoryTab('scanned')}
                className={`pb-2 text-sm font-bold transition-colors relative ${activeHistoryTab === 'scanned' ? 'text-text-primary' : 'text-text-secondary'}`}
            >
                Scanned
                {activeHistoryTab === 'scanned' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-text-primary rounded-full"></div>}
            </button>
            <button
                onClick={() => setActiveHistoryTab('created')}
                className={`pb-2 text-sm font-bold transition-colors relative ${activeHistoryTab === 'created' ? 'text-text-primary' : 'text-text-secondary'}`}
            >
                Created
                {activeHistoryTab === 'created' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-text-primary rounded-full"></div>}
            </button>
          </div>

          {/* Search */}
          {!isBulkMode && (
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" size={20} />
              <input
                type="text"
                placeholder={`Search ${activeHistoryTab} history...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-text-primary/30 transition-colors"
              />
            </div>
          )}

          {/* Bulk Actions Header */}
          {isBulkMode && (
            <div className="flex items-center justify-between bg-white/10 p-4 rounded-2xl animate-in fade-in zoom-in duration-300">
              <button onClick={selectAll} className="flex items-center space-x-2 text-sm font-bold">
                {selectedIds.size === filteredItems.length && filteredItems.length > 0 ? <CheckSquare size={20} /> : <Square size={20} />}
                <span>Select All ({selectedIds.size})</span>
              </button>
              <button onClick={() => handleDelete()} disabled={selectedIds.size === 0} className="text-red-400 font-bold text-sm disabled:opacity-50 flex items-center space-x-1">
                <Trash2 size={18} />
                <span>Delete</span>
              </button>
            </div>
          )}

          {/* List */}
          <div className="space-y-3">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => isBulkMode ? toggleSelect(item.id) : (activeHistoryTab === 'scanned' ? navigate('/result', { state: { scan: item } }) : navigate('/create', { state: { edit: item } }))}
                  className={`bg-white/5 hover:bg-white/10 transition-colors p-4 rounded-2xl flex items-center justify-between cursor-pointer group ${selectedIds.has(item.id) ? 'ring-2 ring-text-primary' : ''}`}
                >
                  <div className="flex items-center space-x-4 overflow-hidden">
                    {isBulkMode && (
                      <div className="text-text-primary">
                        {selectedIds.has(item.id) ? <CheckSquare size={20} /> : <Square size={20} />}
                      </div>
                    )}
                    <div className="w-10 h-10 min-w-[40px] rounded-xl bg-white/5 flex items-center justify-center text-text-secondary group-hover:text-text-primary transition-colors">
                      {activeHistoryTab === 'scanned' ? (
                          (COLLECTIONS as any)[(item as ScannedQR).collection]?.icon ?
                          React.createElement((COLLECTIONS as any)[(item as ScannedQR).collection].icon, { size: 18 }) :
                          <QrIcon size={18} />
                      ) : <QrIcon size={18} />}
                    </div>
                    <div className="flex flex-col overflow-hidden flex-1">
                      <span className="font-bold text-text-primary truncate max-w-[200px]">
                        {(() => {
                          if (item.type === 'split_bill') {
                            try {
                              const data = JSON.parse(item.content);
                              return `Split Bill: ₹${data.total}`;
                            } catch (e) { return 'Split Bill'; }
                          }
                          if (item.type === 'vcard' || item.type === 'contact') {
                            const vcard = parseVCard(item.content);
                            return vcard.name || 'Contact';
                          }
                          return item.content;
                        })()}
                      </span>
                      <span className="text-[10px] text-text-secondary uppercase tracking-widest font-bold">
                        {item.type} • {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                      {activeHistoryTab === 'scanned' && item.type === 'split_bill' && (
                        <div className="mt-2 flex flex-wrap gap-1" onClick={e => e.stopPropagation()}>
                          {(() => {
                             let splitCount = 0;
                             try { splitCount = JSON.parse(item.content).split; } catch(e){}
                             const checklist = (item as ScannedQR).metadata?.splitBillChecklist || new Array(splitCount).fill(false);
                             return checklist.map((checked, idx) => (
                               <button
                                 key={idx}
                                 onClick={async () => {
                                   const newChecklist = [...checklist];
                                   newChecklist[idx] = !newChecklist[idx];
                                   await updateScannedQR(item.id, { metadata: { ...(item as ScannedQR).metadata, splitBillChecklist: newChecklist } });
                                   loadHistory();
                                 }}
                                 className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${checked ? 'bg-green-500 text-white' : 'bg-white/10 text-text-secondary border border-white/5'}`}
                               >
                                 {checked ? <Check size={14} /> : <Square size={14} className="opacity-40" />}
                               </button>
                             ));
                          })()}
                        </div>
                      )}
                    </div>
                  </div>
                  {!isBulkMode && (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(item.id);
                        }}
                        className="p-2 hover:bg-red-500/10 rounded-full text-text-secondary hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                      {activeHistoryTab === 'created' && (
                        <button
                          onClick={(e) => handleDuplicate(e, item as CreatedQR)}
                          className="p-2 hover:bg-white/10 rounded-full text-text-secondary hover:text-text-primary transition-colors"
                          title="Duplicate"
                        >
                          <Copy size={18} />
                        </button>
                      )}
                      {activeHistoryTab === 'scanned' && (
                          <button
                            onClick={(e) => toggleFavorite(e, item as ScannedQR)}
                            className={`p-2 rounded-full transition-colors ${ (item as ScannedQR).isFavorite ? 'text-amber-400' : 'text-text-secondary'}`}
                          >
                             <Star size={18} fill={(item as ScannedQR).isFavorite ? 'currentColor' : 'none'} />
                          </button>
                      )}
                      <ChevronRight size={20} className="text-text-secondary group-hover:text-text-primary" />
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto text-text-secondary">
                  <Search size={32} />
                </div>
                <p className="text-text-secondary">
                  {searchQuery ? 'No matching items found.' : `No ${activeHistoryTab} items yet.`}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const CollectionItemCard: React.FC<{
    item: ScannedQR,
    onDelete: () => void,
    onUpdate: () => void,
    onClick: () => void
}> = ({ item, onDelete, onUpdate, onClick }) => {
    const [isEditingNickname, setIsEditingNickname] = useState(false);
    const [nickname, setNickname] = useState(item.metadata?.paymentNickname || '');

    const handleNicknameSave = async () => {
        await updateScannedQR(item.id, { metadata: { ...item.metadata, paymentNickname: nickname } });
        setIsEditingNickname(false);
        onUpdate();
    };

    const handleRating = async (rating: number) => {
        await updateScannedQR(item.id, { metadata: { ...item.metadata, userRating: rating } });
        onUpdate();
    };

    return (
        <div className="bg-white/5 p-4 rounded-2xl flex items-center space-x-4 group border border-transparent hover:border-white/10 transition-all active:scale-[0.99]" onClick={onClick}>
            <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center shrink-0">
               {item.qrImage ? <img src={item.qrImage} className="w-8 h-8 object-contain" /> : <QrIcon size={24} className="opacity-40" />}
            </div>

            <div className="flex-1 min-w-0">
                <p className="font-bold text-text-primary truncate">
                  {(() => {
                    if (item.type === 'split_bill') {
                      try {
                        const data = JSON.parse(item.content);
                        return `Split Bill: ₹${data.total}`;
                      } catch (e) { return 'Split Bill'; }
                    }
                    if (item.type === 'vcard' || item.type === 'contact') {
                      const vcard = parseVCard(item.content);
                      return vcard.name || 'Contact';
                    }
                    return item.content;
                  })()}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-text-secondary opacity-60">
                        {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                    {item.collection === 'restaurants' && (
                        <div className="flex space-x-0.5 ml-2" onClick={e => e.stopPropagation()}>
                            {[1,2,3,4,5].map(star => (
                                <Star
                                    key={star}
                                    size={12}
                                    className={star <= (item.metadata?.userRating || 0) ? 'text-amber-400 fill-amber-400' : 'text-text-secondary opacity-30'}
                                    onClick={() => handleRating(star)}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {item.type === 'split_bill' && (
                    <div className="mt-3 flex flex-wrap gap-2" onClick={e => e.stopPropagation()}>
                        {(() => {
                            let splitCount = 0;
                            try { splitCount = JSON.parse(item.content).split; } catch(e){}
                            const checklist = item.metadata?.splitBillChecklist || new Array(splitCount).fill(false);
                            return checklist.map((checked, idx) => (
                                <button
                                    key={idx}
                                    onClick={async () => {
                                        const newChecklist = [...checklist];
                                        newChecklist[idx] = !newChecklist[idx];
                                        await updateScannedQR(item.id, { metadata: { ...item.metadata, splitBillChecklist: newChecklist } });
                                        onUpdate();
                                    }}
                                    className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${checked ? 'bg-green-500 text-white shadow-lg' : 'bg-white/10 text-text-secondary border border-white/10'}`}
                                >
                                    {checked ? <Check size={18} /> : <div className="w-4 h-4 rounded-full border-2 border-white/20" />}
                                </button>
                            ));
                        })()}
                    </div>
                )}

                {item.collection === 'payments' && item.type !== 'split_bill' && (
                    <div className="mt-2 flex items-center space-x-2" onClick={e => e.stopPropagation()}>
                        {isEditingNickname ? (
                            <div className="flex items-center bg-black/20 rounded-lg px-2 py-1">
                                <input
                                    autoFocus
                                    className="bg-transparent border-none outline-none text-xs font-bold w-24"
                                    value={nickname}
                                    onChange={e => setNickname(e.target.value)}
                                />
                                <button onClick={handleNicknameSave} className="text-green-400"><Check size={14}/></button>
                                <button onClick={() => setIsEditingNickname(false)} className="text-red-400"><X size={14}/></button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsEditingNickname(true)}
                                className="flex items-center space-x-1 text-[10px] font-black uppercase bg-text-primary/10 text-text-primary px-2 py-1 rounded-lg hover:bg-text-primary/20 transition-colors"
                            >
                                <Edit3 size={10} />
                                <span>{item.metadata?.paymentNickname || 'Add Nickname'}</span>
                            </button>
                        )}
                    </div>
                )}
            </div>

            <div className="flex items-center space-x-1 shrink-0" onClick={e => e.stopPropagation()}>
                 <button onClick={onDelete} className="p-2 text-text-secondary hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 size={18} />
                 </button>
                 <ChevronRight size={20} className="text-text-secondary opacity-40" />
            </div>
        </div>
    );
};

export default Library;
