export default function Title({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex items-center justify-center ${
        compact ? "shrink-0" : "mb-8 w-full"
      }`}
    >
      <div className="flex items-center justify-center w-10 h-10 rounded-md bg-accent mr-2 text-black">
        <svg
          className="shrink-0"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M1.66667 18.3333V3.33333C1.66667 2.875 1.82986 2.48264 2.15625 2.15625C2.48264 1.82986 2.875 1.66667 3.33333 1.66667H16.6667C17.125 1.66667 17.5174 1.82986 17.8438 2.15625C18.1701 2.48264 18.3333 2.875 18.3333 3.33333V13.3333C18.3333 13.7917 18.1701 14.184 17.8438 14.5104C17.5174 14.8368 17.125 15 16.6667 15H5L1.66667 18.3333ZM4.29167 13.3333H16.6667V3.33333H3.33333V14.2708L4.29167 13.3333Z" />
        </svg>
      </div>

      <h1
        className={`text-xl font-semibold text-center ${
          compact ? "mb-0" : "mb-2"
        }`}
      >
        ProChat
      </h1>
    </div>
  );
}
