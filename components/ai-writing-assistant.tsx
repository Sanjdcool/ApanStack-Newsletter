"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Wand2,
  SpellCheck,
  Minimize2,
  Maximize2,
  RefreshCw,
  Loader2,
  ChevronDown,
  Check,
  MessageSquare,
  Lightbulb,
  Type,
  Zap,
  X,
  Settings,
  PenLine,
} from "lucide-react";

interface AIWritingAssistantProps {
  selectedText: string;
  fullContent: string;
  onApply: (text: string) => void;
  onInsert?: (text: string) => void;
  className?: string;
}

type AIAction = 'improve' | 'fix_grammar' | 'shorten' | 'expand' | 'simplify' | 'rephrase' | 'complete' | 'generate';
type Tone = 'professional' | 'casual' | 'friendly' | 'formal' | 'persuasive' | 'witty';
type Length = 'short' | 'medium' | 'long';

interface AIRequest {
  action: AIAction;
  text: string;
  context?: string;
  options?: {
    tone?: Tone;
    length?: Length;
    style?: string;
  };
}

const actionConfig: Record<AIAction, { label: string; icon: React.ReactNode; description: string }> = {
  improve: { label: "Improve Writing", icon: <Sparkles className="h-4 w-4" />, description: "Enhance clarity and flow" },
  fix_grammar: { label: "Fix Grammar", icon: <SpellCheck className="h-4 w-4" />, description: "Fix spelling and grammar" },
  shorten: { label: "Make Shorter", icon: <Minimize2 className="h-4 w-4" />, description: "Condense the text" },
  expand: { label: "Make Longer", icon: <Maximize2 className="h-4 w-4" />, description: "Add more detail" },
  simplify: { label: "Simplify", icon: <Type className="h-4 w-4" />, description: "Easier to understand" },
  rephrase: { label: "Rephrase", icon: <RefreshCw className="h-4 w-4" />, description: "Say it differently" },
  complete: { label: "Continue Writing", icon: <PenLine className="h-4 w-4" />, description: "AI continues your text" },
  generate: { label: "Generate", icon: <Lightbulb className="h-4 w-4" />, description: "Create new content" },
};

const toneOptions: { value: Tone; label: string }[] = [
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'formal', label: 'Formal' },
  { value: 'persuasive', label: 'Persuasive' },
  { value: 'witty', label: 'Witty' },
];

const lengthOptions: { value: Length; label: string }[] = [
  { value: 'short', label: 'Short' },
  { value: 'medium', label: 'Medium' },
  { value: 'long', label: 'Long' },
];

export default function AIWritingAssistant({
  selectedText,
  fullContent,
  onApply,
  onInsert,
  className,
}: AIWritingAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isConfigured, setIsConfigured] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showOptions, setShowOptions] = useState(false);
  const [tone, setTone] = useState<Tone>('professional');
  const [length, setLength] = useState<Length>('medium');
  const [customPrompt, setCustomPrompt] = useState("");
  const [showCustomPrompt, setShowCustomPrompt] = useState(false);
  const [lastAction, setLastAction] = useState<AIAction | null>(null);

  // Check if AI is configured
  useEffect(() => {
    const checkConfig = async () => {
      try {
        const res = await fetch('/api/ai');
        const data = await res.json();
        setIsConfigured(data.configured);
      } catch {
        setIsConfigured(false);
      }
    };
    checkConfig();
  }, []);

  const processAI = useCallback(async (action: AIAction, text: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setLastAction(action);

    try {
      const request: AIRequest = {
        action,
        text,
        context: fullContent ? `Full content context: ${fullContent.slice(0, 500)}...` : undefined,
        options: {
          tone,
          length,
          style: 'newsletter',
        },
      };

      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'AI processing failed');
      }

      setResult(data.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [fullContent, tone, length]);

  const handleAction = (action: AIAction) => {
    const text = action === 'generate' ? customPrompt : selectedText;
    if (!text.trim()) {
      setError(action === 'generate' ? 'Please enter a prompt' : 'Please select some text first');
      return;
    }
    processAI(action, text);
  };

  const handleApply = () => {
    if (result) {
      if (lastAction === 'complete' && onInsert) {
        onInsert(result);
      } else {
        onApply(result);
      }
      setResult(null);
      setIsOpen(false);
    }
  };

  const handleRegenerate = () => {
    if (lastAction) {
      const text = lastAction === 'generate' ? customPrompt : selectedText;
      processAI(lastAction, text);
    }
  };

  if (isConfigured === false) {
    return null; // Don't show AI features if not configured
  }

  return (
    <div className={`relative ${className}`}>
      {/* AI Toggle Button */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="gap-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white border-0 hover:from-purple-600 hover:to-blue-600 hover:text-white"
        disabled={isConfigured === null}
      >
        <Wand2 className="h-4 w-4" />
        <span>AI Assistant</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </Button>

      {/* AI Panel */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-96 bg-white rounded-lg shadow-xl border z-50 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              <span className="font-semibold">AI Writing Assistant</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowOptions(!showOptions)}
                className="text-white hover:bg-white/20 h-7 w-7 p-0"
              >
                <Settings className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 h-7 w-7 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Options Panel */}
          {showOptions && (
            <div className="px-4 py-3 bg-gray-50 border-b space-y-3">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs font-medium text-gray-600 block mb-1">Tone</label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value as Tone)}
                    className="w-full text-sm border rounded px-2 py-1"
                  >
                    {toneOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex-1">
                  <label className="text-xs font-medium text-gray-600 block mb-1">Length</label>
                  <select
                    value={length}
                    onChange={(e) => setLength(e.target.value as Length)}
                    className="w-full text-sm border rounded px-2 py-1"
                  >
                    {lengthOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Selected Text Preview */}
          {selectedText && !result && (
            <div className="px-4 py-3 bg-blue-50 border-b">
              <p className="text-xs font-medium text-blue-700 mb-1">Selected text:</p>
              <p className="text-sm text-blue-900 line-clamp-2">{selectedText}</p>
            </div>
          )}

          {/* Content */}
          <div className="p-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Loader2 className="h-8 w-8 text-purple-500 animate-spin mb-3" />
                <p className="text-sm text-gray-600">AI is thinking...</p>
              </div>
            ) : result ? (
              <div className="space-y-3">
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-xs font-medium text-green-700 mb-2 flex items-center gap-1">
                    <Check className="h-3 w-3" />
                    AI Suggestion
                  </p>
                  <p className="text-sm text-gray-800 whitespace-pre-wrap max-h-48 overflow-y-auto">
                    {result}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleApply}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <Check className="h-4 w-4 mr-1" />
                    {lastAction === 'complete' ? 'Insert' : 'Apply'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRegenerate}
                    className="flex-1"
                  >
                    <RefreshCw className="h-4 w-4 mr-1" />
                    Regenerate
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setResult(null)}
                  className="w-full text-gray-500"
                >
                  Cancel
                </Button>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-700">{error}</p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setError(null)}
                  className="mt-2 text-red-600"
                >
                  Try Again
                </Button>
              </div>
            ) : (
              <>
                {/* Quick Actions */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                    {selectedText ? 'Transform Selected Text' : 'Select text to transform, or generate new content'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['improve', 'fix_grammar', 'shorten', 'expand', 'simplify', 'rephrase'] as AIAction[]).map((action) => (
                      <Button
                        key={action}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleAction(action)}
                        disabled={!selectedText}
                        className="justify-start gap-2 h-auto py-2"
                      >
                        {actionConfig[action].icon}
                        <div className="text-left">
                          <p className="text-xs font-medium">{actionConfig[action].label}</p>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Continue Writing */}
                <div className="mt-4 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleAction('complete')}
                    disabled={!selectedText && !fullContent}
                    className="w-full justify-center gap-2 bg-purple-50 border-purple-200 hover:bg-purple-100"
                  >
                    <Zap className="h-4 w-4 text-purple-600" />
                    <span className="text-purple-700">Continue Writing from Here</span>
                  </Button>
                </div>

                {/* Generate New Content */}
                <div className="mt-4 pt-4 border-t">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowCustomPrompt(!showCustomPrompt)}
                    className="w-full justify-between text-gray-600"
                  >
                    <span className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      Generate with Custom Prompt
                    </span>
                    <ChevronDown className={`h-4 w-4 transition-transform ${showCustomPrompt ? 'rotate-180' : ''}`} />
                  </Button>
                  
                  {showCustomPrompt && (
                    <div className="mt-2 space-y-2">
                      <textarea
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        placeholder="e.g., Write an introduction about email marketing trends in 2024..."
                        className="w-full h-20 text-sm border rounded-lg p-2 resize-none"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleAction('generate')}
                        disabled={!customPrompt.trim()}
                        className="w-full bg-gradient-to-r from-purple-500 to-blue-500"
                      >
                        <Sparkles className="h-4 w-4 mr-1" />
                        Generate
                      </Button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2 bg-gray-50 border-t text-center">
            <p className="text-xs text-gray-500">
              Powered by AI • {isConfigured ? 'Ready' : 'Checking...'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

