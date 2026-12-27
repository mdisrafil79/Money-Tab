export default function Button({ children, ...props }) {
  return <button {...props} className="bg-[#14532d] text-white font-bold py-3 px-5 rounded-xl">{children}</button>;
}