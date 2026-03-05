import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { chatbotApi, contentApi } from '@/lib/api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  MessageCircle,
  Send,
  ThumbsUp,
  ThumbsDown,
  Bot,
  User,
  Plus,
  History,
  BookOpen,
} from 'lucide-react';
import { toast } from 'sonner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  wasHelpful?: boolean;
}

export default function Chatbot() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [language, setLanguage] = useState<'en' | 'gu'>('en');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: subjectsData } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => contentApi.getSubjects().then((res) => res.data),
  });

  const { data: sessionsData, refetch: refetchSessions } = useQuery({
    queryKey: ['chatbot-sessions'],
    queryFn: () => chatbotApi.getSessions().then((res) => res.data),
  });

  const createSessionMutation = useMutation({
    mutationFn: () =>
      chatbotApi.createSession({
        subjectId: selectedSubject || undefined,
        mode: selectedSubject ? 'subject' : 'general',
        language,
      }),
    onSuccess: (res) => {
      setSessionId(res.data.sessionId);
      setMessages([]);
      refetchSessions();
    },
    onError: () => {
      toast.error('Failed to create chat session');
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !sessionId || isStreaming) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsStreaming(true);

    try {
      const response = await chatbotApi.sendMessage(sessionId, userMessage.content);
      const reader = response.body?.getReader();
      
      if (!reader) {
        throw new Error('No response body');
      }

      let assistantContent = '';
      const assistantMessageId = (Date.now() + 1).toString();

      setMessages((prev) => [
        ...prev,
        { id: assistantMessageId, role: 'assistant', content: '' },
      ]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = new TextDecoder().decode(value);
        const lines = text.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              if (parsed.text) {
                assistantContent += parsed.text;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMessageId
                      ? { ...m, content: assistantContent }
                      : m
                  )
                );
              }
            } catch {
              // Ignore parse errors
            }
          }
        }
      }
    } catch (error) {
      toast.error('Failed to get response');
    } finally {
      setIsStreaming(false);
    }
  };

  const handleRateMessage = (messageId: string, wasHelpful: boolean) => {
    chatbotApi.rateMessage(messageId, wasHelpful);
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, wasHelpful } : m))
    );
  };

  const loadSession = async (id: string) => {
    const res = await chatbotApi.getHistory(id);
    setSessionId(id);
    setMessages(res.data.messages);
  };

  const subjects = subjectsData?.subjects || [];
  const sessions = sessionsData?.sessions || [];

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-6">
      {/* Sidebar - Session History */}
      <Card className="w-64 hidden lg:flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <History className="h-4 w-4" />
            Past Conversations
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-full">
            <div className="space-y-1 p-3">
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={() => createSessionMutation.mutate()}
              >
                <Plus className="h-4 w-4 mr-2" />
                New Chat
              </Button>
              
              {sessions.map((session: any) => (
                <Button
                  key={session.id}
                  variant={sessionId === session.id ? 'secondary' : 'ghost'}
                  className="w-full justify-start text-left"
                  onClick={() => loadSession(session.id)}
                >
                  <MessageCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="truncate text-sm">
                    {session.subject?.nameEn || 'General'} Chat
                  </span>
                </Button>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Main Chat Area */}
      <Card className="flex-1 flex flex-col">
        {!sessionId ? (
          <CardContent className="flex-1 flex flex-col items-center justify-center p-8">
            <Bot className="h-16 w-16 text-primary mb-6" />
            <h2 className="text-2xl font-bold mb-2">AI Doubt Solver</h2>
            <p className="text-muted-foreground text-center max-w-md mb-6">
              Get your doubts cleared instantly with our AI-powered tutor. 
              Select a subject or ask general questions.
            </p>
            
            <div className="w-full max-w-md space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Subject (Optional)</label>
                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">General Questions</SelectItem>
                    {subjects.map((subject: any) => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.nameEn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Language</label>
                <Select value={language} onValueChange={(v) => setLanguage(v as 'en' | 'gu')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="gu">Gujarati</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                className="w-full"
                onClick={() => createSessionMutation.mutate()}
                disabled={createSessionMutation.isPending}
              >
                {createSessionMutation.isPending ? 'Starting...' : 'Start Chat'}
              </Button>
            </div>
          </CardContent>
        ) : (
          <>
            {/* Chat Header */}
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bot className="h-6 w-6 text-primary" />
                  <div>
                    <CardTitle className="text-base">AI Tutor</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {language === 'gu' ? 'Gujarati' : 'English'} • 
                      {selectedSubject 
                        ? subjects.find((s: any) => s.id === selectedSubject)?.nameEn 
                        : ' General'}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSessionId(null)}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Chat
                </Button>
              </div>
            </CardHeader>

            {/* Messages */}
            <CardContent className="flex-1 overflow-hidden p-0">
              <ScrollArea className="h-full p-4">
                {messages.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Ask me anything about your studies!</p>
                    <p className="text-sm mt-2">
                      Try: "Explain Coulomb's law" or "What is photosynthesis?"
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex gap-3 ${
                          message.role === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        {message.role === 'assistant' && (
                          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                            <Bot className="h-4 w-4 text-primary-foreground" />
                          </div>
                        )}
                        
                        <div
                          className={`max-w-[80%] rounded-lg p-4 ${
                            message.role === 'user'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{message.content}</p>
                          
                          {message.role === 'assistant' && message.content && (
                            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/50">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => handleRateMessage(message.id, true)}
                              >
                                <ThumbsUp
                                  className={`h-3 w-3 ${
                                    message.wasHelpful === true ? 'fill-current' : ''
                                  }`}
                                />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => handleRateMessage(message.id, false)}
                              >
                                <ThumbsDown
                                  className={`h-3 w-3 ${
                                    message.wasHelpful === false ? 'fill-current' : ''
                                  }`}
                                />
                              </Button>
                            </div>
                          )}
                        </div>

                        {message.role === 'user' && (
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                            <User className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </ScrollArea>
            </CardContent>

            {/* Input Area */}
            <CardContent className="border-t p-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask your doubt..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  disabled={isStreaming}
                />
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || isStreaming}
                >
                  {isStreaming ? (
                    <span className="animate-pulse">...</span>
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
}
