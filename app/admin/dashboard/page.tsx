'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/utils/supabase'
import InovasiFormModal from '@/app/components/InovasiFormModal'
import { 
  LogOut, Loader2, LayoutDashboard, Plus, MoreVertical, Edit2, 
  Eye, Trash2, Database, Link as LinkIcon, Building2, AlertCircle, 
  Search, Filter, ChevronLeft, ChevronRight, Layers, CheckCircle2, Sparkles 
} from 'lucide-react'

export default function AdminDashboard() {
  const router = useRouter()
  const [authLoading, setAuthLoading] = useState(true)
  const [logoSrc, setLogoSrc] = useState('/logoBPS.jpg')
  
  const [inovasiList, setInovasiList] = useState<any[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add')
  const [selectedItem, setSelectedItem] = useState<any>(null)
  
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterPilar, setFilterPilar] = useState('Semua')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  const [popupMessage, setPopupMessage] = useState<string | null>(null)

  const filterPilarOptions = ['Semua', 'Pilar 1', 'Pilar 2', 'Pilar 3', 'Pilar 4', 'Pilar 5', 'Pilar 6']

  const getPilarBadgeStyle = (pilar?: string) => {
    if (!pilar) return 'bg-slate-100 text-slate-600 border-slate-200'
    if (pilar.includes('Pilar 1')) return 'bg-sky-50 text-sky-700 border-sky-200'
    if (pilar.includes('Pilar 2')) return 'bg-indigo-50 text-indigo-700 border-indigo-200'
    if (pilar.includes('Pilar 3')) return 'bg-amber-50 text-amber-700 border-amber-200'
    if (pilar.includes('Pilar 4')) return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    if (pilar.includes('Pilar 5')) return 'bg-purple-50 text-purple-700 border-purple-200'
    if (pilar.includes('Pilar 6')) return 'bg-orange-50 text-orange-700 border-orange-200'
    return 'bg-slate-100 text-slate-600 border-slate-200'
  }

  const fetchData = async () => {
    const { data } = await supabase.from('inovasi').select('*').order('created_at', { ascending: false })
    if (data) setInovasiList(data)
  }

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/admin')
      } else {
        setAuthLoading(false)
        fetchData()
      }
    }
    checkUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.replace('/admin')
      }
    })

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      subscription.unsubscribe()
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [router])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, filterPilar])

  // --- SUNTIKAN WIDGET SYNCBOARD INOVAZI (KODE BARU) ---
  useEffect(() => {
    const scriptId = 'sb-widget-script';
    
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://syncboard-topaz.vercel.app/widget.js';
      script.setAttribute('data-system-id', '22dd4848-57d6-4ae4-8369-ab8f55315039'); 
      script.async = true;
      document.body.appendChild(script);
    }

    return () => {
      const scriptEl = document.getElementById(scriptId);
      if (scriptEl) document.body.removeChild(scriptEl);
      
      const modal = document.getElementById('sb-modal');
      const toggle = document.getElementById('sb-toggle');
      const tooltip = document.getElementById('sb-tooltip');
      if (modal) modal.parentElement?.remove();
      if (toggle) toggle.remove();
      if (tooltip) tooltip.remove();
    };
  }, []);
  // --- AKHIR SUNTIKAN ---

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/admin')
  }

  const openAddModal = () => {
    setModalMode('add')
    setSelectedItem(null)
    setIsModalOpen(true)
    setActiveDropdown(null)
  }

  const openEditModal = (item: any) => {
    setModalMode('edit')
    setSelectedItem(item)
    setIsModalOpen(true)
    setActiveDropdown(null)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data inovasi ini?')) {
      await supabase.from('inovasi').delete().eq('id', id)
      fetchData()
    }
    setActiveDropdown(null)
  }

  const filteredData = inovasiList.filter(item => {
    const matchesSearch = item.nama_inovasi.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesPilar = filterPilar === 'Semua' || (item.pilar && item.pilar.includes(filterPilar))
    return matchesSearch && matchesPilar
  })

  const totalPages = Math.ceil(filteredData.length / itemsPerPage)
  const currentItems = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-[#eef4f9] to-orange-50/40 gap-3">
        <Loader2 className="w-8 h-8 text-[#0B5E90] animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Memuat Ruang Admin...</p>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-[#e8f1f8] via-[#f4f7fb] to-[#fdf1ea] text-slate-800 font-sans relative overflow-hidden">
      
      {/* Fluid Animated Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <div className="absolute -top-28 -left-24 w-[420px] h-[420px] bg-gradient-to-br from-[#0B5E90]/25 via-sky-400/20 to-cyan-300/20 blur-3xl animate-fluid-slow" />
        <div className="absolute top-1/4 -right-28 w-[460px] h-[460px] bg-gradient-to-tr from-[#F26522]/20 via-amber-300/20 to-orange-200/25 blur-3xl animate-fluid-reverse" />
        <div className="absolute -bottom-32 left-1/3 w-[480px] h-[380px] bg-gradient-to-tr from-emerald-400/15 via-sky-300/20 to-[#0B5E90]/20 blur-3xl animate-fluid-slow" />
      </div>
      
      {popupMessage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 max-w-sm w-full text-center">
            <div className="w-11 h-11 bg-orange-50 text-[#F26522] rounded-full flex items-center justify-center mx-auto mb-4 border border-orange-100">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 mb-2">Perhatian</h3>
            <p className="text-xs text-slate-600 mb-6">{popupMessage}</p>
            <button onClick={() => setPopupMessage(null)} className="w-full bg-gradient-to-r from-[#0B5E90] to-[#084870] hover:from-[#084870] hover:to-[#063554] text-white font-semibold py-2.5 rounded-xl transition text-xs shadow-sm">
              Mengerti
            </button>
          </div>
        </div>
      )}

      <header className="shrink-0 w-full bg-gradient-to-r from-[#063554] via-[#0B5E90] to-[#084870] border-b-2 border-[#F26522] shadow-md z-40">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-2.5 flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center overflow-hidden border border-white/30 shadow-md">
              <img 
                src={logoSrc} 
                alt="Logo BPS" 
                className="h-full w-full object-contain p-1" 
                onError={() => setLogoSrc('/logoBPS.png')} 
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-white tracking-tight">Ruang Admin</h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#F26522] text-white uppercase tracking-wider shadow-xs">
                  ZI • WBK
                </span>
              </div>
              <p className="text-[10px] text-sky-100/90 font-semibold uppercase tracking-widest mt-0.5">Portal Inovazi BPS Kota Probolinggo</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button onClick={() => router.push('/')} className="text-xs font-semibold text-white/90 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2 rounded-lg transition-all flex items-center gap-1.5 backdrop-blur-xs">
              <LayoutDashboard className="w-3.5 h-3.5 text-sky-200" /> <span className="hidden sm:inline">Pratinjau Web</span>
            </button>
            <button onClick={handleLogout} className="text-xs font-semibold text-white bg-rose-500/20 hover:bg-rose-500 border border-rose-300/30 hover:border-rose-400 px-3.5 py-2 rounded-lg transition-all flex items-center gap-1.5">
              <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 min-h-0 flex flex-col max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-16 py-3.5 gap-3 overflow-hidden">
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-800 tracking-tight leading-tight">Daftar Inovasi</h2>
            <p className="text-[11px] text-slate-500">Kelola direktori program inovasi Zona Integritas.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="hidden md:flex items-center gap-2 bg-white/85 backdrop-blur-xs border border-sky-100 rounded-xl px-3 py-1.5 shadow-2xs">
              <Layers className="w-3.5 h-3.5 text-[#0B5E90]" />
              <span className="text-[11px] font-bold text-slate-700">{inovasiList.length}</span>
              <span className="text-[10px] text-slate-500">Total</span>
            </div>
            <div className="hidden md:flex items-center gap-2 bg-white/85 backdrop-blur-xs border border-emerald-100 rounded-xl px-3 py-1.5 shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-[11px] font-bold text-emerald-700">{inovasiList.length}</span>
              <span className="text-[10px] text-slate-500">Tayang</span>
            </div>
            <div className="hidden lg:flex items-center gap-2 bg-white/85 backdrop-blur-xs border border-orange-100 rounded-xl px-3 py-1.5 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#F26522]" />
              <span className="text-[11px] font-bold text-slate-700">{filteredData.length}</span>
              <span className="text-[10px] text-slate-500">{filterPilar}</span>
            </div>
            <button onClick={openAddModal} className="inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#F26522] to-[#d95314] hover:from-[#e05616] hover:to-[#c2460e] text-white px-4 py-2 rounded-xl font-bold transition-all shadow-md shadow-orange-500/20 hover:shadow-lg hover:shadow-orange-500/30 text-xs">
              <Plus className="w-4 h-4" /> Tambah Inovasi
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 bg-white/85 backdrop-blur-md rounded-2xl shadow-md shadow-slate-200/70 border border-white/80 flex flex-col overflow-hidden">
          <div className="shrink-0 px-4 py-2.5 border-b border-slate-200/80 bg-white/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
              <div className="relative w-full sm:w-72">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-3.5 w-3.5 text-[#0B5E90]/60" />
                </div>
                <input 
                  type="text" 
                  placeholder="Cari nama inovasi..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white border border-slate-200/90 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:border-[#0B5E90] focus:ring-2 focus:ring-[#0B5E90]/15 outline-none text-slate-700 transition" 
                />
              </div>
              <div className="relative w-full sm:w-44">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Filter className="h-3.5 w-3.5 text-[#F26522]" />
                </div>
                <select 
                  value={filterPilar}
                  onChange={(e) => setFilterPilar(e.target.value)}
                  className="w-full bg-white border border-slate-200/90 rounded-lg pl-9 pr-3 py-1.5 text-xs font-medium focus:border-[#0B5E90] focus:ring-2 focus:ring-[#0B5E90]/15 outline-none text-slate-700 appearance-none cursor-pointer transition"
                >
                  {filterPilarOptions.map(pilar => (
                    <option key={pilar} value={pilar}>{pilar}</option>
                  ))}
                </select>
              </div>
            </div>
            <span className="hidden sm:inline-block text-[11px] font-semibold text-slate-500">
              {filteredData.length} program ditemukan
            </span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead className="bg-gradient-to-r from-[#0B5E90]/10 via-sky-50/80 to-orange-50/50 sticky top-0 z-10 backdrop-blur-xs">
                <tr className="border-b border-slate-200">
                  <th className="px-5 py-2.5 text-[10px] font-extrabold text-[#0B5E90] uppercase tracking-wider">Program Inovasi</th>
                  <th className="px-5 py-2.5 text-[10px] font-extrabold text-[#0B5E90] uppercase tracking-wider">Pilar</th>
                  <th className="px-5 py-2.5 text-[10px] font-extrabold text-[#0B5E90] uppercase tracking-wider">Status</th>
                  <th className="px-5 py-2.5 text-[10px] font-extrabold text-[#0B5E90] uppercase tracking-wider text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentItems.length > 0 ? (
                  currentItems.map((item) => (
                    <tr key={item.id} className="hover:bg-sky-50/50 transition-colors">
                      <td className="px-5 py-2.5">
                        <div className="flex items-center gap-3">
                          {item.logo ? (
                            <img src={item.logo} alt="" className="w-9 h-9 rounded-lg border border-slate-200 object-cover bg-white shadow-2xs" />
                          ) : (
                            <div className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center">
                              <Building2 className="w-4 h-4 text-slate-300" />
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-slate-800 text-xs truncate max-w-[320px]">{item.nama_inovasi}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5 font-medium">{item.timeline}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-2.5">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md border ${getPilarBadgeStyle(item.pilar)}`}>
                          {item.pilar || '-'}
                        </span>
                      </td>
                      <td className="px-5 py-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Tayang
                        </span>
                      </td>
                      <td className="px-5 py-2.5 text-right relative">
                        <button onClick={(e) => { e.stopPropagation(); setActiveDropdown(activeDropdown === item.id ? null : item.id) }} className="p-1.5 text-slate-400 hover:text-[#0B5E90] hover:bg-sky-50 rounded-lg transition-colors">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {activeDropdown === item.id && (
                          <div ref={dropdownRef} className="absolute right-8 top-9 w-40 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-[50] animate-fadeIn">
                            <button onClick={() => router.push(`/?detail=${item.id}`)} className="w-full flex items-center gap-2 px-3.5 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                              <Eye className="w-3.5 h-3.5 text-slate-500" /> Preview Publik
                            </button>
                            {item.link && (
                              <a href={item.link} target="_blank" rel="noopener noreferrer" className="w-full flex items-center gap-2 px-3.5 py-2 text-[11px] font-semibold text-emerald-600 hover:bg-emerald-50 transition-colors">
                                <LinkIcon className="w-3.5 h-3.5" /> Buka Arsip
                              </a>
                            )}
                            <button onClick={() => openEditModal(item)} className="w-full flex items-center gap-2 px-3.5 py-2 text-[11px] font-semibold text-[#0B5E90] hover:bg-sky-50 transition-colors">
                              <Edit2 className="w-3.5 h-3.5" /> Edit Data
                            </button>
                            <div className="border-t border-slate-100 my-1"></div>
                            <button onClick={() => handleDelete(item.id)} className="w-full flex items-center gap-2 px-3.5 py-2 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" /> Hapus Data
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-5 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <Database className="w-8 h-8 text-slate-300 mb-2" />
                        <p className="text-xs text-slate-500 font-medium">Tidak ada data ditemukan.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="shrink-0 bg-slate-50/80 border-t border-slate-200 px-5 py-3 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-medium">
                Menampilkan <span className="font-bold text-slate-700">{(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredData.length)}</span> dari <span className="font-bold text-slate-700">{filteredData.length}</span> data
              </span>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-[#0B5E90] hover:shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentPage(idx + 1)}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold transition-all ${
                      currentPage === idx + 1 ? 'bg-gradient-to-r from-[#0B5E90] to-[#084870] text-white shadow-sm' : 'text-slate-600 hover:bg-white hover:text-[#0B5E90]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-[#0B5E90] hover:shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <InovasiFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        initialData={selectedItem}
        onSuccess={fetchData}
        setPopupMessage={setPopupMessage}
      />
    </div>
  )
  //klhiuhiu
}