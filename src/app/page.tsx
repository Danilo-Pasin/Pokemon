import { Suspense } from 'react'
import { createSupabaseClient } from '@/lib/supabase'

async function Cards() {
  const supabase = createSupabaseClient()

  // Get cards from Supabase
  const { data: cards, error } = await supabase
    .from('pokemon_cards')
    .select('*')
    .order('numero_sequencial', { ascending: true })

  if (error) {
    console.error('Error fetching cards:', error)
    return <p className="p-4 text-red-600">Erro ao carregar cartas. Verifique a conexão com o Supabase e execute as migrações.</p>
  }

  return (
    <section>
          {cards?.length === 0 ? (
            <p className="text-gray-600 p-4">Nenhuma carta encontrada. Execute a migração SQL primeiro.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cards?.map((card: any) => (
                  <article
                    key={card.id}
                    className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-200 group"
                  >
                    <div className="p-4">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        {card.numero_sequencial}
                      </h3>
                      <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                        {card.nome_pt_br || card.nome_original}
                      </p>
                      <p className="text-xs text-gray-400">
                        {card.set_origem} • {card.raridade}
                      </p>
                      <div className="mt-2">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            card.status === 'possue'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {card.status === 'possue' ? 'Possuo' : 'Faltam'}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
            </div>
          )}
    </section>
  )
}

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 md:mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            🃏 Coleção Pokémon TCG 30ª Aniversário
          </h1>
          <p className="text-gray-600">
            Versão Inglesa/International • 199 cartas + promos
          </p>
        </header>

        <Suspense fallback={<p className="text-gray-600 p-4">Carregando cartas...</p>}>
          <Cards />
        </Suspense>
      </div>
    </main>
  )
}