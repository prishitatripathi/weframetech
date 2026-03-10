import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Code, Globe, Lock, Share2, Copy, Search } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <main>
        {/* Hero Section */}
        <section className="py-20 px-4">
          <div className="container mx-auto text-center max-w-4xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Save, Share & Reuse <span className="text-blue-600">Code Snippets</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              SnippetVault is a lightweight alternative to GitHub Gists. 
              Save your code snippets, organize them with tags, and share them with the world.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/signup">
                <Button size="lg" className="text-lg px-8">
                  Get Started Free
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="text-lg px-8">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </section>
        
        {/* Features Section */}
        <section className="py-16 px-4 bg-white">
          <div className="container mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold text-center mb-12">
              Everything you need to manage code snippets
            </h2>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6 border rounded-lg">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Code className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Syntax Highlighting</h3>
                <p className="text-gray-600">
                  Beautiful code highlighting for 20+ languages. Copy snippets with a single click.
                </p>
              </div>
              
              <div className="p-6 border rounded-lg">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Globe className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Public Profiles</h3>
                <p className="text-gray-600">
                  Share your snippets publicly with a beautiful profile page. Showcase your code collection.
                </p>
              </div>
              
              <div className="p-6 border rounded-lg">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Share2 className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Multiple Sharing Options</h3>
                <p className="text-gray-600">
                  Share via public URL, email specific users, export as image, or copy link to clipboard.
                </p>
              </div>
              
              <div className="p-6 border rounded-lg">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Search className="h-6 w-6 text-orange-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Search & Filter</h3>
                <p className="text-gray-600">
                  Quick search and tag-based filtering to find exactly what you need in your snippet library.
                </p>
              </div>
              
              <div className="p-6 border rounded-lg">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                  <Lock className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Private Snippets</h3>
                <p className="text-gray-600">
                  Keep sensitive code private. Share selectively with specific users when needed.
                </p>
              </div>
              
              <div className="p-6 border rounded-lg">
                <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-4">
                  <Copy className="h-6 w-6 text-teal-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Image Export</h3>
                <p className="text-gray-600">
                  Export snippets as beautiful PNG images. Perfect for sharing on social media or documentation.
                </p>
              </div>
            </div>
          </div>
        </section>
        
        {/* CTA Section */}
        <section className="py-20 px-4">
          <div className="container mx-auto text-center max-w-2xl">
            <h2 className="text-3xl font-bold mb-4">
              Ready to organize your code snippets?
            </h2>
            <p className="text-gray-600 mb-8">
              Join thousands of developers who use SnippetVault to manage their code snippets.
            </p>
            <Link href="/signup">
              <Button size="lg" className="text-lg px-8">
                Start for Free
              </Button>
            </Link>
          </div>
        </section>
      </main>
      
      {/* Footer */}
      <footer className="bg-white border-t py-8">
        <div className="container mx-auto px-4 text-center text-gray-500">
          <p>© {new Date().getFullYear()} SnippetVault. Built with Next.js & Supabase.</p>
        </div>
      </footer>
    </div>
  );
}

