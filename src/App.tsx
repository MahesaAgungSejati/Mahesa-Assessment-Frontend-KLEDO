import React from "react";
import { useLoaderData, useSearchParams } from "react-router-dom";

interface Province { id: number; name: string; }
interface Regency { id: number; name: string; province_id: number; }
interface District { id: number; name: string; regency_id: number; }
interface RegionData {
  provinces: Province[];
  regencies: Regency[];
  districts: District[];
}

// DATA LOADERNYA
export const regionLoader = async (): Promise<RegionData> => {
  try {
    const response = await fetch("/data/indonesia_regions.json");
    if (!response.ok) throw new Error("Gagal mengambil data wilayah");
    
    const data = await response.json();
    
    if (Array.isArray(data)) {
       return { districts: data[0] || [], provinces: data[1] || [], regencies: data[2] || [] };
    }
    
    return data;
  } catch (error) {
    console.error("Error Loader:", error);
    return { provinces: [], regencies: [], districts: [] }; 
  }
};

// Komponen ini merangkum seluruh kebutuhan dalam satu halaman.
export default function FilterPage() {
  const data = (useLoaderData() as RegionData) || { provinces: [], regencies: [], districts: [] };
  
  // soal 7: filter tidak terpengaruh saat direfresh
  const [searchParams, setSearchParams] = useSearchParams();

  const provinceId = searchParams.get("province");
  const regencyId = searchParams.get("regency");
  const districtId = searchParams.get("district");

  // soal 2: data terisi berdasarkan kondisi parent
  const availableRegencies = provinceId
    ? (data.regencies || []).filter((r) => r.province_id === Number(provinceId))
    : [];
    
  const availableDistricts = regencyId
    ? (data.districts || []).filter((d) => d.regency_id === Number(regencyId))
    : [];

  const selectedProvinceName = (data.provinces || []).find((p) => p.id === Number(provinceId))?.name;
  const selectedRegencyName = (data.regencies || []).find((r) => r.id === Number(regencyId))?.name;
  const selectedDistrictName = (data.districts || []).find((d) => d.id === Number(districtId))?.name;

  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSearchParams(value ? { province: value } : {});
  };

  const handleRegencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value && provinceId) {
      setSearchParams({ province: provinceId, regency: value });
    } else if (provinceId) {
      setSearchParams({ province: provinceId });
    }
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value && provinceId && regencyId) {
      setSearchParams({ province: provinceId, regency: regencyId, district: value });
    } else if (provinceId && regencyId) {
      setSearchParams({ province: provinceId, regency: regencyId });
    }
  };

  // soal 8: handle tombol reset yang mereset semua filter dan kembali ke kondisi awal
  const handleReset = () => {
    setSearchParams({});
  };

  return (
    <div className="flex h-screen w-full bg-white font-sans overflow-hidden">
      
      {/* SIDE BAR */}
      <aside className="w-[340px] border-r border-slate-100 flex flex-col h-full shrink-0 z-10">
        
        <div className="h-[72px] px-8 flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM8.547 4.516a10.702 10.702 0 00-3.248 2.538 10.702 10.702 0 00-2.186 3.698c.83-.365 1.74-.605 2.71-.687.211-1.905.704-3.668 1.43-5.195.491-.13.995-.254 1.51-.372-.216.661-.398 1.342-.546 2.038.94-1.033 2.03-1.93 3.248-2.639a10.84 10.84 0 015.439 1.354c-.359.234-.7.49-1.024.761-1.218.914-2.146 2.163-2.66 3.579-.234-.108-.475-.205-.724-.29A10.67 10.67 0 0012 9.75c-1.48 0-2.868.448-4.038 1.217.132.19.283.369.447.539a7.734 7.734 0 013.591-1.762A10.64 10.64 0 0012 7.5c1.285 0 2.505.232 3.637.654.478-.457 1.005-.863 1.577-1.208a9.25 9.25 0 01-1.536-1.506 10.765 10.765 0 01-2.135-1.424C11.95 4.13 10.262 4.365 8.547 4.516zM12 19.5c-2.335 0-4.427-.955-5.89-2.494.702-.304 1.442-.54 2.208-.698.256 1.191.636 2.323 1.129 3.385-.252.13-.512.248-.776.353 1.008.494 2.126.754 3.31.754s2.302-.26 3.31-.754c-.264-.105-.524-.223-.777-.353.493-1.062.873-2.194 1.13-3.385.765.158 1.506.394 2.208.698C16.427 18.545 14.335 19.5 12 19.5zm7.334-3.973a9.267 9.267 0 01-2.336 1.576 10.755 10.755 0 01-2.167 1.11 10.714 10.714 0 01-2.832.57c.238-1.563.382-3.2.426-4.89a7.77 7.77 0 012.098 1.625c.938-.261 1.836-.628 2.672-1.081.242-.404.458-.828.646-1.269.385-.877.675-1.81.858-2.782.194.122.395.237.602.347a10.688 10.688 0 01-1.767 4.803zM5.375 16.535a9.249 9.249 0 01-1.365-1.765 10.688 10.688 0 01-1.766-4.804c.206-.109.407-.225.6-.347.184.973.475 1.906.86 2.782.188.442.403.865.645 1.269.836.453 1.734.82 2.673 1.082a7.774 7.774 0 012.1-1.626c.043 1.689.187 3.326.425 4.89a10.714 10.714 0 01-2.832-.569 10.754 10.754 0 01-2.167-1.11 9.264 9.264 0 01-.973-.803z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="font-bold text-[17px] text-slate-800 tracking-tight">Frontend Assessment</h1>
        </div>

        <div className="px-8 pt-8 flex-1 flex flex-col gap-6">
          <p className="label-sidebar mb-1">Filter Wilayah</p>

          {/* soal 1 dan 3: combobox provinsi */}
          <div className="flex flex-col gap-2.5">
            <label htmlFor="province" className="label-sidebar">Provinsi</label>
            <div className="select-wrapper">
              <div className="select-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-[18px] h-[18px]">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.159.69.159 1.006 0z" />
                </svg>
              </div>
              <select id="province" name="province" value={provinceId || ""} onChange={handleProvinceChange} className="form-select">
                <option value="" disabled hidden>Pilih Provinsi</option>
                {(data.provinces || []).map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
              </select>
            </div>
          </div>

          {/* soal 2 dan 3: combobox kota/kabupaten */}
          <div className="flex flex-col gap-2.5">
            <label htmlFor="regency" className="label-sidebar">Kota/Kabupaten</label>
            <div className="select-wrapper">
              <div className="select-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-[18px] h-[18px]">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5h.75m-.75 3h.75m-.75 3h.75" />
                </svg>
              </div>
              <select id="regency" name="regency" value={regencyId || ""} onChange={handleRegencyChange} disabled={!provinceId || availableRegencies.length === 0} className="form-select">
                <option value="" disabled hidden>Pilih Kota/Kabupaten</option>
                {availableRegencies.map((r) => (<option key={r.id} value={r.id}>{r.name}</option>))}
              </select>
            </div>
          </div>

          {/* soal 2 dan 3: combobox kecamatan */}
          <div className="flex flex-col gap-2.5">
            <label htmlFor="district" className="label-sidebar">Kecamatan</label>
            <div className="select-wrapper">
              <div className="select-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-[18px] h-[18px]">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 0115 0z" />
                </svg>
              </div>
              <select id="district" name="district" value={districtId || ""} onChange={handleDistrictChange} disabled={!regencyId || availableDistricts.length === 0} className="form-select">
                <option value="" disabled hidden>Pilih Kecamatan</option>
                {availableDistricts.map((d) => (<option key={d.id} value={d.id}>{d.name}</option>))}
              </select>
            </div>
          </div>
        </div>

        {/* soal 8: tombol reset */}
        <div className="px-8 pb-10 mt-auto">
          <button onClick={handleReset} className="w-full flex items-center justify-center gap-2 border border-blue-600 text-blue-600 font-semibold text-sm rounded-xl py-3.5 hover:bg-blue-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            RESET
          </button>
        </div>
      </aside>

      {/* KONTEN DI KANAN */}
      <div className="flex-1 flex flex-col bg-white border-l border-slate-100">
        
        {/* soal 4 dan 5: penggunaan breadcrumb class */}
        <div className="breadcrumb">
          <span className="text-slate-400">Indonesia</span>
          
          {selectedProvinceName && (
            <>
              <span className="mx-3 text-slate-300">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
              </span>
              <span className={!selectedRegencyName ? "text-blue-500" : "text-slate-400"}>{selectedProvinceName}</span>
            </>
          )}
          
          {selectedRegencyName && (
            <>
              <span className="mx-3 text-slate-300">
                 <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
              </span>
              <span className={!selectedDistrictName ? "text-blue-500" : "text-slate-400"}>{selectedRegencyName}</span>
            </>
          )}
          
          {selectedDistrictName && (
            <>
              <span className="mx-3 text-slate-300">
                 <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
              </span>
              <span className="text-blue-500">{selectedDistrictName}</span>
            </>
          )}
        </div>

        {/* soal 4 dan 6: penggunaan tag <main> */}
        <main className="flex-1 flex flex-col items-center justify-center p-12 overflow-y-auto">
          {!selectedProvinceName ? (
            <p className="text-slate-400 font-medium"></p>
          ) : (
            <div className="flex flex-col items-center text-center gap-8 w-full max-w-4xl pb-16">
              
              <div className="flex flex-col items-center gap-3">
                <span className="label-main-blue">Provinsi</span>
                <h2 className="heading-main">{selectedProvinceName}</h2>
              </div>

              {selectedRegencyName && (
                <>
                  <div className="text-blue-200">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
                    </svg>
                  </div>
                  <div className="flex flex-col items-center gap-3">
                    <span className="label-main-blue">Kota / Kabupaten</span>
                    <h2 className="heading-main">{selectedRegencyName}</h2>
                  </div>
                </>
              )}

              {selectedDistrictName && (
                <>
                  <div className="text-blue-200">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
                    </svg>
                  </div>
                  <div className="flex flex-col items-center gap-3">
                    <span className="label-main-blue">Kecamatan</span>
                    <h2 className="heading-main">{selectedDistrictName}</h2>
                  </div>
                </>
              )}

            </div>
          )}
        </main>
      </div>
    </div>
  );
}