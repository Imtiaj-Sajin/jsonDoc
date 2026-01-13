// The Nexus Format (.nexus) - A super-structured JSON architecture

export type NexusID = string;
export type ColorHex = string;

export enum BlockType {
  PARAGRAPH = 'paragraph',
  HEADING_1 = 'heading_1',
  HEADING_2 = 'heading_2',
  HEADING_3 = 'heading_3',
  BLOCKQUOTE = 'blockquote',
  CODE_BLOCK = 'code_block',
  LIST_ITEM_DOT = 'list_item_dot',
  LIST_ITEM_NUM = 'list_item_num',
  IMAGE = 'image',
  DIVIDER = 'divider'
}

export interface TextStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  color?: ColorHex;
  highlight?: ColorHex;
  fontFamily?: string;
  fontSize?: number; // relative scaling factor, default 1
}

// The smallest unit of content. 
// Instead of a string, every piece of text is an object.
export interface TextSpan {
  id: NexusID;
  text: string;
  style: TextStyle;
}

export interface BlockStyle {
  align?: 'left' | 'center' | 'right' | 'justify';
  indent?: number; // 0-10
  marginTop?: number; // px
  marginBottom?: number; // px
}

// The core structural unit.
export interface NexusBlock {
  id: NexusID;
  type: BlockType;
  content: TextSpan[]; // Rich text segments
  properties: BlockStyle;
  metadata?: {
    authorId?: string;
    lastModified?: number;
    aiGenerated?: boolean;
    imageSrc?: string; // For Image blocks
    language?: string; // For Code blocks
  };
}

export interface PageSettings {
  pageSize: 'A4' | 'Letter' | 'Legal';
  orientation: 'portrait' | 'landscape';
  margins: { top: number; bottom: number; left: number; right: number }; // in mm
  showLineNumbers: boolean;
}

export interface DocumentMetadata {
  title: string;
  author: string;
  version: string;
  created: number; // timestamp
  lastModified: number; // timestamp
  tags: string[];
  revisionCount: number;
}

// The Root Object
export interface NexusDocument {
  formatVersion: '1.0.0';
  id: NexusID;
  metadata: DocumentMetadata;
  settings: PageSettings;
  blocks: NexusBlock[]; // The ordered list of content blocks
}
