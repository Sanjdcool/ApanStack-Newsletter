"use client";

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { Bold, Italic, List, ListOrdered, Quote, Heading2, Link2, ImagePlus, Minus, Plus as PlusIcon, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { Button } from './button';
import { useState, useEffect, useCallback } from 'react';
import AIWritingAssistant from '@/components/ai-writing-assistant';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({ content, onChange, placeholder }: RichTextEditorProps) {
  const [selectedImage, setSelectedImage] = useState<HTMLImageElement | null>(null);
  const [selectedText, setSelectedText] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        inline: false,
        allowBase64: true,
        HTMLAttributes: {
          class: 'editor-image',
        },
      }),
      Link.configure({
        openOnClick: false,
      }),
      Placeholder.configure({
        placeholder: placeholder || 'Start writing your post... You can paste images directly from your clipboard!',
      }),
    ],
    content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-xl dark:prose-invert max-w-none focus:outline-none min-h-[400px] p-4',
      },
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items;
        if (!items) return false;

        // Check for images in clipboard
        for (let i = 0; i < items.length; i++) {
          if (items[i].type.indexOf('image') !== -1) {
            event.preventDefault();
            const file = items[i].getAsFile();
            if (file) {
              const reader = new FileReader();
              reader.onload = (e) => {
                const base64 = e.target?.result as string;
                editor?.chain().focus().setImage({ src: base64 }).run();
              };
              reader.readAsDataURL(file);
            }
            return true;
          }
        }
        return false;
      },
      handleDrop: (view, event, _slice, moved) => {
        if (!moved && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]) {
          const file = event.dataTransfer.files[0];
          if (file.type.startsWith('image/')) {
            event.preventDefault();
            const reader = new FileReader();
            reader.onload = (e) => {
              const base64 = e.target?.result as string;
              const coordinates = view.posAtCoords({ left: event.clientX, top: event.clientY });
              if (coordinates) {
                editor?.chain().focus().insertContentAt(coordinates.pos, {
                  type: 'image',
                  attrs: { src: base64 },
                }).run();
              }
            };
            reader.readAsDataURL(file);
            return true;
          }
        }
        return false;
      },
    },
  });

  // Update editor content when prop changes (e.g., when loading existing post)
  useEffect(() => {
    if (editor && content && !isInitialized) {
      // Only set content if the editor is empty and we have content to load
      const currentContent = editor.getHTML();
      if (currentContent === '<p></p>' || currentContent === '') {
        editor.commands.setContent(content, false);
        setIsInitialized(true);
      }
    }
  }, [editor, content, isInitialized]);

  useEffect(() => {
    if (!editor) return;

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG') {
        const img = target as HTMLImageElement;
        setSelectedImage(img);
      } else {
        setSelectedImage(null);
      }
    };

    const editorElement = editor.view.dom;
    editorElement.addEventListener('click', handleClick);

    return () => {
      editorElement.removeEventListener('click', handleClick);
    };
  }, [editor]);

  // Track text selection for AI features
  useEffect(() => {
    if (!editor) return;

    const updateSelection = () => {
      const { from, to } = editor.state.selection;
      if (from !== to) {
        const text = editor.state.doc.textBetween(from, to, ' ');
        setSelectedText(text);
      } else {
        setSelectedText('');
      }
    };

    editor.on('selectionUpdate', updateSelection);
    return () => {
      editor.off('selectionUpdate', updateSelection);
    };
  }, [editor]);

  // Apply AI-generated text (replace selection)
  const handleAIApply = useCallback((newText: string) => {
    if (!editor) return;
    
    const { from, to } = editor.state.selection;
    if (from !== to) {
      // Replace selected text
      editor.chain().focus().deleteSelection().insertContent(newText).run();
    } else {
      // No selection, insert at cursor
      editor.chain().focus().insertContent(newText).run();
    }
  }, [editor]);

  // Insert AI-generated text at cursor (for "continue writing")
  const handleAIInsert = useCallback((newText: string) => {
    if (!editor) return;
    editor.chain().focus().insertContent(' ' + newText).run();
  }, [editor]);

  const resizeImage = (scale: number) => {
    if (!selectedImage) return;
    
    const newWidth = Math.max(100, selectedImage.width * scale);
    selectedImage.style.width = `${newWidth}px`;
    selectedImage.style.height = 'auto';
    
    // Trigger editor update
    if (editor) {
      editor.commands.focus();
    }
  };

  const setImageWidth = (width: string) => {
    if (!selectedImage) return;
    
    selectedImage.style.width = width;
    selectedImage.style.height = 'auto';
    
    // Trigger editor update
    if (editor) {
      editor.commands.focus();
    }
  };

  const alignImage = (alignment: 'left' | 'center' | 'right') => {
    if (!selectedImage) return;
    
    // Reset all alignment styles
    selectedImage.style.marginLeft = '';
    selectedImage.style.marginRight = '';
    selectedImage.style.display = 'block';
    
    switch (alignment) {
      case 'left':
        selectedImage.style.marginLeft = '0';
        selectedImage.style.marginRight = 'auto';
        break;
      case 'center':
        selectedImage.style.marginLeft = 'auto';
        selectedImage.style.marginRight = 'auto';
        break;
      case 'right':
        selectedImage.style.marginLeft = 'auto';
        selectedImage.style.marginRight = '0';
        break;
    }
    
    // Trigger editor update
    if (editor) {
      editor.commands.focus();
    }
  };

  const addImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64 = e.target?.result as string;
          editor?.chain().focus().setImage({ src: base64 }).run();
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const addLink = () => {
    const url = window.prompt('Enter URL:');
    if (url) {
      editor?.chain().focus().setLink({ href: url }).run();
    }
  };

  if (!editor) {
    return null;
  }

  return (
    <div className="border rounded-lg overflow-hidden bg-background">
      {/* Toolbar */}
      <div className="border-b bg-muted/30 dark:bg-muted/20 p-2 flex flex-wrap gap-1 items-center">
        {/* AI Writing Assistant */}
        <div className="flex gap-1 border-r pr-2">
          <AIWritingAssistant
            selectedText={selectedText}
            fullContent={content}
            onApply={handleAIApply}
            onInsert={handleAIInsert}
          />
        </div>

        {/* Text Formatting */}
        <div className="flex gap-1 border-r pr-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={editor.isActive('bold') ? 'bg-muted dark:bg-muted/80' : ''}
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={editor.isActive('italic') ? 'bg-muted dark:bg-muted/80' : ''}
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={editor.isActive('heading', { level: 2 }) ? 'bg-muted dark:bg-muted/80' : ''}
          >
            <Heading2 className="h-4 w-4" />
          </Button>
        </div>

        {/* Lists */}
        <div className="flex gap-1 border-r pr-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={editor.isActive('bulletList') ? 'bg-muted dark:bg-muted/80' : ''}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={editor.isActive('orderedList') ? 'bg-muted dark:bg-muted/80' : ''}
          >
            <ListOrdered className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={editor.isActive('blockquote') ? 'bg-muted dark:bg-muted/80' : ''}
          >
            <Quote className="h-4 w-4" />
          </Button>
        </div>

        {/* Links & Images */}
        <div className="flex gap-1 border-r pr-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addLink}
          >
            <Link2 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addImage}
          >
            <ImagePlus className="h-4 w-4" />
          </Button>
        </div>

        {/* Image Resize Controls - Only show when image is selected */}
        {selectedImage && (
          <div className="flex gap-1 items-center bg-blue-50 dark:bg-blue-950/30 px-2 py-1 rounded">
            <span className="text-xs font-medium text-blue-900 dark:text-blue-300">Image:</span>
            
            {/* Size Controls */}
            <div className="flex gap-1 border-r pr-2 mr-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => resizeImage(0.8)}
                title="Decrease size"
              >
                <Minus className="h-3 w-3" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => resizeImage(1.2)}
                title="Increase size"
              >
                <PlusIcon className="h-3 w-3" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setImageWidth('50%')}
                className="text-xs px-2"
              >
                50%
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setImageWidth('100%')}
                className="text-xs px-2"
              >
                100%
              </Button>
            </div>
            
            {/* Alignment Controls */}
            <div className="flex gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => alignImage('left')}
                title="Align left"
              >
                <AlignLeft className="h-3 w-3" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => alignImage('center')}
                title="Align center"
              >
                <AlignCenter className="h-3 w-3" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => alignImage('right')}
                title="Align right"
              >
                <AlignRight className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Editor */}
      <EditorContent editor={editor} className="min-h-[400px] bg-background" />

      {/* Helper text */}
      <div className="border-t bg-muted/30 dark:bg-muted/20 px-4 py-2 text-xs text-muted-foreground">
        💡 Tip: Select text and use <span className="font-medium text-purple-600 dark:text-purple-400">AI Assistant</span> to improve, fix grammar, or rephrase. Paste images (Ctrl+V), drag & drop, or click image button.
      </div>
    </div>
  );
}

