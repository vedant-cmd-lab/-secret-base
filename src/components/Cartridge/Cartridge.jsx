// Cartridge — stub. Drag/click insertion built in Step 3 per art-direction.md §3.4.
export default function Cartridge({ cartridge }) {
  return (
    <div className="font-pixel text-[10px] border border-dashed px-3 py-2" style={{ borderColor: cartridge.color, color: cartridge.color }}>
      {cartridge.code} · {cartridge.title}
    </div>
  )
}
