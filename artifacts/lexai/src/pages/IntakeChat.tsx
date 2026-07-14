import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { useCreateIntakeConversation, useGetIntakeConversation, useSendIntakeMessage, useGenerateMatches } from "@workspace/api-client-react";
import { IntakeMessageRole } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Send, AlertTriangle, ShieldAlert, Sparkles, Loader2 } from "lucide-react";

export default function IntakeChat() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const conversationId = params.id ? parseInt(params.id, 10) : null;

  const createConv = useCreateIntakeConversation();
  const { data: convData, refetch } = useGetIntakeConversation(conversationId!, {
    query: { enabled: !!conversationId, queryKey: ['intake', conversationId] }
  });
  const sendMessage = useSendIntakeMessage();
  const generateMatches = useGenerateMatches();

  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [convData?.messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    let targetId = conversationId;
    
    // Create conversation if it doesn't exist
    if (!targetId) {
      try {
        const newConv = await createConv.mutateAsync();
        targetId = newConv.id;
        // Wouter setLocation doesn't automatically remount if same route component, 
        // but it will change URL.
        setLocation(`/app/intake/${targetId}`);
      } catch (err) {
        console.error("Failed to create conversation", err);
        return;
      }
    }

    if (!targetId) return;

    const content = input;
    setInput("");

    try {
      await sendMessage.mutateAsync({
        id: targetId,
        data: { content }
      });
      refetch();
    } catch (err) {
      console.error("Failed to send message", err);
      setInput(content); // restore input on failure
    }
  };

  const handleGenerateMatches = async () => {
    if (!conversationId) return;
    try {
      await generateMatches.mutateAsync({ data: { conversationId } });
      setLocation("/app/matches");
    } catch (err) {
      console.error("Failed to generate matches", err);
    }
  };

  const messages = convData?.messages || [];
  const conversation = convData?.conversation;

  return (
    <AppLayout>
      <div className="flex flex-col h-full max-h-[calc(100dvh-4rem)] md:max-h-[100dvh]">
        
        {/* Header / Disclaimer */}
        <div className="shrink-0 border-b border-white/5 bg-background p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">{conversation?.title || "New Legal Intake"}</h1>
            <div className="flex items-center gap-2 mt-2">
              {conversation?.riskLevel && (
                <Badge variant="outline" className={`text-xs border-0 ${conversation.riskLevel === 'high' ? 'bg-destructive/20 text-destructive' : conversation.riskLevel === 'medium' ? 'bg-orange-500/20 text-orange-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  {conversation.riskLevel} risk
                </Badge>
              )}
              {conversation?.categoryTags?.map(tag => (
                <Badge key={tag} variant="secondary" className="text-xs bg-white/5">
                  {tag.replace('_', ' ')}
                </Badge>
              ))}
            </div>
          </div>
          
          <Alert className="bg-amber-500/10 text-amber-500 border-amber-500/20 py-2 md:max-w-md">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <AlertDescription className="text-xs ml-2">
              <strong>Not Legal Advice:</strong> This AI assists in triage and categorization only. It does not create an attorney-client relationship.
            </AlertDescription>
          </Alert>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
              <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-2">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold">Describe your situation</h2>
              <p className="text-muted-foreground text-sm">
                Explain your legal issue in plain English. I'll help identify the specific area of law you need and assess the potential risk level before matching you with the right attorney.
              </p>
              <div className="grid grid-cols-1 w-full gap-2 mt-8">
                <button onClick={() => setInput("I'm hiring my first contractor and need an agreement.")} className="text-sm p-3 rounded-md border border-white/5 bg-white/5 hover:bg-white/10 text-left transition-colors text-muted-foreground">
                  "I'm hiring my first contractor and need an agreement."
                </button>
                <button onClick={() => setInput("We just received a cease and desist letter over our name.")} className="text-sm p-3 rounded-md border border-white/5 bg-white/5 hover:bg-white/10 text-left transition-colors text-muted-foreground">
                  "We just received a cease and desist letter over our name."
                </button>
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 ${
                  msg.role === 'user' 
                    ? 'bg-primary text-primary-foreground rounded-br-sm' 
                    : 'bg-card border border-white/5 rounded-bl-sm text-card-foreground shadow-sm'
                }`}>
                  <p className="whitespace-pre-wrap text-sm md:text-base leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))
          )}
          {sendMessage.isPending && (
            <div className="flex justify-start">
              <div className="bg-card border border-white/5 rounded-2xl rounded-bl-sm p-4 flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Analyzing...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area & Actions */}
        <div className="shrink-0 border-t border-white/5 bg-background p-4">
          <div className="max-w-4xl mx-auto flex flex-col gap-4">
            
            {/* If we have tags, we can match */}
            {conversation?.categoryTags && conversation.categoryTags.length > 0 && (
              <div className="flex justify-center mb-2">
                <Button 
                  onClick={handleGenerateMatches} 
                  disabled={generateMatches.isPending}
                  variant="accent"
                  className="rounded-full shadow-lg"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  {generateMatches.isPending ? "Finding Lawyers..." : "Find Matching Lawyers"}
                </Button>
              </div>
            )}

            <form onSubmit={handleSend} className="relative flex items-center">
              <Input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="pr-12 h-14 bg-card border-white/10 rounded-full text-base focus-visible:ring-primary/50"
                disabled={sendMessage.isPending || createConv.isPending}
              />
              <Button 
                type="submit" 
                size="icon" 
                className="absolute right-2 h-10 w-10 rounded-full"
                disabled={!input.trim() || sendMessage.isPending || createConv.isPending}
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
