import ChatWidget from "@/components/ChatWidget";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-black">
      <main className="flex flex-1 flex-col items-center justify-center p-8">
        <div className="max-w-2xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
            Atlas
          </h1>
          <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
            Votre application de suivi de projets avec assistant IA intégré.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-100 dark:bg-zinc-900 dark:ring-zinc-800">
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                Assistant IA disponible
              </h2>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                Cliquez sur le bouton flottant en bas à droite pour commencer à chatter avec
                votre assistant.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-100 dark:bg-zinc-900 dark:ring-zinc-800">
                <div className="text-2xl">🔍</div>
                <p className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  Recherche
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Trouvez vos projets
                </p>
              </div>
              <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-100 dark:bg-zinc-900 dark:ring-zinc-800">
                <div className="text-2xl">✏️</div>
                <p className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  Gestion
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Créez et modifiez
                </p>
              </div>
              <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-100 dark:bg-zinc-900 dark:ring-zinc-800">
                <div className="text-2xl">💬</div>
                <p className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  Conversation
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  En français, simplement
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <ChatWidget />
    </div>
  );
}
