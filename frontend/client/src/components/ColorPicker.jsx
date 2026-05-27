import { Check, Palette } from 'lucide-react'
import React, { useState } from 'react'

const ColorPicker = ({selectedColor ,onChange}) => {
    const colors=
  [
  { name: "Warm Bronze", value: "#6E5034" },
  { name: "Royal Plum", value: "#6E026F" },
  { name: "Sage Green", value: "#75B06F" },
  { name: "Deep Navy", value: "#0F2854" },
  { name: "Soft Rose", value: "#FDB5CE" },
  { name: "Midnight Blue", value: "#001F3D" },
  { name: "Crimson Ruby", value: "#BF124D" },
  { name: "Coral Flame", value: "#FF714B" },
  { name: "Wine Berry", value: "#811844" },
  { name: "Golden Amber", value: "#FEB21A" },
  { name: "Dark Cherry", value: "#A02334" }
]

const [isOpen,setIsOpen]=useState(false)

  return (
    <div className='relative'>
      <button onClick={()=>setIsOpen(!isOpen)} className='flex items-center gap-1 text-sm text-purple-600 bg-linear-to-br from-purple-50 to-purple-100 ring-purple-300 hover:ring transition-all px-3 py-2 rounded-lg'>
        <Palette size={16}/><span className='max-sm:hidden'>Accent</span>
      </button>
      {
        isOpen && (
          <div className='grid grid-cols-4 w-60 gap-2 absolute top-full left-0 right-0 p-3 mt-2 z-10 bg-white rounded-md border border-gray-200 shadow-sm'>{colors.map((color)=>(
            <div key={color.value} className='relative cursor-pointer group flex flex-col' onClick={()=>{onChange(color.value);setIsOpen(false)}}>
              <div className='w-12 h-12 rounded-full border-2 border-transparent group-hover:border-black/25 transition-colors' style={{backgroundColor:color.value}}></div>
              {selectedColor===color.value &&(
                <div className='absolute top-0 left-0 right-0 bottom-4.5 flex items-center justify-center'>
                  <Check className='size-5 text-white'/>
                </div>
              )}
              <p className='text-xs text-center mt-1 text-gray-600'>{color.name}</p>
            </div>
          ))}</div>
        )
      }
    </div>
  )
}

export default ColorPicker