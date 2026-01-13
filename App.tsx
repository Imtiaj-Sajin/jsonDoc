import React, { useState } from 'react';
import { 
    NexusDocument, BlockType, NexusBlock, TextSpan, PageSettings 
} from './types';
import BlockRenderer from './components/BlockRenderer';
import Toolbar from './components/Toolbar';
import { Layout, Braces, X } from 'lucide-react';
import { generateTextEnhancement } from './services/geminiService';

// --- Constants & Helpers ---

const DEFAULT_SETTINGS: PageSettings = {
  pageSize: 'A4',
  orientation: 'portrait',
  margins: { top: 25.4, bottom: 25.4, left: 25.4, right: 25.4 }, // 1 inch in mm
  showLineNumbers: false
};

const createEmptyBlock = (type: BlockType = BlockType.PARAGRAPH): NexusBlock => ({
  id: crypto.randomUUID(),
  type,
  content: [{ id: crypto.randomUUID(), text: '', style: {} }],
  properties: { align: 'left' }
});

const INITIAL_DOC: NexusDocument = {
  formatVersion: '1.0.0',
  id: crypto.randomUUID(),
  metadata: {
    title: "Untitled Document",
    author: "User",
    version: "1.0",
    created: Date.now(),
    lastModified: Date.now(),
    tags: [],
    revisionCount: 0
  },
  settings: DEFAULT_SETTINGS,
  blocks: [
    { ...createEmptyBlock(BlockType.HEADING_1), content: [{ id: crypto.randomUUID(), text: "Welcome to Nexus Editor", style: {} }] },
    { ...createEmptyBlock(BlockType.PARAGRAPH), content: [{ id: crypto.randomUUID(), text: "The future of structured document editing. Every block is a JSON object. No binary, no secrets.", style: {} }] }
  ]
};

// --- Main Component ---

export default function App() {
  const [doc, setDoc] = useState<NexusDocument>(INITIAL_DOC);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [showJsonPanel, setShowJsonPanel] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // --- Actions ---

  const updateBlock = (id: string, newContent: TextSpan[]) => {
    setDoc(prev => ({
      ...prev,
      blocks: prev.blocks.map(b => b.id === id ? { ...b, content: newContent } : b),
      metadata: { ...prev.metadata, lastModified: Date.now() }
    }));
  };

  const updateBlockStyle = (styleKey: string, value: any) => {
    if (!selectedBlockId) return;
    setDoc(prev => ({
      ...prev,
      blocks: prev.blocks.map(b => {
        if (b.id !== selectedBlockId) return b;
        
        if (styleKey === 'align') {
            return { ...b, properties: { ...b.properties, align: value } };
        }
        // Apply inline style to all spans in block
        const newContent = b.content.map(span => ({
             ...span,
             style: { ...span.style, [styleKey]: value }
        }));
        return { ...b, content: newContent };
      })
    }));
  };

  const changeBlockType = (type: BlockType) => {
    if (!selectedBlockId) return;
    setDoc(prev => ({
      ...prev,
      blocks: prev.blocks.map(b => b.id === selectedBlockId ? { ...b, type } : b)
    }));
  };

  const addBlockAfter = (afterId: string) => {
    const newBlock = createEmptyBlock();
    setDoc(prev => {
        const index = prev.blocks.findIndex(b => b.id === afterId);
        if (index === -1) return prev;
        const newBlocks = [...prev.blocks];
        newBlocks.splice(index + 1, 0, newBlock);
        return { ...prev, blocks: newBlocks };
    });
    // Focus next tick
    setTimeout(() => setSelectedBlockId(newBlock.id), 0);
  };

  const deleteBlock = (id: string) => {
      setDoc(prev => {
          if (prev.blocks.length <= 1) return prev; // Keep at least one block
          return {
              ...prev,
              blocks: prev.blocks.filter(b => b.id !== id)
          };
      });
      setSelectedBlockId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        addBlockAfter(id);
    }
    if (e.key === 'Backspace') {
        const block = doc.blocks.find(b => b.id === id);
        // Delete block if empty and backspace pressed
        if (block && block.content.every(s => s.text === '') && doc.blocks.length > 1) {
            e.preventDefault();
            const idx = doc.blocks.findIndex(b => b.id === id);
            deleteBlock(id);
            if (idx > 0) setSelectedBlockId(doc.blocks[idx - 1].id);
        }
    }
  };

  // --- AI Feature ---

  const handleAiAction = async (prompt: string) => {
      if (!selectedBlockId) {
        alert("Please select a block to use AI.");
        return;
      }
      setIsAiLoading(true);
      const block = doc.blocks.find(b => b.id === selectedBlockId);
      if (!block) return;

      const currentText = block.content.map(s => s.text).join('');
      const newText = await generateTextEnhancement(currentText, prompt);

      if (newText) {
          updateBlock(selectedBlockId, [{ 
              id: crypto.randomUUID(), 
              text: newText, 
              style: block.content[0]?.style || {} 
          }]);
      }
      setIsAiLoading(false);
  };

  // --- File I/O ---

  const exportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(doc, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${doc.metadata.title.replace(/\s+/g, '_')}.nexus`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
          try {
              const obj = JSON.parse(event.target?.result as string);
              if (obj.formatVersion) {
                  setDoc(obj);
              } else {
                  alert("Invalid Nexus format");
              }
          } catch (err) {
              alert("Could not parse JSON");
          }
      };
      reader.readAsText(file);
  };

  // --- Derived State ---
  const activeBlock = doc.blocks.find(b => b.id === selectedBlockId);

  return (
    <div className="flex flex-col h-screen overflow-hidden text-slate-900">
      
      {/* 1. Header & Toolbar */}
      <Toolbar 
        activeBlock={activeBlock}
        onStyleChange={updateBlockStyle}
        onBlockTypeChange={changeBlockType}
        onExport={exportJson}
        onImport={importJson}
        onAiAction={handleAiAction}
        isAiLoading={isAiLoading}
      />

      {/* 2. Workspace */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Left Sidebar: Structure */}
        <div className="hidden lg:flex flex-col w-64 bg-slate-50 border-r border-slate-200 p-4 overflow-y-auto">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Layout size={12} /> Structure
            </h3>
            <div className="flex flex-col gap-1">
                {doc.blocks.map((b, i) => (
                    <div 
                        key={b.id} 
                        onClick={() => setSelectedBlockId(b.id)}
                        className={`text-xs px-2 py-1.5 rounded truncate cursor-pointer transition-colors ${selectedBlockId === b.id ? 'bg-blue-100 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-200'}`}
                    >
                        <span className="opacity-50 mr-2 uppercase text-[10px]">{b.type.replace('_', ' ')}</span>
                        {b.content.map(s => s.text).join('').substring(0, 20) || "(Empty)"}
                    </div>
                ))}
            </div>
        </div>

        {/* Center: The Canvas (Paper) */}
        <div className="flex-1 bg-slate-200/50 overflow-y-auto overflow-x-hidden flex justify-center p-8 pb-32" onClick={() => setSelectedBlockId(null)}>
             <div 
                onClick={(e) => e.stopPropagation()} // Prevent deselecting when clicking page
                className="bg-white shadow-xl transition-all duration-300 ease-in-out"
                style={{
                    width: '210mm', // A4 Width
                    minHeight: '297mm', // A4 Height
                    padding: '25mm',
                    maxWidth: '100%',
                }}
             >
                <div className="flex flex-col">
                    {/* Title Input */}
                    <input 
                        value={doc.metadata.title}
                        onChange={(e) => setDoc(d => ({...d, metadata: { ...d.metadata, title: e.target.value }}))}
                        className="text-4xl font-extrabold text-slate-900 mb-8 outline-none border-none placeholder-slate-300 font-inter"
                        placeholder="Document Title"
                    />

                    {/* Blocks */}
                    {doc.blocks.map(block => (
                        <BlockRenderer 
                            key={block.id}
                            block={block}
                            isSelected={selectedBlockId === block.id}
                            onSelect={setSelectedBlockId}
                            onChange={updateBlock}
                            onDelete={deleteBlock}
                            onKeyDown={handleKeyDown}
                        />
                    ))}

                    {/* End of Doc Area */}
                    <div 
                        onClick={() => addBlockAfter(doc.blocks[doc.blocks.length - 1].id)}
                        className="h-32 -mx-10 cursor-text opacity-0 hover:opacity-100 flex items-center justify-center text-slate-400 text-sm transition-opacity"
                    >
                        Click to add content at end
                    </div>
                </div>
             </div>
        </div>

        {/* Right Sidebar: JSON Inspector (The "Heavy Structure" viewer) */}
        {showJsonPanel && (
            <div className="w-96 bg-[#1e1e1e] text-blue-200 p-0 flex flex-col border-l border-slate-700 shadow-2xl animate-in slide-in-from-right duration-300 z-40">
                <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-[#252526]">
                    <div className="flex items-center gap-2">
                        <Braces size={16} className="text-green-400" />
                        <span className="font-mono font-semibold text-sm text-slate-300">NEXUS_STRUCTURE</span>
                    </div>
                    <button onClick={() => setShowJsonPanel(false)} className="text-slate-400 hover:text-white">
                        <X size={16} />
                    </button>
                </div>
                <div className="flex-1 overflow-auto p-4 custom-scrollbar">
                   {/* Render a specific block if selected, else the whole doc */}
                   {selectedBlockId ? (
                       <div className="flex flex-col gap-2">
                            <span className="text-xs text-slate-500 uppercase font-mono">Selected Block</span>
                            <pre className="font-mono text-xs text-green-300 whitespace-pre-wrap leading-relaxed">
                                {JSON.stringify(doc.blocks.find(b => b.id === selectedBlockId), null, 2)}
                            </pre>
                       </div>
                   ) : (
                       <pre className="font-mono text-xs text-blue-300 whitespace-pre-wrap leading-relaxed">
                          {JSON.stringify(doc, null, 2)}
                       </pre>
                   )}
                </div>
                <div className="p-2 bg-[#252526] border-t border-slate-700 text-[10px] text-slate-500 font-mono text-center">
                    {(JSON.stringify(doc).length / 1024).toFixed(2)} KB • READ-ONLY VIEW
                </div>
            </div>
        )}
      </div>

      {/* Floating Action Button for JSON Inspector */}
      <button 
        onClick={() => setShowJsonPanel(!showJsonPanel)}
        className={`fixed bottom-6 right-6 p-4 rounded-full shadow-2xl transition-all duration-300 z-50 hover:scale-110 active:scale-95 ${showJsonPanel ? 'bg-slate-800 text-green-400' : 'bg-slate-900 text-white'}`}
        title="Toggle Structure View"
      >
        <Braces size={24} />
      </button>

    </div>
  );
}