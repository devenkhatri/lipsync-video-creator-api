import Link from 'next/link'
import { Zap, Mic2, User, ArrowRight, Video, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Navbar } from '@/components/navbar'

const features = [
  {
    icon: Zap,
    title: 'Quick Create',
    description: 'Upload a photo and type text. Get a talking-head video in under 2 minutes.',
    href: '/create/quick',
    color: 'text-yellow-500',
    bg: 'bg-yellow-500/10',
  },
  {
    icon: Mic2,
    title: 'Dubbing',
    description: 'Upload a video and replace the audio with new speech. Perfect for translations.',
    href: '/create/dub',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
  },
  {
    icon: User,
    title: 'Avatar',
    description: 'Pick a preset avatar, write a script, and generate a professional talking video.',
    href: '/create/avatar',
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
  },
]

const techStack = [
  { name: 'fal.ai', desc: 'SadTalker & MuseTalk GPU inference' },
  { name: 'Edge TTS', desc: '400+ voices, completely free' },
  { name: 'Cloudinary', desc: 'Video storage & CDN' },
  { name: 'Hugging Face', desc: 'Whisper speech recognition' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border bg-muted px-3 py-1 text-sm text-muted-foreground mb-6">
          <Sparkles className="h-3.5 w-3.5" />
          Powered by free AI APIs — no GPU required
        </div>
        <h1 className="text-5xl font-bold tracking-tight mb-4">
          Create <span className="text-primary">Lip-Synced</span> Videos
          <br />
          with AI
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground mb-8">
          Upload a photo or video, add your audio or type text, and generate a realistic
          talking-head video — all for free using state-of-the-art AI models.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/create/quick">
            <Button size="lg" className="gap-2">
              <Zap className="h-4 w-4" />
              Start Creating
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/library">
            <Button size="lg" variant="outline" className="gap-2">
              <Video className="h-4 w-4" />
              View Library
            </Button>
          </Link>
        </div>
      </section>

      {/* Creation Flows */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-2xl font-bold text-center mb-8">Choose Your Creation Flow</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <Link key={feature.href} href={feature.href}>
              <Card className="h-full transition-all hover:shadow-lg hover:-translate-y-1 cursor-pointer border-2 hover:border-primary/50">
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg ${feature.bg} flex items-center justify-center mb-2`}>
                    <feature.icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="gap-1 p-0 h-auto text-sm text-primary">
                    Get started <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-center text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-6">
            Powered by free APIs
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {techStack.map((tech) => (
              <div key={tech.name} className="text-center">
                <p className="font-semibold text-sm">{tech.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{tech.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
