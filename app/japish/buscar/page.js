'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Search, User, Building, Briefcase, ArrowRight, Loader2, Bus } from 'lucide-react';

const DESTINOS_ESPECIALES = [
  {
    href: '/japish/nonstop',
    title: 'NON STOP THE MADNESS - Buses La Paz -> Cochabamba',
    subtitle: 'Reserva tu asiento • Viaje SOLO DE IDA • Bs. 250 • Bus Fiesta 3 filas',
    keywords: ['madness', 'non stop', 'nonstop', 'the madness', 'buses', 'bus', 'non stop madness'],
  },
];

// ============================================
// COMPONENTE INTERNO - CONTENIDO DE BÚSQUEDA
// ============================================
function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';
  
  const [searchQuery, setSearchQuery] = useState(query);
  const [results, setResults] = useState([]);
  const [specialResults, setSpecialResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const ITEMS_PER_PAGE = 10;
  
  async function searchProfiles(searchTerm, pageNum = 1, append = false) {
    if (!searchTerm || searchTerm.length < 3) {
      setResults([]);
      setSpecialResults([]);
      return;
    }
    
    setLoading(true);
    
    try {
      const searchLower = searchTerm.toLowerCase().trim();
      const matchedSpecial = DESTINOS_ESPECIALES.filter((destino) =>
        destino.keywords.some((keyword) => searchLower.includes(keyword))
      );
      setSpecialResults(matchedSpecial);

      const { data: allProfiles, error } = await supabase
        .from('profiles')
        .select('username, name, title, company, especialization, image, template_id');
      
      if (error) {
        console.error('Error:', error);
        setLoading(false);
        return;
      }
      
      const filtered = (allProfiles || []).filter(profile => {
        return (
          profile.username?.toLowerCase().includes(searchLower) ||
          profile.name?.toLowerCase().includes(searchLower) ||
          profile.title?.toLowerCase().includes(searchLower) ||
          profile.company?.toLowerCase().includes(searchLower) ||
          profile.especialization?.toLowerCase().includes(searchLower)
        );
      });
      
      const exactMatch = filtered.filter(p => 
        p.username.toLowerCase() === searchLower
      );
      
      const otherResults = filtered.filter(p => 
        p.username.toLowerCase() !== searchLower
      );
      
      for (let i = otherResults.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [otherResults[i], otherResults[j]] = [otherResults[j], otherResults[i]];
      }
      
      const orderedResults = [...exactMatch, ...otherResults];
      
      const start = (pageNum - 1) * ITEMS_PER_PAGE;
      const end = start + ITEMS_PER_PAGE;
      const paginatedResults = orderedResults.slice(start, end);
      
      if (append) {
        setResults(prev => [...prev, ...paginatedResults]);
      } else {
        setResults(paginatedResults);
      }
      
      setHasMore(end < orderedResults.length);
      setLoading(false);
      
    } catch (err) {
      console.error('Error inesperado:', err);
      setLoading(false);
    }
  }
  
  useEffect(() => {
    if (query) {
      setSearchQuery(query);
      searchProfiles(query);
    }
  }, [query]);
  
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim().length >= 3) {
      router.push(`/japish/buscar?q=${encodeURIComponent(searchQuery)}`);
      setPage(1);
    }
  };
  
  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    searchProfiles(query, nextPage, true);
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 p-4 py-12">
      
      <div className="max-w-4xl mx-auto">
        
        <div className="mb-12">
          
          <h1 className="text-4xl font-bold text-white mb-2 text-center">
            Buscar Perfiles
          </h1>
          <p className="text-gray-400 text-center mb-8">
            Encuentra profesionales por nombre, empresa o profesión
          </p>
          
          <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre, empresa, profesión..."
              className="w-full bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl px-6 py-5 pl-14 text-white placeholder-gray-400 text-lg focus:outline-none focus:border-cyan-500 transition-all"
            />
            
            <Search 
              size={24} 
              className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            
            <button
              type="submit"
              disabled={searchQuery.length < 3}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:from-cyan-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Buscar
            </button>
          </form>
          
          {searchQuery.length > 0 && searchQuery.length < 3 && (
            <p className="text-center text-yellow-400 text-sm mt-3">
              Escribe al menos 3 caracteres para buscar
            </p>
          )}
          
        </div>
        
        {query && (
          <div>
            
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl text-white">
                {loading && page === 1 ? (
                  'Buscando...'
                ) : (
                  <>
                    {results.length + specialResults.length} resultado{(results.length + specialResults.length) !== 1 ? 's' : ''}
                    {(results.length + specialResults.length) > 0 && (
                      <span className="text-gray-400"> para "{query}"</span>
                    )}
                  </>
                )}
              </h2>
            </div>
            
            {loading && page === 1 && (
              <div className="flex justify-center py-12">
                <Loader2 size={40} className="text-cyan-400 animate-spin" />
              </div>
            )}
            
            {!loading || page > 1 ? (
              <div className="space-y-4">
                {specialResults.map((destino) => (
                  <a
                    key={destino.href}
                    href={destino.href}
                    className="block bg-gradient-to-r from-yellow-500/20 via-pink-500/20 to-purple-500/20 backdrop-blur-sm border border-yellow-400/40 rounded-2xl p-6 hover:border-yellow-300 hover:bg-white/10 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0 w-16 h-16 rounded-full bg-yellow-400/20 border-2 border-yellow-400/50 flex items-center justify-center">
                        <Bus size={28} className="text-yellow-300" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-yellow-300 mb-1 uppercase tracking-wide">Viaje / Evento</p>
                        <h3 className="text-lg font-bold text-white mb-1 group-hover:text-yellow-200 transition-colors">
                          {destino.title}
                        </h3>
                        <p className="text-sm text-gray-300">{destino.subtitle}</p>
                      </div>
                      <div className="flex-shrink-0">
                        <ArrowRight
                          size={24}
                          className="text-yellow-300/70 group-hover:text-yellow-300 group-hover:translate-x-1 transition-all"
                        />
                      </div>
                    </div>
                  </a>
                ))}

                {results.length === 0 && specialResults.length === 0 && !loading ? (
                  <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-12 text-center">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      No se encontraron resultados
                    </h3>
                    <p className="text-gray-400 mb-6">
                      Intenta con otros términos de búsqueda
                    </p>
                    <a
                      href="/japish"
                      className="inline-flex items-center gap-2 bg-cyan-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-cyan-600 transition-all"
                    >
                      Ver demos
                      <ArrowRight size={18} />
                    </a>
                  </div>
                ) : (
                  results.map((profile) => (
                    <a
                      key={profile.username}
                      href={`/japish/${profile.username}`}
                      className="block bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-cyan-500/30 transition-all group"
                    >
                      <div className="flex items-center gap-4">
                        
                        <div className="flex-shrink-0">
                          <img
                            src={profile.image}
                            alt={profile.name}
                            className="w-16 h-16 rounded-full object-cover border-2 border-cyan-500/30 group-hover:border-cyan-500 transition-all"
                          />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-bold text-white mb-1 truncate group-hover:text-cyan-400 transition-colors">
                            {profile.name}
                          </h3>
                          
                          <div className="flex flex-wrap gap-3 text-sm">
                            <div className="flex items-center gap-1 text-gray-400">
                              <Briefcase size={14} />
                              <span className="truncate">{profile.title}</span>
                            </div>
                            
                            {profile.company && (
                              <div className="flex items-center gap-1 text-gray-400">
                                <Building size={14} />
                                <span className="truncate">{profile.company}</span>
                              </div>
                            )}
                            
                            <div className="flex items-center gap-1 text-gray-500">
                              <User size={14} />
                              <span>@{profile.username}</span>
                            </div>
                          </div>
                          
                          {profile.specialization && (
                            <p className="text-xs text-gray-500 mt-2 truncate">
                              {profile.specialization}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex-shrink-0">
                          <ArrowRight 
                            size={24} 
                            className="text-gray-600 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all"
                          />
                        </div>
                        
                      </div>
                    </a>
                  ))
                )}
              </div>
            ) : null}
            
            {hasMore && results.length > 0 && !loading && (
              <div className="mt-8 text-center">
                <button
                  onClick={loadMore}
                  className="bg-white/10 backdrop-blur-sm border border-white/20 text-white px-8 py-4 rounded-xl font-bold hover:bg-white/20 transition-all inline-flex items-center gap-2"
                >
                  Cargar más resultados
                  <ArrowRight size={18} />
                </button>
              </div>
            )}
            
            {loading && page > 1 && (
              <div className="flex justify-center py-8">
                <Loader2 size={32} className="text-cyan-400 animate-spin" />
              </div>
            )}
            
            {!hasMore && results.length > 0 && (
              <p className="text-center text-gray-500 mt-8 pb-8">
                No hay más resultados
              </p>
            )}
            
          </div>
        )}
        
      </div>
    </div>
  );
}

// ============================================
// COMPONENTE PRINCIPAL EXPORTADO
// ============================================
export default function BuscarPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={48} className="text-cyan-400 animate-spin mx-auto mb-4" />
          <p className="text-white text-xl">Cargando buscador...</p>
        </div>
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}