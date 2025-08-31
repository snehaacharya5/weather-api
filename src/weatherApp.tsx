import { useEffect, useState } from "react";
import axios from "axios";
interface Current {
  temp_c: number;
  temp_f: number;
  feelslike_c: number;
  feelslike_f: number;
  condition: { text: string; icon: string };
  humidity: number;
  wind_kph: number;
  last_updated: string;
}

interface WeatherApiResponse {
  location: { name: string; region: string; country: string };
  current: Current;
}
const API_URL = import.meta.env.VITE_API_URL as string;
const API_KEY = import.meta.env.VITE_API_KEY as string;

export default function WeatherApp() {
  const [city, setCity] = useState("");
  const [data, setData] = useState<WeatherApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [useCelsius, setUseCelsius] = useState(true);
 
  const [newCity, setNewCity] = useState<WeatherApiResponse[]>([]);

  async function fetchWeather(targetCity?: string) {
    const q = (targetCity ?? city).trim();
    if (!q) {
      setErr("Please enter a city");
      return;
    }

    const cityExists = newCity.some(
      (c) => c.location.name.toLowerCase() === q.toLowerCase()
    );
    if (cityExists) {
      setErr(`Weather for "${q}" is already displayed.`);
      return;
    }


    if (!API_URL || !API_KEY) {
      setErr("Missing API_URL or API_KEY (.env)");
      return;
    }

    setLoading(true);
    setErr(null);
    try {
      const url = `${API_URL}/current.json`;
      const res = await axios.get<WeatherApiResponse>(
        url,

        {
          params: { key: API_KEY, q },
        }

      );

      const apiCity = res.data.location.name.toLowerCase();
    const input = q.toLowerCase();

    if (apiCity !== input) {
      setErr(`Please type full city name (not short form like "${q}").`);
      setLoading(false);
      return;
    }


      setData(res.data);
      if (res.data) {
        setNewCity((city: any) => [...city, res.data]);
        
      }
    } catch (e: any) {
      const msg =
        e?.response?.data?.error?.message ||
        e?.message ||
        "Failed to fetch weather.";
      setErr(msg);
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWeather();
   
  }, []);

  // WeatherAPI icon
  const iconUrl = data?.current?.condition?.icon
    ? data.current.condition.icon.startsWith("//")
      ? `https:${data.current.condition.icon}`
      : data.current.condition.icon
    : "";

   
  return (
    <>
      <div style={{ padding: 20 }}>
        <h1>Weather Checker (WeatherAPI.com)</h1>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city"
        />

        <button onClick={() => fetchWeather()}> Search </button>
        <button
          onClick={() => setUseCelsius(!useCelsius)}
          style={{ marginLeft: 10 }}
        >
          {useCelsius ? "Show °F" : "Show °C"}
        </button>
        {loading && <p>Loading...</p>}
        {err && <p style={{ color: "red" }}>{err}</p>}
        {data && !loading && (
          <div style={{ marginTop: 20 }}>
            <h2>
              {data.location.name}, {data.location.country}
            </h2>
            <img
              src={data.current.condition.icon}
              alt={data.current.condition.text}
            />
            <p>{data.current.condition.text}</p>
            <p>
              Temp: {useCelsius ? data.current.temp_c : data.current.temp_f}°
              {useCelsius ? "C" : "F"}
            </p>
            <p>
              Feels like:{" "}
              {useCelsius ? data.current.feelslike_c : data.current.feelslike_f}
              °
            </p>
            <p>Humidity: {data.current.humidity}%</p>
            <p>Wind: {data.current.wind_kph} km/h</p>
            <p>Last updated: {data.current.last_updated}</p>
          </div>
        )}
      </div>
      <div>
        <h1>City List</h1>
        <div style={{ display: "flex", gap: "30px" }}>
          {/* {console.log(newCity)} */}
          {newCity.map((city, index) => (
            <div key={index}>
              <span>Region: {city.location.region}</span>
              <br />
              <span>country: {city.location.country}</span>
              <br />
              <span>name: {city.location.name}</span>
              <br />
              <span> temp_c: {city.current.temp_c}</span>
              <br />
              <span> temp_f:: {city.current.temp_f}</span>
              <br />
              <span>feelslike_c: {city.current.feelslike_c}</span>
              <br />
              <span> feelslike_f: {city.current.feelslike_f}</span>
              <br />
              <span> humidity: {city.current.humidity}</span>
              <br />
              <span> wind_kph: {city.current.wind_kph}</span>
              <br />
              <span> last_updated: {city.current.last_updated}</span>
              <br />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
