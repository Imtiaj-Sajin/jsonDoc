import React, { useState } from 'react';
import { 
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Type, Heading1, Heading2, Quote, Code, List, ListOrdered, Image as ImageIcon,
  Download, Upload, FileJson, Sparkles, Settings, Minus
} from 'lucide-react';
import { BlockType, NexusBlock } from '../types';
import { generateTextEnhancement } from '../services/geminiService';

interface ToolbarProps {
  activeBlock: NexusBlock | undefined;
  onStyleChange: (styleKey: string, value: any) => void;
  onBlockTypeChange: (type: BlockType) => void;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAiAction: (text: string) => void;
  isAiLoading: boolean;
}

const Toolbar: React.FC<ToolbarProps> = ({ 
  activeBlock, 
  onStyleChange, 
  onBlockTypeChange,
  onExport,
  onImport,
  onAiAction,
  isAiLoading
}) => {
  const [aiPromptOpen, setAiPromptOpen] = useState(false);
  const [aiInput, setAiInput] = useState("");

  const Button = ({ onClick, active, icon: Icon, title }: any) => (
    <button
      onClick={onClick}
      title={title}
      className={`p-2 rounded hover:bg-slate-200 transition-colors ${active ? 'bg-slate-300 text-blue-700' : 'text-slate-600'}`}
    >
      <Icon size={18} />
    </button>
  );

  const Divider = () => <div className="w-px h-6 bg-slate-300 mx-2" />;

  const handleAiSubmit = () => {
    if (aiInput.trim()) {
        onAiAction(aiInput);
        setAiInput("");
        setAiPromptOpen(false);
    }
  }

  return (
    <div className="sticky top-0 z-50 bg-[#f3f4f6]/95 backdrop-blur border-b border-slate-300 shadow-sm px-4 py-2 flex items-center justify-between gap-4 h-[60px]">
      
      {/* Left: Formatting */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-1">
        <div className="flex items-center bg-white rounded-lg shadow-sm border border-slate-200 p-1">
           <Button icon={Type} title="Paragraph" active={activeBlock?.type === BlockType.PARAGRAPH} onClick={() => onBlockTypeChange(BlockType.PARAGRAPH)} />
           <Button icon={Heading1} title="Heading 1" active={activeBlock?.type === BlockType.HEADING_1} onClick={() => onBlockTypeChange(BlockType.HEADING_1)} />
           <Button icon={Heading2} title="Heading 2" active={activeBlock?.type === BlockType.HEADING_2} onClick={() => onBlockTypeChange(BlockType.HEADING_2)} />
        </div>

        <Divider />

        <div className="flex items-center bg-white rounded-lg shadow-sm border border-slate-200 p-1">
            <Button icon={Bold} title="Bold" active={false} onClick={() => onStyleChange('bold', true)} />
            <Button icon={Italic} title="Italic" active={false} onClick={() => onStyleChange('italic', true)} />
            <Button icon={Underline} title="Underline" active={false} onClick={() => onStyleChange('underline', true)} />
        </div>

        <Divider />

        <div className="flex items-center bg-white rounded-lg shadow-sm border border-slate-200 p-1">
            <Button icon={AlignLeft} title="Left" active={activeBlock?.properties.align === 'left'} onClick={() => onStyleChange('align', 'left')} />
            <Button icon={AlignCenter} title="Center" active={activeBlock?.properties.align === 'center'} onClick={() => onStyleChange('align', 'center')} />
            <Button icon={AlignRight} title="Right" active={activeBlock?.properties.align === 'right'} onClick={() => onStyleChange('align', 'right')} />
            <Button icon={AlignJustify} title="Justify" active={activeBlock?.properties.align === 'justify'} onClick={() => onStyleChange('align', 'justify')} />
        </div>

        <Divider />

        <div className="flex items-center bg-white rounded-lg shadow-sm border border-slate-200 p-1">
            <Button icon={List} title="Bullet List" active={activeBlock?.type === BlockType.LIST_ITEM_DOT} onClick={() => onBlockTypeChange(BlockType.LIST_ITEM_DOT)} />
            <Button icon={ListOrdered} title="Numbered List" active={activeBlock?.type === BlockType.LIST_ITEM_NUM} onClick={() => onBlockTypeChange(BlockType.LIST_ITEM_NUM)} />
            <Button icon={Quote} title="Quote" active={activeBlock?.type === BlockType.BLOCKQUOTE} onClick={() => onBlockTypeChange(BlockType.BLOCKQUOTE)} />
            <Button icon={Code} title="Code Block" active={activeBlock?.type === BlockType.CODE_BLOCK} onClick={() => onBlockTypeChange(BlockType.CODE_BLOCK)} />
            <Button icon={Minus} title="Divider" onClick={() => onBlockTypeChange(BlockType.DIVIDER)} />
            {/* Image Placeholder Button - logic would involve file upload in full app */}
            <Button icon={ImageIcon} title="Image" active={activeBlock?.type === BlockType.IMAGE} onClick={() => onBlockTypeChange(BlockType.IMAGE)} />
        </div>
      </div>

      {/* Center: AI Assistant */}
      <div className="relative">
         {aiPromptOpen ? (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[10%] w-[400px] bg-white rounded-xl shadow-2xl border border-purple-200 p-3 flex gap-2 animate-in fade-in zoom-in duration-200 z-50">
                <input 
                    autoFocus
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAiSubmit()}
                    placeholder="Ask AI to refine or write..."
                    className="flex-1 bg-slate-50 border-none outline-none text-sm px-2"
                />
                <button onClick={handleAiSubmit} className="text-purple-600 font-medium text-xs hover:bg-purple-50 px-2 rounded">GO</button>
            </div>
         ) : (
            <button 
                onClick={() => setAiPromptOpen(true)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-white shadow-lg shadow-purple-500/30 transition-all hover:scale-105 active:scale-95 ${isAiLoading ? 'bg-slate-400 cursor-wait' : 'bg-gradient-to-r from-violet-600 to-indigo-600'}`}
            >
                <Sparkles size={16} className={isAiLoading ? "animate-spin" : ""} />
                <span className="font-semibold text-sm">{isAiLoading ? 'Thinking...' : 'AI Assist'}</span>
            </button>
         )}
      </div>

      {/* Right: File Ops */}
      <div className="flex items-center gap-2">
         <div className="relative group">
             <input type="file" onChange={onImport} accept=".json,.nexus" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
             <button className="flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-white hover:shadow-sm rounded border border-transparent hover:border-slate-200 transition-all">
                <Upload size={16} />
                <span className="hidden lg:inline text-sm font-medium">Open</span>
            </button>
         </div>
         
         <button onClick={onExport} className="flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-white hover:shadow-sm rounded border border-transparent hover:border-slate-200 transition-all">
            <Download size={16} />
            <span className="hidden lg:inline text-sm font-medium">Export JSON</span>
         </button>
      </div>

    </div>
  );
};

export default Toolbar;
