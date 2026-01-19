import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Package } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { auth, db } from '@/lib/firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'

interface LoginScreenProps {
  onLoginSuccess: () => void
  onForgotPassword?: () => void
  onRegister?: () => void
  onTrackPackage: () => void
}

export default function LoginScreen({ onLoginSuccess, onTrackPackage }: LoginScreenProps) {
  const [loading, setLoading] = useState(false)

  const ensureUserDoc = async (uid: string, payload: any) => {
    const userRef = doc(db, 'users', uid)
    const snap = await getDoc(userRef)
    if (!snap.exists()) {
      await setDoc(
        userRef,
        {
          id: uid,
          companies: [],
          ...payload,
        },
        { merge: true },
      )
    } else {
      await setDoc(userRef, payload, { merge: true })
    }
  }

  const handleGoogleLogin = async () => {
    try {
      setLoading(true)
      const provider = new GoogleAuthProvider()
      const cred = await signInWithPopup(auth, provider)

      const fbUser = cred.user
      await ensureUserDoc(fbUser.uid, {
        email: fbUser.email || '',
        name: fbUser.displayName || (fbUser.email ? fbUser.email.split('@')[0] : 'User'),
      })

      toast.success('Login Google berhasil')
      onLoginSuccess()
    } catch (err: any) {
      console.error('Google login error', err)
      toast.error(err?.message || 'Login Google gagal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary via-background to-secondary/50 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            <div className="bg-primary rounded-2xl p-4">
              <Package size={48} weight="duotone" className="text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-3xl font-semibold">Welcome Back</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <Button
            onClick={handleGoogleLogin}
            className="w-full"
            size="lg"
            disabled={loading}
            type="button"
          >
            {loading ? 'Loading...' : 'Login dengan Google'}
          </Button>

          <div className="pt-4 border-t text-center">
            <Button
              variant="outline"
              className="w-full"
              onClick={onTrackPackage}
              type="button"
              disabled={loading}
            >
              Cek Paket (Guest)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}