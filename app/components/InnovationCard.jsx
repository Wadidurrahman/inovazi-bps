import { ArrowRight, Activity } from 'lucide-react'

const formatNamaInovasi = (namaLengkap) => {
  if (!namaLengkap) return { singkatan: '', kepanjangan: '' }
  const match = namaLengkap.match(/^(.*?)\s*\((.*?)\)$/)
  if (match) {
    return {
      singkatan: match[1].trim(),
      kepanjangan: match[2].trim()
    }
  }
  return { singkatan: namaLengkap, kepanjangan: '' }
}

export default function InnovationCardTemplate({ item, onSelect }) {
  const imageUrl = item.gambar || item.dokumentasi || item.logo
  const { singkatan, kepanjangan } = formatNamaInovasi(item.nama_inovasi)

  return (
    <div
      onClick={() => onSelect(item)}
      className="group bg-white rounded-2xl cursor-pointer flex flex-col transition-all duration-300 hover:-translate-y-1 border border-slate-200 hover:border-[#0B5E90]/30 hover:shadow-xl hover:shadow-[#0B5E90]/5 overflow-hidden"
    >
      <div className="h-48 w-full relative overflow-hidden bg-slate-100">
        {imageUrl && (
          <img 
            src={imageUrl} 
            alt={item.nama_inovasi} 
            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        )}
        <div className="absolute top-4 left-4 z-10">
          <span className="text-[10px] font-bold tracking-wider px-3 py-1.5 bg-white/90 backdrop-blur-sm text-slate-800 rounded-md uppercase shadow-sm border border-slate-200">
            {item.pilar}
          </span>
        </div>
      </div>

      <div className="p-6 flex flex-col flex-1 bg-white relative">
        <div className="mb-3 pr-8">
          <h3 className="text-xl font-extrabold text-[#0B5E90] group-hover:text-[#F26522] transition-colors leading-tight">
            {singkatan}
          </h3>
          {kepanjangan && (
            <p className="text-sm text-slate-500 font-medium mt-1 leading-snug">
              {kepanjangan}
            </p>
          )}
        </div>
        
        <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed mb-6 font-medium flex-1">
          {item.deskripsi}
        </p>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs font-semibold text-[#0B5E90] bg-[#0B5E90]/5 px-3 py-1 rounded-md">
            {item.nilai_berakhlak}
          </span>
          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-[#F26522] transition-colors">
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-white" />
          </div>
        </div>
      </div>
    </div>
  )
}