'use client';

// Impor hooks yang diperlukan
import { useState, useRef, useEffect } from 'react';
import { FiWind, FiDroplet, FiSunrise, FiSunset, FiSearch, FiCalendar } from 'react-icons/fi';

// KAMUS TERJEMAHAN (SEMUA HURUF KECIL)
// Tujuannya agar pencarian tidak peduli huruf besar/kecil
const weatherTranslations = {
    "sunny": "Cerah",
    "clear": "Cerah",
    "partly cloudy": "Cerah Berawan",
    "cloudy": "Berawan",
    "overcast": "Mendung",
    "mist": "Berkabut",
    "fog": "Kabut Tebal",
    "freezing fog": "Kabut Beku",

    // Hujan
    "patchy rain nearby": "Hujan Ringan di Sekitar",
    "patchy rain possible": "Mungkin Turun Hujan",
    "patchy light drizzle": "Gerimis Ringan",
    "light drizzle": "Gerimis",
    "freezing drizzle": "Gerimis Beku",
    "heavy freezing drizzle": "Gerimis Beku Lebat",
    "patchy light rain": "Hujan Ringan",
    "light rain": "Hujan Ringan",
    "moderate rain at times": "Hujan Sedang",
    "moderate rain": "Hujan Sedang",
    "heavy rain at times": "Hujan Lebat",
    "heavy rain": "Hujan Lebat",
    "light freezing rain": "Hujan Es Ringan",
    "moderate or heavy freezing rain": "Hujan Es Lebat",

    // Salju / Es
    "light sleet": "Hujan Es",
    "moderate or heavy sleet": "Hujan Es Lebat",
    "patchy light snow": "Salju Ringan",
    "light snow": "Salju Ringan",
    "patchy moderate snow": "Salju Sedang",
    "moderate snow": "Salju Sedang",
    "patchy heavy snow": "Salju Lebat",
    "heavy snow": "Salju Lebat",
    "ice pellets": "Hujan Es Batu",

    // Hujan Badai (Showers)
    "light rain shower": "Hujan Ringan",
    "moderate or heavy rain shower": "Hujan Lebat",
    "torrential rain shower": "Hujan Badai",
    "light sleet showers": "Hujan Es",
    "moderate or heavy sleet showers": "Hujan Es Lebat",
    "light snow showers": "Hujan Salju",
    "moderate or heavy snow showers": "Hujan Salju Lebat",
    "light showers of ice pellets": "Hujan Es",
    "moderate or heavy showers of ice pellets": "Hujan Es Lebat",

    // Petir
    "patchy light rain with thunder": "Hujan Ringan & Petir",
    "moderate or heavy rain with thunder": "Hujan Lebat & Petir",
    "thundery outbreaks possible": "Mungkin Ada Petir",
    "thundery outbreaks in nearby": "Petir di Sekitar"
};

export default function Home() {
    const [city, setCity] = useState('');
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // REFERENSI untuk input pencarian (agar bisa di-focus)
    const inputRef = useRef(null); 

    // EFEK untuk keyboard shortcut (Spasi/Enter untuk fokus)
    useEffect(() => {
        const handleKeyDown = (event) => {
            // Cek apakah tombol yang ditekan adalah Spasi atau Enter
            if (event.key === ' ' || event.key === 'Enter') {
                // Pastikan input belum aktif
                if (document.activeElement !== inputRef.current) {
                    // Mencegah perilaku default (seperti scroll saat tekan spasi)
                    event.preventDefault(); 
                    // Fokuskan input
                    inputRef.current.focus();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        // Cleanup: Hapus listener saat komponen di-unmount
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, []); 

    // FUNGSI TRANSLATE YANG LEBIH PINTAR
    const translateText = (text) => {
        if (!text) return "";
        // Ubah teks dari API jadi huruf kecil semua & hapus spasi di ujung
        const key = text.toLowerCase().trim();
        // Cari di kamus, kalau tidak ada kembalikan teks aslinya
        return weatherTranslations[key] || text;
    };

    const getBackgroundColor = (conditionText) => {
        if (!conditionText) return 'from-slate-800 to-zinc-900';
        const text = conditionText.toLowerCase();

        if (text.includes('sunny') || text.includes('cerah')) return 'from-orange-400 to-amber-200';
        if (text.includes('partly cloudy') || text.includes('cerah berawan')) return 'from-blue-400 to-sky-300';
        if (text.includes('cloud') || text.includes('berawan') || text.includes('mendung')) return 'from-slate-400 to-zinc-600';
        if (text.includes('rain') || text.includes('hujan') || text.includes('gerimis')) return 'from-cyan-700 to-blue-900';
        if (text.includes('thunder') || text.includes('petir') || text.includes('badai')) return 'from-indigo-800 to-purple-900';
        if (text.includes('snow') || text.includes('salju') || text.includes('es')) return 'from-blue-100 to-indigo-200';
        if (text.includes('mist') || text.includes('fog') || text.includes('kabut')) return 'from-stone-400 to-stone-600';

        return 'from-slate-700 to-slate-900';
    };

    const getDayName = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { weekday: 'long' });
    };

    const getDateShort = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    };

    const getWeather = async (e) => {
        e.preventDefault();
        if (!city) return;

        setLoading(true);
        setError(null);

        try {
            const apiKey = process.env.NEXT_PUBLIC_WEATHER_API_KEY;
            // PERBAIKAN PENTING: Menggunakan backticks (\` \`) untuk template literal URL
            const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${encodeURIComponent(city)}&days=7&aqi=no&alerts=no&lang=id`;

            const response = await fetch(url);
            const data = await response.json();

            if (!response.ok) {
                if (data.error && data.error.code === 1006) throw new Error('Kota tidak ditemukan.');
                throw new Error('Gagal mengambil data cuaca.');
            }

            setWeather(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Ambil teks kondisi untuk logic warna
    const conditionTextRaw = weather?.current?.condition?.text;

    // Logic warna teks
    const isLightBg =
        conditionTextRaw?.toLowerCase().includes('sunny') ||
        conditionTextRaw?.toLowerCase().includes('cerah') ||
        conditionTextRaw?.toLowerCase().includes('snow') ||
        conditionTextRaw?.toLowerCase().includes('partly cloudy');

    const textColor = isLightBg ? 'text-slate-800' : 'text-white';
    const subTextColor = isLightBg ? 'text-slate-600' : 'text-slate-300';
    const backgroundClass = getBackgroundColor(conditionTextRaw);

    return (
        // Menggunakan backticks untuk className dinamis
        <main className={`min-h-screen flex flex-col items-center justify-center p-6 transition-all duration-1000 bg-gradient-to-br ${backgroundClass}`}>

            {/* Menggunakan backticks untuk className dinamis */}
            <div className={`w-full max-w-lg transition-all duration-500 ${weather ? 'mt-0' : '-mt-20'}`}>

                {/* Search */}
                <form onSubmit={getWeather} className="relative group mb-8">
                    {/* Menggunakan backticks untuk className dinamis DAN memasang ref */}
                    <input
                        ref={inputRef}
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Cari nama kota..."
                        className={`w-full py-3 px-6 rounded-full bg-white/20 backdrop-blur-md border border-white/30 outline-none transition-all placeholder-current focus:bg-white/40 text-center tracking-wide font-light ${textColor} placeholder-opacity-70`}
                    />
                    {/* Menggunakan backticks untuk className dinamis DAN memperbaiki logic loading */}
                    <button type="submit" className={`absolute right-4 top-3.5 opacity-70 hover:opacity-100 transition-opacity ${textColor}`}>
                        {loading && !weather ? (
                            <div className="animate-spin h-5 w-5 border-2 border-current border-t-transparent rounded-full" />
                        ) : (
                            <FiSearch size={20} />
                        )}
                    </button>
                </form>

                {error && <div className="text-center text-sm bg-red-500/80 text-white py-2 px-4 rounded-lg mb-6 backdrop-blur-sm shadow-lg">{error}</div>}

                {/* Menggunakan backticks untuk className dinamis */}
                <div className={`transition-all duration-1000 transform ${weather ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                    {weather && (
                        // Menggunakan backticks untuk className dinamis
                        <div className={`flex flex-col items-center ${textColor}`}>

                            {/* Header Lokasi */}
                            <div className="text-center mb-6">
                                <h2 className="text-3xl font-medium tracking-wide">{weather.location.name}</h2>
                                {/* Menggunakan backticks untuk className dinamis */}
                                <p className={`text-sm font-light mt-1 uppercase tracking-widest ${subTextColor}`}>{weather.location.country}</p>
                            </div>

                            {/* Suhu Utama */}
                            <div className="flex flex-col items-center justify-center mb-10">
                                <img
                                    src={`https:${weather.current.condition.icon}`}
                                    alt="ikon cuaca"
                                    className="w-24 h-24 object-contain drop-shadow-md mb-[-10px]"
                                />
                                <h1 className="text-9xl font-thin tracking-tighter">{Math.round(weather.current.temp_c)}°</h1>

                                {/* TERJEMAHAN UTAMA (Menggunakan backticks untuk className dinamis) */}
                                <p className={`text-xl font-light capitalize mt-2 ${subTextColor}`}>
                                    {translateText(conditionTextRaw)}
                                </p>
                            </div>

                            {/* Grid Detail */}
                            <div className="w-full grid grid-cols-4 gap-2 mb-10 px-2 text-center">
                                <div className="flex flex-col items-center p-2 rounded-xl hover:bg-white/10 transition-colors">
                                    {/* Menggunakan backticks untuk className dinamis */}
                                    <FiWind className={`text-xl mb-1 ${subTextColor}`} />
                                    <span className="text-xs opacity-70 mb-1">Angin</span>
                                    <span className="text-sm font-semibold">{weather.current.wind_kph} <span className="text-[10px]">km/h</span></span>
                                </div>
                                <div className="flex flex-col items-center p-2 rounded-xl hover:bg-white/10 transition-colors">
                                    {/* Menggunakan backticks untuk className dinamis */}
                                    <FiDroplet className={`text-xl mb-1 ${subTextColor}`} />
                                    <span className="text-xs opacity-70 mb-1">Lembap</span>
                                    <span className="text-sm font-semibold">{weather.current.humidity}<span className="text-[10px]">%</span></span>
                                </div>
                                <div className="flex flex-col items-center p-2 rounded-xl hover:bg-white/10 transition-colors">
                                    {/* Menggunakan backticks untuk className dinamis */}
                                    <FiSunrise className={`text-xl mb-1 ${subTextColor}`} />
                                    <span className="text-xs opacity-70 mb-1">Terbit</span>
                                    <span className="text-sm font-semibold">{weather.forecast.forecastday[0].astro.sunrise}</span>
                                </div>
                                <div className="flex flex-col items-center p-2 rounded-xl hover:bg-white/10 transition-colors">
                                    {/* Menggunakan backticks untuk className dinamis */}
                                    <FiSunset className={`text-xl mb-1 ${subTextColor}`} />
                                    <span className="text-xs opacity-70 mb-1">Terbenam</span>
                                    <span className="text-sm font-semibold">{weather.forecast.forecastday[0].astro.sunset}</span>
                                </div>
                            </div>

                            {/* List Forecast Mingguan */}
                            {/* Menggunakan backticks untuk className dinamis */}
                            <div className={`w-full border-t pt-6 ${isLightBg ? 'border-slate-800/10' : 'border-white/10'}`}>
                                <div className="flex justify-between items-end mb-4 px-2">
                                    {/* Menggunakan backticks untuk className dinamis */}
                                    <span className={`text-sm font-medium flex items-center gap-2 ${subTextColor}`}><FiCalendar /> Perkiraan 3 Hari Kedepan</span>
                                </div>

                                <div className="space-y-2">
                                    {weather.forecast.forecastday.slice(1).map((day) => (
                                        <div key={day.date} className="flex items-center justify-between py-3 px-4 hover:bg-white/10 rounded-xl transition-colors cursor-default">
                                            <div className="w-1/3 text-left">
                                                <p className="font-medium">{getDayName(day.date)}</p>
                                                {/* Menggunakan backticks untuk className dinamis */}
                                                <p className={`text-xs ${subTextColor}`}>{getDateShort(day.date)}</p>
                                            </div>

                                            <div className="flex-1 flex justify-center items-center gap-2">
                                                <img src={`https:${day.day.condition.icon}`} alt="icon" className="w-8 h-8" />

                                                {/* TERJEMAHAN LIST (Menggunakan backticks untuk className dinamis) */}
                                                <span className={`text-xs hidden sm:block ${subTextColor}`}>
                                                    {translateText(day.day.condition.text)}
                                                </span>
                                            </div>

                                            <div className="w-1/3 text-right flex justify-end gap-3">
                                                <span className="font-semibold">{Math.round(day.day.maxtemp_c)}°</span>
                                                {/* Menggunakan backticks untuk className dinamis */}
                                                <span className={`opacity-60 ${subTextColor}`}>{Math.round(day.day.mintemp_c)}°</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}