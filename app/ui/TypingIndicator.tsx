export default function TypingIndicator() {
  return (
    <div className={`flex items-center h-4 scale-1.5`}>
      <div className="w-1 h-1 mr-0.5 rounded-xs bg-[#90949c] animate-typing [animation-delay:200ms]" />
      <div className="w-1 h-1 mr-0.5 rounded-xs bg-[#90949c] animate-typing [animation-delay:300ms]" />
      <div className="w-1 h-1 mr-0.5 rounded-xs bg-[#90949c] animate-typing [animation-delay:400ms]" />
    </div>
  );
}