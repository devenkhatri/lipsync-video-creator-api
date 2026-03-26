import { Library } from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { LibraryGrid } from '@/components/library-grid'

export default function LibraryPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Library className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Library</h1>
            <p className="text-sm text-muted-foreground">Your generated videos</p>
          </div>
        </div>
        <LibraryGrid />
      </main>
    </div>
  )
}
