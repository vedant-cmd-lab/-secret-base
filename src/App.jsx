// Placeholder desk scene — hardware is built in Step 2.
import CrtTv from './components/CrtTv/CrtTv.jsx'
import NesConsole from './components/NesConsole/NesConsole.jsx'
import Controller from './components/Controller/Controller.jsx'
import Cartridge from './components/Cartridge/Cartridge.jsx'
import { cartridges } from './data/projects.js'

export default function App() {
  return (
    <main className="min-h-full p-8 grid gap-6 place-items-center">
      <p className="font-pixel text-phosphor text-xs">SECRET BASE · SCAFFOLD OK</p>
      <CrtTv />
      <div className="flex gap-6 items-end">
        <NesConsole />
        <Controller />
      </div>
      <div className="flex flex-wrap gap-3 justify-center">
        {cartridges.map((c) => <Cartridge key={c.code} cartridge={c} />)}
      </div>
    </main>
  )
}
