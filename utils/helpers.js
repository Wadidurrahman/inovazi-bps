export const formatNamaInovasi = (namaLengkap) => {
  if (!namaLengkap) return { singkatan: '', kepanjangan: '' };
  
  const match = namaLengkap.match(/^(.*?)\s*\((.*?)\)$/);
  
  if (match) {
    return {
      singkatan: match[1].trim(),
      kepanjangan: match[2].trim()
    };
  }
  
  return { singkatan: namaLengkap, kepanjangan: '' };
};