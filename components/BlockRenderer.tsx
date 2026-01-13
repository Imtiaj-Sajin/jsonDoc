import React, { useRef, useEffect } from 'react';
import { NexusBlock, BlockType, TextSpan } from '../types';
import { X, GripVertical, Image as ImageIcon } from 'lucide-react';

interface BlockRendererProps {
  block: NexusBlock;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onChange: (id: string, newContent: TextSpan[]) => void;
  onDelete: (id: string) => void;
  onKeyDown: (e: React.KeyboardEvent, id: string) => void;
}

const BlockRenderer: React.FC<BlockRendererProps> = ({
  block,
  isSelected,
  onSelect,
  onChange,
  onDelete,
  onKeyDown
}) => {
  const editableRef = useRef<HTMLDivElement>(null);

  // Helper to reconstruct simple text for rendering
  // In a full production app, we would render individual Spans. 
  // For this architecture demo, we sync contentEditable text back to the span structure.
  const getText = () => block.content.map(s => s.text).join('');

  // Styles mapping
  const getBaseClasses = () => {
    const align = block.properties.align || 'left';
    const base = `relative group min-h-[1.5em] outline-none transition-all duration-200`;
    const alignmentClass = `text-${align}`;
    
    switch (block.type) {
      case BlockType.HEADING_1: return `${base} ${alignmentClass} text-4xl font-bold mb-4 mt-6 text-gray-900 leading-tight`;
      case BlockType.HEADING_2: return `${base} ${alignmentClass} text-2xl font-bold mb-3 mt-5 text-gray-800`;
      case BlockType.HEADING_3: return `${base} ${alignmentClass} text-xl font-semibold mb-2 mt-4 text-gray-800`;
      case BlockType.BLOCKQUOTE: return `${base} ${alignmentClass} border-l-4 border-blue-500 pl-4 italic text-gray-600 my-4`;
      case BlockType.CODE_BLOCK: return `${base} ${alignmentClass} font-mono bg-slate-100 p-4 rounded text-sm text-slate-800 my-2`;
      case BlockType.LIST_ITEM_DOT: return `${base} ${alignmentClass} list-disc ml-6 display-list-item`;
      case BlockType.LIST_ITEM_NUM: return `${base} ${alignmentClass} list-decimal ml-6 display-list-item`;
      case BlockType.DIVIDER: return `${base} border-b-2 border-gray-200 my-6 h-2`;
      default: return `${base} ${alignmentClass} text-base mb-2 text-gray-700 leading-relaxed font-merriweather`; // Serif for body text looks professional
    }
  };

  // Handle Input
  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const newText = e.currentTarget.innerText;
    // In this "Heavy" architecture, we would diff the text to preserve spans.
    // For the demo, we update the first span or create one.
    const newSpans: TextSpan[] = [{
        id: crypto.randomUUID(),
        text: newText,
        style: block.content[0]?.style || {} 
    }];
    onChange(block.id, newSpans);
  };

  useEffect(() => {
    if (editableRef.current && editableRef.current.innerText !== getText()) {
      editableRef.current.innerText = getText();
    }
  }, [block.content]); // Sync on external change

  return (
    <div className="relative group/block pl-2 pr-2 hover:bg-slate-50/50 rounded-lg -ml-2 -mr-2">
       {/* Block Controls (Hover) */}
       <div className={`absolute -left-10 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover/block:opacity-100 transition-opacity ${isSelected ? 'opacity-100' : ''}`}>
          <button 
            onClick={() => onDelete(block.id)}
            className="p-1 text-gray-400 hover:text-red-500 transition-colors"
            title="Delete Block"
          >
            <X size={14} />
          </button>
          <div className="cursor-move text-gray-300 hover:text-gray-500">
            <GripVertical size={14} />
          </div>
       </div>

       {block.type === BlockType.DIVIDER ? (
         <div 
            onClick={() => onSelect(block.id)}
            className={`h-4 border-b border-gray-300 w-full cursor-pointer ${isSelected ? 'border-blue-500 border-b-2' : ''}`}
         />
       ) : block.type === BlockType.IMAGE ? (
         <div 
           className={`relative min-h-[100px] bg-slate-100 rounded flex flex-col items-center justify-center p-4 cursor-pointer ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
           onClick={() => onSelect(block.id)}
         >
            {block.metadata?.imageSrc ? (
              <img src={block.metadata.imageSrc} alt="Block content" className="max-w-full h-auto rounded" />
            ) : (
              <div className="text-gray-400 flex flex-col items-center">
                <ImageIcon size={32} />
                <span className="text-xs mt-2">Empty Image Block</span>
              </div>
            )}
         </div>
       ) : (
        <div
            ref={editableRef}
            contentEditable
            suppressContentEditableWarning
            className={getBaseClasses()}
            onInput={handleInput}
            onClick={() => onSelect(block.id)}
            onKeyDown={(e) => onKeyDown(e, block.id)}
            style={{
                fontFamily: block.type.includes('heading') ? 'Inter, sans-serif' : 'Merriweather, serif'
            }}
        />
       )}
    </div>
  );
};

export default BlockRenderer;
