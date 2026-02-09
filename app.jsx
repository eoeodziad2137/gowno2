function EventMap({ lat, lng, name }) {
  const mapRef = React.useRef(null);

  React.useEffect(() => {
    if (!lat || !lng) return;

    const map = L.map(mapRef.current).setView([lat, lng], 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap"
    }).addTo(map);

    L.marker([lat, lng])
      .addTo(map)
      .bindPopup(name);

    return () => {
      map.remove();
    };
  }, [lat, lng, name]);

  return <div ref={mapRef} className="map"></div>;
}

function App() {
  const [city, setCity] = React.useState("");
  const [events, setEvents] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  function fetchEvents(e) {
    e.preventDefault();
    if (!city) return;

    setLoading(true);
    fetch(`/events?city=${encodeURIComponent(city)}`)
      .then(res => res.json())
      .then(data => {
        setEvents(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  return (
    <div className="container">
      <h1>Wydarzenia z Ticketmaster</h1>

      <form onSubmit={fetchEvents} className="form">
        <input
          placeholder="Wpisz miasto"
          value={city}
          onChange={e => setCity(e.target.value)}
        />
        <button type="submit">Szukaj</button>
      </form>

      {loading && <p>Ładowanie...</p>}

      <div className="grid">
        {events.map(ev => {
          const venue = ev._embedded?.venues?.[0];
          const lat = venue?.location?.latitude;
          const lng = venue?.location?.longitude;

          return (
            <div className="card" key={ev.id}>
              <h2>{ev.name}</h2>
              <p>{ev.dates?.start?.localDate}</p>
              <p>{venue?.name}</p>

              {lat && lng && (
                <EventMap
                  lat={lat}
                  lng={lng}
                  name={ev.name}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

ReactDOM
  .createRoot(document.getElementById("root"))
  .render(<App />);
