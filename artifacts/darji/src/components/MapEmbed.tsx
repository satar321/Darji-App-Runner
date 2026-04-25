interface MapEmbedProps {
  lat: number;
  lng: number;
  className?: string;
}

export function MapEmbed({ lat, lng, className = "" }: MapEmbedProps) {
  const offset = 0.01;
  const bbox = `${lng - offset},${lat - offset},${lng + offset},${lat + offset}`;
  
  return (
    <div className={`w-full overflow-hidden rounded-xl border bg-muted ${className}`}>
      <iframe
        width="100%"
        height="100%"
        frameBorder="0"
        scrolling="no"
        marginHeight={0}
        marginWidth={0}
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`}
        className="w-full h-full"
      />
    </div>
  );
}