type OdometerProps = {
  value: string;
  className?: string;
};

/** Every digit is a wheel that rolls past a full turn and stops at its number. */
export default function Odometer({ value, className = "" }: OdometerProps) {
  return (
    <span className={`odometer ${className}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" data-reveal="count" className="odometer-face">
        {[...value].map((character, index) => {
          if (!/\d/.test(character))
            return <span key={index}>{character}</span>;

          const stop = 10 + Number(character);
          const strip = Array.from({ length: stop + 1 }, (_, n) => n % 10);

          return (
            <span
              key={index}
              className="odometer-wheel"
              data-strip={strip.join("\n")}
              style={{ "--stop": stop, "--i": index }}
            />
          );
        })}
      </span>
    </span>
  );
}
