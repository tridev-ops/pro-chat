import { getTime } from "@/lib/extractTimestamp"

export default function Message({ message, sender, timeStamp }: { message: string, sender: 'me' | 'other', timeStamp: string }) {
  
  return (
    <div
      className={`mx-1 sm:mx-2 md:mx-4 my-1 p-3 sm:p-4 w-fit max-w-[90%] sm:max-w-[85%] break-words [overflow-wrap:anywhere] rounded-lg ${sender === 'me' ? 'ml-auto bg-accent text-surface' : 'bg-surface-subtle text-text-primary'}`}
    >
      <div>{message}</div>
      <span className={`text-[0.72rem] ${sender === 'me' ? 'float-right text-surface' : 'text-text-secondary float-left'}`}>
        {getTime(timeStamp)}
      </span>
    </div>
  );
}