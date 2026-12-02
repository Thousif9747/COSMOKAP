export default function SkinlyLogo({ className = 'h-28 w-28', imgClassName = 'h-40 w-40 object-contain' }) {
  return (
    <span className={`inline-grid place-items-center ${className}`}>
      <img src="/cosmokap-mark.png" alt="" className={imgClassName} />
    </span>
  );
}
